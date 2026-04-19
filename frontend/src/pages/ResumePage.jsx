import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

// ── Icons ────────────────────────────────────────────────────
const FileIcon    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const UploadIcon  = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const StarIcon    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const TrashIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>;
const EyeIcon     = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const ArrowIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>;
const CheckIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const SpinIcon    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity="0.2"/><path d="M21 12a9 9 0 00-9-9"/></svg>;
const CloseIcon   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const InfoIcon    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;

// ── Helpers ──────────────────────────────────────────────────
const fmt = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const timeAgo = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const diff = Math.floor((Date.now() - d) / 1000);
  if (diff < 60)     return "just now";
  if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)  return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

// ── Score ring (mini) ────────────────────────────────────────
const MiniRing = ({ score, size = 42 }) => {
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - ((score || 0) / 100) * circ;
  const colorClass = score >= 80 ? "text-secondary" : score >= 60 ? "text-primary" : score >= 40 ? "text-warning" : "text-danger";

  return (
    <div className="relative flex-shrink-0 flex items-center justify-center transform hover:scale-105 transition-transform" style={{ width: size, height: size }}>
      <div className={`absolute inset-0 bg-current opacity-20 blur-md rounded-full ${colorClass}`} />
      <svg width={size} height={size} className="transform -rotate-90 relative z-10">
        <circle cx={size/2} cy={size/2} r={r} fill="none" className="stroke-white/10" strokeWidth="4"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" className={`stroke-current ${colorClass}`} strokeWidth="4"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }}/>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold font-mono text-white tracking-widest z-20">
        {score ?? "—"}
      </div>
    </div>
  );
};

// ── Toast ────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  const styleStr = type === 'success' ? 'bg-success/10 border-success/30 text-success' : type === 'error' ? 'bg-danger/10 border-danger/30 text-danger' : 'bg-primary/10 border-primary/30 text-primary';
  const iconBg = type === 'success' ? 'bg-success' : type === 'error' ? 'bg-danger' : 'bg-primary';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className={`fixed bottom-6 right-6 z-[999] flex items-center gap-3 px-4 py-3 border rounded-xl backdrop-blur-xl shadow-2xl max-w-sm ${styleStr}`}
    >
      <div className={`w-2 h-2 rounded-full ${iconBg} shrink-0 animate-pulse`} />
      <span className="text-sm font-medium flex-1 text-white">{message}</span>
      <button onClick={onClose} className="hover:text-white transition-colors p-1"><CloseIcon /></button>
    </motion.div>
  );
};

// ── Delete confirm modal ─────────────────────────────────────
const DeleteModal = ({ resume, onConfirm, onCancel, loading }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel w-full max-w-sm p-6 flex flex-col gap-4 relative overflow-hidden"
    >
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-danger/20 rounded-full blur-3xl" />
      
      <div className="w-12 h-12 rounded-xl bg-danger/10 border border-danger/20 flex items-center justify-center text-danger mb-2 relative z-10 shadow-[0_0_15px_rgba(239,64,64,0.15)]">
        <TrashIcon />
      </div>
      <div className="relative z-10">
        <h3 className="text-lg font-bold text-white tracking-tight mb-1">Delete resume configuration?</h3>
        <p className="text-sm text-gray-400 leading-relaxed">
          The structural data for <span className="text-white font-medium">"{resume?.label || resume?.originalName}"</span> will be purged entirely from the network.
        </p>
      </div>
      <div className="flex gap-3 mt-4 relative z-10">
        <button onClick={onCancel} className="vm-btn-ghost flex-1 border-white/10 hover:bg-white/5">Cancel</button>
        <button onClick={onConfirm} disabled={loading} className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-danger/20 hover:bg-danger/30 border border-danger/30 text-danger transition-all font-semibold disabled:opacity-50 text-sm">
          {loading ? <SpinIcon /> : <TrashIcon />} Purge
        </button>
      </div>
    </motion.div>
  </div>
);

// ── Resume card ──────────────────────────────────────────────
const ResumeCard = ({ resume, onDelete, onScore, index }) => {
  const scoreColor = resume.score >= 80 ? "text-secondary shadow-neon-purple rounded-full" : resume.score >= 60 ? "text-primary shadow-neon-cyan rounded-full" : resume.score >= 40 ? "text-warning" : "text-danger";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="vm-card group flex flex-col gap-4 border-white/10 hover:border-white/20 p-5 relative overflow-hidden"
    >
      {/* Background Hover Glow */}
      <div className="absolute -inset-10 bg-primary/10 opacity-0 group-hover:opacity-100 blur-[50px] transition-opacity duration-700 pointer-events-none" />

      {/* Top row */}
      <div className="flex items-start gap-4 relative z-10">
        {/* File icon */}
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors shrink-0 backdrop-blur-sm">
          <FileIcon />
        </div>

        {/* Name + meta */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <p className="text-sm font-semibold text-white tracking-tight truncate mb-1">
            {resume.label || resume.originalName}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {resume.fileSize && (
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{fmt(resume.fileSize)}</span>
            )}
            <span className="text-gray-600 text-[10px] font-mono uppercase tracking-widest">· {timeAgo(resume.createdAt)}</span>
          </div>
        </div>

        {/* Score ring or status */}
        {resume.score != null ? (
          <MiniRing score={resume.score} />
        ) : (
          <div className={`px-2 py-1 rounded-md text-[10px] font-bold font-mono tracking-widest uppercase shrink-0 self-start border ${resume.isParsed ? 'bg-success/10 border-success/30 text-success shadow-[0_0_10px_rgba(34,197,94,0.2)]' : 'bg-warning/10 border-warning/30 text-warning shadow-[0_0_10px_rgba(245,158,11,0.2)]'}`}>
            {resume.isParsed ? "Parsed" : "Indexing..."}
          </div>
        )}
      </div>

      {/* Parsed info strip */}
      {resume.isParsed && resume.parsedData && (
        <div className="flex justify-between items-center bg-black/40 border border-white/5 rounded-xl p-3 relative z-10">
          {[
            { label: "Skills",   value: resume.parsedData.skills?.length       || "—" },
            { label: "Exper",      value: resume.parsedData.experience?.length    || "—" },
            { label: "Proj", value: resume.parsedData.projects?.length      || "—" },
          ].map(item => (
            <div key={item.label} className="text-center">
              <p className="text-base font-bold text-gray-200 leading-none">{item.value}</p>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-1">{item.label}</p>
            </div>
          ))}
          {resume.score != null && (
            <div className="text-center pl-2 border-l border-white/10">
              <p className={`text-base font-bold leading-none ${scoreColor}`}>{resume.score}</p>
              <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-1">Grade</p>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-auto relative z-10">
        {resume.isParsed && !resume.score && (
          <button onClick={() => onScore(resume)} className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-secondary/10 hover:bg-secondary/20 border border-secondary/30 rounded-xl text-secondary text-xs font-semibold transition-all shadow-[0_0_10px_rgba(138,43,226,0.1)]">
            <StarIcon /> Initialize Score
          </button>
        )}

        {resume.score != null && (
          <Link to={`/score?id=${resume._id}`} className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-xl text-primary text-xs font-semibold transition-all shadow-[0_0_10px_rgba(0,240,255,0.1)]">
            <EyeIcon /> Metrics
          </Link>
        )}

        <button onClick={() => onDelete(resume)} className="w-10 flex items-center justify-center rounded-xl bg-transparent border border-white/10 text-gray-500 hover:bg-danger/20 hover:border-danger/30 hover:text-danger hover:shadow-[0_0_10px_rgba(239,64,64,0.2)] transition-all">
          <TrashIcon />
        </button>
      </div>
    </motion.div>
  );
};

// ── Upload zone ──────────────────────────────────────────────
const UploadZone = ({ onUpload, uploading, progress }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onUpload(file);
  }, [onUpload]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onClick={() => !uploading && inputRef.current?.click()}
      className={`relative overflow-hidden border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group
        ${dragging ? 'border-primary bg-primary/5 shadow-[0_0_30px_rgba(0,240,255,0.15)]' : uploading ? 'border-primary/50 bg-primary/5' : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/20'}`}
    >
      <input ref={inputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={e => { if (e.target.files[0]) onUpload(e.target.files[0]); e.target.value = ""; }} />

      {/* Decorative Orbs */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[60px] pointer-events-none transition-all duration-700 ${dragging ? 'bg-primary' : 'bg-primary/20'}`} />
      <div className={`absolute -bottom-10 -left-10 w-32 h-32 rounded-full blur-[60px] pointer-events-none transition-all duration-700 ${dragging ? 'bg-secondary' : 'bg-secondary/20'}`} />

      {uploading ? (
        <div className="flex flex-col items-center gap-4 relative z-10 w-full max-w-xs">
          <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary shadow-neon-cyan">
            <SpinIcon />
          </div>
          <div className="text-center w-full">
            <p className="text-base font-bold text-white tracking-tight mb-1 text-glow-cyan">Injecting Structural Data</p>
            <p className="text-xs text-primary font-mono uppercase tracking-widest">{progress}% Neural Parsing</p>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-3 backdrop-blur-sm border border-black/20">
	          <div className="h-full bg-primary shadow-neon-cyan transition-all duration-300" style={{ width: `${progress}%` }} />
	        </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 relative z-10">
          <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center transition-all duration-300 ${dragging ? 'bg-primary/20 border-primary shadow-neon-cyan text-primary scale-110' : 'bg-white/5 border-white/10 text-gray-400 group-hover:text-primary group-hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] group-hover:border-primary/50'}`}>
            <UploadIcon />
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-white tracking-tight mb-1">{dragging ? "Establish Data Link" : "Drag CV or Click to Connect"}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest font-mono">PDF, DOC, DOCX // MAX 5MB</p>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// ── Tips strip ───────────────────────────────────────────────
const TipStrip = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.3 }}
    className="flex flex-wrap gap-3 my-6"
  >
    {[
      "Standardize headers (Experience, Skills, Education)",
      "Remove graphical nodes (ATS disruption)",
      "Quantify metrics to boost impact score",
    ].map((tip, i) => (
      <div key={i} className="flex items-center gap-2 px-3 py-1.5 glass-panel border-white/10 rounded-full text-[11px] font-medium text-gray-400">
        <span className="text-success"><CheckIcon /></span>
        {tip}
      </div>
    ))}
  </motion.div>
);

// ── Main page ────────────────────────────────────────────────
const ResumePage = () => {
  const [resumes,   setResumes]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress,  setProgress]  = useState(0);
  const [toast,     setToast]     = useState(null);
  const [toDelete,  setToDelete]  = useState(null);
  const [deleting,  setDeleting]  = useState(false);
  const [scoring,   setScoring]   = useState(null);

  const showToast = (message, type = "info") => setToast({ message, type });

  const loadResumes = useCallback(async () => {
    try {
      const res = await api.get("/resumes");
      const list = res.data.resumes || [];
      const withScores = await Promise.all(
        list.map(async (r) => {
          if (!r.isParsed) return r;
          try {
             const s = await api.get(`/scores/${r._id}`);
             const overall = s.data?.scores?.overall ?? s.data?.overall ?? s.data?.score?.overall;
             return { ...r, score: overall ?? null };
          } catch { return r; }
        })
      );
      setResumes(withScores);
    } catch { showToast("Network sync failed.", "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadResumes(); }, [loadResumes]);

  const handleUpload = async (file) => {
    const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!validTypes.includes(file.type)) { showToast("Invalid format recognized.", "error"); return; }
    if (file.size > 5 * 1024 * 1024) { showToast("File bypasses the 5MB firewall restriction.", "error"); return; }

    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("resume", file);

    try {
      await api.post("/resumes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      showToast("Data ingested & mapped.", "success");
      await loadResumes();
    } catch (err) {
      showToast(err?.response?.data?.message || "Upload sequence aborted.", "error");
    } finally { setUploading(false); setProgress(0); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/resumes/${toDelete._id}`);
      showToast("Data purged from system.", "success");
      setResumes(prev => prev.filter(r => r._id !== toDelete._id));
    } catch { showToast("Purge action failed.", "error"); }
    finally { setDeleting(false); setToDelete(null); }
  };

  const handleScore = async (resume) => {
    setScoring(resume._id);
    try {
       await api.post(`/scores/${resume._id}`);
       showToast("Diagnostic complete.", "success");
       await loadResumes();
    } catch { showToast("Diagnostic engine failed.", "error"); }
    finally { setScoring(null); }
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-5xl mx-auto pb-20">

        {/* ── Header ─────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono text-primary font-bold uppercase tracking-[0.2em] mb-2">Ingestion Node</p>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tight leading-tight">Identity Matrix</h1>
            <p className="text-sm text-gray-400 mt-2 font-medium">Link your professional DNA to power the AI career suite.</p>
          </div>

          {!loading && resumes.length > 0 && (
            <div className="flex gap-2 shrink-0">
              <div className="glass-panel px-4 py-2 flex items-center gap-2">
                <span className="text-white font-bold">{resumes.length}</span>
                <span className="text-xs font-mono uppercase tracking-widest text-gray-400">Total</span>
              </div>
              {resumes.filter(r => r.score != null).length > 0 && (
                <div className="bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-xl flex items-center gap-2">
                  <StarIcon />
                  <span className="text-xs font-bold font-mono uppercase tracking-widest">{resumes.filter(r => r.score != null).length} Scored</span>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* ── Upload & Tips ───────────────────────────────────── */}
        <UploadZone onUpload={handleUpload} uploading={uploading} progress={progress} />
        <TipStrip />

        {/* ── Resume list ─────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-44 glass-panel animate-pulse-glow" />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-4 shadow-inner">
               <FileIcon />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight mb-2">No active data links</h3>
            <p className="text-sm text-gray-400 font-medium max-w-sm">Establish your first connection by uploading a CV. The system requires input to operate.</p>
          </motion.div>
        ) : (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Active Links</h2>
              <Link to="/score" className="flex items-center gap-2 text-xs font-bold font-mono tracking-widest text-gray-400 hover:text-white uppercase transition-colors">
                Initialize All <ArrowIcon />
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
              {resumes.map((r, i) => (
                <ResumeCard key={r._id} resume={{ ...r, score: scoring === r._id ? null : r.score }} onDelete={setToDelete} onScore={handleScore} index={i} />
              ))}
            </div>
          </div>
        )}

      </div>

      <AnimatePresence>
        {toDelete && <DeleteModal resume={toDelete} onConfirm={handleDelete} onCancel={() => setToDelete(null)} loading={deleting} />}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>

    </DashboardLayout>
  );
};

export default ResumePage;
