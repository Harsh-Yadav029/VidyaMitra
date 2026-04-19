import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

// ── Apple UI Tilt Card ──
const TiltCardWrapper = ({ children, className, delay = 0, initialY = 20 }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 40 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 40 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      style={{ perspective: 1200 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: initialY }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: delay / 1000, type: "spring", bounce: 0.4 }}
      className={className}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="w-full h-full">
        {children}
      </motion.div>
    </motion.div>
  );
};

// ── SVG icons ─────────────────────────────────────────────────
const FileIcon    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const StarIcon    = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const MicIcon     = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/></svg>;
const BriefIcon   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>;
const ArrowIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>;
const CheckIcon   = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const TrendIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
const SparkIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;

// ── Animated counter ──────────────────────────────────────────
const AnimatedNumber = ({ value, suffix = "" }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) return;
    let start = 0;
    const end = parseInt(value);
    const step = Math.ceil(end / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(start);
    }, 20);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display}{suffix}</>;
};

// ── Score ring ────────────────────────────────────────────────
const ScoreRing = ({ score, size = 110, strokeWidth = 6 }) => {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setProgress(score || 0), 300);
    return () => clearTimeout(t);
  }, [score]);

  const offset = circ - (progress / 100) * circ;
  const colorClass = score >= 80 ? "text-secondary shadow-neon-purple" : score >= 60 ? "text-primary shadow-neon-cyan" : score >= 40 ? "text-warning" : "text-danger";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer blurred glow */}
      <div className={`absolute inset-0 rounded-full blur-[20px] opacity-20 bg-current ${colorClass}`} />
      
      <svg width={size} height={size} className="transform -rotate-90 relative z-10">
        <circle cx={size/2} cy={size/2} r={r} fill="none" className="stroke-white/10" strokeWidth={strokeWidth} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" className={`stroke-current ${colorClass}`} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="text-3xl font-bold text-white tracking-tight leading-none drop-shadow-md">
          {score ?? "—"}
        </span>
      </div>
    </div>
  );
};

// ── Stat card ─────────────────────────────────────────────────
const StatCard = ({ icon, label, value, suffix, sub, subColor, delay = 0 }) => (
  <TiltCardWrapper delay={delay} className="group h-full">
    <div className="vm-card p-5 relative overflow-hidden group border-white/10 hover:border-white/20 hover:bg-white/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5)] transition-all h-full bg-white/[0.02]">
      {/* Ambient Hover Glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="flex items-center justify-between mb-5">
        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all duration-300 relative z-10 backdrop-blur-sm group-hover:scale-110">
          {icon}
        </div>
        <span className="text-[10px] font-bold font-mono text-gray-500 uppercase tracking-[0.1em] relative z-10">{label}</span>
      </div>

      <div className="text-4xl font-bold text-white tracking-tight mb-2 relative z-10 translate-z-10">
        {value !== null && value !== undefined
          ? <AnimatedNumber value={value} suffix={suffix} />
          : <span className="text-white/20">—</span>}
      </div>
      
      {sub && (
        <p className={`text-xs font-medium mt-1 relative z-10 bg-clip-text text-transparent transform translate-z-5`} 
           style={{ background: subColor !== '#555555' && subColor !== 'rgba(85, 85, 85, 1)' ? undefined : 'none', color: subColor !== '#555555' && subColor !== 'rgba(85, 85, 85, 1)' ? undefined : '#888888', backgroundImage: subColor !== '#555555' && subColor !== 'rgba(85, 85, 85, 1)' ? `linear-gradient(90deg, ${subColor}, transparent)` : 'none' }}>
          {subColor !== '#555555' && subColor !== 'rgba(85, 85, 85, 1)' ? <span style={{color: subColor}}>{sub}</span> : sub}
        </p>
      )}
    </div>
  </TiltCardWrapper>
);

// ── Score bar ─────────────────────────────────────────────────
const ScoreBar = ({ label, score, delay = 0 }) => {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(score || 0), 500 + delay);
    return () => clearTimeout(t);
  }, [score, delay]);

  const colorClass = score >= 80 ? "bg-secondary shadow-neon-purple" : score >= 60 ? "bg-primary shadow-neon-cyan" : score >= 40 ? "bg-warning" : "bg-danger";

  return (
    <div className="group">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-300 font-medium group-hover:text-white transition-colors">{label}</span>
        <span className={`text-xs font-mono font-bold ${score >= 80 ? 'text-secondary' : score >= 60 ? 'text-primary' : 'text-gray-400'}`}>{score ?? "—"}</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-black/20">
        <div className={`h-full rounded-full transition-all duration-1000 ease-out ${colorClass}`}
             style={{ width: `${width}%` }} />
      </div>
    </div>
  );
};

// ── Quick action card ─────────────────────────────────────────
const QuickAction = ({ to, icon, title, desc, meta, delay = 0 }) => (
  <TiltCardWrapper delay={delay} className="h-full block">
    <Link to={to} className="block no-underline h-full">
      <div className="vm-card-interactive p-5 flex flex-col gap-4 border-white/10 group h-full bg-white/[0.02] hover:bg-white/[0.05] shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-primary transition-all backdrop-blur-sm group-hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] group-hover:scale-110 relative z-10">
          {icon}
        </div>
        <div className="relative z-10 flex-1 transform translate-z-10">
          <p className="text-base font-semibold text-white tracking-tight mb-1">{title}</p>
          <p className="text-xs text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">{desc}</p>
          {meta && <p className="text-[10px] font-mono font-bold text-primary mt-3 uppercase tracking-wider">{meta}</p>}
        </div>
        <div className="flex items-center justify-end relative z-10 transform translate-z-10">
          <span className="text-gray-600 group-hover:text-primary transition-all group-hover:translate-x-1 duration-300 flex items-center">
             <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
  </TiltCardWrapper>
);

// ── Main Dashboard ────────────────────────────────────────────
const DashboardPage = () => {
  const { user } = useAuth();
  const [resumes, setResumes]         = useState([]);
  const [latestScore, setLatestScore] = useState(null);
  const [sessions, setSessions]       = useState([]);
  const [loading, setLoading]         = useState(true);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [resumeRes, sessionRes] = await Promise.allSettled([
          api.get("/resumes"),
          api.get("/interview/sessions"),
        ]);

        if (resumeRes.status === "fulfilled") {
          const r = resumeRes.value.data.resumes || [];
          setResumes(r);
          const parsed = r.find(res => res.isParsed);
          if (parsed) {
            try {
              const scoreRes = await api.get(`/scores/${parsed._id}`);
              const raw = scoreRes.data?.scores || scoreRes.data?.score || scoreRes.data?.data || scoreRes.data;
              if (raw?.overall !== undefined) {
                const norm = { ...raw };
                ["ats","impact","completeness","readability","skillMatch"].forEach(k => {
                  if (typeof norm[k] !== "object") norm[k] = { score: norm[k] };
                });
                setLatestScore(norm);
              }
            } catch { /* no score */ }
          }
        }
        if (sessionRes.status === "fulfilled") {
          setSessions(sessionRes.value.data.sessions || []);
        }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const parsedResume      = resumes.find(r => r.isParsed);
  const completedSessions = sessions.filter(s => s.status === "completed");
  const avgScore          = completedSessions.length
    ? Math.round(completedSessions.reduce((s, i) => s + (i.overallScore || 0), 0) / completedSessions.length)
    : null;
  const hasResume = resumes.length > 0;
  const hasScore  = !!latestScore;

  if (loading) {
     return (
       <DashboardLayout>
          {/* We would place AILoader here ideally, but for now just showing empty shell to be fast */}
       </DashboardLayout>
     )
  }

  return (
    <DashboardLayout>
      <div className="w-full">

        {/* ── Header ─────────────────────────────────────────── */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Live indicator */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-mono font-medium text-primary tracking-widest uppercase mb-2">
                {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
              </p>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 tracking-tight mb-2">
                {getGreeting()}, {user?.name?.split(" ")[0]}
              </h1>
              <p className="text-sm text-gray-400 font-medium">
                {hasResume ? "Your career intelligence dashboard is live." : "Upload your resume to activate AI."}
              </p>
            </div>

            {/* Status chip */}
            <div className="flex items-center gap-2.5 px-4 py-2 glass-panel shadow-sm">
              <span className="w-2 h-2 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
              <span className="text-[10px] font-bold font-mono text-gray-300 uppercase tracking-wider">AI Systems Online</span>
            </div>
          </div>
        </motion.div>

        {/* ── Stat cards ─────────────────────────────────────── */}
        <div className="grid grid-cols-4 gap-5 mb-8">
          <StatCard icon={<FileIcon />}  label="Documents"   value={resumes.length || null}
            sub={parsedResume ? "Parsed & ready" : "None uploaded"}
            subColor={parsedResume ? "#22c55e" : "#555555"} delay={0} />
          <StatCard icon={<StarIcon />}  label="Resume Score" value={latestScore?.overall} suffix="/100"
            sub={hasScore ? `Grade: ${latestScore?.label || "—"}` : "Unscored"}
            subColor={hasScore ? "#8a2be2" : "#555555"} delay={100} />
          <StatCard icon={<MicIcon />}   label="Simulations" value={completedSessions.length || null}
            sub={avgScore ? `Avg performance: ${avgScore}` : "No mock interviews"}
            subColor={avgScore ? "#00f0ff" : "#555555"} delay={200} />
          <StatCard icon={<BriefIcon />} label="Target Role" value={null}
            sub={user?.targetRole || "Undefined"} subColor="#555555" delay={300} />
        </div>

        {/* ── Main grid ──────────────────────────────────────── */}
        <div className="grid grid-cols-[1fr_360px] gap-6 mb-8">

          {/* AI Score card (Deep Analysis) */}
          <motion.div 
            className="vm-card flex flex-col"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-start justify-between p-6 border-b border-white/5 bg-white/[0.01]">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">AI Resume Analysis</h2>
                <p className="text-xs text-primary font-mono tracking-wider mt-1 uppercase">Deep Structural Breakdown</p>
              </div>
              {hasScore && (
                <Link to="/score" className="flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-white transition-colors uppercase tracking-widest">
                  Full Report <ArrowIcon />
                </Link>
              )}
            </div>

            <div className="p-8 flex-1">
              {hasScore ? (
                <div className="flex items-center gap-12">
                  <div className="flex flex-col items-center gap-4 flex-shrink-0 relative">
                     <ScoreRing score={latestScore.overall} size={140} strokeWidth={8} />
                  </div>
                  <div className="flex-1 flex flex-col gap-4">
                    <ScoreBar label="ATS Compatibility"    score={latestScore.ats?.score}          delay={0} />
                    <ScoreBar label="Impact Metrics"        score={latestScore.impact?.score}       delay={150} />
                    <ScoreBar label="Structural Integrity"  score={latestScore.completeness?.score} delay={300} />
                    <ScoreBar label="Cognitive Readability" score={latestScore.readability?.score}  delay={450} />
                    <ScoreBar label="Skill Relevancy"       score={latestScore.skillMatch?.score}   delay={600} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 gap-5 h-full">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 shadow-inner">
                    <StarIcon />
                  </div>
                  <p className="text-sm text-gray-400 text-center font-medium max-w-[200px]">
                    {hasResume ? "Initialize scoring engine to view analytical breakdown." : "Upload structural data (resume) to begin analysis."}
                  </p>
                  <Link to={hasResume ? "/score" : "/resume"}>
                    <button className="vm-btn-primary">
                      {hasResume ? "Initialize Engine" : "Upload Data"}
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>

          {/* Interview card */}
          <motion.div 
            className="vm-card flex flex-col"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-start justify-between p-6 border-b border-white/5 bg-white/[0.01]">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">Audio Matrix</h2>
                <p className="text-xs text-primary font-mono tracking-wider mt-1 uppercase">Interview Simulations</p>
              </div>
              <Link to="/interview" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-white transition-colors uppercase tracking-widest">
                Launch <ArrowIcon />
              </Link>
            </div>

            {completedSessions.length > 0 ? (
              <div className="flex flex-col flex-1">
                <div className="p-6 flex items-center gap-5">
                  <ScoreRing score={avgScore} size={80} strokeWidth={5} />
                  <div>
                    <div className="text-3xl font-bold text-white tracking-tight leading-none mb-1 shadow-sm">
                      {avgScore}<span className="text-sm font-normal text-gray-500">/100</span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mb-2">
                       Mean · {completedSessions.length} session{completedSessions.length !== 1 ? "s" : ""}
                    </div>
                    {avgScore >= 70 && (
                      <div className="flex items-center gap-1.5 text-success text-xs font-semibold drop-shadow-sm">
                        <TrendIcon /><span>Peak Performance</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="border-t border-white/5 p-6 flex flex-col gap-4 flex-1 bg-white/[0.01]">
                  <p className="text-[10px] font-bold font-mono text-gray-500 uppercase tracking-widest mb-1">Recent Data</p>
                  {completedSessions.slice(0, 3).map((s, i) => (
                    <div key={i} className="flex justify-between items-center group cursor-default">
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors truncate max-w-[180px] font-medium">{s.targetRole}</span>
                      <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${s.overallScore >= 70 ? "bg-success/20 text-success border border-success/30" : "bg-warning/20 text-warning border border-warning/30"}`}>
                        {s.overallScore}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500">
                  <MicIcon />
                </div>
                <p className="text-sm text-gray-400 text-center font-medium max-w-[180px]">
                  No simulation data found. Initiate protocol.
                </p>
                <Link to="/interview">
                  <button className="vm-btn-ghost text-primary border-primary/30 mt-2">Start Simulation</button>
                </Link>
              </div>
            )}
          </motion.div>
        </div>

        {/* ── Quick actions ───────────────────────────────────── */}
        <div className="mb-8">
          <p className="text-[11px] font-bold font-mono text-gray-500 uppercase tracking-[0.15em] mb-4 pl-1">
            System Modules
          </p>
          <div className="grid grid-cols-4 gap-5">
            <QuickAction to="/resume"    icon={<FileIcon />}  title="Data Ingestion" desc="Parse CV with Neural Net"    meta={hasResume ? `${resumes.length} records` : null}      delay={100} />
            <QuickAction to="/score"     icon={<StarIcon />}  title="Scoring Engine" desc="Deep heuristic breakdown"    meta={hasScore ? `Peak: ${latestScore.overall}/100` : null} delay={200} />
            <QuickAction to="/interview" icon={<MicIcon />}   title="Mock Simulator" desc="Voice-interactive AI agent"  meta={sessions.length ? `${sessions.length} sessions` : null} delay={300} />
            <QuickAction to="/jobs"      icon={<BriefIcon />} title="Market Matcher" desc="Algorithmic role discovery"  meta="Live Feed"                                            delay={400} />
          </div>
        </div>

        {/* ── AI Suggestions ──────────────────────────────────── */}
        <AnimatePresence>
          {hasScore && (
            <motion.div 
              className="relative overflow-hidden border border-secondary/30 rounded-2xl p-8 mb-8 bg-black/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(138,43,226,0.15)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {/* Animated glowing orbs inside box */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-secondary/30 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-primary/20 rounded-full blur-[60px] pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/10 border border-secondary/30 rounded-full mb-4">
                  <div className="text-secondary"><SparkIcon /></div>
                  <span className="text-[10px] font-bold font-mono text-secondary uppercase tracking-widest">Co-Pilot Insight</span>
                </div>

                <h3 className="text-xl font-bold text-white tracking-tight mb-2">
                  Optimization Path to <span className="text-primary text-glow-cyan">90+</span>
                </h3>
                <p className="text-sm text-gray-400 font-medium mb-6">
                  Synthesized from your structural profile. Recommended actions:
                </p>

                <div className="flex flex-col gap-3 mb-6">
                  {[
                    { title: "Quantify Impact Vectors", desc: "Impact score is nominal. Inject statistical evidence (e.g. 'reduced latency by 40%')." },
                    { title: "Expand Tech Matrix", desc: "Skill match deficit. Integrate node references (TypeScript, Docker, AWS) for Software Engineer." },
                    { title: "Enhance Structural Data", desc: "Completeness delta detected. Attach summary objective and version control repository links." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-secondary mt-2 shadow-neon-purple flex-shrink-0" />
                      <div>
                        <span className="text-sm font-semibold text-gray-200 block mb-1">{item.title}</span>
                        <span className="text-sm text-gray-400">{item.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <Link to="/builder">
                  <button className="vm-btn-primary group">
                    <span className="relative z-10 flex items-center gap-2">Execute Optimization <ArrowIcon /></span>
                  </button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;