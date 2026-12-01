import React from "react";
import {
  Database,
  FilePlus2,
  History,
  Loader2,
  Save,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const STATUS_STYLES = {
  Draft: "border-slate-600/80 bg-[#0B1522] text-slate-300",
  "AI Populated — Under QA Review":
    "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FFDBB0]",
  "QA Verified & Closed":
    "border-[#0D9488]/60 bg-[#0D9488]/20 text-teal-300",
};

export default function StudioToolbar({
  workflowStatus,
  deviationId,
  savedCount,
  isSaving,
  user,
  onNewInvestigation,
  onOpenAuditTrail,
  onOpenSavedList,
  onSaveInvestigation,
}) {
  const pillStyle = STATUS_STYLES[workflowStatus] || STATUS_STYLES.Draft;

  return (
    <div className="border-b border-[#1E334D] bg-[#16273B] text-white shadow-sm">
      <div className="mx-auto flex max-w-[1920px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              RCA Studio
            </span>
            {deviationId && (
              <>
                <span className="text-slate-500">/</span>
                <span className="rounded border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#38BDF8]">
                  {deviationId}
                </span>
              </>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${pillStyle}`}
          >
            {workflowStatus === "QA Verified & Closed" ? (
              <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
            ) : (
              <span
                className={`h-2 w-2 rounded-full ${
                  workflowStatus === "Draft"
                    ? "bg-slate-400"
                    : "bg-[#F59E0B] animate-pulse"
                }`}
              />
            )}
            {workflowStatus}
          </span>

          {user && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0D9488]/40 bg-[#0D9488]/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300">
              <UserCheck className="h-3 w-3" />
              QA Reviewer: {user.full_name} ({user.role})
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewInvestigation}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1E334D] bg-[#112031] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#0EA5E9]/60 hover:bg-[#0B1522] hover:text-white"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[#0EA5E9]" />
            + New Investigation
          </button>

          <button
            type="button"
            onClick={onOpenAuditTrail}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1E334D] bg-[#112031] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#0EA5E9]/60 hover:bg-[#0B1522] hover:text-white"
          >
            <History className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Audit Trail
          </button>

          <button
            type="button"
            onClick={onOpenSavedList}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1E334D] bg-[#112031] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#0EA5E9]/60 hover:bg-[#0B1522] hover:text-white"
          >
            <Database className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Saved Investigations
            <span className="ml-0.5 rounded-full bg-[#0EA5E9]/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#38BDF8] ring-1 ring-[#0EA5E9]/40">
              {savedCount}
            </span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveInvestigation}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0EA5E9] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {isSaving ? "Saving..." : "Save Investigation"}
          </button>
        </div>
      </div>
    </div>
  );
}
