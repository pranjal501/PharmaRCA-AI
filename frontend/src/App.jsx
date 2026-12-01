import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  GitBranch,
  Info,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { apiClient } from "./api/client";
import {
  loadCurrentUser,
  logoutUser,
  openAuthModal,
} from "./store/authSlice";
import {
  analyzePdf,
  clearToast,
  deleteInvestigation,
  fetchInvestigations,
  loadInvestigation,
  resetInvestigation,
  saveInvestigation,
  showToast,
} from "./features/rca/rcaSlice";
import { FEATURED_SAMPLE_PDF, fetchSamplePdfFile } from "./utils/samplePdf";
import Navbar from "./components/Navbar";
import StudioToolbar from "./components/StudioToolbar";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import SourceDocumentModal from "./components/SourceDocumentModal";
import AuditTrailDrawer from "./components/AuditTrailDrawer";
import SavedInvestigationsDrawer from "./components/SavedInvestigationsDrawer";
import DeviationSummaryTab from "./components/tabs/DeviationSummaryTab";
import InvestigationAnalysisTab from "./components/tabs/InvestigationAnalysisTab";
import RootCausesTab from "./components/tabs/RootCausesTab";
import EvidenceGapsTab from "./components/tabs/EvidenceGapsTab";
import CapaTab from "./components/tabs/CapaTab";
import AiCopilotPanel from "./components/copilot/AiCopilotPanel";
import HomePage from "./pages/HomePage";

const TABS = [
  { id: "summary", label: "Deviation & Batch Summary", icon: FileText },
  { id: "analysis", label: "Investigation Analysis (5 Whys + 6M)", icon: GitBranch },
  { id: "causes", label: "Root Causes & Factors", icon: ShieldAlert },
  { id: "gaps", label: "Missing Evidence & GMP Gaps", icon: ClipboardCheck },
  { id: "capa", label: "CAPA Recommendations", icon: Wrench },
];

export default function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    activeInvestigationId,
    workflowStatus,
    currentRca,
    sourceDocument,
    auditTrail,
    savedList,
    isAnalyzing,
    isSaving,
    isLoadingList,
    toast,
  } = useSelector((state) => state.rca);

  const [currentView, setCurrentView] = useState(() =>
    window.location.pathname.toLowerCase().startsWith("/studio") ? "studio" : "home"
  );
  const [pendingScrollId, setPendingScrollId] = useState(null);
  const [activeTab, setActiveTab] = useState("summary");
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [externallyLoadedSample, setExternallyLoadedSample] = useState(null);
  const [healthInfo, setHealthInfo] = useState({
    online: true,
    dbBackend: "sqlite",
    model: "openai/gpt-oss-120b",
  });

  useEffect(() => {
    dispatch(loadCurrentUser());
    dispatch(fetchInvestigations());

    let cancelled = false;
    apiClient
      .get("/api/health")
      .then(({ data }) => {
        if (!data || cancelled) return;
        setHealthInfo({
          online: data.status === "ok",
          dbBackend: data.db_backend || "sqlite",
          model: data.model || "openai/gpt-oss-120b",
        });
      })
      .catch(() => {
        if (!cancelled) {
          setHealthInfo((prev) => ({ ...prev, online: false }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentView(
        window.location.pathname.toLowerCase().startsWith("/studio") ? "studio" : "home"
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (currentView === "home" && pendingScrollId) {
      const targetId = pendingScrollId;
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
        setPendingScrollId(null);
      }, 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [currentView, pendingScrollId]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(clearToast()), 4200);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  const scrollToSection = useCallback(
    (sectionId) => {
      if (currentView !== "home") {
        if (window.location.pathname !== "/") {
          window.history.pushState({ view: "home" }, "", `/#${sectionId}`);
        }
        setCurrentView("home");
        setPendingScrollId(sectionId);
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    },
    [currentView]
  );

  const openStudio = useCallback((targetTab) => {
    if (window.location.pathname !== "/studio") {
      window.history.pushState({ view: "studio" }, "", "/studio");
    }
    setCurrentView("studio");
    if (targetTab) {
      setActiveTab(targetTab);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleNewInvestigation = useCallback(() => {
    dispatch(resetInvestigation());
    setExternallyLoadedSample(null);
    openStudio("summary");
  }, [dispatch, openStudio]);

  const handleTrySamplePdf = useCallback(async () => {
    if (isAnalyzing || sampleLoading) return;
    setSampleLoading(true);
    try {
      const file = await fetchSamplePdfFile();
      setExternallyLoadedSample(file);
      dispatch(analyzePdf(file));
    } catch (err) {
      dispatch(
        showToast({
          type: "error",
          message: err.message || "Could not load sample PDF.",
        })
      );
    } finally {
      setSampleLoading(false);
    }
  }, [dispatch, isAnalyzing, sampleLoading]);

  const hasRcaData = Boolean(
    currentRca.summary.deviation_id ||
      currentRca.summary.api_product_name ||
      currentRca.five_whys.length > 0 ||
      currentRca.root_causes.length > 0
  );

  const tabCounts = {
    causes: currentRca.root_causes.length,
    gaps: currentRca.evidence_gaps.length,
    capa: currentRca.capa_actions.length,
  };

  const footerSystemStatus = {
    online: healthInfo.online,
    footerText: healthInfo.online
      ? `API Online • DB: ${healthInfo.dbBackend.toUpperCase()} • ${healthInfo.model}`
      : "API Offline • Local Preview Mode",
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar
        currentView={currentView}
        savedCount={savedList.length}
        user={user}
        onScrollToSection={scrollToSection}
        onOpenStudio={() => openStudio()}
        onOpenAuth={(mode) => dispatch(openAuthModal(mode))}
        onLogout={() => dispatch(logoutUser())}
      />

      <div className="flex flex-1 flex-col">
        {currentView === "home" && (
          <HomePage
            user={user}
            onOpenStudio={openStudio}
            onOpenAuth={(mode) => dispatch(openAuthModal(mode))}
          />
        )}

        {currentView === "studio" && (
          <div className="flex flex-1 flex-col">
            <StudioToolbar
              workflowStatus={workflowStatus}
              deviationId={currentRca.summary.deviation_id}
              savedCount={savedList.length}
              isSaving={isSaving}
              user={user}
              onNewInvestigation={handleNewInvestigation}
              onOpenAuditTrail={() => setAuditDrawerOpen(true)}
              onOpenSavedList={() => {
                dispatch(fetchInvestigations());
                setSavedDrawerOpen(true);
              }}
              onSaveInvestigation={() => dispatch(saveInvestigation())}
            />

            {/* Subtle Floating Quick-Try Sample PDF Banner when form is empty */}
            {!hasRcaData && !isAnalyzing && (
              <div className="mx-auto mt-4 w-full max-w-[1920px] px-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0EA5E9]/30 bg-gradient-to-r from-[#112031] via-[#16273B] to-[#112031] px-4 py-3 text-white shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 text-[#38BDF8]">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        New to the studio? Test live Groq AI extraction in one click
                      </p>
                      <p className="font-mono text-[11px] text-slate-300">
                        {FEATURED_SAMPLE_PDF.title} &bull; {FEATURED_SAMPLE_PDF.meta}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={sampleLoading || isAnalyzing}
                      onClick={handleTrySamplePdf}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0EA5E9] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {sampleLoading ? "Loading PDF..." : "Try Sample PDF (Auto-Analyze)"}
                    </button>
                    <a
                      href={FEATURED_SAMPLE_PDF.publicUrl}
                      download={FEATURED_SAMPLE_PDF.filename}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E334D] bg-[#0B1522] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#0EA5E9]/60 hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                      Download PDF
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Split-Pane Workspace: Left 68% RCA Record / Right 32% AI Co-Pilot */}
            <main className="mx-auto grid w-full max-w-[1920px] flex-1 grid-cols-1 gap-5 p-5 lg:grid-cols-[68fr_32fr]">
              <section className="flex min-w-0 flex-col">
                <nav
                  className="mb-4 flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-[0_1px_2px_rgba(17,32,49,0.04)]"
                  aria-label="RCA Investigation Tabs"
                >
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    const count = tabCounts[tab.id];
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border-b-2 px-3 py-2 text-xs font-semibold transition ${
                          isActive
                            ? "border-[#0EA5E9] bg-[#112031] text-white shadow-sm"
                            : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 ${
                            isActive ? "text-[#0EA5E9]" : "text-slate-400"
                          }`}
                        />
                        <span>{tab.label}</span>
                        {typeof count === "number" && count > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                              isActive
                                ? "bg-[#0EA5E9]/20 text-[#38BDF8]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="flex-1">
                  {activeTab === "summary" && <DeviationSummaryTab />}
                  {activeTab === "analysis" && <InvestigationAnalysisTab />}
                  {activeTab === "causes" && <RootCausesTab />}
                  {activeTab === "gaps" && <EvidenceGapsTab />}
                  {activeTab === "capa" && <CapaTab />}
                </div>
              </section>

              <section className="min-w-0">
                <div className="lg:sticky lg:top-[76px]">
                  <AiCopilotPanel
                    onOpenSourceModal={() => setSourceModalOpen(true)}
                    externalPdfFile={externallyLoadedSample}
                    onTrySamplePdf={handleTrySamplePdf}
                    sampleLoading={sampleLoading}
                  />
                </div>
              </section>
            </main>
          </div>
        )}
      </div>

      <Footer
        onScrollToSection={scrollToSection}
        onOpenStudio={openStudio}
        systemStatus={footerSystemStatus}
      />

      <AuthModal />

      <SourceDocumentModal
        isOpen={sourceModalOpen}
        onClose={() => setSourceModalOpen(false)}
        sourceDocument={sourceDocument}
      />

      <AuditTrailDrawer
        isOpen={auditDrawerOpen}
        onClose={() => setAuditDrawerOpen(false)}
        auditTrail={auditTrail}
      />

      <SavedInvestigationsDrawer
        isOpen={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedList={savedList}
        activeId={activeInvestigationId}
        isLoading={isLoadingList}
        onLoad={(id) => {
          dispatch(loadInvestigation(id));
          openStudio();
        }}
        onDelete={(id) => dispatch(deleteInvestigation(id))}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs font-medium shadow-lg">
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          ) : toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
          )}
          <span className="text-slate-800">{toast.message}</span>
          <button
            type="button"
            onClick={() => dispatch(clearToast())}
            className="ml-2 rounded p-0.5 text-slate-400 hover:text-slate-700"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
