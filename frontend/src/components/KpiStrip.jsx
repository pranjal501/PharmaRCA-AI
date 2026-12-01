import React from "react";
import { CheckCircle2, ClipboardCheck, ShieldAlert } from "lucide-react";

export default function KpiStrip({ rootCauses = [], evidenceGaps = [], capaActions = [] }) {
  const confirmedCauses = rootCauses.filter((c) => c.verified).length;
  const totalCauses = rootCauses.length;

  const resolvedGaps = evidenceGaps.filter((g) => g.resolved).length;
  const totalGaps = evidenceGaps.length;

  const approvedCapas = capaActions.filter((c) => c.approved).length;
  const totalCapas = capaActions.length;

  const items = [
    {
      label: "Root Causes Confirmed",
      value: `${confirmedCauses}/${totalCauses}`,
      icon: ShieldAlert,
      topBorder: "border-t-[#112031]",
      accent:
        totalCauses > 0 && confirmedCauses >= 1
          ? "text-[#0D9488] bg-teal-50 border-teal-200"
          : "text-[#F59E0B] bg-amber-50 border-amber-200",
    },
    {
      label: "Evidence Gaps Resolved",
      value: `${resolvedGaps}/${totalGaps}`,
      icon: ClipboardCheck,
      topBorder: "border-t-[#0EA5E9]",
      accent:
        totalGaps > 0 && resolvedGaps === totalGaps
          ? "text-[#0D9488] bg-teal-50 border-teal-200"
          : "text-[#0284C7] bg-sky-50 border-sky-200",
    },
    {
      label: "CAPAs Approved",
      value: `${approvedCapas}/${totalCapas}`,
      icon: CheckCircle2,
      topBorder: "border-t-[#0D9488]",
      accent:
        totalCapas > 0 && approvedCapas >= 1
          ? "text-[#0D9488] bg-teal-50 border-teal-200"
          : "text-[#112031] bg-slate-100 border-slate-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`flex items-center justify-between rounded-xl border border-[#E2E8F0] border-t-2 ${item.topBorder} bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(17,32,49,0.04)]`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-[#112031]">
                {item.value}
              </p>
            </div>
            <div className={`rounded-lg border p-2 ${item.accent}`}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
