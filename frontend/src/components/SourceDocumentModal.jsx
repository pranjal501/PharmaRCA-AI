import React, { useState } from "react";
import { Check, Copy, FileText, Mail, X } from "lucide-react";

export default function SourceDocumentModal({ isOpen, onClose, sourceDocument }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!sourceDocument?.raw_text) return;
    await navigator.clipboard.writeText(sourceDocument.raw_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {sourceDocument?.intake_mode === "email" ? (
              <Mail className="h-4 w-4 text-blue-600" />
            ) : (
              <FileText className="h-4 w-4 text-blue-600" />
            )}
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Source Evidence Document
              </h2>
              <p className="text-xs text-slate-500">
                Intake Mode:{" "}
                <span className="font-mono font-medium uppercase text-slate-700">
                  {sourceDocument?.intake_mode || "text"}
                </span>
                {sourceDocument?.filename && (
                  <>
                    {" "}
                    &bull;{" "}
                    <span className="font-mono text-slate-700">
                      {sourceDocument.filename}
                    </span>
                  </>
                )}
                {sourceDocument?.page_count ? (
                  <> ({sourceDocument.page_count} pages)</>
                ) : null}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!sourceDocument?.raw_text}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Text
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
              aria-label="Close source modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {(sourceDocument?.email_from || sourceDocument?.email_subject) && (
          <div className="border-b border-slate-200 bg-blue-50/40 px-5 py-3 text-xs">
            {sourceDocument.email_from && (
              <p className="text-slate-600">
                <span className="font-semibold text-slate-800">From:</span>{" "}
                <span className="font-mono">{sourceDocument.email_from}</span>
              </p>
            )}
            {sourceDocument.email_subject && (
              <p className="mt-1 text-slate-600">
                <span className="font-semibold text-slate-800">Subject:</span>{" "}
                {sourceDocument.email_subject}
              </p>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {sourceDocument?.raw_text ? (
            <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-xs leading-relaxed text-slate-800">
              {sourceDocument.raw_text}
            </pre>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <FileText className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                No source document loaded yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Upload a PDF, paste deviation logs, or load a sample scenario in the AI Co-Pilot pane to inspect the source record here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
