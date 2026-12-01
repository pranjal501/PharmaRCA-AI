import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import {
  closeAuthModal,
  loginUser,
  setAuthMode,
  signupUser,
} from "../store/authSlice";

const QA_ROLES = [
  "QA Lead",
  "QC Analytical Chemist",
  "Process Engineer",
  "Compliance Officer",
];

export default function AuthModal({ onAuthSuccess }) {
  const dispatch = useDispatch();
  const { authModalOpen, authMode, loading, error } = useSelector(
    (state) => state.auth
  );

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [organization, setOrganization] = useState("AIVOA Biopharma API");
  const [role, setRole] = useState("QA Lead");
  const [signupPassword, setSignupPassword] = useState("");

  if (!authModalOpen) return null;

  const fillDemoCredentials = () => {
    setLoginEmail("qa.lead@aivoa-qms.com");
    setLoginPassword("Demo@1234");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      loginUser({ email: loginEmail, password: loginPassword })
    );
    if (loginUser.fulfilled.match(res) && onAuthSuccess) {
      onAuthSuccess(res.payload.user);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      signupUser({
        full_name: fullName,
        email: signupEmail,
        password: signupPassword,
        role,
        organization,
      })
    );
    if (signupUser.fulfilled.match(res) && onAuthSuccess) {
      onAuthSuccess(res.payload.user);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1522]/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#1E334D] bg-white shadow-2xl">
        {/* Top Navy Header */}
        <div className="bg-[#112031] px-6 py-5 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/15 text-[#0EA5E9]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold tracking-tight">
                  {authMode === "login"
                    ? "Sign In to AIVOA QMS"
                    : "Create QA Reviewer Account"}
                </h2>
                <p className="text-xs text-slate-300">
                  21 CFR Part 11 attributed quality sessions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(closeAuthModal())}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="Close authentication modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-[#0B1522] p-1">
            <button
              type="button"
              onClick={() => dispatch(setAuthMode("login"))}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                authMode === "login"
                  ? "bg-[#0EA5E9] text-white shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => dispatch(setAuthMode("signup"))}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                authMode === "signup"
                  ? "bg-[#0EA5E9] text-white shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {authMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="qa.lead@aivoa-qms.com"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 font-mono text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-[#FFDBB0]/35 px-3 py-2">
                <div className="text-[11px] text-slate-700">
                  <span className="font-semibold text-amber-900">Demo Account:</span>{" "}
                  <span className="font-mono">qa.lead@aivoa-qms.com</span>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-50"
                >
                  <KeyRound className="h-3 w-3" />
                  Fill Demo QA Credentials
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserCheck className="h-4 w-4" />
                )}
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Vikram Rao"
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="v.rao@pharma-api.com"
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Organization
                  </label>
                  <input
                    type="text"
                    required
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="AIVOA Pharma"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    QA / Quality Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  >
                    {QA_ROLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0284C7] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
