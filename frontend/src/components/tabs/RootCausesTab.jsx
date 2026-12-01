import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CheckCircle2,
  Plus,
  Quote,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  addManualRootCause,
  removeRootCause,
  toggleRootCauseVerified,
  updateRootCause,
} from "../../features/rca/rcaSlice";
import { FieldBadge, PulseCard } from "../FieldBadge";

export default function RootCausesTab() {
  const dispatch = useDispatch();
  const { currentRca, aiExtractedFields, qaEditedFields, pulseNonce } = useSelector(
    (state) => state.rca
  );

  const primaryCauses = currentRca.root_causes.filter((c) => c.cause_type === "primary");
  const contributingCauses = currentRca.root_causes.filter(
    (c) => c.cause_type !== "primary"
  );

  const renderCauseCard = (cause) => {
    const fieldKey = `root_causes.${cause.id}`;
    return (
      <PulseCard
        key={cause.id}
        fieldKey={fieldKey}
        aiExtractedFields={aiExtractedFields}
        pulseNonce={pulseNonce}
        className={`rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition ${
          cause.verified ? "border-emerald-300 bg-emerald-50/10" : "border-[#E2E8F0]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  cause.verified
                    ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                    : "border-amber-200 bg-amber-50 text-[#D97706]"
                }`}
              >
                {cause.verified ? "QA Verified" : "AI Suggested — Unverified"}
              </span>
              <FieldBadge
                fieldKey={fieldKey}
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>

            <input
              type="text"
              value={cause.title}
              onChange={(e) =>
                dispatch(
                  updateRootCause({
                    id: cause.id,
                    field: "title",
                    value: e.target.value,
                  })
                )
              }
              placeholder="Root cause title..."
              className="w-full rounded-md border border-transparent px-1 py-0.5 text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-[#2563EB] focus:bg-[#F8FAFC] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={cause.verified}
              onClick={() => dispatch(toggleRootCauseVerified(cause.id))}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                cause.verified
                  ? "border-emerald-600 bg-[#059669] text-white hover:bg-emerald-700"
                  : "border-slate-300 bg-white text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
              }`}
            >
              <span
                className={`flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                  cause.verified ? "bg-emerald-800/60" : "bg-slate-200"
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                    cause.verified ? "translate-x-3" : "translate-x-0"
                  }`}
                />
              </span>
              {cause.verified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmed Cause
                </>
              ) : (
                "Confirm as Verified Cause"
              )}
            </button>

            <button
              type="button"
              onClick={() => dispatch(removeRootCause(cause.id))}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              title="Delete cause"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3">
          <textarea
            rows={3}
            value={cause.description}
            onChange={(e) =>
              dispatch(
                updateRootCause({
                  id: cause.id,
                  field: "description",
                  value: e.target.value,
                })
              )
            }
            placeholder="Technical mechanism and cGMP root cause rationale..."
            className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 md:col-span-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
              <span>AI Confidence Score</span>
              <span className="font-mono text-xs text-slate-900">
                {cause.confidence}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  cause.confidence >= 80
                    ? "bg-[#2563EB]"
                    : cause.confidence >= 60
                    ? "bg-amber-500"
                    : "bg-slate-400"
                }`}
                style={{ width: `${cause.confidence}%` }}
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-blue-100 bg-blue-50/40 px-3 py-2 md:col-span-8">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                Source Evidence Quote
              </p>
              <input
                type="text"
                value={cause.evidence_quote}
                onChange={(e) =>
                  dispatch(
                    updateRootCause({
                      id: cause.id,
                      field: "evidence_quote",
                      value: e.target.value,
                    })
                  )
                }
                placeholder="Quoted record / metric from source log..."
                className="mt-0.5 w-full bg-transparent font-mono text-[11px] text-slate-700 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </PulseCard>
    );
  };

  return (
    <div className="space-y-6">
      {/* Primary Potential Root Causes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Primary Potential Root Cause(s)
              </h2>
              <p className="text-xs text-slate-500">
                Direct physical or systemic failure mechanisms driving the deviation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(addManualRootCause({ cause_type: "primary" }))}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
          >
            <Plus className="h-3.5 w-3.5" />
            + Add Manual Cause
          </button>
        </div>

        {primaryCauses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            No primary root causes identified yet. Run AI extraction or click{" "}
            <span className="font-semibold text-slate-700">+ Add Manual Cause</span>.
          </div>
        ) : (
          <div className="space-y-3">{primaryCauses.map(renderCauseCard)}</div>
        )}
      </section>

      {/* Contributing Factors */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Contributing Factors
            </h2>
            <p className="text-xs text-slate-500">
              Secondary human, procedural, or analytical conditions that amplified severity or delayed detection
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(addManualRootCause({ cause_type: "contributing" }))}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Contributing Factor
          </button>
        </div>

        {contributingCauses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-center text-xs text-slate-500">
            No contributing factors added yet.
          </div>
        ) : (
          <div className="space-y-3">{contributingCauses.map(renderCauseCard)}</div>
        )}
      </section>
    </div>
  );
}
