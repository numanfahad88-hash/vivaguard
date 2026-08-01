"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedRole, setSelectedRole] = useState('student');
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const points = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      points.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dist = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 * (1 - dist / 150)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      points.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handlePortalLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'professor') {
      router.push('/professor');
    } else {
      router.push('/student');
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col justify-between p-6 md:p-12 font-sans selection:bg-red-600 selection:text-white relative overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0 opacity-90" />

      <nav className="max-w-7xl mx-auto w-full flex justify-between items-center pb-6 border-b border-neutral-900 relative z-10 bg-black/50 backdrop-blur-md px-6 rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-xl font-black tracking-widest text-red-500">VIVAGUARD</span>
          <span className="px-2.5 py-0.5 text-[10px] uppercase font-mono font-bold tracking-widest bg-red-950 text-red-400 border border-red-900/50 rounded-full animate-pulse">
            Secure Core Active
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span className="hidden md:flex items-center gap-2 text-neutral-400 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
            Telemetry Nodes: Online
          </span>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto text-center space-y-8 my-12 relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-950/90 border border-red-900/50 text-red-400 text-xs font-mono uppercase tracking-wider backdrop-blur-md shadow-2xl">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          Next-Gen AI Behavioral & Code Proctoring
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tight leading-[1.08]">
          Master Code in a <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-500 to-orange-500 animate-gradient">
            Secure Neural Arena
          </span>
        </h1>

        <p className="text-base md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Experience real-time AI computer vision telemetry, confidence scoring, and professional sandboxed coding environments built for elite technical exams.
        </p>

        <form onSubmit={handlePortalLaunch} className="max-w-md mx-auto bg-neutral-950/90 border border-neutral-800 p-6 rounded-2xl space-y-4 shadow-2xl backdrop-blur-md">
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-mono text-neutral-400 uppercase tracking-widest">Select Access Portal</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-700 text-neutral-200 p-3 rounded-xl focus:outline-none focus:border-red-500 text-sm font-medium transition-colors cursor-pointer"
            >
              <option value="student">Student Examination Portal</option>
              <option value="professor">Professor Review Portal</option>
            </select>
          </div>

          <button
            type="submit"
            className="group relative w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-red-600/40 text-sm tracking-wide overflow-hidden flex items-center justify-center gap-2"
          >
            <span className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000"></span>
            <span className="relative z-10 flex items-center gap-2">
              CONTINUE <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </button>
        </form>
      </div>

      <div className="max-w-4xl mx-auto w-full bg-neutral-950/90 backdrop-blur-2xl border border-neutral-800/90 rounded-2xl p-6 shadow-2xl relative z-10 font-mono text-xs space-y-3">
        <div className="flex justify-between items-center border-b border-neutral-800/80 pb-3">
          <div className="flex items-center gap-2 text-neutral-400">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block animate-pulse"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
            <span className="ml-2 text-neutral-300 font-semibold">student_assessment_sandbox.js</span>
          </div>
          <span className="text-red-400 font-bold animate-pulse">● EXAM SECURE ACTIVE</span>
        </div>
        <div className="space-y-1.5 text-neutral-400">
          <p className="text-neutral-500">// AI Proctoring: Live frame processing active via Gemini 2.5 Flash</p>
          <p className="text-neutral-300">function evaluateCandidateFocus() &#123;</p>
          <p className="text-neutral-400 pl-4">const gazeConfidence = getTelemetryStream();</p>
          <p className="text-green-400 pl-4">return gazeConfidence &gt; 0.92 ? &quot;Highly Focused&quot; : &quot;Alert Triggered&quot;;</p>
          <p className="text-neutral-300">&#125;</p>
        </div>
      </div>

      <footer className="max-w-7xl mx-auto w-full flex justify-between items-center text-xs text-neutral-500 pt-6 border-t border-neutral-900 relative z-10 font-mono bg-black/50 backdrop-blur-md px-6 rounded-2xl">
        <p>© 2026 VivaGuard Exam Systems</p>
        <p className="text-red-400 animate-pulse">CODING EXAM TELEMETRY: READY</p>
      </footer>
    </main>
  );
}