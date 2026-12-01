import React from "react";
import { Sparkles, UserCheck } from "lucide-react";

export function FieldBadge({ fieldKey, aiExtractedFields, qaEditedFields }) {
  const isQaEdited = qaEditedFields?.includes(fieldKey);
  const isAiExtracted = aiExtractedFields?.includes(fieldKey);

  if (isQaEdited) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0D9488]">
        <UserCheck className="h-2.5 w-2.5" />
        QA Edited
      </span>
    );
  }

  if (isAiExtracted) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0284C7]">
        <Sparkles className="h-2.5 w-2.5" />
        AI Extracted
      </span>
    );
  }

  return null;
}

export function PulseCard({ fieldKey, aiExtractedFields, pulseNonce, className = "", children }) {
  const shouldPulse = pulseNonce > 0 && aiExtractedFields?.includes(fieldKey);
  return (
    <div
      key={shouldPulse ? `${fieldKey}-${pulseNonce}` : fieldKey}
      className={`${className} ${shouldPulse ? "ai-populate-pulse" : ""}`}
    >
      {children}
    </div>
  );
}
