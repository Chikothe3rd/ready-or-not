"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

interface AdminProgramme {
  id: string;
  slug: string;
  title: string;
  ai_writing_policy: "allowed" | "feedback_only" | "strictly_prohibited";
  status: "open" | "upcoming" | "closed" | "evergreen";
  is_flagship: boolean;
}

interface AuditEvent {
  id: string;
  event_type: string;
  entity_type: string;
  created_at: string;
}

export function AdminPortalClient() {
  const [programmes, setProgrammes] = useState<AdminProgramme[]>([]);
  const [audits, setAudits] = useState<AuditEvent[]>([]);
  const [stats, setStats] = useState({ attemptsCount: 0, interviewsCount: 0 });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => r.json())
      .then((d) => {
        setProgrammes(d.programmes || []);
        setAudits(d.auditEvents || []);
        if (d.stats) setStats(d.stats);
      });
  }, []);

  async function updatePolicy(
    id: string,
    aiWritingPolicy: AdminProgramme["ai_writing_policy"]
  ) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_programme_policy",
        id,
        aiWritingPolicy,
      }),
    });
    if (res.ok) {
      setProgrammes((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ai_writing_policy: aiWritingPolicy } : p))
      );
      setStatusMsg("Policy updated and logged to audit_events.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-minimal p-5">
          <p className="font-mono text-2xl font-semibold text-[#0F172A]">
            {programmes.length}
          </p>
          <p className="text-[12px] text-[#64748B]">Managed programmes</p>
        </div>
        <div className="card-minimal p-5">
          <p className="font-mono text-2xl font-semibold text-[#0F172A]">
            {stats.attemptsCount}
          </p>
          <p className="text-[12px] text-[#64748B]">Assessment attempts</p>
        </div>
        <div className="card-minimal p-5">
          <p className="font-mono text-2xl font-semibold text-[#0F172A]">
            {stats.interviewsCount}
          </p>
          <p className="text-[12px] text-[#64748B]">Interview sessions</p>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-[13px] font-medium text-[#15803D]">
          <ShieldCheck className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      <div className="card-minimal overflow-x-auto p-6">
        <h2 className="text-lg font-semibold text-[#0F172A]">
          Programmes & AI Writing Policies
        </h2>
        <table className="mt-4 w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E7E5E4] font-mono text-[11px] uppercase text-[#64748B]">
              <th className="py-2 pr-4">Programme</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">AI Policy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E5E4]">
            {programmes.map((p) => (
              <tr key={p.id}>
                <td className="py-3 pr-4 font-medium text-[#0F172A]">{p.title}</td>
                <td className="py-3 pr-4 font-mono text-[11px] uppercase text-[#64748B]">
                  {p.status}
                </td>
                <td className="py-3">
                  <select
                    value={p.ai_writing_policy}
                    onChange={(e) =>
                      updatePolicy(
                        p.id,
                        e.target.value as AdminProgramme["ai_writing_policy"]
                      )
                    }
                    className="rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1 text-[12px]"
                  >
                    <option value="allowed">Allowed</option>
                    <option value="feedback_only">Feedback Only</option>
                    <option value="strictly_prohibited">Strictly Prohibited</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card-minimal p-6">
        <h2 className="text-lg font-semibold text-[#0F172A]">
          Recent Audit & Integrity Events
        </h2>
        {audits.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#64748B]">
            No audit events recorded yet. Policy blocks, attestations, and admin edits
            appear here automatically.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {audits.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-2 text-[12px]"
              >
                <span className="font-mono font-medium text-[#0F172A]">
                  {a.event_type} · {a.entity_type}
                </span>
                <span className="font-mono text-[#64748B]">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
