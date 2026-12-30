import { NextRequest, NextResponse } from "next/server";
import { extractText, MAX_FILE_BYTES, MAX_TEXT, mimeFromName } from "@/lib/extract-text";
import {
  fitCookie,
  getAuthenticatedSupabaseUser,
  GUEST_COOKIE_OPTIONS,
  getCandidateDocumentsSummary,
  PREVIEW_DOCS_COOKIE,
  readPreviewCookie,
  type StoredDocSummary,
} from "@/lib/data/store";

const ALLOWED_TYPES = new Set([
  "cv",
  "cover_letter",
  "transcript",
  "degree_certificate",
  "grade_12_certificate",
  "nrc_national_id",
  "other",
]);

export async function GET() {
  const documents = await getCandidateDocumentsSummary();
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedSupabaseUser();
  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "The file could not be read. It must be under 4 MB." }, { status: 400 });
  }

  const documentType = String(form.get("documentType") || "cv");
  let title = String(form.get("title") || "").trim().slice(0, 120);
  const pasted = String(form.get("textSummary") || "").trim().slice(0, MAX_TEXT);
  const file = form.get("file");

  let bytes: Uint8Array;
  let mimeType = "text/plain";
  let fileName = "document.txt";
  let text = pasted;

  if (file instanceof File && file.size > 0) {
    const known = mimeFromName(file.name);
    if (!known) {
      return NextResponse.json({ error: "Use a PDF, Word (.docx), text, PNG or JPG file." }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "The file is over 4 MB. Make it smaller and try again." }, { status: 400 });
    }
    mimeType = known;
    fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
    title ||= file.name.slice(0, 120);
    bytes = new Uint8Array(await file.arrayBuffer());
    text ||= await extractText(bytes, mimeType);
  } else if (pasted) {
    bytes = new TextEncoder().encode(pasted);
    title ||= `${documentType.replaceAll("_", " ")} (pasted text)`.replace(/^\w/, (c) => c.toUpperCase());
  } else {
    return NextResponse.json({ error: "Choose a file or paste some text." }, { status: 400 });
  }
  const byteSize = bytes.byteLength;

  if (!ALLOWED_TYPES.has(documentType)) {
    return NextResponse.json({ error: "Invalid document type" }, { status: 400 });
  }

  const now = new Date().toISOString();

  if (auth) {
    const storagePath = `${auth.user.id}/${documentType}/${Date.now()}-${fileName}`;

    const { error: storageErr } = await auth.supabase.storage
      .from("candidate-documents")
      .upload(storagePath, bytes, {
        contentType: mimeType,
        upsert: true,
      });

    if (storageErr) {
      return NextResponse.json({ error: storageErr.message }, { status: 500 });
    }

    const row = {
      user_id: auth.user.id,
      document_type: documentType,
      title,
      storage_path: storagePath,
      mime_type: mimeType,
      byte_size: byteSize,
    };
    const insert = (values: object) =>
      auth.supabase
        .from("candidate_documents")
        .insert(values)
        .select("id, document_type, title, mime_type, byte_size, storage_path, uploaded_at")
        .single();
    let { data: inserted, error: dbErr } = await insert({ ...row, text_content: text || null });
    if (dbErr) ({ data: inserted, error: dbErr } = await insert(row)); // before migration 005

    if (dbErr || !inserted) {
      await auth.supabase.storage.from("candidate-documents").remove([storagePath]);
      return NextResponse.json({ error: "Could not save the document. Try again." }, { status: 500 });
    }

    const doc: StoredDocSummary = {
      id: inserted.id as string,
      documentType: inserted.document_type as string,
      title: inserted.title as string,
      mimeType: inserted.mime_type as string,
      byteSize: inserted.byte_size as number,
      storagePath: inserted.storage_path as string,
      textSummary: text || undefined,
      uploadedAt: inserted.uploaded_at as string,
    };

    return NextResponse.json({ ok: true, mode: "supabase", document: doc });
  }

  // Guests: only the title is remembered here. The page keeps the text on their own device,
  // and the file itself is not stored anywhere.
  const existing = await readPreviewCookie<StoredDocSummary[]>(PREVIEW_DOCS_COOKIE, []);
  const record: StoredDocSummary = { id: `doc-${Date.now()}`, documentType, title, mimeType, byteSize, uploadedAt: now };
  const res = NextResponse.json({ ok: true, mode: "guest", document: { ...record, textSummary: text || undefined } });
  res.cookies.set(PREVIEW_DOCS_COOKIE, fitCookie([record, ...existing]), GUEST_COOKIE_OPTIONS);
  return res;
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Document id required" }, { status: 400 });
  }

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const { data: doc } = await auth.supabase
      .from("candidate_documents")
      .select("id, storage_path")
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .single();

    if (doc) {
      await auth.supabase.storage
        .from("candidate-documents")
        .remove([doc.storage_path as string]);
      await auth.supabase
        .from("candidate_documents")
        .delete()
        .eq("id", id)
        .eq("user_id", auth.user.id);
    }
    return NextResponse.json({ ok: true });
  }

  const existing = await readPreviewCookie<StoredDocSummary[]>(PREVIEW_DOCS_COOKIE, []);
  const next = existing.filter((d) => d.id !== id);
  const res = NextResponse.json({ ok: true, documents: next });
  res.cookies.set(PREVIEW_DOCS_COOKIE, JSON.stringify(next), GUEST_COOKIE_OPTIONS);
  return res;
}
