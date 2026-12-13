import { useEffect, useState } from "react";

const API_BASE = "http://localhost:8080/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Auth state
  const [authMode, setAuthMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("VOTER");

  // Elections & Voting state
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [results, setResults] = useState(null);
  const [receipt, setReceipt] = useState(null);

  // Admin state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("CAMPUS");
  const [candName, setCandName] = useState("");
  const [partyOrDept, setPartyOrDept] = useState("");
  const [manifesto, setManifesto] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const authHeaders = token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };

  const loadElections = async () => {
    try {
      const res = await fetch(`${API_BASE}/elections`);
      const data = await res.json();
      if (res.ok) {
        setElections(data);
        if (data.length > 0 && !selectedElection) {
          loadElectionDetails(data[0]);
        }
      }
    } catch {
      setError("Unable to connect to the backend server on port 8080.");
    }
  };

  const loadElectionDetails = async (election) => {
    setSelectedElection(election);
    setReceipt(null);
    setError("");
    try {
      const [candRes, resRes] = await Promise.all([
        fetch(`${API_BASE}/candidates?electionId=${election.id}`),
        fetch(`${API_BASE}/votes/results/${election.id}`),
      ]);
      if (candRes.ok) setCandidates(await candRes.json());
      if (resRes.ok) setResults(await resRes.json());
    } catch {
      setError("Failed to load candidates or election results.");
    }
  };

  useEffect(() => {
    loadElections();
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
    const payload =
      authMode === "login"
        ? { email, password }
        : { fullName, email, password, role };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setMessage(
        authMode === "login"
          ? `Welcome back, ${data.user.fullName}!`
          : `Account created for ${data.user.fullName}!`
      );
    } catch {
      setError("Authentication request failed. Please try again.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setReceipt(null);
    setMessage("Signed out successfully.");
  };

  const handleVote = async (candidateId) => {
    if (!token) {
      setError("Please sign in before casting your vote.");
      return;
    }
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/votes`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          electionId: selectedElection.id,
          candidateId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to cast vote.");
        return;
      }
      setReceipt(data);
      setMessage("Your vote has been recorded successfully.");
      loadElectionDetails(selectedElection);
    } catch {
      setError("An error occurred while submitting your vote.");
    }
  };

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/elections`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ title, description, category, status: "ACTIVE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create election. Admin privileges are required.");
        return;
      }
      setTitle("");
      setDescription("");
      setMessage(`Election "${data.title}" has been published.`);
      await loadElections();
      loadElectionDetails(data);
    } catch {
      setError("An error occurred while creating the election.");
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!selectedElection) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/candidates`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          electionId: selectedElection.id,
          name: candName,
          partyOrDept,
          manifesto,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add candidate. Admin privileges are required.");
        return;
      }
      setCandName("");
      setPartyOrDept("");
      setManifesto("");
      setMessage(`Candidate "${data.name}" has been added.`);
      loadElectionDetails(selectedElection);
    } catch {
      setError("An error occurred while adding the candidate.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950/35 to-slate-950 text-slate-100 antialiased">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Topbar (Shades: 950 -> 900 -> 800 -> 700 -> 300 -> 100 -> 50) */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/90 px-6 py-4 shadow-2xl shadow-indigo-950/30 backdrop-blur">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/40 bg-gradient-to-br from-indigo-500 to-indigo-700 font-bold text-indigo-50 shadow-md shadow-indigo-950">
              eV
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                eVoteChain
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                Transparent Digital Voting &amp; Live Tally Portal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <>
                <span className="rounded-full border border-indigo-500/40 bg-indigo-950/80 px-3.5 py-1 text-xs font-semibold text-indigo-200">
                  {user.fullName}
                </span>
                <span className="rounded-full border border-emerald-500/40 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-700 hover:text-slate-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <span className="rounded-full border border-slate-800 bg-slate-950/80 px-3.5 py-1 text-xs font-medium text-slate-400">
                Guest Mode • Sign in to cast your vote
              </span>
            )}
          </div>
        </header>

        {/* Status Alerts */}
        {message && (
          <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-950/70 px-4 py-3 text-sm font-medium text-emerald-200 shadow-lg shadow-emerald-950/20">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-950/70 px-4 py-3 text-sm font-medium text-rose-200 shadow-lg shadow-rose-950/20">
            {error}
          </div>
        )}

        {/* Auth Card */}
        {!user && (
          <section className="mx-auto mb-7 max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950">
            <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`cursor-pointer rounded-lg py-2 text-sm font-semibold transition ${
                  authMode === "login"
                    ? "bg-indigo-600 text-indigo-50 shadow-md shadow-indigo-950"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`cursor-pointer rounded-lg py-2 text-sm font-semibold transition ${
                  authMode === "register"
                    ? "bg-indigo-600 text-indigo-50 shadow-md shadow-indigo-950"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-3.5">
              {authMode === "register" && (
                <input
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
                />
              )}
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
              />
              {authMode === "register" && (
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
                >
                  <option value="VOTER">Voter Account (VOTER)</option>
                  <option value="ADMIN">Election Organizer (ADMIN)</option>
                </select>
              )}
              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-indigo-50 shadow-lg shadow-indigo-950/60 transition hover:bg-indigo-500 active:bg-indigo-700"
              >
                {authMode === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>
          </section>
        )}

        {/* Admin: Create Election */}
        {user?.role === "ADMIN" && (
          <section className="mb-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-50">Create New Election</h2>
              <span className="rounded-md border border-indigo-500/30 bg-indigo-950 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                Admin Console
              </span>
            </div>
            <form onSubmit={handleCreateElection} className="max-w-xl space-y-3">
              <input
                placeholder="Election Title (e.g., Student Council Election 2026)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
              >
                <option value="CAMPUS">CAMPUS</option>
                <option value="ORGANIZATION">ORGANIZATION</option>
                <option value="COMMUNITY">COMMUNITY</option>
                <option value="NATIONAL">NATIONAL</option>
              </select>
              <textarea
                placeholder="Description (purpose, eligibility, guidelines)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-indigo-50 shadow-md shadow-indigo-950/60 transition hover:bg-indigo-500 active:bg-indigo-700"
              >
                Publish Election
              </button>
            </form>
          </section>
        )}

        {/* Main Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_1fr]">
          {/* Left Panel: Elections List */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-50">Elections</h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                {elections.length}
              </span>
            </div>

            {elections.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                No elections available yet.
              </p>
            ) : (
              <div className="space-y-3">
                {elections.map((el) => {
                  const isSelected = selectedElection?.id === el.id;
                  return (
                    <button
                      type="button"
                      key={el.id}
                      onClick={() => loadElectionDetails(el)}
                      className={`w-full cursor-pointer rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-indigo-500/80 bg-indigo-950/60 shadow-lg shadow-indigo-950/40"
                          : "border-slate-800 bg-slate-950/80 hover:border-slate-700 hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="font-semibold text-slate-50">{el.title}</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-indigo-400/30 bg-indigo-900/60 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200">
                          {el.category}
                        </span>
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-950 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          {el.status}
                        </span>
                      </div>
                      {el.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                          {el.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Panel: Election Details, Candidates & Results */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
            {!selectedElection ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-8 text-center text-sm text-slate-400">
                Select an election from the left panel to view candidates and live results.
              </div>
            ) : (
              <>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-indigo-400/30 bg-indigo-900/60 px-3 py-0.5 text-xs font-semibold text-indigo-200">
                    {selectedElection.category}
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-950 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                    {selectedElection.status}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-50">{selectedElection.title}</h2>
                {selectedElection.description && (
                  <p className="mt-1 text-sm text-slate-400">{selectedElection.description}</p>
                )}

                <hr className="my-5 border-slate-800" />

                <h3 className="mb-3.5 text-base font-bold text-slate-100">Candidates</h3>
                {candidates.length === 0 ? (
                  <p className="mb-5 rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                    No candidates have been added to this election yet.
                  </p>
                ) : (
                  <div className="mb-6 space-y-3">
                    {candidates.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4 transition hover:border-slate-700"
                      >
                        <div>
                          <div className="font-semibold text-slate-50">
                            {c.name}{" "}
                            {c.partyOrDept && (
                              <span className="text-xs font-normal text-indigo-300">
                                • {c.partyOrDept}
                              </span>
                            )}
                          </div>
                          {c.manifesto && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                              {c.manifesto}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleVote(c.id)}
                          className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-indigo-50 shadow-md shadow-indigo-950/60 transition hover:bg-indigo-500 active:bg-indigo-700"
                        >
                          Cast Vote
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {receipt && (
                  <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-950/70 p-4">
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Vote Receipt Generated
                    </div>
                    <code className="break-all font-mono text-xs text-emerald-100">
                      {receipt.voteReceiptHash}
                    </code>
                  </div>
                )}

                {user?.role === "ADMIN" && (
                  <>
                    <hr className="my-5 border-slate-800" />
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Add Candidate
                    </h4>
                    <form onSubmit={handleAddCandidate} className="max-w-lg space-y-2.5">
                      <input
                        placeholder="Candidate Name"
                        value={candName}
                        onChange={(e) => setCandName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
                      />
                      <input
                        placeholder="Party / Department / Club"
                        value={partyOrDept}
                        onChange={(e) => setPartyOrDept(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
                      />
                      <input
                        placeholder="Manifesto / Key Agenda"
                        value={manifesto}
                        onChange={(e) => setManifesto(e.target.value)}
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-700"
                      >
                        Add Candidate
                      </button>
                    </form>
                  </>
                )}

                {results && (
                  <>
                    <hr className="my-5 border-slate-800" />
                    <div className="mb-4 flex items-baseline justify-between">
                      <h3 className="text-base font-bold text-slate-100">Live Results</h3>
                      <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-400">
                        Total Votes:{" "}
                        <strong className="text-slate-100">{results.totalVotes}</strong>
                      </span>
                    </div>

                    {results.results.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        No vote counts available yet.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {results.results.map((r) => (
                          <div key={r.candidateId}>
                            <div className="mb-1.5 flex justify-between text-xs">
                              <span className="font-semibold text-slate-100">
                                {r.name}{" "}
                                {r.partyOrDept && (
                                  <span className="font-normal text-slate-400">
                                    ({r.partyOrDept})
                                  </span>
                                )}
                              </span>
                              <span className="text-slate-300">
                                <strong className="text-slate-50">{r.votes}</strong> votes (
                                {r.percentage}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950 p-0.5">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-emerald-400 transition-all duration-300"
                                style={{
                                  width: `${Math.min(100, Math.max(0, r.percentage))}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
