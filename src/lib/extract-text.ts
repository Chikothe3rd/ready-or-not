const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const MAX_TEXT = 8000;
/** Vercel accepts at most 4.5 MB in one request. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: DOCX,
  txt: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

/** The type comes from the file name, because browsers often leave it empty. */
export function mimeFromName(name: string): string | null {
  return FILE_TYPES[name.split(".").pop()?.toLowerCase() ?? ""] ?? null;
}

/** Reads the words out of a PDF, Word or text file. Scans and photos give "". */
export async function extractText(bytes: Uint8Array, mime: string): Promise<string> {
  try {
    let text = "";
    if (mime === "application/pdf") {
      const { extractText: readPdf, getDocumentProxy } = await import("unpdf");
      const pages = (await readPdf(await getDocumentProxy(new Uint8Array(bytes)), { mergePages: false })).text;
      text = pages.join("\n");
    } else if (mime === DOCX) {
      const mammoth = await import("mammoth");
      text = (await mammoth.extractRawText({ buffer: Buffer.from(bytes) })).value;
    } else if (mime === "text/plain") {
      text = new TextDecoder().decode(bytes);
    }
    // Postgres text cannot hold a null character.
    return text.replace(/\0/g, "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, MAX_TEXT);
  } catch {
    return "";
  }
}
