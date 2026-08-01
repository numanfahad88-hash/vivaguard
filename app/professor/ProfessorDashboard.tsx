"use client";

import { useState, useEffect, useRef } from 'react';
import { UserButton } from '@clerk/nextjs';

interface Submission {
  id: number;
  name: string;
  code: string;
  score: number;
  status: string;
  feedback: string;
}

export default function ProfessorDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [view, setView] = useState<'feed' | 'leaderboard'>('feed');
  const prevCount = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playPing = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // audio not available, ignore
    }
  };

  useEffect(() => {
    const load = (isFirstLoad = false) => {
      const saved = localStorage.getItem('vivaguard_submissions');
      const parsed: Submission[] = saved ? JSON.parse(saved) : [];

      if (!isFirstLoad && parsed.length > prevCount.current) {
        const newest = parsed[0];
        setToast(`New submission from ${newest.name}`);
        playPing();
        setTimeout(() => setToast(null), 4000);
      }

      prevCount.current = parsed.length;
      setSubmissions(parsed);
    };

    load(true);
    window.addEventListener('storage', () => load(false));
    return () => window.removeEventListener('storage', () => load(false));
  }, []);

  const handleAction = (id: number, actionType: 'perfect' | 'flag') => {
    const updated = submissions.map(sub =>
      sub.id === id
        ? {
            ...sub,
            status: actionType === 'perfect' ? 'Marked Perfect' : 'Flagged Fault',
            score: actionType === 'perfect' ? 100 : sub.score
          }
        : sub
    );
    setSubmissions(updated);
    prevCount.current = updated.length;
    localStorage.setItem('vivaguard_submissions', JSON.stringify(updated));
  };

  const clearAll = () => {
    localStorage.removeItem('vivaguard_submissions');
    setSubmissions([]);
    prevCount.current = 0;
  };

  // ---- Analytics ----
  const total = submissions.length;
  const avgScore = total > 0
    ? Math.round(submissions.reduce((sum, s) => sum + s.score, 0) / total)
    : 0;
  const passCount = submissions.filter(s => s.status.includes('Perfect')).length;
  const faultCount = submissions.filter(s => s.status.includes('Fault')).length;
  const passRate = total > 0 ? Math.round((passCount / total) * 100) : 0;

  // ---- Leaderboard ----
  const leaderboard = [...submissions].sort((a, b) => b.score - a.score);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-200 p-8 font-sans">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-neutral-900 border border-red-600/60 shadow-2xl shadow-red-600/20 px-5 py-4 rounded-xl flex items-center gap-3 animate-[slideIn_0.3s_ease-out]">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
          <div>
            <p className="text-xs font-mono text-red-400 uppercase tracking-widest">Live Update</p>
            <p className="text-sm font-semibold text-neutral-100">{toast}</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex justify-between items-center bg-neutral-900 p-6 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-red-500 tracking-wider">VIVAGUARD</h1>
            <span className="px-3 py-1 bg-red-950 text-red-400 border border-red-900/50 text-xs font-mono rounded-md">
              Professor Review Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={clearAll}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 border border-neutral-700 rounded-lg text-xs font-mono"
            >
              Clear All
            </button>
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>

        {/* Analytics Summary Card */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-xl">
            <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest mb-1">Total Submissions</p>
            <p className="text-3xl font-black text-neutral-100">{total}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-xl">
            <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest mb-1">Average Score</p>
            <p className="text-3xl font-black text-neutral-100">{avgScore}%</p>
          </div>
          <div className="bg-neutral-900 border border-green-900/40 p-5 rounded-xl">
            <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest mb-1">Pass Rate</p>
            <p className="text-3xl font-black text-green-400">{passRate}%</p>
          </div>
          <div className="bg-neutral-900 border border-red-900/40 p-5 rounded-xl">
            <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest mb-1">Flagged Faults</p>
            <p className="text-3xl font-black text-red-400">{faultCount}</p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2 bg-neutral-900 border border-neutral-800 p-1.5 rounded-xl w-fit">
          <button
            onClick={() => setView('feed')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              view === 'feed' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Submission Feed
          </button>
          <button
            onClick={() => setView('leaderboard')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              view === 'leaderboard' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            🏆 Leaderboard
          </button>
        </div>

        {view === 'feed' ? (
          <div className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 space-y-6">
            <div className="flex justify-between items-center border-b border-neutral-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-neutral-100">Student Submission & Fault Analysis</h2>
                <p className="text-sm text-neutral-400">Review student code explanations, check telemetry faults, and assign grades.</p>
              </div>
            </div>

            <div className="space-y-4">
              {submissions.length === 0 && (
                <p className="text-sm text-neutral-500 italic">No submissions yet.</p>
              )}
              {submissions.map((sub) => (
                <div key={sub.id} className="bg-neutral-950 border border-neutral-800 p-6 rounded-xl space-y-4 shadow-xl">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-neutral-100">{sub.name}</h3>
                      <span className={`px-2.5 py-0.5 text-xs font-mono rounded-md border ${
                        sub.status.includes('Perfect')
                          ? 'bg-green-950 text-green-400 border-green-900/50'
                          : 'bg-red-950 text-red-400 border-red-900/50'
                      }`}>
                        {sub.status}
                      </span>
                    </div>
                    <span className="text-sm font-mono text-neutral-300 font-semibold">Score: {sub.score}%</span>
                  </div>

                  <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 font-mono text-sm text-neutral-200">
                    {sub.code}
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <p className="text-sm text-neutral-400 italic">
                      AI Telemetry Feedback: <span className="text-neutral-300">{sub.feedback}</span>
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleAction(sub.id, 'perfect')}
                        className="px-4 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Mark Perfect
                      </button>
                      <button
                        onClick={() => handleAction(sub.id, 'flag')}
                        className="px-4 py-1.5 bg-red-950/60 hover:bg-red-900 text-red-400 border border-red-900/50 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Flag Fault
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-neutral-900 p-6 rounded-xl border border-neutral-800 space-y-4">
            <h2 className="text-xl font-bold text-neutral-100 mb-2">🏆 Live Leaderboard</h2>
            {leaderboard.length === 0 && (
              <p className="text-sm text-neutral-500 italic">No submissions yet.</p>
            )}
            {leaderboard.map((sub, idx) => (
              <div
                key={sub.id}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-r from-yellow-950/40 to-neutral-950 border-yellow-600/40'
                    : idx === 1
                    ? 'bg-gradient-to-r from-neutral-800/40 to-neutral-950 border-neutral-600/40'
                    : idx === 2
                    ? 'bg-gradient-to-r from-orange-950/30 to-neutral-950 border-orange-800/40'
                    : 'bg-neutral-950 border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`text-lg font-black w-8 text-center ${
                    idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-neutral-300' : idx === 2 ? 'text-orange-400' : 'text-neutral-600'
                  }`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </span>
                  <div>
                    <p className="font-semibold text-neutral-100">{sub.name}</p>
                    <p className="text-xs text-neutral-500">{sub.status}</p>
                  </div>
                </div>
                <span className="text-2xl font-black font-mono text-neutral-100">{sub.score}%</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}