import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateSummaryField } from "../../features/rca/rcaSlice";
import { FieldBadge, PulseCard } from "../FieldBadge";
import KpiStrip from "../KpiStrip";

const STAGES = [
  "Synthesis",
  "Crystallization",
  "Centrifugation",
  "Vacuum Drying",
  "Milling",
];

const SEVERITIES = ["Critical", "Major", "Minor"];

export default function DeviationSummaryTab() {
  const dispatch = useDispatch();
  const { currentRca, aiExtractedFields, qaEditedFields, pulseNonce } = useSelector(
    (state) => state.rca
  );
  const { summary, root_causes, evidence_gaps, capa_actions } = currentRca;

  const handleChange = (field) => (e) => {
    dispatch(updateSummaryField({ field, value: e.target.value }));
  };

  return (
    <div className="space-y-5">
      <KpiStrip
        rootCauses={root_causes}
        evidenceGaps={evidence_gaps}
        capaActions={capa_actions}
      />

      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Deviation &amp; Batch Context Record
            </h2>
            <p className="text-xs text-slate-500">
              cGMP / ICH Q7 batch metadata and analytical excursion parameters
            </p>
          </div>
          {summary.severity === "Critical" && summary.deviation_id && (
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-[#DC2626]">
              Critical cGMP Deviation
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PulseCard
            fieldKey="summary.deviation_id"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Deviation ID
              </label>
              <FieldBadge
                fieldKey="summary.deviation_id"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.deviation_id}
              onChange={handleChange("deviation_id")}
              placeholder="e.g., DEV-2026-084"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.api_product_name"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                API Product Name
              </label>
              <FieldBadge
                fieldKey="summary.api_product_name"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.api_product_name}
              onChange={handleChange("api_product_name")}
              placeholder="e.g., Sitagliptin Phosphate Monohydrate API"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.batch_number"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Batch / Lot Number
              </label>
              <FieldBadge
                fieldKey="summary.batch_number"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.batch_number}
              onChange={handleChange("batch_number")}
              placeholder="e.g., API-2026-084"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.manufacturing_stage"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Manufacturing Stage
              </label>
              <FieldBadge
                fieldKey="summary.manufacturing_stage"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <select
              value={summary.manufacturing_stage}
              onChange={handleChange("manufacturing_stage")}
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            >
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </PulseCard>

          <PulseCard
            fieldKey="summary.equipment_id"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Equipment / Reactor ID
              </label>
              <FieldBadge
                fieldKey="summary.equipment_id"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.equipment_id}
              onChange={handleChange("equipment_id")}
              placeholder="e.g., VTD-04 or Reactor R-102"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.bmr_ref"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Batch Manufacturing Record (BMR) Ref
              </label>
              <FieldBadge
                fieldKey="summary.bmr_ref"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.bmr_ref}
              onChange={handleChange("bmr_ref")}
              placeholder="e.g., BMR-SITA-VD-2026-084 Rev 04"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.severity"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Severity Classification
              </label>
              <FieldBadge
                fieldKey="summary.severity"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <select
              value={summary.severity}
              onChange={handleChange("severity")}
              className={`w-full rounded-md border px-3 py-1.5 text-xs font-semibold focus:outline-none ${
                summary.severity === "Critical"
                  ? "border-rose-300 bg-rose-50/70 text-[#DC2626] focus:border-rose-500"
                  : summary.severity === "Major"
                  ? "border-amber-300 bg-amber-50/60 text-[#D97706] focus:border-amber-500"
                  : "border-slate-200 bg-[#F8FAFC] text-slate-900 focus:border-[#2563EB]"
              }`}
            >
              {SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </PulseCard>

          <PulseCard
            fieldKey="summary.oos_oot_result"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                OOS / OOT Analytical Result
              </label>
              <FieldBadge
                fieldKey="summary.oos_oot_result"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <input
              type="text"
              value={summary.oos_oot_result}
              onChange={handleChange("oos_oot_result")}
              placeholder="e.g., Residual Methanol: 4,250 ppm (Spec <= 3,000 ppm)"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>

          <PulseCard
            fieldKey="summary.problem_statement"
            aiExtractedFields={aiExtractedFields}
            pulseNonce={pulseNonce}
            className="rounded-lg border border-slate-200 bg-white p-3 md:col-span-2"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Executive Problem Statement
              </label>
              <FieldBadge
                fieldKey="summary.problem_statement"
                aiExtractedFields={aiExtractedFields}
                qaEditedFields={qaEditedFields}
              />
            </div>
            <textarea
              rows={4}
              value={summary.problem_statement}
              onChange={handleChange("problem_statement")}
              placeholder="Describe what happened, affected batch/equipment, analytical exceedance, and immediate containment..."
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </PulseCard>
        </div>
      </div>
    </div>
  );
}
