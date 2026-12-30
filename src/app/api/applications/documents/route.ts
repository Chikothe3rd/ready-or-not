import { NextRequest, NextResponse } from "next/server";
import {
  getAuthenticatedSupabaseUser,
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
  const contentType = req.headers.get("content-type") || "";
  const auth = await getAuthenticatedSupabaseUser();

  let documentType = "cv";
  let title = "Untitled Document";
  let textSummary = "";
  let byteSize = 0;
  let mimeType = "text/plain";
  let fileBuffer: Buffer | null = null;
  let fileName = "document.txt";

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    documentType = String(formData.get("documentType") || "cv");
    title = String(formData.get("title") || "").trim();
    textSummary = String(formData.get("textSummary") || "").trim();
    const file = formData.get("file");

    if (file instanceof File && file.size > 0) {
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "File exceeds 10 MB limit" },
          { status: 400 }
        );
      }
      byteSize = file.size;
      mimeType = file.type || "application/octet-stream";
      fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      if (!title) title = file.name;
      fileBuffer = Buffer.from(await file.arrayBuffer());
      if (mimeType === "text/plain" && !textSummary) {
        textSummary = fileBuffer.toString("utf-8").slice(0, 6000);
      }
    } else if (textSummary) {
      byteSize = Buffer.byteLength(textSummary, "utf-8");
      mimeType = "text/plain";
      if (!title) title = `${documentType.replaceAll("_", " ").toUpperCase()} Draft`;
    } else {
      return NextResponse.json(
        { error: "Attach a file or provide document text." },
        { status: 400 }
      );
    }
  } else {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    documentType = String(body.documentType || "cv");
    title = String(body.title || "").trim() || `${documentType.toUpperCase()} Summary`;
    textSummary = String(body.textSummary || "").trim();
    byteSize = Math.max(1, Buffer.byteLength(textSummary || title, "utf-8"));
    mimeType = "text/plain";
  }

  if (!ALLOWED_TYPES.has(documentType)) {
    return NextResponse.json({ error: "Invalid document type" }, { status: 400 });
  }

  const now = new Date().toISOString();

  if (auth) {
    const storagePath = `${auth.user.id}/${documentType}/${Date.now()}-${fileName}`;
    const uploadBytes = fileBuffer ?? Buffer.from(textSummary || title, "utf-8");

    const { error: storageErr } = await auth.supabase.storage
      .from("candidate-documents")
      .upload(storagePath, uploadBytes, {
        contentType: mimeType,
        upsert: true,
      });

    if (storageErr) {
      return NextResponse.json({ error: storageErr.message }, { status: 500 });
    }

    const { data: inserted, error: dbErr } = await auth.supabase
      .from("candidate_documents")
      .insert({
        user_id: auth.user.id,
        document_type: documentType,
        title,
        storage_path: storagePath,
        mime_type: mimeType,
        byte_size: Math.min(byteSize, 10485760),
      })
      .select("id, document_type, title, mime_type, byte_size, storage_path, uploaded_at")
      .single();

    if (dbErr) {
      return NextResponse.json({ error: dbErr.message }, { status: 500 });
    }

    const doc: StoredDocSummary = {
      id: inserted.id as string,
      documentType: inserted.document_type as string,
      title: inserted.title as string,
      mimeType: inserted.mime_type as string,
      byteSize: inserted.byte_size as number,
      storagePath: inserted.storage_path as string,
      textSummary: textSummary.slice(0, 4000),
      uploadedAt: inserted.uploaded_at as string,
    };

    return NextResponse.json({ ok: true, mode: "supabase", document: doc });
  }

  // Preview mode fallback
  const existing = await readPreviewCookie<StoredDocSummary[]>(PREVIEW_DOCS_COOKIE, []);
  const newDoc: StoredDocSummary = {
    id: `doc-${Date.now()}`,
    documentType,
    title,
    mimeType,
    byteSize,
    textSummary: textSummary.slice(0, 2000),
    uploadedAt: now,
  };

  const next = [newDoc, ...existing].slice(0, 12);
  const res = NextResponse.json({ ok: true, mode: "preview", document: newDoc, documents: next });
  res.cookies.set(PREVIEW_DOCS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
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
  res.cookies.set(PREVIEW_DOCS_COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
