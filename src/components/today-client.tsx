"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deviceStore } from "@/lib/practice/client";

export function SessionButton({ today }: { today: string }) {
  const [done, setDone] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  useEffect(() => setDone(deviceStore.get("session") === today), [today]);
  return (
    <>
      <Link href="/session" className="btn mt-6 bg-white text-brand-dark hover:bg-brand-soft">{done ? "Do another" : "Start session"}</Link>
      {done && <p className="mt-3 font-semibold">Done for today. Well done.</p>}
    </>
  );
}

/** After signing up, moves what was done as a guest into the new account. */
export function ClaimGuestData() {
  const router = useRouter();
  useEffect(() => {
    fetch("/api/account/claim", { method: "POST" }).then((r) => { if (r.ok) router.refresh(); }).catch(() => {});
  }, [router]);
  return null;
}
