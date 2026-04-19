import React, { useState, useEffect, useRef, useCallback } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import AILoader from "../components/AILoader";

// ─── Icons ────────────────────────────────────────────────────
const Svg = ({ size = 16, className = "", children, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
    {children}
  </svg>
);
const IconMic    = ({className}) => <Svg className={className}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></Svg>;
const IconSend   = () => <Svg size={14}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></Svg>;
const IconStar   = () => <Svg size={14}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></Svg>;
const IconBack   = () => <Svg size={14}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></Svg>;
const IconCheck  = ({ size = 12 }) => <Svg size={size} strokeWidth={2.5}><polyline points="20 6 9 17 4 12"/></Svg>;
const IconClock  = () => <Svg size={12}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Svg>;
const IconChev   = ({ up }) => <Svg size={12}><polyline points={up ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}/></Svg>;
const IconArrow  = () => <Svg size={12}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></Svg>;
const IconZap    = () => <Svg size={12}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></Svg>;

// ─── Helpers ──────────────────────────────────────────────────
const sColorClass = s =>
  s == null ? "text-gray-500" :
  s >= 80 ? "text-success" : s >= 60 ? "text-secondary" : s >= 40 ? "text-warning" : "text-danger";

const sBgClass = s =>
  s == null ? "bg-white/5" :
  s >= 80 ? "bg-success/10" : s >= 60 ? "bg-secondary/10" :
  s >= 40 ? "bg-warning/10" : "bg-danger/10";

const sBorderClass = s =>
  s == null ? "border-white/10" :
  s >= 80 ? "border-success/20" : s >= 60 ? "border-secondary/20" :
  s >= 40 ? "border-warning/20" : "border-danger/20";

const sGlowClass = s =>
  s == null ? "" :
  s >= 80 ? "shadow-neon-success" : s >= 60 ? "shadow-neon-purple" :
  s >= 40 ? "shadow-neon-warning" : "shadow-neon-danger";

const sLabel = s =>
  s == null ? "—" :
  s >= 80 ? "Stellar" : s >= 60 ? "Solid" : s >= 40 ? "Needs Tuning" : "Suboptimal";

const fmtDate = d => {
  if (!d) return "";
  const diff = (Date.now() - new Date(d)) / 1000;
  if (diff < 3600)  return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short" });
};

const normaliseQ = (q) => ({
  ...q,
  question: q.question || q.questionText || q.text || "",
  type:     q.type     || q.category     || "general",
  hint:     q.hint     || "",
});

// ─── Score Ring ───────────────────────────────────────────────
const Ring = ({ score, size = 100, sw = 6 }) => {
  const r = (size - sw) / 2, circ = 2 * Math.PI * r;
  const [p, setP] = useState(0);
  useEffect(() => { const t = setTimeout(() => setP(score ?? 0), 350); return () => clearTimeout(t); }, [score]);
  
  // Use explicit hex colors for SVG strokes
  const sColorHex = s =>
    s == null ? "rgba(255,255,255,0.1)" :
    s >= 80 ? "#22c55e" : s >= 60 ? "#8b5cf6" : s >= 40 ? "#f59e0b" : "#ef4444";
    
  const c = sColorHex(score);
  
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className={`absolute inset-0 opacity-20 blur-md rounded-full transition-all duration-700 ${sBgClass(score).replace('/10', '')}`} />
      <svg width={size} height={size} className="transform -rotate-90 relative z-10 w-full h-full drop-shadow-md">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={sw}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth={sw}
          strokeDasharray={circ} strokeDashoffset={circ - (p/100)*circ} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 1.3s cubic-bezier(.4,0,.2,1)", filter:`drop-shadow(0 0 6px ${c}55)` }}/>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="text-3xl font-bold text-white tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500">
          {score ?? "—"}
        </span>
        <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500 mt-1">/100</span>
      </div>
    </div>
  );
};

// ─── Animated progress bar ────────────────────────────────────
const Bar = ({ pct, colorCls = "bg-primary shadow-neon-cyan", height = 2, delay = 0 }) => {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(pct), 200 + delay); return () => clearTimeout(t); }, [pct, delay]);
  return (
    <div className="w-full bg-black/40 border border-white/5 rounded-full overflow-hidden backdrop-blur-sm relative" style={{ height }}>
      <div className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out ${colorCls}`} style={{ width: `${w}%` }} />
    </div>
  );
};

// ─── Timer ────────────────────────────────────────────────────
const Timer = ({ active }) => {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setS(x => x+1), 1000);
    return () => clearInterval(t);
  }, [active]);
  const m = String(Math.floor(s/60)).padStart(2,"0");
  const sec = String(s%60).padStart(2,"0");
  return (
    <div className={`flex items-center gap-1.5 font-mono text-xs ${s > 180 ? 'text-warning' : 'text-gray-400'}`}>
      <IconClock /> {m}:{sec}
    </div>
  );
};

// ─── Pill selector ────────────────────────────────────────────
const Pills = ({ options, value, onChange }) => (
  <div className="flex gap-1 p-1 bg-black/40 border border-white/5 rounded-xl backdrop-blur-md">
    {options.map(o => (
      <button key={o.v} onClick={() => onChange(o.v)} 
        className={`flex-1 py-2 px-1 rounded-lg border-none text-xs font-semibold cursor-pointer transition-all duration-200 tracking-wide
          ${value === o.v ? "bg-white/10 text-white shadow-md border border-white/5" : "bg-transparent text-gray-500 hover:text-gray-300"}
        `}>
        {o.l}
      </button>
    ))}
  </div>
);

const MonoLabel = ({ children, className = "" }) => (
  <p className={`text-[10px] font-bold font-mono text-gray-500 uppercase tracking-widest ${className}`}>
    {children}
  </p>
);

const Input = ({ value, onChange, placeholder, className = "" }) => (
  <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
    className={`vm-input w-full ${className}`}
  />
);

const PrimaryBtn = ({ onClick, disabled, loading, children, className = "" }) => (
  <button onClick={onClick} disabled={disabled || loading}
    className={`vm-btn-primary group ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
  >
    <span className="relative z-10 flex items-center justify-center gap-2">
      {loading ? 'Initializing Interface...' : children}
    </span>
  </button>
);

// ════════════════════════════════════════════════════════════════
//  VIEW 1 — SETUP
// ════════════════════════════════════════════════════════════════
const SetupView = ({ onStart, starting, sessions }) => {
  const [role,    setRole]    = useState("Software Engineer");
  const [diff,    setDiff]    = useState("medium");
  const [focus,   setFocus]   = useState("mixed");
  const [count,   setCount]   = useState(5);
  const [openTip, setOpenTip] = useState(null);

  const TIPS = [
    { n:"01", title:"STAR Method Topology",        body:"Structure every transmission: Situation, Task, Action, Result. Highly optimized pattern." },
    { n:"02", title:"Silence == Computation",      body:"Silence reflects processing power. Rush yields fragmentation. Pause, compute, broadcast." },
    { n:"03", title:"Data Over Rhetoric",          body:"'Reduced API latency by 40%' > 'improved performance'. Metrics win algorithms." },
    { n:"04", title:"Checksum Verification",       body:"End with 'Does that satisfy the query parameters?'. Demonstrates synchronization." },
    { n:"05", title:"Contextual Anchoring",        body:"Reference active corporate data or recent deployments. Shows localized alignment." },
  ];

  const avgScore = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + (s.overallScore || 0), 0) / sessions.length)
    : null;

  if (starting) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="my-32">
        <AILoader text="Synthesizing Interview Vectors..." />
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      
      {/* LEFT COL */}
      <div className="flex flex-col gap-6">
        <div className="glass-panel p-8">
          <div className="flex items-center gap-3 mb-6 block lg:hidden">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-neon-cyan"><IconMic /></div>
              <h2 className="text-xl font-bold text-white tracking-tight">Simulator Config</h2>
          </div>
          
          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 mb-8 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[40px] pointer-events-none group-hover:scale-150 transition-transform duration-700" />
             <div className="relative z-10 flex gap-4 items-center">
                 <div className="hidden lg:flex w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 items-center justify-center text-primary shadow-neon-cyan shrink-0"><IconMic className="w-6 h-6" /></div>
                 <div>
                    <h2 className="text-lg font-bold text-white tracking-tight mb-1">Session Parameters</h2>
                    <p className="text-xs text-gray-400 font-medium m-0">Define the vector space for the neural interviewer.</p>
                 </div>
             </div>
          </div>
          
          <div className="flex flex-col gap-8">
            <div>
              <MonoLabel className="mb-2">Target Node (Role)</MonoLabel>
              <Input value={role} onChange={setRole} placeholder="e.g. Senior Frontend Architect…" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <MonoLabel className="mb-2">Intensity</MonoLabel>
                <Pills value={diff} onChange={setDiff} options={[{v:"easy",l:"Standard"},{v:"medium",l:"Elevated"},{v:"hard",l:"Extreme"}]}/>
              </div>
              <div>
                <MonoLabel className="mb-2">Vector Focus</MonoLabel>
                <Pills value={focus} onChange={setFocus} options={[{v:"mixed",l:"Matrix"},{v:"behavioural",l:"Social"},{v:"technical",l:"Logic"}]}/>
              </div>
            </div>
            
            <div className="bg-black/40 p-5 rounded-2xl border border-white/5 backdrop-blur-sm">
              <div className="flex justify-between items-center mb-4">
                <MonoLabel>Query Depth</MonoLabel>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-primary font-mono tracking-tighter drop-shadow-sm">{count}</span>
                  <span className="text-xs uppercase font-mono text-gray-500">Nodes</span>
                </div>
              </div>
              <input type="range" min={3} max={10} value={count} onChange={e => setCount(+e.target.value)}
                className="w-full accent-primary cursor-pointer h-1 bg-white/10 rounded-full appearance-none outline-none"
                style={{ background: `linear-gradient(to right, rgb(59, 130, 246) ${(count-3)*14.2}%, rgba(255, 255, 255, 0.1) ${(count-3)*14.2}%)` }}
              />
              <div className="flex justify-between mt-3 px-1">
                {[3,4,5,6,7,8,9,10].map(n => (
                  <span key={n} onClick={() => setCount(n)} className={`text-[10px] font-mono cursor-pointer transition-colors ${count===n ? 'text-primary font-bold' : 'text-gray-600'}`}>
                    {n}
                  </span>
                ))}
              </div>
            </div>
            
            <PrimaryBtn onClick={() => onStart({ role, difficulty:diff, focus, count })} disabled={!role.trim()}>
              Initiate Simulation Sequence <IconZap />
            </PrimaryBtn>
          </div>
        </div>

        {sessions.length > 0 && (
          <div>
            <MonoLabel className="mb-3 ml-2 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" /> Local Storage</MonoLabel>
            <div className="glass-panel overflow-hidden border-white/5">
              <div className="grid grid-cols-3 border-b border-white/5 bg-black/40">
                {[
                  { label:"Logs",  value: sessions.length,                  c:"text-gray-300" },
                  { label:"Mean Auth", value: avgScore ?? "—",               c:sColorClass(avgScore) },
                  { label:"Peak Perf",      value: Math.max(...sessions.map(s=>s.overallScore||0)) || "—", c:"text-success" },
                ].map((s, i) => (
                  <div key={i} className={`p-4 ${i<2?'border-r border-white/5':''}`}>
                    <div className={`text-2xl font-bold font-mono tracking-tighter mb-1 drop-shadow-sm ${s.c}`}>{s.value}</div>
                    <MonoLabel>{s.label}</MonoLabel>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-col">
                {sessions.slice(0, 5).map((s, i) => {
                   const colorCls = sColorClass(s.overallScore);
                   const bgCls = sBgClass(s.overallScore);
                   const borderCls = sBorderClass(s.overallScore);
                   
                   return (
                    <div key={s._id||i} className="flex items-center gap-4 p-4 border-b border-white/5 hover:bg-white/[0.03] transition-colors group">
                      <div className={`w-10 h-10 rounded-xl flex shrink-0 items-center justify-center font-bold font-mono text-sm tracking-tighter shadow-sm ${bgCls} ${borderCls} ${colorCls} group-hover:scale-110 transition-transform`}>
                        {s.overallScore ?? "—"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-200 truncate m-0 mb-1">{s.targetRole}</p>
                        <p className="text-[10px] text-gray-500 font-mono m-0 uppercase tracking-widest truncate">
                          {s.difficulty} · {s.focus} · {s.answers?.length ?? s.answeredCount ?? s.totalQuestions ?? "?"} Q
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-[10px] font-mono text-gray-500">{fmtDate(s.completedAt||s.createdAt)}</span>
                        <div className="w-16"><Bar pct={s.overallScore||0} colorCls={colorCls.replace('text-', 'bg-').concat(' ', sGlowClass(s.overallScore))} height={3}/></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT COL */}
      <div className="flex flex-col gap-6">
        <div className="glass-panel p-5 border-white/5 bg-gradient-to-b from-primary/5 to-transparent relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
           
          <div className="flex items-center gap-2 mb-5 relative z-10">
             <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center text-primary shadow-neon-cyan"><IconZap /></div>
             <MonoLabel className="text-primary tracking-widest font-bold">Heuristics Guide</MonoLabel>
          </div>
          
          <div className="flex flex-col relative z-10">
            {TIPS.map((tip, i) => (
              <div key={i} className="border-b border-white/5 last:border-0 relative">
                <div onClick={() => setOpenTip(openTip===i ? null : i)} 
                  className="flex items-center gap-3 py-3 cursor-pointer group hover:bg-white/5 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <span className="text-[10px] font-mono font-bold text-primary w-4">{tip.n}</span>
                  <span className="text-xs font-semibold text-gray-300 flex-1 group-hover:text-white transition-colors tracking-wide">{tip.title}</span>
                  <div className={`text-gray-500 transition-transform duration-300 ${openTip===i?'-rotate-180':''}`}>
                    <IconChev />
                  </div>
                </div>
                
                <AnimatePresence>
                  {openTip===i && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pb-4 pl-7 pr-2 text-xs text-gray-400 font-medium leading-relaxed">
                        {tip.body}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-5 border-white/5">
          <MonoLabel className="mb-4">Evaluation Schema</MonoLabel>
          <div className="flex flex-col gap-3">
            {[
              { r:"80–100", l:"Stellar Synthesis",  c:"bg-success shadow-neon-success" },
              { r:"60–79",  l:"Solid Execution",    c:"bg-secondary shadow-neon-purple" },
              { r:"40–59",  l:"Calibration Needed", c:"bg-warning shadow-neon-warning" },
              { r:"0–39",   l:"Critical Failure",   c:"bg-danger shadow-neon-danger" },
            ].map(x => (
              <div key={x.r} className="flex items-center gap-3 bg-black/40 p-2.5 rounded-xl border border-white/5">
                <div className={`w-2 h-2 rounded-full shrink-0 ${x.c}`} />
                <span className="text-xs font-semibold text-gray-300 flex-1 tracking-wide">{x.l}</span>
                <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-1.5 py-0.5 rounded font-bold">{x.r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ════════════════════════════════════════════════════════════════
//  VIEW 2 — ACTIVE SESSION
// ════════════════════════════════════════════════════════════════
const SessionView = ({ session, onFinish, onAbort, submitting }) => {
  const [qIdx,      setQIdx]      = useState(0);
  const [answers,   setAnswers]   = useState({});
  const [submitted, setSubmitted] = useState({});
  const [feedback,  setFeedback]  = useState({});
  const [evaling,   setEvaling]   = useState(false);
  const textRef = useRef();

  const questions = (session.questions || []).map(normaliseQ);
  const total     = questions.length;
  const q         = questions[qIdx];
  const answered  = Object.keys(submitted).length;
  const allDone   = total > 0 && answered >= total;
  const pct       = total > 0 ? Math.round((answered / total) * 100) : 0;

  const submitAnswer = useCallback(async () => {
    const ans = answers[qIdx]?.trim();
    if (!ans || submitted[qIdx] || evaling) return;
    setEvaling(true);
    try {
      const res = await api.post(`/interview/sessions/${session._id}/answer`, { questionIndex: qIdx, answer: ans });
      const fb = res.data?.feedback || res.data?.evaluation || res.data;
      setFeedback(p => ({ ...p, [qIdx]: { score: fb?.score ?? null, comment: fb?.comment || fb?.feedback || "", improvements: fb?.improvements || [] }}));
      setSubmitted(p => ({ ...p, [qIdx]: true }));
    } catch {
      setFeedback(p => ({ ...p, [qIdx]: { score:null, comment:"Cognitive uplink failed. Saving locally.", improvements:[] } }));
      setSubmitted(p => ({ ...p, [qIdx]: true }));
    } finally { setEvaling(false); }
  }, [answers, qIdx, submitted, evaling, session._id]);

  if (submitting) {
     return (
       <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="my-32">
         <AILoader text="Compiling Quantum Results..." />
       </motion.div>
     );
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
      
      <div className="flex flex-col gap-6">
        {/* Top bar */}
        <div className="flex items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
          <div className="flex-1 hidden sm:block">
             <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">Node Processed: {answered}/{total}</span>
                 <div className="flex items-center gap-3">
                     <Timer active={!allDone} />
                     <span className="text-[10px] font-mono text-primary font-bold shadow-neon-cyan px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">{pct}%</span>
                 </div>
             </div>
             <Bar pct={pct} height={3} />
          </div>
          
          <button onClick={onAbort} className="shrink-0 px-4 py-2 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-bold uppercase tracking-wider hover:bg-danger hover:text-white transition-colors duration-300">
             Abort Mission
          </button>
        </div>

        {/* Question card */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={`q-${qIdx}`}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}
            className="glass-panel p-6 lg:p-8 border-primary/20 relative overflow-hidden group"
          >
             <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
             
             <div className="flex gap-4 lg:gap-6 relative z-10">
                <div className="w-12 h-12 rounded-2xl shrink-0 bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-primary shadow-neon-cyan">
                   <span className="text-xs font-mono font-bold leading-none">Q</span>
                   <span className="text-lg font-bold font-mono leading-none tracking-tighter">{qIdx+1}</span>
                </div>
                
                <div className="flex-1">
                   {q?.type && (
                     <div className="inline-flex mb-4 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                       <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${q.type==='technical'?'text-secondary':'text-primary'}`}>
                          {q.type} Vector
                       </span>
                     </div>
                   )}
                   
                   <h3 className="text-lg lg:text-xl font-bold text-white leading-relaxed tracking-tight mb-0">
                     {q?.question || "No prompt available."}
                   </h3>
                   
                   {q?.hint && (
                     <div className="mt-6 p-4 bg-secondary/5 border border-secondary/10 rounded-xl relative overflow-hidden">
                        <div className="absolute left-0 top-0 w-1 h-full bg-secondary shadow-neon-purple" />
                        <p className="text-xs text-gray-300 font-medium italic m-0">💡 Hint: {q.hint}</p>
                     </div>
                   )}
                </div>
             </div>
          </motion.div>
        </AnimatePresence>

        {/* Answer box OR Feedback */}
        <AnimatePresence mode="wait">
          {!submitted[qIdx] ? (
            <motion.div key={`a-${qIdx}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass-panel p-6 relative z-20">
              <div className="flex justify-between items-center mb-4">
                <MonoLabel className="text-primary font-bold"><div className="inline-block w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse mr-2" /> Broadcast Buffer</MonoLabel>
                <span className="text-[10px] text-gray-500 font-mono hidden sm:inline">Ctrl+Enter to Transmit</span>
              </div>
              
              <textarea
                ref={textRef}
                value={answers[qIdx]||""}
                onChange={e => setAnswers(p => ({ ...p, [qIdx]: e.target.value }))}
                onKeyDown={e => { if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) { e.preventDefault(); submitAnswer(); }}}
                placeholder="Initialize response... Apply STAR protocol for behavioral queries."
                rows={6}
                className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-sm text-gray-200 font-medium font-sans resize-y focus:border-primary focus:ring-1 focus:ring-primary/50 focus:shadow-neon-cyan transition-all outline-none leading-relaxed placeholder:text-gray-600 mb-4 backdrop-blur-md"
              />
              
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-mono font-bold tracking-widest">{answers[qIdx]?.length||0} Bytes</span>
                
                {evaling ? (
                   <div className="px-6 py-2 rounded-xl bg-primary/20 border border-primary/30 text-primary text-sm font-bold flex items-center gap-2">
                      <Icons.Spin /> <span className="animate-pulse">Processing...</span>
                   </div>
                ) : (
                  <button onClick={submitAnswer} disabled={!answers[qIdx]?.trim()} className={`
                    flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all
                    ${!answers[qIdx]?.trim() ? 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed' : 'bg-primary text-white border border-transparent hover:bg-transparent hover:border-primary hover:text-primary hover:shadow-neon-cyan'}
                  `}>
                    Transmit Signal <IconSend />
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div key={`f-${qIdx}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} 
              className={`glass-panel border overflow-hidden ${sBorderClass(feedback[qIdx]?.score)}`}
            >
              <div className="flex items-center gap-4 p-5 border-b border-white/5 bg-black/40">
                <div className={`w-14 h-14 rounded-xl flex shrink-0 items-center justify-center font-bold font-mono text-xl tracking-tighter shadow-lg ${sBgClass(feedback[qIdx]?.score)} ${sBorderClass(feedback[qIdx]?.score)} ${sColorClass(feedback[qIdx]?.score)} ${sGlowClass(feedback[qIdx]?.score)}`}>
                  {feedback[qIdx]?.score ?? "—"}
                </div>
                <div className="flex-1">
                   <p className="text-lg font-bold text-white tracking-tight mb-1">{sLabel(feedback[qIdx]?.score)} Rating</p>
                   <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest m-0">Evaluation Complete</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center border border-success/20 shadow-neon-success"><IconCheck size={16} /></div>
              </div>
              
              <div className="p-6">
                {feedback[qIdx]?.comment && (
                  <div className="mb-6 relative">
                     <p className="text-sm text-gray-300 font-medium leading-relaxed m-0 relative z-10">{feedback[qIdx].comment}</p>
                  </div>
                )}
                
                {feedback[qIdx]?.improvements?.length > 0 && (
                  <div className="mb-6 bg-warning/5 border border-warning/10 p-5 rounded-xl">
                    <MonoLabel className="text-warning mb-4 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-warning shadow-neon-warning" /> Optimization Vectors</MonoLabel>
                    <div className="flex flex-col gap-3">
                      {feedback[qIdx].improvements.map((it, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <span className="text-warning mt-0.5 text-xs">◈</span>
                          <span className="text-sm text-gray-300 font-medium leading-relaxed">{it}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="bg-white/5 border border-white/5 rounded-xl p-5">
                   <MonoLabel className="mb-3 text-gray-400">Captured Broadcast</MonoLabel>
                   <p className="text-sm text-gray-400 font-medium italic leading-relaxed m-0">"{answers[qIdx]}"</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav Buttons */}
        <div className="flex justify-between items-center pt-2">
          <button onClick={() => setQIdx(i => Math.max(0,i-1))} disabled={qIdx===0} className={`
             flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all
             ${qIdx===0 ? 'text-gray-600 cursor-not-allowed' : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'}
          `}>
             <IconChev up={false} /> Prev Node
          </button>
          
          {allDone ? (
             <button onClick={() => onFinish(answers, feedback)} disabled={submitting} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-success text-white text-sm font-bold shadow-neon-success hover:bg-success-dark hover:scale-105 transition-all">
                End Sequence <IconStar />
             </button>
          ) : submitted[qIdx] && qIdx < total-1 ? (
             <button onClick={() => setQIdx(i => i+1)} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-bold shadow-[0_0_15px_rgba(255,255,255,0.4)] hover:bg-gray-200 transition-all">
                Next Node <IconArrow />
             </button>
          ) : null}
        </div>

      </div>

      {/* Sidebar Overview */}
      <div className="hidden lg:flex flex-col gap-6 sticky top-24">
        <div className="glass-panel p-5 border-primary/20 bg-primary/5">
           <MonoLabel className="text-primary mb-4 font-bold flex items-center gap-2"><IconZap /> Active Matrix</MonoLabel>
           <div className="flex flex-col gap-3">
             {[
               { k:"Target",   v: session.targetRole, highlight: false },
               { k:"Level",    v: session.difficulty, highlight: false },
               { k:"Focus",    v: session.focus,      highlight: false },
               { k:"Progress", v: `${answered}/${total}`, highlight: true },
             ].map(row => (
               <div key={row.k} className="flex justify-between items-center p-2 rounded-lg bg-black/40 border border-white/5">
                  <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">{row.k}</span>
                  <span className={`text-[10px] font-mono uppercase tracking-widest font-bold truncate max-w-[120px] text-right ${row.highlight ? 'text-primary drop-shadow-sm' : 'text-gray-300'}`}>
                    {row.v || "—"}
                  </span>
               </div>
             ))}
           </div>
        </div>

        <div className="glass-panel p-4 border-white/5">
           <MonoLabel className="mb-4 ml-1">Node Sequence</MonoLabel>
           <div className="flex flex-col gap-2">
             {questions.map((q, i) => {
               const sc = feedback[i]?.score;
               const isCur = i === qIdx;
               const isDone = !!submitted[i];
               
               return (
                 <div key={i} onClick={() => setQIdx(i)} className={`
                   flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-all border
                   ${isCur ? 'bg-primary/20 border-primary/30 shadow-neon-cyan' : isDone ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-transparent border-transparent hover:bg-white/5'}
                 `}>
                   <div className={`
                     w-8 h-8 rounded-lg shrink-0 flex flex-col items-center justify-center font-mono font-bold tracking-tighter
                     ${isDone ? `${sBgClass(sc)} ${sBorderClass(sc)} ${sColorClass(sc)} text-[10px]` : isCur ? 'bg-primary text-white text-xs' : 'bg-black/60 text-gray-500 text-xs border border-white/10'}
                   `}>
                      {isDone ? (sc ?? "✓") : i+1}
                   </div>
                   <span className={`text-xs font-semibold truncate flex-1 ${isCur ? 'text-white' : isDone ? 'text-gray-400' : 'text-gray-600'}`}>
                     {q.question}
                   </span>
                 </div>
               );
             })}
           </div>
        </div>
      </div>
    </motion.div>
  );
};

// ════════════════════════════════════════════════════════════════
//  VIEW 3 — RESULTS
// ════════════════════════════════════════════════════════════════
const ResultsView = ({ session, onNew }) => {
  const [exp, setExp] = useState(null);

  const questions = (session.questions || []).map(normaliseQ);
  const answers   = session.answers || [];
  const overall   = session.overallScore ?? (answers.length ? Math.round(answers.reduce((a,x) => a+(x.score||0),0) / answers.length) : null);
  const best  = answers.length ? Math.max(...answers.map(a=>a.score||0)) : null;
  const worst = answers.length ? Math.min(...answers.map(a=>a.score||0)) : null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pb-12">
      
      {/* Hero Banner */}
      <div className="glass-panel border-secondary/30 relative overflow-hidden p-8 lg:p-12 mb-10 bg-black/60">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 md:gap-16 items-center relative z-10">
          <Ring score={overall} size={160} sw={10} />
          
          <div className="flex flex-col pt-2">
             <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-4 self-start">
               <span className="w-2 h-2 rounded-full bg-secondary shadow-neon-purple animate-pulse" />
               <span className="text-[10px] font-mono font-bold tracking-widest text-secondary uppercase">Sequence Terminated</span>
             </div>
             
             <h2 className="text-4xl lg:text-5xl font-bold text-white tracking-tight leading-none mb-3 drop-shadow-md">
               {sLabel(overall)} <span className="text-gray-500 font-light">Result</span>
             </h2>
             
             <p className="text-sm font-medium text-gray-400 capitalize mb-6 border-b border-white/5 pb-6">
                {session.targetRole} <span className="mx-2 text-white/20">/</span> {session.difficulty} Matrix <span className="mx-2 text-white/20">/</span> {answers.length} Nodes
             </p>
             
             <div className="grid grid-cols-3 gap-6">
               {[
                 { l:"Baseline", v: overall ?? "—",  c: sColorClass(overall) },
                 { l:"Peak Sync",  v: best    ?? "—",  c: "text-success" },
                 { l:"Lowest Sync", v: worst   ?? "—",  c: sColorClass(worst) },
               ].map(x => (
                 <div key={x.l} className="flex flex-col gap-1">
                    <span className={`text-2xl font-bold font-mono tracking-tighter shrink-0 ${x.c}`}>{x.v}</span>
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold shrink-0">{x.l}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
        
        <button onClick={onNew} className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 backdrop-blur-md">
           <IconMic /> Reboot Simulator
        </button>
      </div>

      <MonoLabel className="mb-6 ml-2 flex items-center gap-2"><div className="w-1.5 h-1.5 bg-gray-500 rounded-sm" /> Node Diagnostics · {answers.length} Responses</MonoLabel>

      <div className="flex flex-col gap-4">
        {answers.map((ans, i) => {
          const q    = questions[i];
          const open = exp === i;
          const scoreColor = sColorClass(ans.score);
          const scoreBg = sBgClass(ans.score);
          const scoreBorder = sBorderClass(ans.score);
          
          return (
            <motion.div 
               key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
               className={`glass-panel overflow-hidden border transition-all duration-300 ${open ? 'border-primary/40 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : 'border-white/5 hover:border-white/10'}`}
            >
               {/* Header strip */}
               <div onClick={() => setExp(open ? null : i)} className="flex items-center gap-4 lg:gap-6 p-4 lg:p-5 cursor-pointer group bg-black/40">
                  <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center font-bold font-mono text-base tracking-tighter ${scoreBg} ${scoreBorder} ${scoreColor} ${sGlowClass(ans.score)}`}>
                    {ans.score ?? "—"}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-200 truncate m-0 mb-1 group-hover:text-white transition-colors">{q?.question || `Question ${i+1}`}</p>
                    <div className="flex items-center gap-3">
                       <span className={`text-[10px] uppercase font-mono tracking-widest font-bold ${scoreColor}`}>{sLabel(ans.score)}</span>
                       {q?.type && (
                         <>
                           <span className="w-1 h-1 rounded-full bg-gray-600" />
                           <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{q.type} Vector</span>
                         </>
                       )}
                    </div>
                  </div>
                  
                  <div className="hidden sm:flex items-center gap-4 shrink-0">
                     <div className="w-24"><Bar pct={ans.score||0} colorCls={scoreColor.replace('text-', 'bg-').concat(' ', sGlowClass(ans.score))} height={3}/></div>
                     <span className={`text-gray-500 transition-transform duration-300 ${open ? '-rotate-180 text-primary' : ''}`}><IconChev up={false}/></span>
                  </div>
               </div>
               
               {/* Body expansion */}
               <AnimatePresence>
                 {open && (
                   <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-black/60">
                     <div className="p-6 lg:p-8 border-t border-white/5 flex flex-col gap-6">
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                           <div className="p-5 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
                              <MonoLabel className="text-white mb-3">Captured Broadcast</MonoLabel>
                              <p className="text-sm text-gray-400 font-medium leading-relaxed italic relative z-10 m-0">"{ans.answer || "No signal detected."}"</p>
                           </div>
                           
                           <div className={`p-5 rounded-2xl bg-black/40 border relative overflow-hidden ${sBorderClass(ans.score)}`}>
                             <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-10 pointer-events-none ${scoreColor.replace('text-', 'bg-')}`} />
                             <MonoLabel className={`${scoreColor} mb-3 flex items-center gap-2`}><IconSparkle className="w-3 h-3" /> Neural Analysis</MonoLabel>
                             <p className="text-sm text-gray-200 font-medium leading-relaxed relative z-10 m-0">
                               {ans.feedback || ans.comment || "No structural feedback available."}
                             </p>
                           </div>
                        </div>
                        
                        {/* Improvements array could go here if `ans` object had them. Usually in Results it's a flat comment. */}
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

const IconSparkle = ({className=""}) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>;

// ════════════════════════════════════════════════════════════════
//  MAIN PAGE
// ════════════════════════════════════════════════════════════════
const InterviewPage = () => {
  const [view,       setView]       = useState("setup");
  const [sessions,   setSessions]   = useState([]);
  const [session,    setSession]    = useState(null);
  const [starting,   setStarting]   = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/interview/sessions")
      .then(r => setSessions(r.data.sessions || []))
      .catch(() => {});
  }, []);

  const handleStart = async ({ role, difficulty, focus, count }) => {
    setStarting(true);
    try {
      const res = await api.post("/interview/sessions", { targetRole: role, difficulty, focus, questionCount: count });
      const sess = res.data?.session || res.data;
      setSession(sess);
      setView("session");
    } catch (err) {
      console.error("Failed to start session:", err);
    } finally {
      setStarting(false);
    }
  };

  const handleFinish = async (answers, feedback) => {
    setSubmitting(true);
    try {
      const payload = session.questions?.map((_, i) => ({
        questionIndex: i,
        answer:   answers[i]  || "",
        score:    feedback[i]?.score   ?? null,
        feedback: feedback[i]?.comment || "",
      }));
      const res  = await api.post(`/interview/sessions/${session._id}/complete`, { answers: payload });
      const done = res.data?.session || { ...session, answers: payload, overallScore: res.data?.overallScore };
      setSession(done);
      setSessions(p => [done, ...p]);
      setView("results");
    } catch {
      setSession(prev => ({
        ...prev,
        answers: session.questions?.map((_, i) => ({
          answer:   answers[i]  || "",
          score:    feedback[i]?.score   ?? null,
          feedback: feedback[i]?.comment || "",
          comment:  feedback[i]?.comment || "",
        })) || [],
      }));
      setView("results");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAbort = () => {
    if (window.confirm("Abort mission? Current vector data will be lost.")) {
      setSession(null);
      setView("setup");
    }
  };

  const META = {
    setup:   { title:"Simulator Console",  sub:"Initialize hyper-realistic AI interview vectors.", icon: "mic" },
    session: { title: session?.targetRole || "Active Simulation", sub:`${session?.difficulty||""} // ${session?.focus||""} // ${session?.questions?.length||0} Nodes`, icon:"zap" },
    results: { title:"Post-Mission Debrief", sub:"Comprehensive neural feedback and score topology.", icon:"star" },
  };
  const { title, sub, icon } = META[view] || META.setup;

  return (
    <DashboardLayout>
      <div className="max-w-[1200px] mx-auto w-full pb-20">
        
        {/* Universal Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-white/5">
          <div className="flex items-center gap-4">
            {view !== "setup" && (
              <button onClick={() => { setView("setup"); setSession(null); }} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 flex items-center justify-center text-gray-400 hover:text-white transition-all">
                <IconBack />
              </button>
            )}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-3 shrink-0 self-start">
                 {icon === 'mic' && <IconMic className="w-3 h-3 text-primary" />}
                 {icon === 'zap' && <IconZap className="w-3 h-3 text-primary" />}
                 {icon === 'star' && <IconStar className="w-3 h-3 text-primary" />}
                 <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-primary">Neural Simulator</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-none mb-2">{title}</h1>
              <p className="text-sm font-medium text-gray-400 capitalize m-0">{sub}</p>
            </div>
          </div>
          
          {view==="setup" && sessions.length > 0 && (
            <div className="flex flex-col md:items-end p-3 rounded-xl bg-black/40 border border-white/5">
               <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-gray-500 mb-1">Global Database</span>
               <span className="text-sm text-gray-300 font-bold"><span className="text-white drop-shadow-sm font-mono tracking-tighter">{sessions.length}</span> Operations Logged</span>
            </div>
          )}
        </motion.div>

        {view==="setup"   && <SetupView   onStart={handleStart} starting={starting} sessions={sessions}/>}
        {view==="session" && session && <SessionView session={session} onFinish={handleFinish} onAbort={handleAbort} submitting={submitting}/>}
        {view==="results" && session && <ResultsView session={session} onNew={() => { setView("setup"); setSession(null); }}/>}
      </div>
    </DashboardLayout>
  );
};

export default InterviewPage;