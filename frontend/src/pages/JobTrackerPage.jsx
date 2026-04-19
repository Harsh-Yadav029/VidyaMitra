// ============================================================
//  VidyaMitra — JobTrackerPage.jsx
//  Redesigned: Next-Gen AI Glassmorphism
// ============================================================

import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import AILoader from "../components/AILoader";

const APPLICATIONS_API = "/tracker/applications";

// ── Icons ─────────────────────────────────────────────────────
const Svg = ({ size = 14, sw = 1.75, children, className="" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);
const IconPlus    = () => <Svg><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Svg>;
const IconX       = () => <Svg sw={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>;
const IconLink    = () => <Svg><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></Svg>;
const IconList    = () => <Svg><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></Svg>;
const IconKanban  = () => <Svg><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></Svg>;
const IconSearch  = () => <Svg><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>;
const IconStarF   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IconStar    = () => <Svg><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></Svg>;
const IconClock   = () => <Svg><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Svg>;
const IconPin     = () => <Svg><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></Svg>;

// ── Constants ─────────────────────────────────────────────────
const STATUSES = [
  { id: "saved",      label: "Saved",      theme: "bg-white/5 border-white/10 text-gray-400" },
  { id: "applied",    label: "Applied",    theme: "bg-primary/10 border-primary/20 text-primary shadow-neon-cyan" },
  { id: "screening",  label: "Screening",  theme: "bg-warning/10 border-warning/20 text-warning shadow-neon-warning" },
  { id: "interview",  label: "Interview",  theme: "bg-secondary/10 border-secondary/20 text-secondary shadow-neon-purple" },
  { id: "offer",      label: "Offer",      theme: "bg-success/10 border-success/40 text-success shadow-[0_0_15px_rgba(34,197,94,0.3)]" },
  { id: "accepted",   label: "Accepted",   theme: "bg-success border-success text-white shadow-neon-success" },
  { id: "rejected",   label: "Rejected",   theme: "bg-danger/10 border-danger/20 text-danger shadow-[0_0_10px_rgba(239,68,68,0.2)]" },
  { id: "withdrawn",  label: "Withdrawn",  theme: "bg-orange-500/10 border-orange-500/20 text-orange-400" },
];

const PRIORITIES = [
  { id: "high",   label: "Critical", theme: "bg-danger/20 text-danger border border-danger/30" },
  { id: "medium", label: "Elevated", theme: "bg-warning/20 text-warning border border-warning/30" },
  { id: "low",    label: "Routine",  theme: "bg-white/10 text-gray-300 border border-white/20" },
];

const JOB_TYPES = ["full-time", "part-time", "internship", "contract", "freelance"];

const statusInfo = (id) => STATUSES.find(s => s.id === id) || STATUSES[0];
const priorityInfo = (id) => PRIORITIES.find(p => p.id === id) || PRIORITIES[1];

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";
const daysAgo = (d) => {
  if (!d) return "";
  const diff = Math.floor((Date.now() - new Date(d)) / 86400000);
  return diff === 0 ? "Today" : diff === 1 ? "1 day ago" : `${diff} days ago`;
};

// ── Reusable Field ────────────────────────────────────────────
const Field = ({ label, value, onChange, placeholder, type = "text", rows, options, required }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && (
      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest font-mono">
        {label}{required && <span className="text-primary ml-1">*</span>}
      </label>
    )}
    {options ? (
      <select value={value} onChange={e => onChange(e.target.value)} className="vm-input w-full text-sm font-medium">
        <option value="">— Select —</option>
        {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    ) : rows ? (
      <textarea rows={rows} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="vm-input w-full text-sm font-medium resize-y" />
    ) : (
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="vm-input w-full text-sm font-medium" />
    )}
  </div>
);

// ── Add / Edit Modal ──────────────────────────────────────────
const ApplicationModal = ({ app, onClose, onSave }) => {
  const isEdit = !!app?._id;
  const [form, setForm] = useState({
    company: "", role: "", location: "", jobType: "", salary: "",
    jobUrl: "", source: "", status: "saved", priority: "medium",
    appliedDate: "", deadlineDate: "", nextFollowUp: "",
    contactName: "", contactEmail: "", notes: "", coverLetter: "",
    isFavorite: false,
    ...(app || {}),
    ...(app && {
      appliedDate:  app.appliedDate  ? app.appliedDate.slice(0, 10)  : "",
      deadlineDate: app.deadlineDate ? app.deadlineDate.slice(0, 10) : "",
      nextFollowUp: app.nextFollowUp ? app.nextFollowUp.slice(0, 10) : "",
    }),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.company.trim() || !form.role.trim()) { setError("Company and Role required."); return; }
    setSaving(true);
    try {
      if (isEdit) {
        const res = await api.put(`${APPLICATIONS_API}/${app._id}`, form);
        onSave(res.data.application, "edit");
      } else {
        const res = await api.post(APPLICATIONS_API, form);
        onSave(res.data.application, "add");
      }
      onClose();
    } catch (e) { setError(e.response?.data?.message || "Transmission failed."); } 
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="relative bg-black/80 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden glass-panel">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/40">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse" />
            {isEdit ? "Edit Vector" : "Log New Vector"}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors"><IconX/></button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 scroller-smooth flex-1">
          {error && <p className="text-xs font-bold text-danger bg-danger/10 border border-danger/20 rounded-xl px-4 py-3">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Faction (Company)" value={form.company} onChange={v => set("company", v)} placeholder="Google" required />
            <Field label="Designation (Role)" value={form.role} onChange={v => set("role", v)} placeholder="Senior Engineer" required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Sector (Location)" value={form.location} onChange={v => set("location", v)} placeholder="Remote / Cyberjaya" />
            <Field label="Classification" value={form.jobType} onChange={v => set("jobType", v)} options={JOB_TYPES.map(j => ({ value: j, label: j.toUpperCase() }))} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Current Status" value={form.status} onChange={v => set("status", v)} options={STATUSES.map(s => ({ value: s.id, label: s.label }))} />
            <Field label="Priority Level" value={form.priority} onChange={v => set("priority", v)} options={PRIORITIES.map(p => ({ value: p.id, label: p.label }))} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Compensation Unit" value={form.salary} onChange={v => set("salary", v)} placeholder="100k Credits" />
            <Field label="Acquisition Source" value={form.source} onChange={v => set("source", v)} placeholder="Referral, Extranet..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Field label="Applied Timestamp" value={form.appliedDate} onChange={v => set("appliedDate", v)} type="date" />
            <Field label="Expiration Date" value={form.deadlineDate} onChange={v => set("deadlineDate", v)} type="date" />
            <Field label="Next Ping" value={form.nextFollowUp} onChange={v => set("nextFollowUp", v)} type="date" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Comm Link Name" value={form.contactName} onChange={v => set("contactName", v)} placeholder="Recruiter Identity" />
            <Field label="Comm Link Address" value={form.contactEmail} onChange={v => set("contactEmail", v)} placeholder="signal@domain.com" type="email" />
          </div>

          <Field label="Network Node (URL)" value={form.jobUrl} onChange={v => set("jobUrl", v)} placeholder="https://..." />
          <Field label="Encrypted Notes" value={form.notes} onChange={v => set("notes", v)} placeholder="Additional intel..." rows={3} />

          <label className="flex items-center gap-3 cursor-pointer group w-max">
            <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${form.isFavorite ? 'bg-warning/20 border-warning text-warning shadow-neon-warning' : 'bg-black/60 border-white/10 group-hover:border-white/30'}`}>
               {form.isFavorite && <IconStar/>}
            </div>
            <input type="checkbox" checked={form.isFavorite} onChange={e => set("isFavorite", e.target.checked)} className="hidden" />
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover:text-white transition-colors">Mark Critical</span>
          </label>
        </div>

        <div className="flex gap-4 px-6 py-5 border-t border-white/5 bg-black/40">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-500 bg-white/5 hover:bg-white/10 transition-colors">Abort</button>
          <button onClick={handleSubmit} disabled={saving} className="flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-primary text-white shadow-neon-cyan hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
            {saving ? <IconClock className="animate-spin" /> : null}
            {saving ? "Transmitting..." : isEdit ? "Update Matrix" : "Log Application"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Detail Drawer ─────────────────────────────────────────────
const DetailDrawer = ({ id, onClose, onEdit, onDelete }) => {
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    (async () => {
      try { const res = await api.get(`${APPLICATIONS_API}/${id}`); setApp(res.data.application); } 
      catch {} finally { setLoading(false); }
    })();
  }, [id]);

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    setUpdatingStatus(true);
    try {
      const res = await api.patch(`${APPLICATIONS_API}/${id}/status`, { status: newStatus, note: statusNote });
      setApp(res.data.application);
      setNewStatus(""); setStatusNote("");
    } catch {} finally { setUpdatingStatus(false); }
  };

  const si = app ? statusInfo(app.status) : null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="w-full max-w-md bg-black/80 backdrop-blur-3xl border-l border-white/10 h-full flex flex-col shadow-2xl relative z-10 glass-panel">
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center"><IconClock className="w-8 h-8 text-primary animate-spin" /></div>
        ) : !app ? (
          <div className="flex-1 flex items-center justify-center text-gray-500 font-mono text-sm uppercase">Node Not Found</div>
        ) : (
          <>
            <div className="px-6 py-6 border-b border-white/10 bg-black/40 shrink-0">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight mb-1">{app.role}</h2>
                  <p className="text-sm font-medium text-gray-400">{app.company}{app.location ? ` // ${app.location}` : ""}</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-lg bg-white/5 text-gray-500 hover:text-white hover:bg-white/10 transition-colors"><IconX/></button>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase border ${si.theme}`}>{si.label}</span>
                {app.priority && <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase ${priorityInfo(app.priority).theme}`}>{app.priority}</span>}
                {app.isFavorite && <span className="px-2.5 py-1 rounded-md bg-warning/10 border border-warning/20 text-warning flex items-center shadow-neon-warning"><IconStarF/></span>}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scroller-smooth space-y-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { l: "Compensation", v: app.salary }, { l: "Designation", v: app.jobType }, { l: "Source", v: app.source },
                  { l: "Applied", v: fmtDate(app.appliedDate) }, { l: "Deadline", v: fmtDate(app.deadlineDate) }, { l: "Next Ping", v: fmtDate(app.nextFollowUp) }
                ].map((item, i) => item.v && (
                  <div key={i} className="p-3 bg-white/5 border border-white/5 rounded-xl">
                     <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-1">{item.l}</p>
                     <p className="text-sm font-bold text-gray-200">{item.v}</p>
                  </div>
                ))}
              </div>

              {(app.contactName || app.contactEmail) && (
                <div>
                  <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-3">Comm Link Established</h3>
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-primary/20 rounded-full blur-xl pointer-events-none" />
                     <p className="text-sm font-bold text-white relative z-10">{app.contactName || "Unknown Identity"}</p>
                     {app.contactEmail && <p className="text-xs font-medium text-primary mt-1 relative z-10">{app.contactEmail}</p>}
                  </div>
                </div>
              )}

              {app.jobUrl && (
                <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-primary hover:bg-white/10 transition-colors group">
                  <span className="truncate mr-4">Access Job Node</span>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform"><IconLink/></div>
                </a>
              )}

              {app.notes && (
                <div>
                  <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-3">Vector Intel</h3>
                  <p className="text-sm font-medium text-gray-300 leading-relaxed bg-black/40 border border-white/5 rounded-xl p-4">{app.notes}</p>
                </div>
              )}

              <div className="bg-black/60 border border-white/10 rounded-2xl p-5">
                <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-4">Command: Update Status</h3>
                <div className="space-y-3">
                  <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="vm-input w-full text-sm font-medium">
                    <option value="">— Select New Vector —</option>
                    {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                  <input value={statusNote} onChange={e => setStatusNote(e.target.value)} placeholder="Append note (optional)" className="vm-input w-full text-sm font-medium" />
                  <button onClick={handleStatusUpdate} disabled={!newStatus || updatingStatus} className="w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 transition-colors">
                    {updatingStatus ? "Processing..." : "Commit Update"}
                  </button>
                </div>
              </div>

              {app.timeline?.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-widest mb-4">Event Log</h3>
                  <div className="pl-3 space-y-6 border-l border-white/10 py-2 relative">
                    {[...app.timeline].reverse().map((t, i) => {
                      const s = statusInfo(t.status);
                      return (
                        <div key={i} className="relative">
                          <div className={`absolute -left-[17px] top-1 w-3 h-3 rounded-full border-[3px] border-black shadow-[0_0_8px_currentColor]`} style={{ color: s.theme.includes('primary') ? '#8b5cf6' : s.theme.includes('success') ? '#22c55e' : s.theme.includes('warning') ? '#f59e0b' : s.theme.includes('danger') ? '#ef4444' : '#6b7280', backgroundColor: 'currentColor' }} />
                          <p className="text-sm font-bold text-gray-200 mb-0.5">{s.label}</p>
                          {t.note && <p className="text-xs font-medium text-gray-400 mb-1">{t.note}</p>}
                          <p className="text-[10px] font-mono uppercase text-gray-600">{fmtDate(t.date)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 px-6 py-5 border-t border-white/10 bg-black/40 shrink-0">
              <button onClick={() => onEdit(app)} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white uppercase tracking-wider hover:bg-white/10 transition-colors">Reconfigure</button>
              <button onClick={() => onDelete(app._id)} className="px-5 py-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-bold uppercase tracking-wider hover:bg-danger/20 transition-colors">Purge</button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

// ── Application Card (List View) ──────────────────────────────
const AppCard = ({ app, onClick }) => {
  const si = statusInfo(app.status);
  const pi = priorityInfo(app.priority);
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={() => onClick(app._id)} className="bg-black/40 border border-white/5 hover:border-primary/30 rounded-2xl p-5 cursor-pointer transition-all group glass-panel relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/0 rounded-full blur-[30px] pointer-events-none group-hover:bg-primary/20 transition-colors" />
      <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-white truncate mb-1">{app.role}</p>
          <p className="text-[11px] font-mono uppercase tracking-widest font-bold text-gray-500 truncate">{app.company}{app.location ? ` // ${app.location}` : ""}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {app.isFavorite && <IconStarF className="text-warning"/>}
          <span className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase tracking-widest font-bold border ${si.theme}`}>{si.label}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-3 mb-4 text-xs font-bold text-gray-400 relative z-10">
        {app.jobType && <span className="uppercase">{app.jobType}</span>}
        {app.salary  && <span className="text-success">{app.salary}</span>}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
        <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-widest font-bold ${pi.theme}`}>{app.priority}</span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-gray-600 flex items-center gap-1.5"><IconClock className="w-3" />{daysAgo(app.createdAt)}</span>
      </div>
    </motion.div>
  );
};

// ── Kanban Column ─────────────────────────────────────────────
const KanbanColumn = ({ status, apps, onCardClick }) => {
  const si = statusInfo(status.id);
  return (
    <div className="flex-shrink-0 w-[300px] flex flex-col h-full bg-black/20 rounded-2xl border border-white/5 p-3 relative overflow-hidden">
      <div className={`flex items-center justify-between px-4 py-3 rounded-xl mb-4 border relative z-10 ${si.theme.replace('shadow-neon', 'shadow-none')} bg-black/60 backdrop-blur-xl`}>
         <span className="text-xs font-bold uppercase tracking-widest text-current">{si.label}</span>
         <span className="text-[11px] font-mono font-bold bg-white/10 px-2 py-0.5 rounded-md">{apps.length}</span>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto scroller-smooth pb-10 relative z-10">
        <AnimatePresence>
          {apps.map(app => (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} key={app._id} onClick={() => onCardClick(app._id)} className="bg-black/60 border border-white/10 rounded-xl p-4 cursor-pointer hover:border-primary/40 focus:border-primary/40 hover:-translate-y-1 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 w-16 h-16 bg-primary/0 rounded-full blur-[20px] pointer-events-none group-hover:bg-primary/20 transition-colors" />
               <p className="text-sm font-bold text-gray-200 truncate mb-1 relative z-10 group-hover:text-white transition-colors">{app.role}</p>
               <p className="text-[10px] font-mono uppercase tracking-widest font-bold text-gray-500 truncate mb-2 relative z-10">{app.company}</p>
               <div className="flex items-center justify-between mt-4 relative z-10">
                 <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-widest font-bold ${priorityInfo(app.priority).theme}`}>{app.priority}</span>
                 {app.isFavorite && <IconStarF className="text-warning w-3.5" />}
               </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {apps.length === 0 && (
          <div className="h-24 border border-dashed border-white/10 rounded-xl flex items-center justify-center text-gray-600 text-xs font-bold uppercase tracking-widest">
            Void
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────
export default function JobTrackerPage() {
  const [apps, setApps]           = useState([]);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [viewMode, setViewMode]   = useState("kanban"); 
  const [showModal, setShowModal] = useState(false);
  const [editApp, setEditApp]     = useState(null);
  const [detailId, setDetailId]   = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [search, setSearch]       = useState("");

  const loadApps = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus)   params.set("status", filterStatus);
      if (filterPriority) params.set("priority", filterPriority);
      if (search)         params.set("search", search);
      const res = await api.get(`${APPLICATIONS_API}?${params}`);
      setApps(res.data.applications || []);
      setStats(res.data.stats);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { const t = setTimeout(loadApps, 300); return () => clearTimeout(t); }, [filterStatus, filterPriority, search]);

  const handleSave = (saved, type) => {
    if (type === "add") setApps(a => [saved, ...a]);
    else setApps(a => a.map(x => x._id === saved._id ? saved : x));
    setStats(s => s ? ({ ...s, total: type === "add" ? s.total + 1 : s.total }) : s);
  };

  const handleDelete = async (id) => {
    if (!confirm("Initiate purge sequence for this application?")) return;
    try {
      await api.delete(`${APPLICATIONS_API}/${id}`);
      setApps(a => a.filter(x => x._id !== id));
      setDetailId(null);
    } catch { alert("Purge failed."); }
  };

  const handleEdit = (app) => { setEditApp(app); setDetailId(null); setShowModal(true); };

  const kanbanGroups = STATUSES.reduce((acc, s) => { acc[s.id] = apps.filter(a => a.status === s.id); return acc; }, {});

  const statCards = [
    { label: "Total Vectors",    v: stats?.total || 0,     theme: "text-white shadow-none" },
    { label: "Active Uplinks",   v: stats?.applied || 0,   theme: "text-primary shadow-neon-cyan" },
    { label: "Engagements",      v: stats?.interview || 0, theme: "text-secondary shadow-neon-purple" },
    { label: "Offers Acquired",  v: stats?.offer || 0,     theme: "text-success shadow-[0_0_15px_rgba(34,197,94,0.3)]" },
    { label: "Terminations",     v: stats?.rejected || 0,  theme: "text-danger shadow-[0_0_15px_rgba(239,68,68,0.3)]" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-[1400px] flex flex-col h-[calc(100vh-80px)] relative mx-auto w-full pb-6">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-6 shrink-0 relative z-10 pt-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-3 shadow-neon-cyan">
               <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
               <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-primary">Live Tracking</span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Application Grid</h1>
            <p className="text-sm font-medium text-gray-500">Monitor active employment vectors.</p>
          </div>
          <button onClick={() => { setEditApp(null); setShowModal(true); }} className="vm-btn-primary flex items-center gap-2 shadow-neon-cyan hover:scale-[1.02]">
            <IconPlus /> Log Vector
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6 shrink-0 relative z-10">
          {statCards.map((s, i) => (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={s.label} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col glass-panel shadow-lg">
                <p className={`text-2xl font-bold mb-1 ${s.theme}`}>{s.v}</p>
                <p className="text-[10px] font-mono uppercase tracking-widest font-bold text-gray-500">{s.label}</p>
             </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6 shrink-0 bg-black/40 border border-white/5 p-3 rounded-2xl relative z-10">
          <div className="relative flex-1 min-w-[200px] group">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter coordinates..." className="vm-input w-full pl-9 h-10 border-transparent bg-white/5 hover:bg-white/10" />
          </div>

          <div className="flex items-center gap-3">
             <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="vm-input h-10 border-transparent bg-white/5 hover:bg-white/10 w-40">
                <option value="">All Statuses</option>
                {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
             </select>
             <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="vm-input h-10 border-transparent bg-white/5 hover:bg-white/10 w-40">
                <option value="">All Priorities</option>
                {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
             </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-black/60 border border-white/10 rounded-xl ml-auto">
            {[{v:"kanban", I:IconKanban}, {v:"list", I:IconList}].map(m => (
              <button key={m.v} onClick={() => setViewMode(m.v)} className={`
                 w-9 h-9 rounded-lg flex items-center justify-center transition-all shadow-sm
                 ${viewMode === m.v ? 'bg-primary border border-primary/30 text-white shadow-neon-cyan text-white' : 'text-gray-500 hover:text-white'}
              `}>
                <m.I />
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-h-0 relative z-10 w-full mb-10 overflow-hidden">
          {loading ? (
             <div className="absolute inset-0 flex items-center justify-center"><AILoader /></div>
          ) : apps.length === 0 ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 border border-white/5 rounded-3xl">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-6 relative">
                   <div className="absolute inset-0 border border-dashed border-gray-500 rounded-2xl animate-[spin_10s_linear_infinite]" />
                   <IconKanban className="w-8 h-8" />
                </div>
                <p className="text-lg font-bold text-white mb-2">No Vectors Logged</p>
                <p className="text-sm font-medium text-gray-500 mb-6">Initialize tracking by logging an application.</p>
                <button onClick={() => setShowModal(true)} className="vm-btn-primary py-2 px-6 shadow-neon-cyan text-xs">Log First Vector</button>
             </div>
          ) : viewMode === "list" ? (
             <div className="h-full overflow-y-auto scroller-smooth pr-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 align-top content-start pb-20">
                <AnimatePresence>
                   {apps.map(app => <AppCard key={app._id} app={app} onClick={setDetailId} />)}
                </AnimatePresence>
             </div>
          ) : (
             <div className="h-full w-full overflow-x-auto scroller-smooth pb-20 -mx-6 px-6">
                <div className="flex gap-4 h-full min-w-max pb-4">
                   {STATUSES.map(s => <KanbanColumn key={s.id} status={s} apps={kanbanGroups[s.id] || []} onCardClick={setDetailId} />)}
                </div>
             </div>
          )}
        </div>
      </div>

      <AnimatePresence>
         {showModal && <ApplicationModal app={editApp} onClose={() => { setShowModal(false); setEditApp(null); }} onSave={handleSave} />}
         {detailId  && <DetailDrawer id={detailId} onClose={() => setDetailId(null)} onEdit={handleEdit} onDelete={handleDelete} />}
      </AnimatePresence>
    </DashboardLayout>
  );
}
