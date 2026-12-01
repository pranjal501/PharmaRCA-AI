import React from "react";
import { History, Sparkles, Terminal, UserCheck, X } from "lucide-react";

const ACTOR_BADGE = {
  "AI Co-Pilot": {
    bg: "bg-sky-50 border-sky-200 text-[#0284C7]",
    icon: Sparkles,
  },
  "QA Reviewer": {
    bg: "bg-teal-50 border-teal-200 text-[#0D9488]",
    icon: UserCheck,
  },
  System: {
    bg: "bg-slate-100 border-slate-200 text-slate-700",
    icon: Terminal,
  },
};

export default function AuditTrailDrawer({ isOpen, onClose, auditTrail = [] }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-blue-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                cGMP Audit Trail (21 CFR Part 11 Style Log)
              </h2>
              <p className="text-xs text-slate-500">
                Chronological trace of AI extractions and QA reviewer modifications
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            aria-label="Close audit trail drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {auditTrail.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <History className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                No audit events recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                AI extractions, field edits, cause verifications, and CAPA approvals appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {auditTrail.map((entry) => {
                const badge = ACTOR_BADGE[entry.actor] || ACTOR_BADGE.System;
                const Icon = badge.icon;
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.bg}`}
                      >
                        <Icon className="h-3 w-3" />
                        {entry.actor_name || entry.actor}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <span>{entry.action}</span>
                      <span className="text-slate-400">&bull;</span>
                      <span className="text-blue-700">{entry.section}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {entry.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
