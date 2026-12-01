import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FileUp,
  Loader2,
  Mail,
  Send,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  analyzePdf,
  analyzeText,
  clearError,
  refineRca,
  setAnalysisStep,
  updateSourceDocument,
} from "../../features/rca/rcaSlice";
import { apiUrl } from "../../api/client";
import { SAMPLE_SCENARIOS } from "../../features/rca/sampleScenarios";
import { FEATURED_SAMPLE_PDF } from "../../utils/samplePdf";

const LANGGRAPH_STEPS = [
  { step: 1, label: "1. Parsing Deviation & Batch Context" },
  { step: 2, label: "2. Building 5 Whys & 6M Fishbone" },
  { step: 3, label: "3. Evaluating Root Causes & GMP Gaps" },
  { step: 4, label: "4. Drafting CAPA Plan" },
];

const REFINEMENT_CHIPS = [
  "Deepen Why #3 around equipment parameters",
  "Add preventive CAPA for operator SOP retraining",
  "Check for missing QC calibration records",
];

export default function AiCopilotPanel({
  onOpenSourceModal,
  externalPdfFile,
  onTrySamplePdf,
  sampleLoading,
}) {
  const dispatch = useDispatch();
  const {
    sourceDocument,
    isAnalyzing,
    analysisStep,
    executionTelemetry,
    isRefining,
    refinementHistory,
    currentRca,
    error,
  } = useSelector((state) => state.rca);

  const [intakeMode, setIntakeMode] = useState("pdf");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState("");
  const [textInput, setTextInput] = useState("");
  const [emailFrom, setEmailFrom] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [refineInput, setRefineInput] = useState("");

  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (externalPdfFile) {
      setSelectedFile(externalPdfFile);
      setIntakeMode("pdf");
    }
  }, [externalPdfFile]);

  useEffect(() => {
    if (!isAnalyzing) return;
    const timers = [
      setTimeout(() => dispatch(setAnalysisStep(2)), 1500),
      setTimeout(() => dispatch(setAnalysisStep(3)), 3200),
      setTimeout(() => dispatch(setAnalysisStep(4)), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isAnalyzing, dispatch]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [refinementHistory]);

  const handleScenarioChange = (e) => {
    const scenarioId = e.target.value;
    setSelectedScenarioId(scenarioId);
    const scenario = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;

    if (scenario.intakeMode === "email") {
      setIntakeMode("email");
      setEmailFrom(scenario.emailFrom);
      setEmailSubject(scenario.emailSubject);
      setEmailBody(scenario.text);
      dispatch(
        updateSourceDocument({
          intake_mode: "email",
          email_from: scenario.emailFrom,
          email_subject: scenario.emailSubject,
          raw_text: scenario.text,
          filename: null,
          page_count: null,
        })
      );
    } else {
      setIntakeMode("text");
      setTextInput(scenario.text);
      dispatch(
        updateSourceDocument({
          intake_mode: "text",
          raw_text: scenario.text,
          filename: null,
          page_count: null,
        })
      );
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) return;
    setSelectedFile(file);
    setIntakeMode("pdf");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) handleFileSelect(dropped);
  };

  const canAnalyze = () => {
    if (isAnalyzing) return false;
    if (intakeMode === "pdf") return Boolean(selectedFile);
    if (intakeMode === "text") return textInput.trim().length >= 20;
    return emailBody.trim().length >= 20;
  };

  const handleAnalyze = () => {
    if (!canAnalyze()) return;
    if (intakeMode === "pdf" && selectedFile) {
      dispatch(analyzePdf(selectedFile));
      return;
    }
    if (intakeMode === "email") {
      dispatch(
        analyzeText({
          intake_mode: "email",
          raw_text: emailBody,
          email_from: emailFrom,
          email_subject: emailSubject,
        })
      );
      return;
    }
    dispatch(
      analyzeText({
        intake_mode: "text",
        raw_text: textInput,
      })
    );
  };

  const handleSendRefine = (instructionText) => {
    const query = (instructionText ?? refineInput).trim();
    if (!query || isRefining) return;
    dispatch(refineRca({ instruction: query }));
    if (!instructionText) {
      setRefineInput("");
    }
  };

  const hasRcaData = Boolean(
    currentRca.summary.deviation_id ||
      currentRca.five_whys.length > 0 ||
      currentRca.root_causes.length > 0
  );

  const selectedScenarioObj = SAMPLE_SCENARIOS.find(
    (s) => s.id === selectedScenarioId
  );

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_2px_8px_rgba(17,32,49,0.06)]">
      {/* Dark Navy Co-Pilot Header Band */}
      <div className="flex items-center justify-between border-b border-[#1E334D] bg-[#112031] px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 text-[#38BDF8]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-white">
              AI Investigation Co-Pilot
            </h2>
            <p className="font-mono text-[10.5px] text-slate-300">
              LangGraph + Groq AI &bull; ICH Q7 Extraction
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSourceModal}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#1E334D] bg-[#0B1522] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#0EA5E9]/60 hover:text-white"
        >
          <Eye className="h-3.5 w-3.5 text-[#0EA5E9]" />
          View Source Document
        </button>
      </div>

      {/* Intake & Controls */}
      <div className="space-y-3.5 border-b border-slate-200 p-4">
        {/* Readable API Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <div>
                <p className="font-semibold text-rose-900">AI Workflow Error</p>
                <p className="mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(clearError())}
              className="rounded p-0.5 text-rose-500 hover:bg-rose-100 hover:text-rose-800"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Featured Sample cGMP Deviation PDF Card */}
        <div className="rounded-xl border border-[#0EA5E9]/30 bg-gradient-to-br from-sky-50/80 via-white to-teal-50/40 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#112031] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#38BDF8]">
                SAMPLE cGMP DEVIATION PDF
              </span>
              <p className="mt-1.5 truncate font-mono text-xs font-semibold text-[#112031]">
                {FEATURED_SAMPLE_PDF.title}
              </p>
              <p className="text-[11px] text-slate-600">
                {FEATURED_SAMPLE_PDF.meta}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isAnalyzing || sampleLoading}
              onClick={onTrySamplePdf}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0EA5E9] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sampleLoading || isAnalyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Try Sample PDF (Auto-Analyze)
            </button>

            <a
              href={FEATURED_SAMPLE_PDF.publicUrl}
              download={FEATURED_SAMPLE_PDF.filename}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#112031] transition hover:border-[#0EA5E9] hover:text-[#0284C7]"
            >
              <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Download PDF
            </a>
          </div>
        </div>

        {/* Sample Scenarios Selector */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Or Load Text / Email Scenario
            </label>
            {selectedScenarioObj && (
              <a
                href={apiUrl(`/api/rca/sample-pdfs/${selectedScenarioObj.pdfFilename}`)}
                download
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0284C7] hover:underline"
              >
                <Download className="h-3 w-3" />
                Download PDF
              </a>
            )}
          </div>
          <select
            value={selectedScenarioId}
            onChange={handleScenarioChange}
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-800 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          >
            <option value="">Select an API manufacturing incident...</option>
            {SAMPLE_SCENARIOS.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.label}
              </option>
            ))}
          </select>
        </div>

        {/* 3 Active Intake Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-[#F8FAFC] p-1 text-xs font-medium">
          {[
            { id: "pdf", label: "Upload PDF", icon: FileUp },
            { id: "text", label: "Paste Text", icon: FileText },
            { id: "email", label: "Paste Email", icon: Mail },
          ].map((mode) => {
            const Icon = mode.icon;
            const active = intakeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setIntakeMode(mode.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 transition ${
                  active
                    ? "bg-[#112031] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-[#0EA5E9]" : ""}`} />
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Mode 1: Upload PDF */}
        {intakeMode === "pdf" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition ${
              isDragging
                ? "border-[#0EA5E9] bg-sky-50/70"
                : "border-slate-300 bg-[#F8FAFC] hover:border-[#0EA5E9] hover:bg-sky-50/30"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            <UploadCloud className="mx-auto h-6 w-6 text-[#0EA5E9]" />
            {selectedFile ? (
              <div className="mt-1.5 space-y-0.5">
                <p className="font-mono text-xs font-semibold text-slate-900">
                  {selectedFile.name}
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                  {sourceDocument?.filename === selectedFile.name &&
                  sourceDocument?.page_count
                    ? ` • ${sourceDocument.page_count} pages parsed`
                    : " • Ready for extraction"}
                </p>
              </div>
            ) : (
              <div className="mt-1.5">
                <p className="text-xs font-semibold text-slate-800">
                  Drop cGMP Deviation PDF here or click to browse
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Upload any multi-page OOS or deviation PDF report
                </p>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Paste Text */}
        {intakeMode === "text" && (
          <textarea
            rows={6}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste batch deviation notes, SCADA excursion log, or OOS Lab Investigation summary (min 20 chars)..."
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 font-mono text-xs leading-relaxed text-slate-800 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
        )}

        {/* Mode 3: Paste Email */}
        {intakeMode === "email" && (
          <div className="space-y-2">
            <input
              type="text"
              value={emailFrom}
              onChange={(e) => setEmailFrom(e.target.value)}
              placeholder="From: qc.manager@pharma.com"
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Subject: Critical OOS Notification - Batch #..."
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-800 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
            <textarea
              rows={5}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              placeholder="Paste email body describing the API deviation..."
              className="w-full rounded-md border border-slate-200 bg-[#F8FAFC] p-2.5 text-xs leading-relaxed text-slate-800 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {/* Primary Analyze CTA */}
        <button
          type="button"
          disabled={!canAnalyze()}
          onClick={handleAnalyze}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Running LangGraph Pipeline...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Analyze &amp; Auto-Populate RCA
            </>
          )}
        </button>

        {/* Dark-Navy 4-Step LangGraph Execution Tracker */}
        {(isAnalyzing || executionTelemetry.length > 0) && (
          <div className="rounded-xl border border-[#1E334D] bg-[#0B1522] p-3.5 text-white">
            <p className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0EA5E9]">
              LangGraph Execution Pipeline
            </p>
            <div className="space-y-2">
              {LANGGRAPH_STEPS.map((item) => {
                const telemetry = executionTelemetry.find(
                  (t) => t.step === item.step
                );
                const isDone =
                  Boolean(telemetry) || (!isAnalyzing && analysisStep >= item.step);
                const isRunning = isAnalyzing && analysisStep === item.step;

                return (
                  <div
                    key={item.step}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                      ) : isRunning ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0EA5E9]" />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#1E334D]" />
                      )}
                      <span
                        className={
                          isDone
                            ? "font-medium text-slate-100"
                            : isRunning
                            ? "font-semibold text-[#38BDF8]"
                            : "text-slate-500"
                        }
                      >
                        {item.label}
                      </span>
                    </div>
                    {telemetry && (
                      <span className="font-mono text-[10px] text-[#0D9488]">
                        {(telemetry.duration_ms / 1000).toFixed(2)}s
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Interactive AI Refinement Assistant */}
      <div className="flex min-h-[250px] flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-xs font-bold text-[#112031]">
            Interactive AI Refinement Assistant
          </h3>
          <span className="font-mono text-[10px] text-slate-400">
            /api/rca/refine
          </span>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {REFINEMENT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={!hasRcaData || isRefining}
              onClick={() => handleSendRefine(chip)}
              className="rounded-full border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-left text-[11px] font-medium text-slate-700 transition hover:border-[#0EA5E9] hover:bg-sky-50 hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Refinement Chat Log */}
        <div className="mb-3 flex-1 space-y-2.5 overflow-y-auto rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
          {refinementHistory.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-xs text-slate-400">
              {hasRcaData
                ? "Ask the AI Co-Pilot to deepen a Why step, expand Fishbone factors, check GMP gaps, or add targeted CAPAs."
                : "Populate an RCA investigation above to unlock iterative AI refinement."}
            </div>
          ) : (
            refinementHistory.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "ml-6 bg-[#112031] text-white"
                    : msg.isError
                    ? "mr-4 border border-rose-200 bg-rose-50 text-rose-700"
                    : "mr-4 border border-slate-200 bg-white text-slate-800"
                }`}
              >
                <p>{msg.content}</p>
                {msg.updatedFields?.length > 0 && (
                  <p className="mt-1 font-mono text-[10px] text-[#0284C7]">
                    Updated: {msg.updatedFields.join(", ")}
                  </p>
                )}
              </div>
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Command Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendRefine();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            disabled={!hasRcaData || isRefining}
            placeholder={
              hasRcaData
                ? "Instruct AI Co-Pilot to refine any RCA section..."
                : "Populate RCA first..."
            }
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!hasRcaData || isRefining || !refineInput.trim()}
            className="inline-flex items-center justify-center rounded-lg bg-[#112031] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0EA5E9] disabled:cursor-not-allowed disabled:bg-slate-300"
            aria-label="Send refinement instruction"
          >
            {isRefining ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </aside>
  );
}
