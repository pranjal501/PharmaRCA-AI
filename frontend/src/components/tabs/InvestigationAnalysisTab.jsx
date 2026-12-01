import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  GitBranch,
  Layers,
  Plus,
  Quote,
  Trash2,
} from "lucide-react";
import {
  addFishboneFactor,
  addWhyStep,
  removeFishboneFactor,
  removeWhyStep,
  updateFishboneFactor,
  updateWhyStep,
} from "../../features/rca/rcaSlice";
import { FieldBadge, PulseCard } from "../FieldBadge";
import FishboneSvg, { FISHBONE_BRANCHES } from "./FishboneSvg";

export default function InvestigationAnalysisTab() {
  const dispatch = useDispatch();
  const { currentRca, aiExtractedFields, qaEditedFields, pulseNonce } = useSelector(
    (state) => state.rca
  );
  const [subView, setSubView] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [newFactorDrafts, setNewFactorDrafts] = useState({});

  const handleAddFactor = (category) => {
    const draft = (newFactorDrafts[category] || "").trim();
    if (!draft) return;
    dispatch(addFishboneFactor({ category, description: draft }));
    setNewFactorDrafts((prev) => ({ ...prev, [category]: "" }));
  };

  const displayedCategories = selectedCategory
    ? FISHBONE_BRANCHES.filter((b) => b.key === selectedCategory)
    : FISHBONE_BRANCHES;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Causal Investigation Methodology
          </h2>
          <p className="text-xs text-slate-500">
            5 Whys root causal chain paired with interactive ICH Q7 6M Ishikawa analysis
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs font-medium">
          {[
            { id: "all", label: "All Views" },
            { id: "whys", label: "5 Whys Causal Chain" },
            { id: "fishbone", label: "6M Fishbone Diagram" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSubView(opt.id)}
              className={`rounded-md px-3 py-1.5 transition ${
                subView === opt.id
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-view A: 5 Whys Causal Chain */}
      {(subView === "all" || subView === "whys") && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#2563EB]" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Sub-view A &mdash; 5 Whys Causal Chain
                </h3>
                <p className="text-xs text-slate-500">
                  Sequential cause-and-effect interrogation anchored to source evidence
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(addWhyStep())}
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-blue-100"
            >
              <Plus className="h-3.5 w-3.5" />
              + Add Why Step
            </button>
          </div>

          {currentRca.five_whys.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
              No 5 Whys steps yet. Run AI extraction from the right pane or click{" "}
              <span className="font-semibold text-slate-700">+ Add Why Step</span>.
            </div>
          ) : (
            <div className="space-y-3">
              {currentRca.five_whys.map((step, index) => {
                const fieldKey = `five_whys.${step.id}`;
                return (
                  <div key={step.id} className="relative">
                    {index < currentRca.five_whys.length - 1 && (
                      <div
                        className="absolute left-5 top-10 -bottom-3 w-0.5 bg-blue-200"
                        aria-hidden="true"
                      />
                    )}
                    <PulseCard
                      fieldKey={fieldKey}
                      aiExtractedFields={aiExtractedFields}
                      pulseNonce={pulseNonce}
                      className="relative flex gap-3.5 rounded-lg border border-[#E2E8F0] bg-white p-4"
                    >
                      <div className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 font-mono text-xs font-bold text-[#2563EB]">
                        W{step.step_number}
                      </div>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <input
                            type="text"
                            value={step.question}
                            onChange={(e) =>
                              dispatch(
                                updateWhyStep({
                                  id: step.id,
                                  field: "question",
                                  value: e.target.value,
                                })
                              )
                            }
                            placeholder={`Why ${step.step_number} diagnostic question...`}
                            className="min-w-[240px] flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-semibold text-slate-900 hover:border-slate-200 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <FieldBadge
                              fieldKey={fieldKey}
                              aiExtractedFields={aiExtractedFields}
                              qaEditedFields={qaEditedFields}
                            />
                            <button
                              type="button"
                              onClick={() => dispatch(removeWhyStep(step.id))}
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title="Remove Why step"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={step.finding}
                          onChange={(e) =>
                            dispatch(
                              updateWhyStep({
                                id: step.id,
                                field: "finding",
                                value: e.target.value,
                              })
                            )
                          }
                          placeholder="Enter specific technical finding..."
                          className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                        />

                        <div className="flex items-start gap-2 rounded-md border border-slate-200/80 bg-slate-50 px-3 py-2">
                          <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                          <input
                            type="text"
                            value={step.evidence_snippet}
                            onChange={(e) =>
                              dispatch(
                                updateWhyStep({
                                  id: step.id,
                                  field: "evidence_snippet",
                                  value: e.target.value,
                                })
                              )
                            }
                            placeholder="Quoted evidence snippet from source log..."
                            className="w-full bg-transparent font-mono text-[11px] text-slate-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </PulseCard>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Sub-view B: Interactive 6M Fishbone (Ishikawa) Diagram */}
      {(subView === "all" || subView === "fishbone") && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#2563EB]" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Sub-view B &mdash; Interactive 6M Fishbone (Ishikawa) Diagram
                </h3>
                <p className="text-xs text-slate-500">
                  Click any branch in the SVG diagram to filter its factor card; edits below sync live to the diagram
                </p>
              </div>
            </div>

            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-blue-100"
              >
                Show All 6M Categories ({selectedCategory} filtered)
              </button>
            )}
          </div>

          <FishboneSvg
            fishbone={currentRca.fishbone}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            deviationId={currentRca.summary.deviation_id}
            oosResult={currentRca.summary.oos_oot_result}
          />

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayedCategories.map((branch) => {
              const factors = currentRca.fishbone?.[branch.key] || [];
              const isHighlighted = selectedCategory === branch.key;
              return (
                <div
                  key={branch.key}
                  className={`flex flex-col rounded-lg border p-3.5 transition ${
                    isHighlighted
                      ? "border-[#2563EB] bg-blue-50/20 ring-2 ring-blue-100"
                      : "border-[#E2E8F0] bg-[#F8FAFC]"
                  }`}
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategory(isHighlighted ? null : branch.key)
                      }
                      className="text-left text-xs font-semibold text-slate-900 hover:text-[#2563EB]"
                    >
                      {branch.label}
                    </button>
                    <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {factors.length}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2">
                    {factors.map((factor) => {
                      const fKey = `fishbone.${branch.key}.${factor.id}`;
                      return (
                        <PulseCard
                          key={factor.id}
                          fieldKey={fKey}
                          aiExtractedFields={aiExtractedFields}
                          pulseNonce={pulseNonce}
                          className="rounded-md border border-slate-200 bg-white p-2"
                        >
                          <div className="mb-1 flex items-center justify-between gap-1">
                            <FieldBadge
                              fieldKey={fKey}
                              aiExtractedFields={aiExtractedFields}
                              qaEditedFields={qaEditedFields}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  removeFishboneFactor({
                                    category: branch.key,
                                    id: factor.id,
                                  })
                                )
                              }
                              className="ml-auto rounded p-0.5 text-slate-400 hover:text-rose-600"
                              title="Remove factor"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={factor.description}
                            onChange={(e) =>
                              dispatch(
                                updateFishboneFactor({
                                  category: branch.key,
                                  id: factor.id,
                                  description: e.target.value,
                                })
                              )
                            }
                            className="w-full rounded border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-xs text-slate-800 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                          />
                        </PulseCard>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 flex gap-1.5">
                    <input
                      type="text"
                      value={newFactorDrafts[branch.key] || ""}
                      onChange={(e) =>
                        setNewFactorDrafts((prev) => ({
                          ...prev,
                          [branch.key]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddFactor(branch.key);
                        }
                      }}
                      placeholder={`Add ${branch.key} factor...`}
                      className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddFactor(branch.key)}
                      className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-[#2563EB]"
                      title="Add factor"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
