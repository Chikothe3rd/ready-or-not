import type { PracticeKind, PracticeResult } from "./types";

/** Saves one result. Returns false when it did not reach the server, so the page can say so. */
export async function savePractice(kind: PracticeKind, id: string, result: PracticeResult): Promise<boolean> {
  try {
    const res = await fetch("/api/practice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, result }),
      keepalive: true,
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Text kept only on this device. Every call may fail in private browsing, so none may throw. */
export const deviceStore = {
  get(key: string): string {
    try { return localStorage.getItem(`ron_${key}`) ?? ""; } catch { return ""; }
  },
  set(key: string, value: string): boolean {
    try {
      if (value) localStorage.setItem(`ron_${key}`, value);
      else localStorage.removeItem(`ron_${key}`);
      return true;
    } catch { return false; }
  },
};
