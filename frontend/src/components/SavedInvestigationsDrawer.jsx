import React from "react";
import { Database, FolderOpen, Loader2, Trash2, X } from "lucide-react";

const SEVERITY_BADGE = {
  Critical: "border-rose-200 bg-rose-50 text-rose-700",
  Major: "border-amber-200 bg-amber-50 text-amber-700",
  Minor: "border-slate-200 bg-slate-100 text-slate-700",
};

export default function SavedInvestigationsDrawer({
  isOpen,
  onClose,
  savedList = [],
  activeId,
  isLoading,
  onLoad,
  onDelete,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-blue-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Saved RCA Investigations ({savedList.length})
              </h2>
              <p className="text-xs text-slate-500">
                Persisted cGMP deviation records stored in QMS database
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            aria-label="Close saved investigations drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Loading records...
            </div>
          ) : savedList.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <Database className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                No saved investigations yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Analyze a deviation and click &ldquo;Save Investigation&rdquo; in the top header to persist it here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedList.map((item) => {
                const isActive = item.id === activeId;
                const sevClass = SEVERITY_BADGE[item.severity] || SEVERITY_BADGE.Major;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-4 transition ${
                      isActive
                        ? "border-blue-400 bg-blue-50/40"
                        : "border-[#E2E8F0] bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-700">
                          {item.deviation_id}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${sevClass}`}
                        >
                          {item.severity}
                        </span>
                      </div>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {item.workflow_status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {item.product_name || "Untitled API Product"}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      Batch: {item.batch_number || "N/A"} &bull; Updated{" "}
                      {new Date(item.updated_at).toLocaleString()}
                    </p>
                    {item.created_by_name && (
                      <p className="mt-1 text-[11px] font-medium text-[#0D9488]">
                        Author: {item.created_by_name}
                      </p>
                    )}

                    {item.problem_statement && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                        {item.problem_statement}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLoad(item.id);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Load Record
                      </button>
                    </div>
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
