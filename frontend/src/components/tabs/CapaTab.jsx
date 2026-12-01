import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, Plus, ShieldCheck, Trash2, Wrench } from "lucide-react";
import {
  addCapaAction,
  removeCapaAction,
  toggleCapaApproved,
  updateCapaAction,
} from "../../features/rca/rcaSlice";
import { FieldBadge, PulseCard } from "../FieldBadge";

const OWNER_ROLES = [
  "QA Lead",
  "Process Engineering",
  "Production Supervisor",
  "QC Lab Manager",
];

export default function CapaTab() {
  const dispatch = useDispatch();
  const { currentRca, aiExtractedFields, qaEditedFields, pulseNonce } = useSelector(
    (state) => state.rca
  );

  const corrective = currentRca.capa_actions.filter(
    (c) => c.action_type === "corrective"
  );
  const preventive = currentRca.capa_actions.filter(
    (c) => c.action_type === "preventive"
  );

  const renderColumn = (title, subtitle, icon, actionType, items) => {
    const Icon = icon;
    return (
      <div className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              <p className="text-[11px] text-slate-500">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(addCapaAction({ action_type: actionType }))}
            className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
          >
            <Plus className="h-3.5 w-3.5" />
            + Add Action
          </button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
            No {actionType} actions drafted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((capa) => {
              const fieldKey = `capa_actions.${capa.id}`;
              return (
                <PulseCard
                  key={capa.id}
                  fieldKey={fieldKey}
                  aiExtractedFields={aiExtractedFields}
                  pulseNonce={pulseNonce}
                  className={`rounded-lg border p-3.5 transition ${
                    capa.approved
                      ? "border-emerald-300 bg-emerald-50/15"
                      : "border-slate-200 bg-[#F8FAFC]"
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          capa.approved
                            ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                            : "border-amber-200 bg-amber-50 text-[#D97706]"
                        }`}
                      >
                        {capa.approved ? "QA Approved" : "Pending QA Approval"}
                      </span>
                      <FieldBadge
                        fieldKey={fieldKey}
                        aiExtractedFields={aiExtractedFields}
                        qaEditedFields={qaEditedFields}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(removeCapaAction(capa.id))}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove CAPA"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={capa.title}
                    onChange={(e) =>
                      dispatch(
                        updateCapaAction({
                          id: capa.id,
                          field: "title",
                          value: e.target.value,
                        })
                      )
                    }
                    placeholder="CAPA Action Title..."
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#2563EB] focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    value={capa.rationale}
                    onChange={(e) =>
                      dispatch(
                        updateCapaAction({
                          id: capa.id,
                          field: "rationale",
                          value: e.target.value,
                        })
                      )
                    }
                    placeholder="Technical rationale and execution scope..."
                    className="mt-2 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs leading-relaxed text-slate-700 focus:border-[#2563EB] focus:outline-none"
                  />

                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Owner Role
                      </label>
                      <select
                        value={capa.owner_role}
                        onChange={(e) =>
                          dispatch(
                            updateCapaAction({
                              id: capa.id,
                              field: "owner_role",
                              value: e.target.value,
                            })
                          )
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none"
                      >
                        {OWNER_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Target Timeline
                      </label>
                      <input
                        type="text"
                        value={capa.target_timeline}
                        onChange={(e) =>
                          dispatch(
                            updateCapaAction({
                              id: capa.id,
                              field: "target_timeline",
                              value: e.target.value,
                            })
                          )
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end border-t border-slate-200/70 pt-2.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={capa.approved}
                      onClick={() => dispatch(toggleCapaApproved(capa.id))}
                      className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                        capa.approved
                          ? "border-emerald-600 bg-[#059669] text-white hover:bg-emerald-700"
                          : "border-slate-300 bg-white text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                          capa.approved ? "bg-emerald-800/60" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                            capa.approved ? "translate-x-3" : "translate-x-0"
                          }`}
                        />
                      </span>
                      {capa.approved ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          QA Approved
                        </>
                      ) : (
                        "QA Approve CAPA"
                      )}
                    </button>
                  </div>
                </PulseCard>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {renderColumn(
        "Corrective Actions",
        "Immediate batch quarantine, equipment repair & containment",
        Wrench,
        "corrective",
        corrective
      )}
      {renderColumn(
        "Preventive Actions",
        "Systemic SOP, engineering interlock & training controls",
        ShieldCheck,
        "preventive",
        preventive
      )}
    </div>
  );
}
