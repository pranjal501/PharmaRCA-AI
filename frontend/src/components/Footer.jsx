import React from "react";
import { Mail, ShieldCheck } from "lucide-react";

export default function Footer({ onScrollToSection, onOpenStudio, systemStatus }) {
  return (
    <footer className="border-t border-[#1E334D] bg-[#0B1522] text-slate-300">
      <div className="mx-auto max-w-[1920px] px-5 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Monogram */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <svg
                width="30"
                height="30"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="1"
                  y="1"
                  width="34"
                  height="34"
                  rx="8"
                  fill="#112031"
                  stroke="#1E334D"
                  strokeWidth="1.5"
                />
                <path
                  d="M18 6.5L27.5 12V23L18 28.5L8.5 23V12L18 6.5Z"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                />
                <circle cx="18" cy="17.5" r="2.5" fill="#0D9488" />
              </svg>
              <div>
                <p className="font-display text-sm font-bold tracking-tight text-white">
                  AIVOA <span className="font-mono text-xs text-[#0EA5E9]">QMS</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  ICH Q7 Quality Intelligence
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              AI-assisted root cause investigation and CAPA management built for Active Pharmaceutical Ingredient manufacturing with mandatory QA human-in-the-loop verification.
            </p>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0D9488]/40 bg-[#0D9488]/15 px-3 py-1 text-[11px] font-semibold text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              cGMP / ICH Q7 Validated Workflow
            </div>
          </div>

          {/* Column 2: Platform Smooth-Scroll Links */}
          <div>
            <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("platform")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  Overview &amp; Telemetry
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("capabilities")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  Capabilities &amp; 6M Fishbone
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenStudio("summary")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  RCA Investigation Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenStudio("capa")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  CAPA Approval Board
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Regulatory Standards */}
          <div>
            <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-white">
              Regulatory Standards
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("about")}
                  className="text-left text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  ICH Q7 (API GMP)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("about")}
                  className="text-left text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  ICH Q9 (Quality Risk Management)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("about")}
                  className="text-left text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  FDA 21 CFR Part 11 Audit Trails
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("capabilities")}
                  className="text-left text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  AI Suggests &mdash; QA Decides Gate
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Support & Legal */}
          <div>
            <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-white">
              Support &amp; Company
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("about")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection("contact")}
                  className="text-slate-400 transition hover:text-[#0EA5E9]"
                >
                  Contact &amp; Demo Desk
                </button>
              </li>
              <li className="pt-1">
                <a
                  href="mailto:quality-support@aivoa-qms.example"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#0EA5E9] hover:text-sky-300"
                >
                  <Mail className="h-3.5 w-3.5" />
                  quality-support@aivoa-qms.example
                </a>
              </li>
              <li className="text-[11px] text-slate-500">
                Data Governance &bull; Validation CSV Ready
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#1E334D] pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} AIVOA QMS. Enterprise Root Cause Analysis for API Manufacturing.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1E334D] bg-[#112031] px-3 py-1 font-mono text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                systemStatus.online ? "bg-[#0D9488]" : "bg-[#F59E0B]"
              }`}
            />
            <span className="text-slate-200">{systemStatus.footerText}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
