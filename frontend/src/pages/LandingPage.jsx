import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

// ── Apple UI 3D Tilt Card ──────────────────────────────────────
const TiltCard = ({ children, className = "" }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const ySpring = useSpring(y, { stiffness: 300, damping: 30 });
  const rotateX = useTransform(ySpring, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(xSpring, [-0.5, 0.5], ["-8deg", "8deg"]);

  const onMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ perspective: 1200 }}
      className={className}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
};

// ── Fade-up animation variant ──────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
});

const fadeUpView = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
});

// ── Feature data ───────────────────────────────────────────────
const FEATURES = [
  {
    icon: "📄",
    title: "AI Resume Parsing",
    desc: "Intelligently extracts and standardises your career history using deep neural heuristics.",
    tag: "Neural Engine",
  },
  {
    icon: "🎙️",
    title: "Mock Interview Coach",
    desc: "A voice-driven simulation agent that asks the hard questions and prepares you for reality.",
    tag: "Voice AI",
  },
  {
    icon: "📈",
    title: "Market Matrix",
    desc: "Algorithmic job discovery that aligns your precise skill vector to live industry demand.",
    tag: "Live Feed",
  },
  {
    icon: "🤖",
    title: "AI Co-Pilot",
    desc: "24/7 autonomous career guidance, continuously optimising your profile in the background.",
    tag: "Always On",
  },
];

// ── COMPONENT ─────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#080808] text-[#e2e8f0] font-sans overflow-hidden">

      {/* ── Ambient blobs ── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-15%] left-[-8%] w-[55%] h-[55%] rounded-full bg-[#1d4ed8]/[0.07] blur-[120px] animate-blob" />
        <div className="absolute bottom-[-15%] right-[-8%] w-[45%] h-[45%] rounded-full bg-[#6d28d9]/[0.06] blur-[100px] animate-blob-slow" />
        <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-[#0e7490]/[0.05] blur-[80px]" />
      </div>

      {/* ── Navigation ── */}
      <nav className="relative z-20 w-full max-w-7xl mx-auto px-6 py-7 flex items-center justify-between">
        <motion.div {...fadeUp(0)} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shadow-[inset_0_1px_rgba(255,255,255,0.15)]">
            <span className="text-white font-bold text-[11px] tracking-tighter">VM</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">VidyaMitra</span>
        </motion.div>
        <motion.div {...fadeUp(0.05)} className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors px-3 py-2">
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-all duration-200 shadow-[0_0_20px_rgba(37,99,235,0.35)] hover:shadow-[0_0_28px_rgba(37,99,235,0.5)] hover:-translate-y-0.5 active:translate-y-0"
          >
            Get Started
          </Link>
        </motion.div>
      </nav>

      {/* ── Hero ── */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-16 pb-32">
        <div className="flex flex-col lg:flex-row items-center gap-16">

          {/* Left text */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div {...fadeUp(0.05)}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
              <span className="text-[11px] font-mono tracking-widest uppercase text-gray-300">VidyaMitra 2.0 Engine Live</span>
            </motion.div>

            <motion.h1 {...fadeUp(0.1)}
              className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] mb-6"
            >
              AI Career Agent That{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60a5fa] via-white to-[#a78bfa]">
                Actually Improves
              </span>{" "}
              Your Resume.
            </motion.h1>

            <motion.p {...fadeUp(0.15)}
              className="text-lg text-gray-400 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10"
            >
              Analyse, optimise, and prepare for interviews — all in one unified, calm, and intelligent workspace designed to elevate your trajectory.
            </motion.p>

            <motion.div {...fadeUp(0.2)} className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-all duration-200 shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:shadow-[0_0_36px_rgba(37,99,235,0.55)] hover:-translate-y-0.5"
              >
                Launch Workspace
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white text-sm font-medium hover:bg-white/[0.08] transition-all"
              >
                Sign into Agent
              </Link>
            </motion.div>
          </div>

          {/* Right – 3D product mock */}
          <TiltCard className="flex-1 w-full max-w-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              {/* Glow behind card */}
              <div className="absolute inset-0 bg-[#2563EB]/10 blur-[80px] rounded-full pointer-events-none" />

              {/* Browser chrome mockup */}
              <div className="relative rounded-2xl border border-white/[0.1] bg-white/[0.03] backdrop-blur-2xl overflow-hidden shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)]">
                {/* Window bar */}
                <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                  <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                  <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
                  <span className="w-3 h-3 rounded-full bg-[#28c840]" />
                  <div className="ml-4 flex-1 h-6 rounded-md bg-white/[0.05] border border-white/[0.06] flex items-center px-3">
                    <span className="text-[10px] text-gray-500 font-mono">vidyamitra.ai/dashboard</span>
                  </div>
                </div>

                {/* Mock content body */}
                <div className="p-5 flex flex-col gap-4 bg-black/30">
                  {/* Top bar */}
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-36 rounded bg-white/10" />
                    <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10" />
                  </div>
                  {/* Stat cards row */}
                  <div className="grid grid-cols-3 gap-3">
                    {[{ label: "AI Score", val: "92", col: "#2563EB" }, { label: "Applied", val: "14" }, { label: "Sessions", val: "6" }].map((s, i) => (
                      <div key={i} className="h-24 rounded-xl bg-white/[0.04] border border-white/[0.06] p-3 flex flex-col justify-between">
                        <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">{s.label}</span>
                        <span className="text-2xl font-bold" style={{ color: s.col || "#e2e8f0" }}>{s.val}</span>
                      </div>
                    ))}
                  </div>
                  {/* Progress bars */}
                  <div className="flex flex-col gap-2">
                    {[70, 85, 55].map((w, i) => (
                      <div key={i} className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-[#2563EB]/60"
                          initial={{ width: 0 }}
                          animate={{ width: `${w}%` }}
                          transition={{ duration: 1.2, delay: 0.6 + i * 0.15, ease: "easeOut" }}
                        />
                      </div>
                    ))}
                  </div>
                  {/* Table rows */}
                  <div className="flex flex-col gap-2">
                    {["Software Engineer — Google", "Product Manager — Meta", "ML Engineer — OpenAI"].map((role, i) => (
                      <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] transition-colors">
                        <span className="text-[11px] text-gray-300 font-medium truncate">{role}</span>
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#2563EB]/20 text-[#60a5fa] border border-[#2563EB]/30 ml-2 shrink-0">Active</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </TiltCard>
        </div>
      </main>

      {/* ── Features Grid ── */}
      <section className="relative z-10 w-full border-t border-white/[0.05] py-28 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeUpView(0)} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white mb-4">
              Intelligent infrastructure.
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto leading-relaxed">
              Skip the guesswork. Our tools provide deterministic insights mapped directly to recruiter heuristics.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={i} {...fadeUpView(i * 0.08)}>
                <TiltCard className="h-full">
                  <div className="h-full p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] hover:border-white/[0.14] transition-all duration-300 group overflow-hidden relative">
                    {/* Hover glow */}
                    <div className="absolute inset-0 bg-[#2563EB]/0 group-hover:bg-[#2563EB]/[0.04] transition-all duration-500 pointer-events-none rounded-2xl" />

                    <div className="relative z-10 flex flex-col gap-4 h-full">
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-2xl shadow-[inset_0_1px_rgba(255,255,255,0.1)] group-hover:scale-110 transition-transform duration-300">
                          {f.icon}
                        </div>
                        <span className="text-[10px] font-mono font-bold text-[#60a5fa] uppercase tracking-widest bg-[#2563EB]/10 border border-[#2563EB]/20 px-2.5 py-1 rounded-full">
                          {f.tag}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                        <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
                      </div>
                      <div className="mt-auto pt-4 flex items-center gap-1.5 text-[#60a5fa] text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        Learn more
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social proof bar ── */}
      <section className="relative z-10 border-t border-white/[0.05] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeUpView(0)} className="flex flex-wrap items-center justify-center gap-10 text-center">
            {[
              { val: "98%", label: "ATS Pass Rate" },
              { val: "3×", label: "More Callbacks" },
              { val: "12k+", label: "Professionals" },
              { val: "4.9★", label: "User Rating" },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-3xl font-bold text-white tracking-tight">{s.val}</span>
                <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="relative z-10 py-28 border-t border-white/[0.05] text-center px-6 bg-white/[0.01]">
        <motion.div {...fadeUpView(0)} className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[11px] font-mono tracking-widest uppercase text-gray-300">Free to start · No credit card</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight mb-6">
            Ready to construct your future?
          </h2>
          <p className="text-gray-400 mb-10 text-lg leading-relaxed">
            Join thousands of professionals using AI to land their dream roles faster.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#2563EB] hover:bg-[#1d4ed8] text-white font-semibold text-base transition-all duration-200 shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:shadow-[0_0_48px_rgba(37,99,235,0.6)] hover:-translate-y-0.5"
          >
            Initialize Profile
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/[0.05] py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-gray-600 text-xs font-mono">
          <span>© {new Date().getFullYear()} VidyaMitra Operations.</span>
          <span>All systems nominal.</span>
        </div>
      </footer>
    </div>
  );
}
