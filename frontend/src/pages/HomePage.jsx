import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

const FAQS = [
  {
    q: "What data formats can the AI RCA module ingest?",
    a: "The AI Investigation Co-Pilot accepts multi-page cGMP deviation and OOS PDF reports (parsed deterministically via pypdf), unstructured SCADA/BMR excursion text logs, and QA escalation email threads (From, Subject, Body).",
  },
  {
    q: "How does it prevent unverified AI hallucinations in cGMP environments?",
    a: "Every AI-extracted hypothesis carries an amber AI Suggested — Unverified status pill and verbatim evidence quote from the source record. Fields show AI Extracted badges that immediately flip to QA Edited on manual change, and investigations cannot reach QA Verified & Closed without explicit human sign-off.",
  },
  {
    q: "Which investigation methodologies are supported?",
    a: "AIVOA QMS enforces dual-methodology root cause investigation aligned with ICH Q7 & Q9: an evidence-anchored 5 Whys causal chain paired with a real-time interactive 6M Ishikawa (Fishbone) diagram across Man, Machine, Material, Method, Measurement, and Environment.",
  },
  {
    q: "How are completed investigations stored and audited?",
    a: "Full RCA records, source documents, field-level AI/QA provenance arrays, user attributions, and chronological cGMP Audit Trail events persist to PostgreSQL (with automatic local SQLite fallback) via FastAPI and SQLAlchemy.",
  },
];

export default function HomePage({ user, onOpenStudio, onOpenAuth }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [contactForm, setContactForm] = useState({
    fullName: "",
    workEmail: "",
    company: "",
    role: "QA Lead",
    message: "",
  });
  const [contactErrors, setContactErrors] = useState({});
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!contactForm.fullName.trim()) errs.fullName = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.workEmail.trim())) {
      errs.workEmail = "Enter a valid work email.";
    }
    if (!contactForm.company.trim()) errs.company = "Company name is required.";
    if (contactForm.message.trim().length < 10) {
      errs.message = "Please describe your inquiry (at least 10 characters).";
    }
    if (Object.keys(errs).length > 0) {
      setContactErrors(errs);
      return;
    }
    setContactErrors({});
    setSubmittedTicket(`AIVOA-${Date.now().toString().slice(-6)}`);
  };

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. #platform — Dark Navy Hero Split Section */}
      <section
        id="platform"
        className="relative overflow-hidden border-b border-[#1E334D] bg-[#112031] text-white"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 25%, #0EA5E9 0%, transparent 45%), radial-gradient(circle at 82% 75%, #0D9488 0%, transparent 40%)",
          }}
        />

        <div className="relative mx-auto grid max-w-[1920px] grid-cols-1 items-center gap-12 px-5 py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#FFDBB0]/15 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-[#FFDBB0]">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              AI AGENT FOR cGMP ROOT CAUSE ANALYSIS
            </span>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Eliminate manual deviation analysis.{" "}
              <span className="text-[#0EA5E9]">
                Pinpoint API root causes faster.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              Automatically extract batch excursions, OOS laboratory chromatograms, and shift handover emails into structured 5 Whys, interactive 6M Fishbone diagrams, and QA-verified CAPA plans aligned with ICH Q7 standards.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenStudio("summary")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0EA5E9] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-950/40 transition hover:bg-[#0284C7]"
              >
                Launch RCA Studio
                <ArrowRight className="h-4 w-4" />
              </button>

              {!user ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth("signup")}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1E334D] bg-[#0B1522]/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-[#0EA5E9]/60 hover:bg-[#0B1522]"
                >
                  <UserPlus className="h-4 w-4 text-[#0EA5E9]" />
                  Create Free QA Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenStudio("analysis")}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1E334D] bg-[#0B1522]/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-[#0EA5E9]/60"
                >
                  Explore 6M Fishbone Workbench
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                LangGraph 4-Node Extraction
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                21 CFR Part 11 Attributed Audit Trail
              </span>
            </div>
          </div>

          {/* Right: Custom Illustrated Multi-Layered SVG + Interactive Telemetry Pipeline */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#1E334D] bg-[#0B1522] p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#1E334D] pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9]" />
                  <span className="font-mono text-xs font-semibold text-slate-200">
                    AIVOA TELEMETRY PIPELINE // DEV-2026-084
                  </span>
                </div>
                <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FFDBB0]">
                  LANGGRAPH ACTIVE
                </span>
              </div>

              <svg
                viewBox="0 0 640 310"
                className="h-auto w-full"
                role="img"
                aria-label="Live Deviation to 5 Whys, 6M Fishbone, and QA Verified CAPA Pipeline"
              >
                <defs>
                  <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                </defs>

                {/* Connecting Pipeline Paths */}
                <path
                  d="M175 78 C215 78, 205 148, 245 148"
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <path
                  d="M175 220 C215 220, 205 162, 245 162"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <line
                  x1="425"
                  y1="155"
                  x2="465"
                  y2="155"
                  stroke="url(#pipeGrad)"
                  strokeWidth="2.5"
                />
                <polygon points="462,149 472,155 462,161" fill="#0D9488" />

                {/* Node 1: PDF / OOS Log Ingested */}
                <g>
                  <rect
                    x="14"
                    y="32"
                    width="162"
                    height="92"
                    rx="10"
                    fill="#112031"
                    stroke="#0EA5E9"
                    strokeWidth="1.5"
                  />
                  <text x="28" y="56" fill="#0EA5E9" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    STAGE 01 • INTAKE
                  </text>
                  <text x="28" y="77" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    PDF/OOS Log Ingested
                  </text>
                  <text x="28" y="96" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    Batch #API-2026-084
                  </text>
                  <text x="28" y="112" fill="#38BDF8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                    MeOH: 4,250 ppm (OOS)
                  </text>
                </g>

                {/* Node 2: Impurity / Signal Correlated */}
                <g>
                  <rect
                    x="14"
                    y="174"
                    width="162"
                    height="92"
                    rx="10"
                    fill="#112031"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                  />
                  <text x="28" y="198" fill="#F59E0B" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    SIGNAL CORRELATION
                  </text>
                  <text x="28" y="219" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    RRT 1.34 Impurity Correlated
                  </text>
                  <text x="28" y="238" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    SCADA + GC-HS Logs
                  </text>
                  <text x="28" y="254" fill="#FFDBB0" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                    5 Whys + 6M Branches
                  </text>
                </g>

                {/* Center Node: VTD-04 Condenser Fault Pinpointed */}
                <g>
                  <rect
                    x="245"
                    y="92"
                    width="180"
                    height="126"
                    rx="12"
                    fill="#15283E"
                    stroke="#0EA5E9"
                    strokeWidth="2"
                  />
                  <rect
                    x="259"
                    y="106"
                    width="152"
                    height="22"
                    rx="11"
                    fill="#0EA5E9"
                    fillOpacity="0.18"
                  />
                  <text x="335" y="120" textAnchor="middle" fill="#38BDF8" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    AI ROOT CAUSE • 94% CONF
                  </text>
                  <text x="260" y="149" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    VTD-04 Condenser Fault
                  </text>
                  <text x="260" y="166" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    Pinpointed
                  </text>
                  <text x="260" y="187" fill="#CBD5E1" fontSize="9.5" fontFamily="Inter, sans-serif">
                    PT-VTD04-02 fouled seal +
                  </text>
                  <text x="260" y="201" fill="#CBD5E1" fontSize="9.5" fontFamily="Inter, sans-serif">
                    brine valve V-409 @ 40%
                  </text>
                </g>

                {/* Right Node: QA Sign-Off Ready */}
                <g>
                  <rect
                    x="472"
                    y="92"
                    width="154"
                    height="126"
                    rx="12"
                    fill="#0D9488"
                    fillOpacity="0.16"
                    stroke="#0D9488"
                    strokeWidth="2"
                  />
                  <text x="486" y="118" fill="#2DD4BF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    HUMAN-IN-THE-LOOP
                  </text>
                  <text x="486" y="142" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    QA Sign-Off
                  </text>
                  <text x="486" y="159" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
                    Ready
                  </text>
                  <rect x="486" y="175" width="124" height="26" rx="6" fill="#0D9488" />
                  <text x="548" y="192" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
                    6 CAPAs Drafted
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-Column Core Impact Strip */}
      <section className="mx-auto max-w-[1920px] px-5 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Impact 1 */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect width="48" height="48" rx="12" fill="#E0F2FE" />
              <path d="M16 14H28L34 20V34H16V14Z" stroke="#0EA5E9" strokeWidth="2" strokeLinejoin="round" />
              <path d="M20 24H30M20 29H26" stroke="#112031" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h2 className="mt-4 font-display text-lg font-bold text-[#112031]">
              Immediately ID Impacts
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Map affected API batches, equipment trains, BMR references, and OOS analytical exceedances directly from raw PDFs, SCADA logs, and shift emails.
            </p>
          </div>

          {/* Impact 2 */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect width="48" height="48" rx="12" fill="#FEF3C7" />
              <circle cx="24" cy="24" r="10" stroke="#F59E0B" strokeWidth="2" />
              <circle cx="24" cy="24" r="4" fill="#112031" />
              <path d="M24 10V14M24 34V38M10 24H14M34 24H38" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h2 className="mt-4 font-display text-lg font-bold text-[#112031]">
              Pinpoint the Causes
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Correlate 5 Whys causal chains and 6M Ishikawa branches with confidence percentages and verbatim document evidence citations.
            </p>
          </div>

          {/* Impact 3 */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect width="48" height="48" rx="12" fill="#CCFBF1" />
              <path d="M16 24L21.5 29.5L33 18" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="11" y="11" width="26" height="26" rx="6" stroke="#112031" strokeWidth="1.5" strokeOpacity="0.25" />
            </svg>
            <h2 className="mt-4 font-display text-lg font-bold text-[#112031]">
              Action Detailed Conclusions
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Generate QA-verified Corrective and Preventive Actions (CAPA) with owner roles, target timelines, missing GMP record tracking, and immutable audit trails.
            </p>
          </div>
        </div>
      </section>

      {/* 3. #capabilities — Alternating Feature Rows with Technical Diagrams */}
      <section id="capabilities" className="border-y border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-[1920px] space-y-16 px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0EA5E9]">
              Platform Capabilities
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#112031] sm:text-3xl">
              Engineered for Complex API Manufacturing Investigations
            </h2>
          </div>

          {/* Row 1: Visual Left / Text Right */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 lg:col-span-6">
              <svg viewBox="0 0 540 230" className="h-auto w-full" aria-label="Multi-Source Forensics Diagram">
                <rect x="16" y="20" width="145" height="48" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="30" y="49" fill="#112031" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">Deviation PDF (pypdf)</text>

                <rect x="16" y="90" width="145" height="48" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="30" y="119" fill="#112031" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">QA Escalation Email</text>

                <rect x="16" y="160" width="145" height="48" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="30" y="189" fill="#112031" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">SCADA / BMR Logs</text>

                <path d="M161 44 L235 115 M161 114 L235 115 M161 184 L235 115" stroke="#0EA5E9" strokeWidth="2" strokeDasharray="4 3" />

                <rect x="235" y="45" width="285" height="140" rx="12" fill="#112031" stroke="#0EA5E9" strokeWidth="1.5" />
                <text x="255" y="75" fill="#0EA5E9" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  STRUCTURED cGMP RECORD
                </text>
                <rect x="255" y="92" width="110" height="22" rx="11" fill="#0EA5E9" fillOpacity="0.2" stroke="#0EA5E9" />
                <text x="310" y="107" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
                  AI Extracted
                </text>
                <text x="374" y="107" fill="#94A3B8" fontSize="12" fontFamily="Inter, sans-serif">→</text>
                <rect x="392" y="92" width="108" height="22" rx="11" fill="#0D9488" fillOpacity="0.25" stroke="#0D9488" />
                <text x="446" y="107" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
                  QA Edited
                </text>
                <text x="255" y="142" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                  Batch: API-2026-084 | Equip: VTD-04
                </text>
                <text x="255" y="162" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  1.2s cobalt highlight pulse on fill
                </text>
              </svg>
            </div>

            <div className="space-y-3 lg:col-span-6">
              <span className="font-mono text-xs font-bold text-[#0EA5E9]">
                01 // INTAKE &amp; EXTRACTION
              </span>
              <h3 className="font-display text-2xl font-bold text-[#112031]">
                Consolidate Multi-Source Forensics
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Ingest multi-page PDF reports, pasted batch excursion logs, or QA email escalations into one unified cGMP investigation record. Every AI-populated input is marked with an <span className="font-mono font-semibold text-[#0284C7]">AI Extracted</span> badge that switches to <span className="font-mono font-semibold text-[#0D9488]">QA Edited</span> the moment a reviewer modifies its text.
              </p>
            </div>
          </div>

          {/* Row 2: Text Left / Visual Right */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="order-2 space-y-3 lg:order-1 lg:col-span-6">
              <span className="font-mono text-xs font-bold text-[#0EA5E9]">
                02 // CAUSAL ANALYSIS
              </span>
              <h3 className="font-display text-2xl font-bold text-[#112031]">
                Interactive 6M Fishbone &amp; Causal Mapping
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Inspect sequential 5 Whys steps alongside a live custom SVG Ishikawa diagram spanning <strong>Man</strong>, <strong>Machine</strong>, <strong>Material</strong>, <strong>Method</strong>, <strong>Measurement</strong>, and <strong>Environment</strong>. Click any branch on the diagram to filter its factor cards, or edit factors to update SVG nodes in real time.
              </p>
            </div>

            <div className="order-1 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 lg:order-2 lg:col-span-6">
              <svg viewBox="0 0 540 230" className="h-auto w-full" aria-label="6M Fishbone Diagram Preview">
                <line x1="30" y1="115" x2="405" y2="115" stroke="#112031" strokeWidth="3" />
                <rect x="405" y="85" width="120" height="60" rx="8" fill="#112031" stroke="#0EA5E9" strokeWidth="2" />
                <text x="465" y="112" textAnchor="middle" fill="#0EA5E9" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">OOS EFFECT</text>
                <text x="465" y="130" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">RRT 1.34 Peak</text>

                {[
                  { x1: 95, y1: 30, x2: 145, y2: 115, label: "Man", color: "#64748B" },
                  { x1: 205, y1: 30, x2: 255, y2: 115, label: "Machine", color: "#0EA5E9" },
                  { x1: 315, y1: 30, x2: 365, y2: 115, label: "Material", color: "#F59E0B" },
                  { x1: 95, y1: 200, x2: 145, y2: 115, label: "Method", color: "#64748B" },
                  { x1: 205, y1: 200, x2: 255, y2: 115, label: "Measurement", color: "#64748B" },
                  { x1: 315, y1: 200, x2: 365, y2: 115, label: "Environment", color: "#0D9488" },
                ].map((bone) => (
                  <g key={bone.label}>
                    <line x1={bone.x1} y1={bone.y1} x2={bone.x2} y2={bone.y2} stroke={bone.color} strokeWidth="2.2" />
                    <rect
                      x={bone.x1 - 42}
                      y={bone.y1 < 115 ? 10 : 196}
                      width="84"
                      height="24"
                      rx="5"
                      fill={bone.color === "#0EA5E9" ? "#0EA5E9" : "#FFFFFF"}
                      stroke={bone.color}
                      strokeWidth="1.5"
                    />
                    <text
                      x={bone.x1}
                      y={bone.y1 < 115 ? 25 : 211}
                      textAnchor="middle"
                      fill={bone.color === "#0EA5E9" ? "#FFFFFF" : "#112031"}
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="Inter, sans-serif"
                    >
                      {bone.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Row 3: Visual Left / Text Right */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 lg:col-span-6">
              <svg viewBox="0 0 540 230" className="h-auto w-full" aria-label="Human-in-the-Loop QA Governance">
                <rect x="20" y="34" width="215" height="72" rx="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
                <text x="36" y="60" fill="#B45309" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  AI SUGGESTED — UNVERIFIED
                </text>
                <text x="36" y="82" fill="#112031" fontSize="11.5" fontWeight="600" fontFamily="Inter, sans-serif">
                  Primary Root Cause (92%)
                </text>

                <line x1="235" y1="70" x2="295" y2="70" stroke="#0D9488" strokeWidth="2" />
                <polygon points="292,65 302,70 292,75" fill="#0D9488" />

                <rect x="302" y="34" width="218" height="72" rx="10" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2" />
                <text x="318" y="60" fill="#0D9488" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  QA VERIFIED &amp; SIGNED
                </text>
                <text x="318" y="82" fill="#112031" fontSize="11.5" fontWeight="600" fontFamily="Inter, sans-serif">
                  Confirmed by QA Lead
                </text>

                <rect x="20" y="128" width="500" height="74" rx="10" fill="#112031" />
                <text x="38" y="154" fill="#0EA5E9" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  21 CFR PART 11 AUDIT TRAIL LOG
                </text>
                <text x="38" y="176" fill="#CBD5E1" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                  [Dr. Ananya Sharma • Principal QA Lead] Confirmed Cause &amp; Approved CAPA
                </text>
              </svg>
            </div>

            <div className="space-y-3 lg:col-span-6">
              <span className="font-mono text-xs font-bold text-[#0D9488]">
                03 // QA GOVERNANCE
              </span>
              <h3 className="font-display text-2xl font-bold text-[#112031]">
                Human-in-the-Loop QA Governance
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Built around the principle <strong>&ldquo;AI Suggests &mdash; QA Decides&rdquo;</strong>. Root causes remain <span className="font-semibold text-[#D97706]">AI Suggested — Unverified</span> and CAPAs remain pending until an authenticated QA reviewer verifies supporting evidence gaps and stamps the immutable audit trail.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Practitioner Endorsement & Interactive FAQ Accordion */}
      <section className="mx-auto max-w-[1920px] px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Endorsement Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#1E334D] bg-[#112031] p-7 text-white lg:col-span-5">
            <div>
              <Quote className="h-8 w-8 text-[#0EA5E9]" />
              <p className="mt-4 font-display text-lg font-semibold leading-relaxed text-slate-100">
                &ldquo;AIVOA QMS cut our initial Phase II OOS deviation triage from three days of manual BMR cross-referencing to under ten minutes—while keeping every 5 Whys step and CAPA strictly anchored to raw evidence for ICH Q7 audits.&rdquo;
              </p>
            </div>

            <div className="mt-6 border-t border-[#1E334D] pt-4">
              <p className="text-sm font-bold text-white">
                Senior Quality Assurance &amp; Validation Lead
              </p>
              <p className="font-mono text-xs text-[#0EA5E9]">
                cGMP Active Pharmaceutical Ingredient Operations
              </p>
            </div>
          </div>

          {/* Interactive 4-Question FAQ Accordion */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-[#112031]">
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Technical and regulatory answers for pharmaceutical QA &amp; CSV teams
            </p>

            <div className="mt-5 divide-y divide-slate-200">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span className="text-sm font-semibold text-[#112031]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? "rotate-180 text-[#0EA5E9]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. #about — About Us (Smooth Scroll Target) */}
      <section id="about" className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto grid max-w-[1920px] grid-cols-1 items-center gap-10 px-5 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-6">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0EA5E9]">
              About Us
            </span>
            <h2 className="font-display text-2xl font-bold text-[#112031] sm:text-3xl">
              Pharmaceutical Quality Engineering Meets Transparent AI
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              AIVOA QMS was designed to bridge the gap between high-velocity AI document analysis and the uncompromising traceability required by ICH Q7 and ICH Q9. Rather than treating deviations as generic tickets, our LangGraph engine understands vacuum drying mass transfer, crystallization impurity pathways, reactor thermal excursions, and OOS lab controls.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              Every QA action is authenticated via JWT sessions and stamped into a persistent, chronological audit trail alongside the original source evidence.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="font-mono text-3xl font-extrabold text-[#0EA5E9]">5x</p>
              <p className="mt-2 text-xs font-semibold text-[#112031]">
                Faster Investigation Triage
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Automated PDF/SCADA parsing to structured draft
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="font-mono text-3xl font-extrabold text-[#112031]">
                6M + 5W
              </p>
              <p className="mt-2 text-xs font-semibold text-[#112031]">
                Dual Methodology
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Connected 5 Whys + live 6M Fishbone SVG
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="font-mono text-3xl font-extrabold text-[#0D9488]">
                100%
              </p>
              <p className="mt-2 text-xs font-semibold text-[#112031]">
                QA Sign-Off Enforcement
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Zero automated closure without QA approval
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. #contact — Contact Us (Smooth Scroll Target) */}
      <section id="contact" className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16">
        <div className="mx-auto grid max-w-[1920px] grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0EA5E9]">
              Contact Us
            </span>
            <h2 className="font-display text-2xl font-bold text-[#112031] sm:text-3xl">
              Speak with Our Quality Engineering Team
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Request an enterprise pilot for your API manufacturing site, discuss Computer System Validation (CSV) documentation, or integrate with existing LIMS and eQMS systems.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488]" />
                <div>
                  <p className="text-xs font-bold text-[#112031]">
                    Regulatory &amp; CSV Compliance Desk
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-600">
                    quality-support@aivoa-qms.example
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0EA5E9]" />
                <div>
                  <p className="text-xs font-bold text-[#112031]">
                    Enterprise SLA Response
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Critical QA Escalations: &lt; 2h &bull; Demo &amp; Validation Inquiries: &lt; 1 Business Day
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
              {submittedTicket ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-[#0D9488]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#112031]">
                    Enterprise Request Submitted
                  </h3>
                  <p className="mt-1 font-mono text-xs font-semibold text-[#0EA5E9]">
                    Reference: {submittedTicket}
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-xs text-slate-600">
                    Thank you, {contactForm.fullName}. Our pharmaceutical quality engineering team will follow up at{" "}
                    <span className="font-mono text-slate-800">{contactForm.workEmail}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedTicket(null);
                      setContactForm({
                        fullName: "",
                        workEmail: "",
                        company: "",
                        role: "QA Lead",
                        message: "",
                      });
                    }}
                    className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={contactForm.fullName}
                        onChange={(e) =>
                          setContactForm((prev) => ({ ...prev, fullName: e.target.value }))
                        }
                        placeholder="Dr. Ananya Sharma"
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                      />
                      {contactErrors.fullName && (
                        <p className="mt-1 text-[11px] text-[#DC2626]">{contactErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="email"
                          value={contactForm.workEmail}
                          onChange={(e) =>
                            setContactForm((prev) => ({ ...prev, workEmail: e.target.value }))
                          }
                          placeholder="qa.lead@pharma.com"
                          className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 font-mono text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                        />
                      </div>
                      {contactErrors.workEmail && (
                        <p className="mt-1 text-[11px] text-[#DC2626]">{contactErrors.workEmail}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Company
                      </label>
                      <input
                        type="text"
                        value={contactForm.company}
                        onChange={(e) =>
                          setContactForm((prev) => ({ ...prev, company: e.target.value }))
                        }
                        placeholder="AIVOA Biopharma API"
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                      />
                      {contactErrors.company && (
                        <p className="mt-1 text-[11px] text-[#DC2626]">{contactErrors.company}</p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Role
                      </label>
                      <select
                        value={contactForm.role}
                        onChange={(e) =>
                          setContactForm((prev) => ({ ...prev, role: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                      >
                        <option value="QA Lead">QA Lead</option>
                        <option value="QC Analytical Chemist">QC Analytical Chemist</option>
                        <option value="Process Engineer">Process Engineer</option>
                        <option value="Compliance Officer">Compliance Officer</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder="Tell us about your API manufacturing deviation workflows..."
                      className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                    />
                    {contactErrors.message && (
                      <p className="mt-1 text-[11px] text-[#DC2626]">{contactErrors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Enterprise Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
