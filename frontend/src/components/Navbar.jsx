import React, { useState } from "react";
import { ArrowRight, LogOut, Menu, X } from "lucide-react";

const SECTION_LINKS = [
  { id: "platform", label: "Platform" },
  { id: "capabilities", label: "Capabilities" },
  { id: "about", label: "About Us" },
  { id: "contact", label: "Contact Us" },
];

function getInitials(name) {
  if (!name) return "QA";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar({
  currentView,
  savedCount = 0,
  user,
  onScrollToSection,
  onOpenStudio,
  onOpenAuth,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSection = (sectionId) => {
    onScrollToSection(sectionId);
    setMobileOpen(false);
  };

  const handleStudio = () => {
    onOpenStudio();
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#1E334D] bg-[#112031]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1920px] items-center justify-between gap-4 px-5 lg:px-8">
        {/* Left: Custom Geometric SVG Logo + AIVOA QMS */}
        <button
          type="button"
          onClick={() => handleSection("platform")}
          className="flex items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="34"
              height="34"
              rx="8"
              fill="#0B1522"
              stroke="#1E334D"
              strokeWidth="1.5"
            />
            <path
              d="M18 6.5L27.5 12V23L18 28.5L8.5 23V12L18 6.5Z"
              stroke="#0EA5E9"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M18 11.5L23.2 14.5V20.5L18 23.5L12.8 20.5V14.5L18 11.5Z"
              fill="#0EA5E9"
              fillOpacity="0.18"
              stroke="#0D9488"
              strokeWidth="1.5"
            />
            <circle cx="18" cy="17.5" r="2.3" fill="#0EA5E9" />
          </svg>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-base font-extrabold tracking-tight text-white">
              AIVOA
            </span>
            <span className="font-mono text-xs font-semibold text-[#0EA5E9]">
              QMS
            </span>
          </div>
        </button>

        {/* Center Navigation Links (Smooth Scroll + RCA Studio) */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary Navigation"
        >
          {SECTION_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleSection(link.id)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-[#1E334D]/60 hover:text-white"
            >
              {link.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleStudio}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              currentView === "studio"
                ? "bg-[#1E334D] text-white ring-1 ring-[#0EA5E9]/50"
                : "text-slate-200 hover:bg-[#1E334D]/60 hover:text-white"
            }`}
          >
            <span>RCA Studio</span>
            <span className="rounded-full bg-[#0EA5E9]/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0EA5E9]">
              {savedCount}
            </span>
          </button>
        </nav>

        {/* Right Auth & CTA Controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border border-[#1E334D] bg-[#0B1522] py-1 pl-1.5 pr-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0EA5E9] font-mono text-[11px] font-bold text-white">
                  {getInitials(user.full_name)}
                </span>
                <span className="text-xs font-semibold text-white">
                  {user.full_name}
                </span>
                <span className="rounded-full border border-[#0D9488]/40 bg-[#0D9488]/20 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                  {user.role}
                </span>
              </div>

              {currentView !== "studio" && (
                <button
                  type="button"
                  onClick={handleStudio}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0EA5E9] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7]"
                >
                  Open RCA Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E334D] bg-transparent px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-[#1E334D]/50 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="rounded-lg border border-[#1E334D] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-[#1E334D]/50 hover:text-white"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="rounded-lg bg-[#0EA5E9] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7]"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-[#1E334D] bg-[#0B1522] p-2 text-slate-200 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#1E334D] bg-[#112031] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSection(link.id)}
                className="rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-[#1E334D]"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleStudio}
              className="flex items-center justify-between rounded-lg bg-[#1E334D] px-3 py-2 text-xs font-semibold text-white"
            >
              <span>RCA Studio</span>
              <span className="font-mono text-[11px] text-[#0EA5E9]">
                {savedCount}
              </span>
            </button>

            <div className="mt-2 border-t border-[#1E334D] pt-3">
              {user ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs">
                    <p className="font-semibold text-white">{user.full_name}</p>
                    <p className="text-[11px] text-teal-300">{user.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setMobileOpen(false);
                    }}
                    className="rounded-lg border border-[#1E334D] px-3 py-1.5 text-xs font-semibold text-slate-200"
                  >
                    Log Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth("login");
                      setMobileOpen(false);
                    }}
                    className="rounded-lg border border-[#1E334D] py-2 text-xs font-semibold text-white"
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth("signup");
                      setMobileOpen(false);
                    }}
                    className="rounded-lg bg-[#0EA5E9] py-2 text-xs font-semibold text-white"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
