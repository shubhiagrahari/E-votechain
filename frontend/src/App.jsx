import React, { useState } from "react";

const API_BASE = "http://localhost:8080/api";

export default function App() {
  // Phase 1 Screens: "landing" | "electionType" | "register" | "login" | "dashboardPreview"
  const [screen, setScreen] = useState("landing");
  const [electionType, setElectionType] = useState("College"); // College | National | Organization

  // Registration State
  const [fullName, setFullName] = useState("");
  const [rollOrId, setRollOrId] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [voterId, setVoterId] = useState("");
  const [dob, setDob] = useState("");
  const [orgCode, setOrgCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("VOTER");
  const [agreed, setAgreed] = useState(false);

  // Login State
  const [loginRoleTab, setLoginRoleTab] = useState("VOTER");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Auth & Feedback State
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("evote_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const clearFeedback = () => {
    setError("");
    setSuccessMsg("");
  };

  const navigate = (nextScreen) => {
    clearFeedback();
    setScreen(nextScreen);
  };

  // Register Handler -> Connects to Spring Boot /api/auth/register
  const handleRegister = async (e) => {
  e.preventDefault();
  clearFeedback();

  if (!agreed) {
    setError("Please agree to the Terms & Conditions before registering.");
    return;
  }

  setLoading(true);
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        email,
        password,
        role,
      }),
    });

    const text = await res.text();
    let data = {};
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: text };
      }
    }

    if (!res.ok) {
      setError(data.error || data.message || `Registration failed (HTTP ${res.status})`);
      return;
    }

    localStorage.setItem("evote_token", data.token);
    localStorage.setItem("evote_user", JSON.stringify(data.user));
    setUser(data.user);
    setSuccessMsg(`Account created! Welcome, ${data.user.fullName} (${data.user.role}).`);
    setScreen("dashboardPreview");
  } catch {
    setError("Could not connect to Spring Boot backend on localhost:8080.");
  } finally {
    setLoading(false);
  }
};

  // Login Handler -> Connects to Spring Boot /api/auth/login
  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginIdentifier,
          password: loginPassword,
        }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        setError(data.error || `Login failed (HTTP ${res.status})`);
        setLoading(false);
        return;
      }

      localStorage.setItem("evote_token", data.token);
      localStorage.setItem("evote_user", JSON.stringify(data.user));
      setUser(data.user);
      setSuccessMsg(`Welcome back, ${data.user.fullName}!`);
      setScreen("dashboardPreview");
    } catch {
      setError("Could not connect to Spring Boot backend on localhost:8080.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("evote_token");
    localStorage.removeItem("evote_user");
    setUser(null);
    navigate("landing");
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Phase 1 Quick Screen Switcher Bar (for easy testing) */}
      <div className="bg-[#0B1126] border-b border-indigo-950/80 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-indigo-300 font-medium">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>eVoteChain UI — Phase 1</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "landing", label: "1. Landing" },
            { id: "electionType", label: "2. Election Type" },
            { id: "register", label: "3. Register" },
            { id: "login", label: "4. Login" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigate(tab.id)}
              className={`px-2.5 py-1 rounded-md transition ${
                screen === tab.id
                  ? "bg-indigo-600 text-white font-semibold"
                  : "bg-slate-900/80 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Global Alert Banner */}
      {(error || successMsg) && (
        <div className="max-w-5xl w-full mx-auto px-6 pt-4">
          {error && (
            <div className="bg-rose-950/70 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
              <span>{error}</span>
              <button onClick={clearFeedback} className="text-rose-300 hover:text-white font-bold">
                ✕
              </button>
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
              <span>{successMsg}</span>
              <button onClick={clearFeedback} className="text-emerald-300 hover:text-white font-bold">
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          SCREEN 1: LANDING PAGE
      ========================================================= */}
      {screen === "landing" && (
        <div className="flex-1 flex flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-950/60 via-[#070B19] to-[#050814]">
          {/* Navbar */}
          <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between">
            <div
              onClick={() => navigate("landing")}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                eVoteChain
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
              <button onClick={() => navigate("landing")} className="hover:text-white transition">
                Home
              </button>
              <button onClick={() => navigate("electionType")} className="hover:text-white transition">
                Elections
              </button>
              <button onClick={() => navigate("electionType")} className="hover:text-white transition">
                How It Works
              </button>
              <button onClick={() => navigate("login")} className="hover:text-white transition">
                Login
              </button>
            </nav>

            <button
              onClick={() => navigate("electionType")}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition"
            >
              Get Started
            </button>
          </header>

          {/* Hero Section */}
          <main className="max-w-7xl w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Secure • Transparent • Decentralized
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                Your Vote{" "}
                <span className="block bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  One Platform
                </span>
                A Better Tomorrow
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                A unified blockchain-inspired voting platform for{" "}
                <span className="text-white font-medium">College</span>,{" "}
                <span className="text-white font-medium">National</span>, and{" "}
                <span className="text-white font-medium">Organization</span> elections with cryptographic receipt verification.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => navigate("electionType")}
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold shadow-xl shadow-indigo-600/30 transition"
                >
                  Get Started →
                </button>
                <button
                  onClick={() => navigate("login")}
                  className="px-6 py-3.5 rounded-xl bg-[#111833] hover:bg-[#182247] border border-indigo-500/30 text-slate-200 font-medium flex items-center gap-2.5 transition"
                >
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs">
                    ▶
                  </span>
                  Sign In to Portal
                </button>
              </div>
            </div>

            {/* Right Hero Graphic: Glowing Digital Ballot Box */}
            <div className="relative flex items-center justify-center">
              <div className="absolute w-80 h-80 bg-indigo-600/25 rounded-full blur-3xl" />
              <div className="relative w-full max-w-md bg-gradient-to-b from-[#131C3E] to-[#0B1026] border border-indigo-500/30 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
                    Tamper-Proof Ledger
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs">
                    SHA-256 Verified
                  </span>
                </div>

                {/* Ballot Box Illustration */}
                <div className="my-4 flex flex-col items-center justify-center py-6 rounded-2xl bg-[#090E21] border border-indigo-500/20 relative overflow-hidden">
                  <div className="w-20 h-24 rounded-xl bg-gradient-to-b from-white to-indigo-100 text-indigo-950 shadow-xl flex flex-col items-center justify-center mb-[-12px] z-10 border-2 border-cyan-400">
                    <svg className="w-9 h-9 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-[10px] font-bold tracking-wider uppercase mt-1">Verified</span>
                  </div>
                  <div className="w-48 h-24 rounded-2xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-cyan-500 shadow-lg shadow-indigo-500/40 flex flex-col items-center justify-center pt-3">
                    <div className="w-28 h-2 bg-slate-950/70 rounded-full mb-2" />
                    <p className="text-xs font-bold tracking-wider text-white uppercase">
                      Vote • Verify • Build
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-6 text-center">
                  <div className="bg-[#0D142E] p-3 rounded-xl border border-indigo-500/20">
                    <p className="text-lg font-bold text-cyan-400">100%</p>
                    <p className="text-[11px] text-slate-400">Auditable</p>
                  </div>
                  <div className="bg-[#0D142E] p-3 rounded-xl border border-indigo-500/20">
                    <p className="text-lg font-bold text-indigo-400">4 Roles</p>
                    <p className="text-[11px] text-slate-400">RBAC Auth</p>
                  </div>
                  <div className="bg-[#0D142E] p-3 rounded-xl border border-indigo-500/20">
                    <p className="text-lg font-bold text-emerald-400">Zero</p>
                    <p className="text-[11px] text-slate-400">Double Votes</p>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Bottom Trust Strip */}
          <footer className="border-t border-indigo-950/80 bg-[#080D20]/90">
            <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center">⛓</span>
                <span>Cryptographically Secured</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center">👤</span>
                <span>One Person One Vote</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-violet-500/20 text-violet-300 flex items-center justify-center">🗳</span>
                <span>Multi-Election Support</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">🛡</span>
                <span>Trusted & Transparent</span>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* =========================================================
          SCREEN 2: CHOOSE ELECTION TYPE
      ========================================================= */}
      {screen === "electionType" && (
        <div className="flex-1 flex flex-col justify-between max-w-6xl w-full mx-auto px-6 py-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-white">
                ✓
              </div>
              <span className="text-xl font-bold text-white">eVoteChain</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Choose Election Type
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Select the type of election you want to participate in
            </p>
          </div>

          {/* 3 Cards matching reference image */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 my-10">
            {[
              {
                type: "College",
                title: "College Election",
                desc: "For students, universities, and educational institutions.",
                accent: "from-indigo-600 to-violet-600",
                badgeBg: "bg-indigo-100 text-indigo-700",
                icon: "🎓",
              },
              {
                type: "National",
                title: "National Election",
                desc: "For citizens to participate in verified public & government elections.",
                accent: "from-blue-600 to-cyan-600",
                badgeBg: "bg-sky-100 text-sky-700",
                icon: "🏛️",
              },
              {
                type: "Organization",
                title: "Organization Election",
                desc: "For companies, societies, clubs, and corporate boards.",
                accent: "from-emerald-600 to-teal-600",
                badgeBg: "bg-emerald-100 text-emerald-700",
                icon: "🏢",
              },
            ].map((card) => (
              <div
                key={card.type}
                onClick={() => {
                  setElectionType(card.type);
                  navigate("register");
                }}
                className="group cursor-pointer bg-slate-50 text-slate-900 rounded-3xl p-8 shadow-2xl border-2 border-transparent hover:border-indigo-400 transition-all duration-200 flex flex-col justify-between text-center hover:-translate-y-1"
              >
                <div>
                  <div className={`w-16 h-16 mx-auto rounded-2xl ${card.badgeBg} flex items-center justify-center text-3xl mb-6 shadow-inner`}>
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{card.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-8">{card.desc}</p>
                </div>

                <button
                  type="button"
                  className={`w-full py-3 rounded-xl bg-gradient-to-r ${card.accent} text-white font-semibold text-sm shadow-md group-hover:opacity-95 transition`}
                >
                  Select →
                </button>
              </div>
            ))}
          </div>

          {/* Quote Footer */}
          <div className="max-w-2xl mx-auto w-full bg-[#101733] border border-indigo-500/25 rounded-2xl px-6 py-4 text-center">
            <p className="text-sm italic text-slate-300">
              “Democracy gives us the right to choose, but also the responsibility to choose wisely.”
            </p>
            <p className="text-xs text-indigo-300 mt-1 font-medium">— eVoteChain Civic Charter</p>
          </div>
        </div>
      )}

      {/* =========================================================
          SCREEN 3: REGISTRATION PAGE (DYNAMIC FIELDS)
      ========================================================= */}
      {screen === "register" && (
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-indigo-500/25">
            {/* Left Light Form Panel (matching Image Screen 3) */}
            <div className="lg:col-span-7 bg-slate-50 text-slate-900 p-7 sm:p-10">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
                    ✓
                  </span>
                  <span className="font-bold text-slate-900">eVoteChain</span>
                </div>

                {/* Election Type Switcher Tabs */}
                <div className="flex bg-slate-200 p-1 rounded-xl text-xs font-semibold">
                  {["College", "National", "Organization"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setElectionType(t)}
                      className={`px-3 py-1.5 rounded-lg transition ${
                        electionType === t
                          ? "bg-indigo-600 text-white shadow"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-900">Create Your Account</h2>
              <p className="text-xs text-slate-500 mb-5">
                Register for <span className="font-semibold text-indigo-600">{electionType}</span> elections
              </p>

              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                  />
                </div>

                {/* Dynamic Identity Fields based on Election Type */}
                {electionType === "College" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        University Roll Number
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2026CS104"
                        value={rollOrId}
                        onChange={(e) => setRollOrId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                )}

                {electionType === "National" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Aadhaar Number (Masked)
                      </label>
                      <input
                        type="text"
                        placeholder="XXXX XXXX XXXX"
                        value={aadhaar}
                        onChange={(e) => setAadhaar(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Voter ID (EPIC)
                      </label>
                      <input
                        type="text"
                        placeholder="ABC1234567"
                        value={voterId}
                        onChange={(e) => setVoterId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                )}

                {electionType === "Organization" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Employee / Member ID
                      </label>
                      <input
                        type="text"
                        placeholder="EMP-8842"
                        value={orgCode}
                        onChange={(e) => setOrgCode(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                    >
                      <option value="VOTER">Voter (Cast Vote)</option>
                      <option value="CANDIDATE">Candidate (Nominate)</option>
                      <option value="AUDITOR">Auditor (Verify Ledger)</option>
                      <option value="ADMIN">Admin (Manage Elections)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>I agree to the eVoteChain Terms & Cryptographic Audit Policy</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition disabled:opacity-50"
                >
                  {loading ? "Creating Account..." : "Register"}
                </button>
              </form>

              <p className="text-center text-xs text-slate-600 mt-4">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("login")}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Login
                </button>
              </p>
            </div>

            {/* Right Trust & Verification Panel (matching Image Screen 3) */}
            <div className="lg:col-span-5 bg-gradient-to-b from-indigo-100 via-sky-50 to-indigo-100 text-slate-900 p-8 flex flex-col justify-between border-l border-indigo-200">
              <div className="text-center space-y-3">
                <div className="w-20 h-20 mx-auto rounded-full bg-indigo-600/10 border border-indigo-400/40 flex items-center justify-center text-4xl text-indigo-600">
                  🛡️
                </div>
                <h3 className="text-xl font-bold text-indigo-950">
                  Trusted Identities
                  <span className="block text-indigo-600">Stronger Democracy</span>
                </h3>
              </div>

              <div className="space-y-3.5 my-6">
                {[
                  { title: "Age & Eligibility Check", sub: "18+ verified participation rules" },
                  { title: "Identity Validation", sub: "Unique roll, EPIC, or org ID binding" },
                  { title: "BCrypt & JWT Security", sub: "Stateless role-based authorization" },
                  { title: "Immutable Receipt Hash", sub: "End-to-end verifiable ballot trail" },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 bg-white/80 p-3 rounded-xl border border-indigo-200/70"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center text-xs font-bold mt-0.5">
                      ✓
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-600">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center bg-indigo-950 text-white rounded-2xl p-4">
                <p className="text-xs font-semibold tracking-wide text-cyan-300">
                  MY VOTE • MY VOICE • MY RESPONSIBILITY
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          SCREEN 4: LOGIN PAGE
      ========================================================= */}
      {screen === "login" && (
        <div className="flex-1 flex items-center justify-center px-4 py-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-950/50 via-[#070B19] to-[#050814]">
          <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden bg-[#0E1530] border border-indigo-500/30 shadow-2xl">
            {/* Left Login Card */}
            <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-white">
                  ✓
                </span>
                <span className="text-lg font-bold text-white">eVoteChain</span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Welcome Back!</h2>
                <p className="text-xs text-slate-400 mt-1">Login to continue to eVoteChain</p>
              </div>

              {/* Role Pill Tabs (Voter / Admin / Candidate / Auditor) */}
              <div className="grid grid-cols-4 bg-[#080D20] p-1 rounded-xl border border-indigo-500/20 text-xs font-semibold">
                {["VOTER", "ADMIN", "CANDIDATE", "AUDITOR"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setLoginRoleTab(r)}
                    className={`py-2 rounded-lg transition ${
                      loginRoleTab === r
                        ? "bg-indigo-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address ({loginRoleTab})
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your registered email"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#080D20] border border-indigo-500/30 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300">Password</label>
                    <span className="text-xs text-indigo-400">JWT Protected</span>
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#080D20] border border-indigo-500/30 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
                >
                  {loading ? "Authenticating..." : `Login as ${loginRoleTab}`}
                </button>
              </form>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-800" />
                <span className="flex-shrink mx-3 text-[11px] uppercase text-slate-500">OR</span>
                <div className="flex-grow border-t border-slate-800" />
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuccessMsg("WalletConnect ready for Phase 2 on-chain verification.")
                }
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-white text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 transition"
              >
                <span>🦊</span>
                <span>Connect with MetaMask (Optional)</span>
              </button>

              <p className="text-center text-xs text-slate-400">
                Don’t have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("electionType")}
                  className="text-cyan-400 font-semibold hover:underline"
                >
                  Register
                </button>
              </p>
            </div>

            {/* Right Visual Security Panel */}
            <div className="md:col-span-5 bg-gradient-to-br from-indigo-900/70 via-[#0B112B] to-cyan-950/50 p-8 flex flex-col items-center justify-center text-center border-l border-indigo-500/20">
              <div className="w-24 h-24 rounded-3xl bg-indigo-500/15 border border-cyan-400/40 flex items-center justify-center text-5xl mb-6 shadow-lg shadow-cyan-500/10">
                🔐
              </div>
              <h3 className="text-2xl font-bold text-white leading-snug">
                Secure
                <span className="block text-cyan-400">Authenticate</span>
                Participate
              </h3>
              <p className="text-xs text-slate-300 mt-4 max-w-xs leading-relaxed">
                Role-verified sessions powered by Spring Security, JWT tokens, and PostgreSQL audit persistence.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          PHASE 1 HANDOFF SCREEN (After Login/Register Success)
      ========================================================= */}
      {screen === "dashboardPreview" && user && (
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="max-w-lg w-full bg-[#0E1530] border border-indigo-500/30 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-3xl">
              ✓
            </div>
            <h2 className="text-2xl font-bold text-white">Welcome, {user.fullName}!</h2>
            <p className="text-sm text-slate-300">
              Authenticated as{" "}
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
                {user.role}
              </span>{" "}
              ({user.email})
            </p>
            <p className="text-xs text-slate-400">
              Phase 1 (Landing, Election Type, Dynamic Registration & Login) is complete and your JWT token is stored. Ready for Phase 2 (Voter Dashboard, Voting Page, Vote Confirmation & Results) or Phase 3 (Admin Dashboard & Explorer)!
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={handleLogout}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
