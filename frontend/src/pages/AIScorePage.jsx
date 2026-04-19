/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import AILoader from "../components/AILoader";

// ── Icons ─────────────────────────────────────────────────────
const Icons = {
  Spin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
      <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" strokeOpacity=".2"/><path d="M21 12a9 9 0 0 0-9-9"/>
    </svg>
  ),
  Check: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  X: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Arrow: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Resume: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  Sparkle: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>,
};

// ── Helpers ───────────────────────────────────────────────────
const scoreColorClass = (s) =>
  s >= 85 ? "text-success" : s >= 70 ? "text-secondary" : s >= 55 ? "text-primary" : s >= 40 ? "text-warning" : "text-danger";

const scoreGlowClass = (s) =>
  s >= 85 ? "shadow-neon-success" : s >= 70 ? "shadow-neon-purple" : s >= 55 ? "shadow-neon-cyan" : s >= 40 ? "shadow-[0_0_15px_rgba(245,158,11,0.4)]" : "shadow-[0_0_15px_rgba(239,64,64,0.4)]";

const scoreBgClass = (s) =>
  s >= 85 ? "bg-success" : s >= 70 ? "bg-secondary" : s >= 55 ? "bg-primary" : s >= 40 ? "bg-warning" : "bg-danger";

const scoreLabel = (s) =>
  s >= 85 ? "Excellent" : s >= 70 ? "Good" : s >= 55 ? "Average" : s >= 40 ? "Needs Work" : "Poor";

// ── Score dimensions config ───────────────────────────────────
const DIMENSIONS = [
  { key: "ats",          label: "ATS System Match",    weight: 25 },
  { key: "impact",       label: "Impact Vectors", weight: 25 },
  { key: "completeness", label: "Structural Data",          weight: 20 },
  { key: "readability",  label: "Cognitive Load",           weight: 15 },
  { key: "skillMatch",   label: "Network Skills",           weight: 15 },
];

// ── Big score ring ────────────────────────────────────────────
const BigRing = ({ score }) => {
  const [prog, setProg] = useState(0);
  const size = 180;
  const sw   = 10;
  const r    = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const colorCls = scoreColorClass(score);

  useEffect(() => {
    const t = setTimeout(() => setProg(score || 0), 400);
    return () => clearTimeout(t);
  }, [score]);

  const offset = circ - (prog / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-4 group">
      <div className="relative" style={{ width: size, height: size }}>
        <div className={`absolute inset-0 opacity-20 blur-2xl rounded-full transition-all duration-700 ${scoreColorClass(score).replace('text-', 'bg-')}`} />
        <svg width={size} height={size} className="transform -rotate-90 relative z-10 w-full h-full drop-shadow-lg">
          <circle cx={size/2} cy={size/2} r={r} fill="none" className="stroke-white/10" strokeWidth={sw}/>
          <circle cx={size/2} cy={size/2} r={r} fill="none" className={`stroke-current ${colorCls}`} strokeWidth={sw}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)" }}/>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <span className={`text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500 drop-shadow-md`}>
            {score ?? "—"}
          </span>
          <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-gray-500 mt-1">/100</span>
        </div>
      </div>
      {/* Grade badge */}
      <div className={`px-4 py-1.5 rounded-full border bg-black/40 backdrop-blur-md uppercase text-[11px] font-bold font-mono tracking-widest ${colorCls} ${colorCls.replace('text-', 'border-').concat('/30')}`}>
        {scoreLabel(score)}
      </div>
    </div>
  );
};

// ── Animated score bar ────────────────────────────────────────
const ScoreBar = ({ label, score, weight, delay = 0 }) => {
  const [width, setWidth] = useState(0);
  const colorCls = scoreColorClass(score);
  const bgCls = scoreBgClass(score);
  const glowCls = scoreGlowClass(score);

  useEffect(() => {
    const t = setTimeout(() => setWidth(score || 0), 500 + delay);
    return () => clearTimeout(t);
  }, [score, delay]);

  return (
    <div className="group cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-colors -mx-2">
      <div className="flex items-center justify-between mb-2 px-2">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors tracking-tight">{label}</span>
          <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{weight}% WT</span>
        </div>
        <div className="flex items-end gap-1">
          <span className={`text-base font-bold leading-none ${colorCls} drop-shadow-sm`}>{score ?? "—"}</span>
          <span className="text-[9px] font-mono text-gray-600 mb-[2px]">/100</span>
        </div>
      </div>
      <div className="h-2 w-full bg-black/50 border border-white/5 rounded-full overflow-hidden backdrop-blur-sm relative px-2 py-0 mx-2" style={{ width: 'calc(100% - 16px)' }}>
         <div className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out ${bgCls} ${glowCls}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
};

// ── Tip card ──────────────────────────────────────────────────
const TipCard = ({ tip, index }) => {
  const priority = tip.priority || (index < 2 ? "high" : index < 4 ? "medium" : "low");
  const message  = typeof tip === "string" ? tip : tip.message || tip.tip || String(tip);
  const dotCls = priority === "high" ? 'bg-danger shadow-neon-danger' : priority === "medium" ? 'bg-warning shadow-neon-warning' : 'bg-primary shadow-neon-cyan';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
      className="flex items-start gap-4 p-4 glass-panel border-white/5 hover:border-white/10 transition-colors group"
    >
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 transition-transform group-hover:scale-150 ${dotCls}`} />
      <p className="text-sm text-gray-300 leading-relaxed m-0 font-medium">{message}</p>
    </motion.div>
  );
};

// ── Feedback section ──────────────────────────────────────────
const FeedbackSection = ({ feedback }) => {
  if (!feedback) return null;
  const sections = [
    { key: "strengths",   label: "Strengths",       cls: "text-success", bg: "bg-success/5", border: "border-success/20" },
    { key: "weaknesses",  label: "Critical Deltas", cls: "text-warning",  bg: "bg-warning/5", border: "border-warning/20" },
    { key: "suggestions", label: "AI Directives",  cls: "text-secondary", bg: "bg-secondary/5", border: "border-secondary/20" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {sections.map(({ key, label, cls, bg, border }, idx) => {
        const items = feedback[key] || [];
        if (!items.length) return null;
        return (
          <motion.div 
            key={key} 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.15 }}
            className={`rounded-2xl p-5 border backdrop-blur-md relative overflow-hidden group ${bg} ${border}`}
          >
            {/* Subtle glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 blur-[50px] opacity-20 pointer-events-none transition-opacity group-hover:opacity-40 ${cls.replace('text-', 'bg-')}`} />

            <div className="flex items-center gap-2 mb-4 relative z-10">
              <div className={`w-1.5 h-1.5 rounded-full ${cls.replace('text-', 'bg-')}`} />
              <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${cls}`}>{label}</span>
            </div>
            <ul className="flex flex-col gap-3 relative z-10 m-0 p-0 list-none">
              {items.slice(0, 4).map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className={`${cls} text-sm mt-0.5 shrink-0 opacity-50`}>◈</span>
                  <span className="text-sm text-gray-300 leading-relaxed font-medium">
                    {typeof item === "string" ? item : item.message || item.text || String(item)}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        );
      })}
    </div>
  );
};

// ── Normalize API response ─────────────────────────────────────
const normalizeScore = (raw) => {
  if (!raw) return null;
  const report = raw.scoreReport || raw;
  const scores  = report.scores  || {};
  const details = report.details || {};
  const labels  = report.labels  || {};

  return {
    overall: scores.overall ?? report.overall,
    label:   labels.overall,
    ats: {
      score:  scores.ats ?? details.ats?.score,
      label:  labels.ats,
      issues: details.ats?.issues || [],
      tips:   details.ats?.tips   || [],
    },
    impact: {
      score: scores.impact ?? details.impact?.score,
      tips:  details.impact?.tips || [],
    },
    completeness: {
      score:  scores.completeness ?? details.completeness?.score,
      issues: details.completeness?.issues || [],
      tips:   details.completeness?.tips   || [],
    },
    readability: {
      score: scores.readability ?? details.readability?.score,
      tips:  details.readability?.tips || [],
    },
    skillMatch: {
      score:         scores.skillMatch ?? details.skillMatch?.score,
      matchedSkills: details.skillMatch?.matchedSkills || [],
      missingSkills: details.skillMatch?.missingSkills || [],
      resumeSkills:  [],
      tips:          details.skillMatch?.tips || [],
    },
    feedback: raw.scoreReport?.aiFeedback ? {
      summary:     raw.scoreReport.aiFeedback.overallVerdict,
      strengths:   raw.scoreReport.aiFeedback.strengthHighlights || [],
      weaknesses:  (raw.scoreReport.aiFeedback.topPriorities || []).map(p => p.priority),
      suggestions: (raw.scoreReport.aiFeedback.topPriorities || []).map(p => p.action),
    } : null,
  };
};

const TABS = [
  { id: "breakdown", label: "Heuristics Breakdown" },
  { id: "feedback",  label: "Neural Feedback" },
  { id: "tips",      label: "Optimization Path" },
  { id: "skills",    label: "Market Matrix" },
];

// ── MAIN ──────────────────────────────────────────────────────
export default function ScorePage() {
  const [resumes,        setResumes]        = useState([]);
  const [selectedId,     setSelectedId]     = useState("");
  const [jobDesc,        setJobDesc]        = useState("");
  const [scoreData,      setScoreData]      = useState(null);
  const [tips,           setTips]           = useState([]);
  const [loading,        setLoading]        = useState(false);
  const [loadingTips,    setLoadingTips]    = useState(false);
  const [fetchingScore,  setFetchingScore]  = useState(false);
  const [resumesLoading, setResumesLoading] = useState(true);
  const [activeTab,      setActiveTab]      = useState("breakdown");

  useEffect(() => {
    (async () => {
      setResumesLoading(true);
      try {
        const res    = await api.get("/resumes");
        const parsed = (res.data.resumes || []).filter(r => r.isParsed);
        setResumes(parsed);
        if (parsed.length > 0) {
           const params = new URLSearchParams(window.location.search);
           const paramId = params.get("id");
           setSelectedId(paramId && parsed.find(p => p._id === paramId) ? paramId : parsed[0]._id);
        }
      } catch (e) { console.error("Failed to load resumes", e); }
      finally   { setResumesLoading(false); }
    })();
  }, []);

  const loadTips = useCallback(async (id) => {
    setLoadingTips(true);
    try {
      const res = await api.get(`/scores/${id}/tips`);
      setTips(res.data?.tips || res.data?.allTips || res.data?.topTips || []);
    } catch { setTips([]); }
    finally { setLoadingTips(false); }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    (async () => {
      setFetchingScore(true);
      try {
        const res = await api.get(`/scores/${selectedId}`);
        const raw = res.data?.score || res.data;
        const hasData =
          raw?.scoreReport?.scores?.overall !== undefined ||
          raw?.scores?.overall !== undefined ||
          raw?.overall !== undefined;
        if (hasData) {
          setScoreData(normalizeScore(raw));
          loadTips(selectedId);
        } else {
          setScoreData(null); setTips([]);
        }
      } catch { setScoreData(null); setTips([]); }
      finally { setFetchingScore(false); }
    })();
  }, [selectedId, loadTips]);

  const handleScore = async () => {
    if (!selectedId) return;
    setLoading(true); setScoreData(null);
    try {
      const res = await api.post(`/scores/${selectedId}`, {
        jobDescription: jobDesc.trim() || undefined,
      });
      setScoreData(normalizeScore(res.data?.score || res.data));
      await loadTips(selectedId);
      setActiveTab("breakdown");
    } catch (err) {
       console.error("Scoring failed", err);
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout>
      <div className="max-w-[1000px] mx-auto w-full pb-20">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/10 border border-secondary/30 rounded-full mb-4">
             <Icons.Sparkle className="text-secondary" />
             <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-secondary">Diagnostic Engine</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2">Resume Intelligence</h1>
          <p className="text-sm font-medium text-gray-400">Deep structural multi-dimensional breakdown.</p>
        </motion.div>

        {/* ── Config card ── */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="vm-card p-6 mb-8 relative z-20 group border-white/10 hover:border-white/20"
        >
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/10 transition-colors duration-700" />
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 relative z-10">
             
             {/* Selector */}
             <div className="flex flex-col gap-2">
               <label className="text-[10px] uppercase font-mono tracking-widest text-gray-500 font-bold ml-1">Target Document</label>
               {resumes.length === 0 ? (
                 <div className="vm-input py-3 px-4 flex items-center justify-between text-gray-500 opacity-60">
                    No active documents. <Link to="/resume" className="text-primary hover:text-white underline decoration-primary/50 underline-offset-4">Inject data →</Link>
                 </div>
               ) : (
                 <div className="relative">
                   <select 
                     value={selectedId} onChange={e => setSelectedId(e.target.value)}
                     className="vm-input w-full appearance-none pr-10 cursor-pointer focus:shadow-neon-cyan focus:border-primary/50"
                   >
                      {resumes.map(r => <option key={r._id} value={r._id} className="bg-black text-white">{r.label || r.originalName}</option>)}
                   </select>
                   <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                     <Icons.Arrow className="rotate-90" />
                   </div>
                 </div>
               )}
             </div>

             {/* JD */}
             <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] uppercase font-mono tracking-widest text-gray-500 font-bold">Market Description (Optional)</label>
                  <span className="text-[9px] text-primary/70 font-mono tracking-widest uppercase">Boosts Matrix Match</span>
                </div>
                <textarea
                  value={jobDesc} onChange={e => setJobDesc(e.target.value)}
                  placeholder="Paste Job Description to enable algorithm matching..."
                  rows={2}
                  className="vm-input resize-y min-h-[46px] text-sm py-3 focus:shadow-neon-cyan focus:border-primary/50"
                />
             </div>
           </div>

           <div className="flex items-center gap-4 relative z-10">
             <button onClick={handleScore} disabled={loading || !selectedId} className="vm-btn-primary group py-3 px-6">
                <span className="relative z-10 flex items-center gap-2">
                   {loading ? <Icons.Spin /> : <><Icons.Sparkle /> {scoreData ? "Re-initialize Scan" : "Initialize Scan"}</>}
                </span>
             </button>
             {scoreData && <span className="text-xs font-mono uppercase tracking-widest text-gray-500">Status: Parsed</span>}
           </div>
        </motion.div>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="my-20">
            <AILoader text="Executing Neural Diagnostics..." />
          </motion.div>
        )}

        {/* ── Score results ── */}
        {!loading && scoreData && !fetchingScore && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">

            {/* ── Score hero ── */}
            <div className="glass-panel p-8 border-white/10 rounded-3xl relative overflow-hidden bg-black/40">
               <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none transform translate-x-1/3 -translate-y-1/3" />
               <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-12 items-center relative z-10">
                 
                 <BigRing score={scoreData.overall} />

                 <div className="flex flex-col gap-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {DIMENSIONS.map(dim => {
                        const raw = scoreData[dim.key];
                        const score = typeof raw ==="object" ? raw?.score : raw;
                        const cls = scoreColorClass(score);
                        return (
                          <div key={dim.key} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.07] transition-all">
                             <div className={`text-2xl font-bold tracking-tight mb-1 ${cls} drop-shadow-sm`}>{score ?? "—"}</div>
                             <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-normal">{dim.label}</div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-white/5">
                       {scoreData.ats?.label && (
                         <div className="flex gap-2 items-center bg-white/5 px-3 py-1.5 rounded-full border border-white/10 text-xs font-medium text-gray-300">
                           <div className="w-1.5 h-1.5 rounded-full bg-secondary shadow-neon-purple animate-pulse" />
                           ATS Config: <span className="text-secondary font-bold tracking-wider font-mono uppercase">{scoreData.ats.label}</span>
                         </div>
                       )}
                       {jobDesc && (
                         <div className="flex gap-2 items-center bg-white/5 px-3 py-1.5 rounded-full border border-white/10 text-xs font-medium text-gray-300">
                           <div className="text-success"><Icons.Check /></div>
                           <span className="font-mono tracking-widest uppercase">Matrix Linked</span>
                         </div>
                       )}
                    </div>
                 </div>
               </div>
            </div>

            {/* ── Tabs ── */}
            <div className="flex gap-2 border-b border-white/10 pb-px mb-4 overflow-x-auto scroller-hide">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 text-sm font-bold tracking-tight whitespace-nowrap transition-all border-b-2 ${activeTab === tab.id ? 'border-primary text-white text-glow-cyan' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                  <span className="flex items-center gap-2">
                    {tab.label}
                    {tab.id === "tips" && tips.length > 0 && <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-full text-[10px] font-mono border border-primary/30">{tips.length}</span>}
                  </span>
                </button>
              ))}
            </div>

            {/* ════ Breakdown tab ════ */}
            <AnimatePresence mode="wait">
              {activeTab === "breakdown" && (
                <motion.div key="breakdown" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass-panel p-6 border-white/5 flex flex-col gap-6">
                  {DIMENSIONS.map((dim, i) => {
                    const raw = scoreData[dim.key];
                    const score = typeof raw ==="object" ? raw?.score : raw;
                    return <ScoreBar key={dim.key} label={dim.label} score={typeof score === "number" ? score : null} weight={dim.weight} delay={i * 50} />;
                  })}
                  {scoreData.ats?.issues?.length > 0 && (
                    <div className="pt-6 border-t border-white/5 mt-4">
                      <p className="text-[10px] uppercase font-mono tracking-widest text-warning font-bold mb-4 flex items-center gap-2">
                        <Icons.X /> System Anomalies Detected
                      </p>
                      <div className="flex flex-col gap-3">
                        {scoreData.ats.issues.slice(0, 5).map((issue, i) => (
                           <div key={i} className="flex gap-3 items-start bg-danger/5 border border-danger/10 rounded-xl p-4">
                             <div className="text-danger mt-0.5"><Icons.X /></div>
                             <p className="text-sm font-medium text-gray-300 m-0">{typeof issue === "string" ? issue : issue.message || String(issue)}</p>
                           </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ════ Feedback tab ════ */}
              {activeTab === "feedback" && (
                <motion.div key="feedback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {scoreData.feedback ? (
                    <div className="flex flex-col gap-6">
                      {scoreData.feedback.summary && (
                        <div className="glass-panel p-6 border-secondary/30 bg-secondary/5 relative overflow-hidden">
                           <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-secondary/20 rounded-full blur-[40px] pointer-events-none" />
                           <p className="text-[10px] uppercase font-mono tracking-[0.2em] text-secondary font-bold mb-3 flex items-center gap-2"><Icons.Sparkle /> Executive Synthesis</p>
                           <p className="text-base font-medium text-gray-200 leading-relaxed m-0 relative z-10">{scoreData.feedback.summary}</p>
                        </div>
                      )}
                      <FeedbackSection feedback={scoreData.feedback} />
                    </div>
                  ) : (
                    <div className="glass-panel p-16 flex flex-col items-center text-center">
                       <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-4"><Icons.Sparkle /></div>
                       <p className="text-lg font-bold text-white mb-2">Neural Engine Offline</p>
                       <p className="text-sm text-gray-400">Configure API uplink to unlock deep reasoning feedback.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ════ Tips tab ════ */}
              {activeTab === "tips" && (
                <motion.div key="tips" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <div className="flex flex-col gap-3">
                     {tips.length > 0 ? tips.map((tip, i) => <TipCard key={i} tip={tip} index={i} />) : (
                       <div className="glass-panel p-12 text-center text-gray-400 font-medium">No active directives found.</div>
                     )}
                  </div>
                </motion.div>
              )}

              {/* ════ Skills tab ════ */}
              {activeTab === "skills" && (
                <motion.div key="skills" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {jobDesc ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {scoreData.skillMatch?.matchedSkills?.length > 0 && (
                        <div className="glass-panel p-6 border-success/20 bg-success/5">
                           <p className="text-[10px] uppercase font-mono tracking-widest text-success font-bold mb-5 flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-success shadow-neon-success animate-pulse" /> Matched Nodes ({scoreData.skillMatch.matchedSkills.length})
                           </p>
                           <div className="flex flex-wrap gap-2">
                             {scoreData.skillMatch.matchedSkills.map((s,i) => (
                               <span key={i} className="px-3 py-1.5 bg-success/10 border border-success/30 text-success rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider">{s}</span>
                             ))}
                           </div>
                        </div>
                      )}
                      {scoreData.skillMatch?.missingSkills?.length > 0 && (
                        <div className="glass-panel p-6 border-danger/20 bg-danger/5">
                           <p className="text-[10px] uppercase font-mono tracking-widest text-danger font-bold mb-5 flex items-center gap-2">
                             <Icons.X /> Missing Nodes ({scoreData.skillMatch.missingSkills.length})
                           </p>
                           <div className="flex flex-wrap gap-2">
                             {scoreData.skillMatch.missingSkills.map((s,i) => (
                               <span key={i} className="px-3 py-1.5 bg-danger/10 border border-danger/30 text-danger opacity-80 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider line-through decoration-danger/50">{s}</span>
                             ))}
                           </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="glass-panel p-16 flex flex-col items-center text-center">
                       <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-4 text-2xl font-mono">JD</div>
                       <p className="text-lg font-bold text-white mb-2">No Market Matrix Linked</p>
                       <p className="text-sm text-gray-400 mb-6">Paste a Job Description in the config panel to enable mapping.</p>
                       <button onClick={() => { setActiveTab("breakdown"); window.scrollTo({top:0, behavior:'smooth'}); }} className="vm-btn-ghost text-primary border-primary/30">Go to Config</button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        )}

      </div>
    </DashboardLayout>
  );
}
