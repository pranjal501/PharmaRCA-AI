import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckSquare, ClipboardList, Plus, Square, Trash2 } from "lucide-react";
import {
  addEvidenceGap,
  removeEvidenceGap,
  toggleEvidenceGapResolved,
  updateEvidenceGap,
} from "../../features/rca/rcaSlice";
import { FieldBadge, PulseCard } from "../FieldBadge";

const PRIORITY_STYLE = {
  High: "border-rose-200 bg-rose-50 text-[#DC2626]",
  Medium: "border-amber-200 bg-amber-50 text-[#D97706]",
  Low: "border-slate-200 bg-slate-100 text-slate-600",
};

export default function EvidenceGapsTab() {
  const dispatch = useDispatch();
  const { currentRca, aiExtractedFields, qaEditedFields, pulseNonce } = useSelector(
    (state) => state.rca
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [recordName, setRecordName] = useState("");
  const [rationale, setRationale] = useState("");
  const [priority, setPriority] = useState("High");

  const handleAdd = (e) => {
    e.preventDefault();
    if (!recordName.trim()) return;
    dispatch(
      addEvidenceGap({
        record_name: recordName.trim(),
        rationale: rationale.trim() || "Required for cGMP batch disposition.",
        priority,
      })
    );
    setRecordName("");
    setRationale("");
    setPriority("High");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="h-4 w-4 text-[#2563EB]" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Missing Evidence &amp; GMP Information Gaps
            </h2>
            <p className="text-xs text-slate-500">
              QA verification checklist of raw chromatograms, SCADA trend logs, calibration certs, and training records
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
        >
          <Plus className="h-3.5 w-3.5" />
          + Add Evidence Item
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-blue-200 bg-blue-50/30 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={recordName}
              onChange={(e) => setRecordName(e.target.value)}
              placeholder="Missing GMP record (e.g., HPLC raw chromatogram sequence)..."
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none md:col-span-2"
              required
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
          <input
            type="text"
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="Verification rationale for QA closure..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Add Checklist Item
            </button>
          </div>
        </form>
      )}

      {currentRca.evidence_gaps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          No GMP evidence gaps listed yet. Run AI extraction or click{" "}
          <span className="font-semibold text-slate-700">+ Add Evidence Item</span>.
        </div>
      ) : (
        <div className="space-y-3">
          {currentRca.evidence_gaps.map((gap) => {
            const fieldKey = `evidence_gaps.${gap.id}`;
            const badgeClass = PRIORITY_STYLE[gap.priority] || PRIORITY_STYLE.Medium;
            return (
              <PulseCard
                key={gap.id}
                fieldKey={fieldKey}
                aiExtractedFields={aiExtractedFields}
                pulseNonce={pulseNonce}
                className={`rounded-xl border bg-white p-4 transition ${
                  gap.resolved ? "border-emerald-300 bg-emerald-50/15" : "border-[#E2E8F0]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => dispatch(toggleEvidenceGapResolved(gap.id))}
                    className="mt-0.5 text-slate-500 hover:text-[#2563EB]"
                    aria-label={`Toggle resolved for ${gap.record_name}`}
                  >
                    {gap.resolved ? (
                      <CheckSquare className="h-5 w-5 text-[#059669]" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-400" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClass}`}
                        >
                          {gap.priority} Priority
                        </span>
                        {gap.resolved && (
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#059669]">
                            Resolved
                          </span>
                        )}
                        <FieldBadge
                          fieldKey={fieldKey}
                          aiExtractedFields={aiExtractedFields}
                          qaEditedFields={qaEditedFields}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => dispatch(removeEvidenceGap(gap.id))}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remove evidence item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p
                      className={`text-sm font-semibold ${
                        gap.resolved ? "text-slate-500 line-through" : "text-slate-900"
                      }`}
                    >
                      {gap.record_name}
                    </p>
                    <p className="text-xs text-slate-600">{gap.rationale}</p>

                    <div className="pt-1">
                      <input
                        type="text"
                        value={gap.qa_note}
                        onChange={(e) =>
                          dispatch(
                            updateEvidenceGap({
                              id: gap.id,
                              field: "qa_note",
                              value: e.target.value,
                            })
                          )
                        }
                        placeholder="QA Investigator verification note (e.g., Attached SCADA export Ref #SC-442, verified by QA)..."
                        className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </PulseCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
