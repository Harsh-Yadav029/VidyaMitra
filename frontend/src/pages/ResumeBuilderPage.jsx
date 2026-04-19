import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import AILoader from "../components/AILoader";

// ── Icons ────────────────────────────────────────────────────
const Svg = ({ size = 16, className = "", children, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
    {children}
  </svg>
);
const IconPlus    = () => <Svg size={14}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Svg>;
const IconTrash   = () => <Svg size={14}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></Svg>;
const IconDrag    = () => <Svg size={14}><circle cx="9" cy="5" r="1.5" fill="currentColor"/><circle cx="9" cy="12" r="1.5" fill="currentColor"/><circle cx="9" cy="19" r="1.5" fill="currentColor"/><circle cx="15" cy="5" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/><circle cx="15" cy="19" r="1.5" fill="currentColor"/></Svg>;
const IconDownload= () => <Svg size={14}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Svg>;
const IconSave    = () => <Svg size={14}><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></Svg>;
const IconEye     = () => <Svg size={14}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></Svg>;
const IconSpin    = () => <Svg size={14} className="animate-spin"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity="0.2"/><path d="M21 12a9 9 0 00-9-9"/></Svg>;
const IconCheck   = () => <Svg size={12} strokeWidth={2.5}><polyline points="20 6 9 17 4 12"/></Svg>;
const IconSpark   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IconChev    = ({ open }) => <Svg size={12} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9"/></Svg>;

// ── Default Resume State ──────────────────────────────────────
const defaultResume = () => ({
  personalInfo: { name: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "", summary: "" },
  experience: [], education: [], skills: [], projects: [], certifications: [],
});

const uid = () => Math.random().toString(36).slice(2, 9);

// ── UI Components ─────────────────────────────────────────────
const MonoLabel = ({ children, className = "" }) => (
  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${className}`}>
    {children}
  </span>
);

const Field = ({ label, value, onChange, placeholder, multiline = false, rows = 3, hint }) => (
  <div className="flex flex-col gap-1.5 w-full">
    <label className="text-[11px] font-bold text-gray-400 font-sans tracking-wide">{label}</label>
    {multiline ? (
      <textarea
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        className="vm-input w-full resize-y text-sm placeholder:text-gray-600"
      />
    ) : (
      <input
        type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="vm-input w-full text-sm placeholder:text-gray-600"
      />
    )}
    {hint && <p className="text-[10px] text-gray-500 font-medium">{hint}</p>}
  </div>
);

const Section = ({ title, children, onAdd, addLabel, collapsible = true, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-black/40 border border-white/5 rounded-2xl overflow-hidden mb-3 backdrop-blur-sm relative group transition-all">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] pointer-events-none group-hover:bg-primary/10 transition-colors" />
      
      <div 
        onClick={() => collapsible && setOpen(o => !o)}
        className={`flex items-center justify-between p-4 relative z-10 transition-colors ${collapsible ? 'cursor-pointer hover:bg-white/5' : ''} ${open ? 'border-b border-white/5' : ''}`}
      >
        <span className="text-sm font-bold text-gray-200 tracking-wide">{title}</span>
        <div className="flex items-center gap-3">
          {onAdd && open && (
            <button
              onClick={e => { e.stopPropagation(); onAdd(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors"
            >
              <IconPlus /> {addLabel || "Add"}
            </button>
          )}
          {collapsible && <span className="text-gray-500"><IconChev open={open} /></span>}
        </div>
      </div>
      
      <AnimatePresence>
        {open && (
           <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative z-10">
             <div className="p-4 flex flex-col gap-3">{children}</div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EntryCard = ({ children, onDelete, title }) => (
  <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-3 relative group hover:border-primary/30 transition-colors duration-300">
     <div className="absolute top-0 left-0 w-1 h-full bg-primary/0 group-hover:bg-primary group-hover:shadow-neon-cyan transition-all rounded-l-xl" />
     <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
           <span className="text-gray-600 cursor-grab hover:text-gray-400 active:cursor-grabbing"><IconDrag /></span>
           <span className="text-xs font-bold text-gray-300">{title || "New Entry"}</span>
        </div>
        <button onClick={onDelete} className="p-1.5 rounded-lg text-gray-500 hover:text-danger hover:bg-danger/20 transition-all opacity-0 group-hover:opacity-100">
           <IconTrash />
        </button>
     </div>
     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children}
     </div>
  </div>
);

// ── LIVE PREVIEW ──────────────────────────────────────────────
const ResumePreview = ({ data, template }) => {
  const { personalInfo: p, experience, education, skills, projects, certifications } = data;

  const styles = {
    modern: {
      root:         { fontFamily: "Outfit, system-ui, sans-serif", fontSize: "9.5pt", lineHeight: "1.45", color: "#111", background: "#fff", padding: "32px 36px", minHeight: "297mm", boxSizing: "border-box" },
      name:         { fontSize: "24pt", fontWeight: "800", letterSpacing: "-0.03em", color: "#111", marginBottom: "4px" },
      contact:      { fontSize: "8.5pt", color: "#555", display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "12px", fontWeight: "500" },
      sectionTitle: { fontSize: "10pt", fontWeight: "800", textTransform: "uppercase", letterSpacing: "0.1em", color: "#222", borderBottom: "2px solid #111", paddingBottom: "4px", marginBottom: "10px", marginTop: "16px" },
      jobTitle:     { fontSize: "11pt", fontWeight: "700", color: "#111" },
      company:      { fontSize: "9.5pt", color: "#555", fontWeight: "600" },
      date:         { fontSize: "9pt", color: "#777", fontWeight: "500" },
      bullet:       { fontSize: "9.5pt", color: "#333", lineHeight: "1.5", marginBottom: "3px" },
      summary:      { fontSize: "10pt", color: "#333", lineHeight: "1.6", marginBottom: "10px" },
      skill:        { display: "inline-block", padding: "2px 10px", borderRadius: "100px", background: "#f0f0f0", fontSize: "8.5pt", color: "#222", marginRight: "6px", marginBottom: "6px", fontWeight: "600" },
    },
    minimal: {
      root:         { fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "9pt", lineHeight: "1.5", color: "#1a1a1a", background: "#fff", padding: "36px 40px", minHeight: "297mm", boxSizing: "border-box" },
      name:         { fontSize: "20pt", fontWeight: "500", letterSpacing: "-0.03em", color: "#000", marginBottom: "3px" },
      contact:      { fontSize: "8pt", color: "#666", display: "flex", gap: "14px", flexWrap: "wrap", marginBottom: "14px" },
      sectionTitle: { fontSize: "8pt", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.12em", color: "#999", borderBottom: "none", borderLeft: "2px solid #1a1a1a", paddingLeft: "8px", marginBottom: "8px", marginTop: "16px" },
      jobTitle:     { fontSize: "10pt", fontWeight: "600", color: "#1a1a1a" },
      company:      { fontSize: "9pt", color: "#666" },
      date:         { fontSize: "8pt", color: "#999" },
      bullet:       { fontSize: "9pt", color: "#333", lineHeight: "1.6", marginBottom: "2px" },
      summary:      { fontSize: "9pt", color: "#444", lineHeight: "1.7", marginBottom: "12px" },
      skill:        { display: "inline-block", fontSize: "8.5pt", color: "#444", marginRight: "12px", marginBottom: "4px" },
    },
    classic: {
      root:         { fontFamily: "Georgia, serif", fontSize: "9.5pt", lineHeight: "1.45", color: "#111", background: "#fff", padding: "28px 32px", minHeight: "297mm", boxSizing: "border-box" },
      name:         { fontSize: "20pt", fontWeight: "700", textAlign: "center", color: "#000", marginBottom: "2px" },
      contact:      { fontSize: "8.5pt", color: "#555", display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginBottom: "10px" },
      sectionTitle: { fontSize: "10pt", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em", color: "#000", borderBottom: "2px solid #000", paddingBottom: "2px", marginBottom: "8px", marginTop: "14px" },
      jobTitle:     { fontSize: "10pt", fontWeight: "700", color: "#000" },
      company:      { fontSize: "9pt", color: "#444", fontStyle: "italic" },
      date:         { fontSize: "8.5pt", color: "#666" },
      bullet:       { fontSize: "9.5pt", color: "#222", lineHeight: "1.5", marginBottom: "2px" },
      summary:      { fontSize: "9.5pt", color: "#333", lineHeight: "1.6", textAlign: "justify", marginBottom: "10px" },
      skill:        { display: "inline-block", fontSize: "9pt", color: "#222", marginRight: "10px", marginBottom: "3px" },
    },
  };

  const s = styles[template] || styles.modern;
  const Bullet = ({ text }) => (
    <div style={{ display: "flex", gap: "6px", alignItems: "flex-start", ...s.bullet }}>
      <span style={{ marginTop: "4px", flexShrink: 0, fontSize: "12pt" }}>•</span><span>{text}</span>
    </div>
  );

  return (
    <div style={s.root}>
      {p.name && <div style={s.name}>{p.name}</div>}
      <div style={s.contact}>
        {p.email    && <span>{p.email}</span>}
        {p.phone    && <span>{p.phone}</span>}
        {p.location && <span>{p.location}</span>}
        {p.linkedin && <span>{p.linkedin}</span>}
        {p.github   && <span>{p.github}</span>}
        {p.website  && <span>{p.website}</span>}
      </div>

      {p.summary && (
        <>
          <div style={s.sectionTitle}>Summary</div>
          <div style={s.summary}>{p.summary}</div>
        </>
      )}

      {experience.length > 0 && (
        <>
          <div style={s.sectionTitle}>Experience</div>
          {experience.map(exp => (
            <div key={exp.id} style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                <div>
                  <span style={s.jobTitle}>{exp.title}</span>
                  {exp.company && <span style={{ ...s.company, marginLeft: "6px" }}>| {exp.company}</span>}
                  {exp.location && <span style={{ ...s.date, marginLeft: "6px" }}>| {exp.location}</span>}
                </div>
                <span style={s.date}>{[exp.startDate, exp.endDate || (exp.current ? "Present" : "")].filter(Boolean).join(" – ")}</span>
              </div>
              {exp.bullets?.filter(b => b.trim()).map((b, i) => <Bullet key={i} text={b} />)}
            </div>
          ))}
        </>
      )}

      {education.length > 0 && (
        <>
          <div style={s.sectionTitle}>Education</div>
          {education.map(edu => (
            <div key={edu.id} style={{ marginBottom: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                <div>
                  <span style={s.jobTitle}>{edu.degree}{edu.field ? `, ${edu.field}` : ""}</span>
                  {edu.school && <span style={{ ...s.company, marginLeft: "6px" }}>| {edu.school}</span>}
                </div>
                <span style={s.date}>{[edu.startDate, edu.endDate].filter(Boolean).join(" – ")}</span>
              </div>
              {edu.gpa && <div style={{ ...s.date, marginTop: "1px" }}>GPA: {edu.gpa}</div>}
            </div>
          ))}
        </>
      )}

      {projects.length > 0 && (
        <>
          <div style={s.sectionTitle}>Projects</div>
          {projects.map(proj => (
            <div key={proj.id} style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                <div>
                  <span style={s.jobTitle}>{proj.name}</span>
                  {proj.tech && <span style={{ ...s.company, marginLeft: "6px" }}>| {proj.tech}</span>}
                </div>
                {proj.link && <span style={{ ...s.date, color: "#2563eb" }}>{proj.link}</span>}
              </div>
              {proj.description && <div style={{ ...s.bullet, marginTop: "2px", fontWeight: "500" }}>{proj.description}</div>}
              {proj.bullets?.filter(b => b.trim()).map((b, i) => <Bullet key={i} text={b} />)}
            </div>
          ))}
        </>
      )}

      {skills.length > 0 && (
        <>
          <div style={s.sectionTitle}>Skills</div>
          <div style={{ marginBottom: "6px" }}>
            {skills.map((cat, i) => (
              <div key={i} style={{ marginBottom: "6px" }}>
                {cat.category && <span style={{ ...s.date, fontWeight: "700", marginRight: "8px", color: s.root.color }}>{cat.category}:</span>}
                {cat.items?.filter(Boolean).map((sk, j) => <span key={j} style={s.skill}>{sk}</span>)}
              </div>
            ))}
          </div>
        </>
      )}

      {certifications.length > 0 && (
        <>
          <div style={s.sectionTitle}>Certifications</div>
          {certifications.map(cert => (
            <div key={cert.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={s.bullet}><strong>{cert.name}</strong>{cert.issuer ? ` · ${cert.issuer}` : ""}</span>
              {cert.date && <span style={s.date}>{cert.date}</span>}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

// ── Toast ────────────────────────────────────────────────────
const Toast = ({ msg, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  
  const colors = {
     success: "bg-success shadow-neon-success text-white",
     error: "bg-danger shadow-neon-danger text-white",
     info: "bg-primary shadow-neon-cyan text-white"
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-6 right-6 z-[999] flex items-center gap-3 px-4 py-3 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
      <div className={`w-2 h-2 rounded-full ${colors[type]||colors.info} animate-pulse`} />
      <span className="text-sm font-bold text-gray-200 tracker-wide">{msg}</span>
      <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors ml-2"><IconPlus className="rotate-45" /></button>
    </motion.div>
  );
};

// ── ScaledA4 ─────────────────────────────────────────────────
const A4_WIDTH_PX = 794; 
const ScaledA4 = ({ previewRef, resume, template, previewMode }) => {
  const containerRef = useRef();
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const available = containerRef.current.parentElement?.clientWidth || 600;
      const usable = available - 48;
      setScale(Math.min(1, usable / A4_WIDTH_PX));
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current?.parentElement) ro.observe(containerRef.current.parentElement);
    return () => ro.disconnect();
  }, [previewMode]);

  return (
    <div ref={containerRef} style={{ width: A4_WIDTH_PX * scale, height: "auto", flexShrink: 0 }}>
      <div style={{ width: A4_WIDTH_PX, transformOrigin: "top left", transform: `scale(${scale})`, borderRadius: "8px", overflow: "hidden" }} className="shadow-2xl shadow-primary/10">
        <div ref={previewRef} className="bg-white">
          <ResumePreview data={resume} template={template} />
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────
export default function ResumeBuilderPage() {
  const [resume,   setResume]   = useState(defaultResume());
  const [template, setTemplate] = useState("modern");
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [toast,    setToast]    = useState(null);
  const [resumes,  setResumes]  = useState([]);
  const [importing,setImporting]= useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const previewRef = useRef();

  const showToast = (msg, type = "info") => setToast({ msg, type });

  useEffect(() => { api.get("/resumes").then(r => setResumes(r.data.resumes || [])).catch(() => {}); }, []);
  useEffect(() => { localStorage.setItem("vm_builder_draft", JSON.stringify(resume)); }, [resume]);
  useEffect(() => { try { const draft = localStorage.getItem("vm_builder_draft"); if (draft) setResume(JSON.parse(draft)); } catch {} }, []);

  const updatePersonal = (field, val) => setResume(r => ({ ...r, personalInfo: { ...r.personalInfo, [field]: val } }));
  const updateSection  = (section, id, field, val) => setResume(r => ({ ...r, [section]: r[section].map(item => item.id === id ? { ...item, [field]: val } : item) }));
  const addToSection   = (section, template) => setResume(r => ({ ...r, [section]: [...r[section], { id: uid(), ...template }] }));
  const removeFromSection = (section, id) => setResume(r => ({ ...r, [section]: r[section].filter(i => i.id !== id) }));

  const importFromResume = async (resumeId) => {
    setImporting(true);
    try {
      const res = await api.get(`/resumes/${resumeId}`);
      const d   = res.data?.resume?.parsedData || res.data?.parsedData;
      if (!d) { showToast("No parsed data found.", "error"); return; }
      setResume({
        personalInfo: {
          name:     d.contactInfo?.name     || d.name     || "",
          email:    d.contactInfo?.email    || d.email    || "",
          phone:    d.contactInfo?.phone    || d.phone    || "",
          location: d.contactInfo?.location || d.location || "",
          linkedin: d.contactInfo?.linkedin || "", github: d.contactInfo?.github || "", website: d.contactInfo?.website || "", summary: d.summary || "",
        },
        experience: (d.experience || []).map(e => ({
          id: uid(), title: e.title || e.role || "", company: e.company || "", location: e.location || "", startDate: e.startDate || e.start || "", endDate: e.endDate || e.end || "", current: e.current || false, bullets: Array.isArray(e.description) ? e.description : (e.description || "").split("\n").filter(Boolean),
        })),
        education: (d.education || []).map(e => ({
          id: uid(), degree: e.degree || "", field: e.field || e.major || "", school: e.institution || e.school || "", startDate: e.startDate || e.start || "", endDate: e.endDate || e.end || e.graduationDate || "", gpa: e.gpa || "",
        })),
        skills: (d.skills || []).length > 0 ? [{ id: uid(), category: "Technical", items: d.skills.map(s => typeof s === "string" ? s : s.name) }] : [],
        projects: (d.projects || []).map(p => ({
          id: uid(), name: p.name || "", tech: p.technologies?.join(", ") || p.tech || "", description: p.description || "", link: p.link || p.url || "", bullets: [],
        })),
        certifications: (d.certifications || []).map(c => ({
          id: uid(), name: c.name || c, issuer: c.issuer || "", date: c.date || "",
        })),
      });
      showToast("Resume template configured via AI.", "success");
    } catch { showToast("Import failed. Try again.", "error"); }
    finally { setImporting(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post("/builder", {
        title: resume.personalInfo?.name || "My Resume",
        template,
        personalInfo: {
          fullName: resume.personalInfo?.name || "",
          email: resume.personalInfo?.email || "",
          phone: resume.personalInfo?.phone || "",
          location: resume.personalInfo?.location || "",
          linkedin: resume.personalInfo?.linkedin || "",
          github: resume.personalInfo?.github || "",
          portfolio: resume.personalInfo?.website || "",
          summary: resume.personalInfo?.summary || "",
        },
        experience: resume.experience || [],
        education: resume.education || [],
        skills: resume.skills || [],
        projects: resume.projects || [],
        certifications: resume.certifications || [],
      });
      setSaved(true);
      showToast("Configuration saved securely.", "success");
      setTimeout(() => setSaved(false), 3000);
    } catch { showToast("Save failed.", "error"); }
    finally { setSaving(false); }
  };

  const handleDownload = () => {
    const content = previewRef.current?.innerHTML;
    if (!content) return;
    const win = window.open("", "_blank");
    win.document.write(`
      <html><head><title>${resume.personalInfo.name || "Resume"}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        @page { margin: 0; size: A4; }
        body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; background: #fff;}
        * { box-sizing: border-box; }
      </style></head>
      <body>${content}</body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 250);
  };

  const s = resume;
  const completeness = [s.personalInfo.name, s.personalInfo.email, s.personalInfo.summary, s.experience.length, s.education.length, s.skills.length].filter(Boolean).length;
  const completePct = Math.round((completeness / 6) * 100);

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-80px)] -mt-4 bg-black overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.1),transparent_50%)] pointer-events-none" />

        {/* ── LEFT PANEL — Editor ─────────────────────────────── */}
        <div className={`
          flex flex-col h-full bg-black/60 backdrop-blur-xl border-r border-white/5 relative z-20 transition-all duration-500 ease-out
          ${previewMode ? 'w-0 min-w-0 opacity-0' : 'w-[500px] min-w-[500px] opacity-100'}
        `}>
          
          {/* Header */}
          <div className="p-5 border-b border-white/5 sticky top-0 bg-black/60 backdrop-blur-xl z-[100]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-primary shadow-neon-cyan shrink-0">
                     <IconSave />
                  </div>
                  System Architect
                </h1>
                <p className="text-xs font-bold text-gray-500 ml-10 mt-1 uppercase tracking-widest font-mono">Build · Export · Deploy</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSave} disabled={saving}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all
                    ${saved ? 'bg-success/10 text-success border border-success/20 shadow-neon-success' : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 shadow-neon-cyan'}
                  `}
                >
                  {saving ? <IconSpin /> : saved ? <IconCheck /> : <IconSave />}
                  {saving ? "..." : saved ? "Stored" : "Save"}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-white/5">
              <div className="flex-1 h-1.5 bg-black rounded-full overflow-hidden border border-white/5 relative">
                <div 
                   className={`absolute top-0 left-0 h-full rounded-full transition-all duration-700 ${completePct === 100 ? 'bg-success shadow-neon-success' : 'bg-primary shadow-neon-cyan'}`} 
                   style={{ width: `${completePct}%` }}
                />
              </div>
              <MonoLabel className={completePct === 100 ? 'text-success' : 'text-primary'}>{completePct}% Compiled</MonoLabel>
            </div>
          </div>

          {resumes.filter(r => r.isParsed).length > 0 && (
            <div className="p-4 border-b border-white/5">
              <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
                <div className="w-6 h-6 rounded-md bg-primary text-white flex items-center justify-center shadow-neon-cyan shrink-0">
                  <IconSpark />
                </div>
                <div className="flex-1 text-xs font-bold text-gray-300">AI Import Source</div>
                <select
                  onChange={e => { if (e.target.value) importFromResume(e.target.value); e.target.value = ""; }}
                  disabled={importing}
                  className="bg-black/60 border border-white/10 rounded-lg text-primary text-xs font-bold px-3 py-1.5 outline-none cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <option value="">{importing ? "Engaging..." : "Select Resume"}</option>
                  {resumes.filter(r => r.isParsed).map(r => <option key={r._id} value={r._id}>{r.label || r.originalName}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-5 scroller-smooth pb-20">
            {/* ── Personal Info ──────────────────────────────── */}
            <Section title="Identity Matrix" defaultOpen>
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name"  value={s.personalInfo.name}     onChange={v => updatePersonal("name", v)}     placeholder="Commander Shepard" />
                  <Field label="Email"      value={s.personalInfo.email}    onChange={v => updatePersonal("email", v)}    placeholder="n7@alliance.mil" />
                  <Field label="Phone"      value={s.personalInfo.phone}    onChange={v => updatePersonal("phone", v)}    placeholder="+1 800 N7N7N7" />
                  <Field label="Location"   value={s.personalInfo.location} onChange={v => updatePersonal("location", v)} placeholder="Citadel" />
                  <Field label="LinkedIn"   value={s.personalInfo.linkedin} onChange={v => updatePersonal("linkedin", v)} placeholder="linkedin.com/in/shepard" />
                  <Field label="GitHub"     value={s.personalInfo.github}   onChange={v => updatePersonal("github", v)}   placeholder="github.com/normandy" />
                </div>
                <Field label="Profile Summary" value={s.personalInfo.summary} onChange={v => updatePersonal("summary", v)} placeholder="Executive summary of capabilities." multiline rows={3} />
              </div>
            </Section>

            {/* ── Experience ─────────────────────────────────── */}
            <Section title="Operational History" onAdd={() => addToSection("experience", { title: "", company: "", location: "", startDate: "", endDate: "", current: false, bullets: [""] })} addLabel="Add Duty">
              {s.experience.map(exp => (
                <EntryCard key={exp.id} title={exp.title || exp.company || "Pending Operation"} onDelete={() => removeFromSection("experience", exp.id)}>
                  <Field label="Designation" value={exp.title}     onChange={v => updateSection("experience", exp.id, "title", v)}     />
                  <Field label="Faction"     value={exp.company}   onChange={v => updateSection("experience", exp.id, "company", v)}   />
                  <Field label="Sector"      value={exp.location}  onChange={v => updateSection("experience", exp.id, "location", v)}  />
                  <Field label="Start Cycle" value={exp.startDate} onChange={v => updateSection("experience", exp.id, "startDate", v)} />
                  <Field label="End Cycle"   value={exp.current ? "Active" : exp.endDate} onChange={v => updateSection("experience", exp.id, "endDate", v)} />
                  
                  <div className="col-span-1 sm:col-span-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-400 cursor-pointer mb-4">
                      <input type="checkbox" checked={exp.current} onChange={e => updateSection("experience", exp.id, "current", e.target.checked)} className="accent-primary w-4 h-4 rounded" />
                      Current Deployment
                    </label>
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Action Reports</label>
                    {(exp.bullets || [""]).map((b, bi) => (
                      <div key={bi} className="flex gap-2 mb-2 items-start group">
                        <span className="text-gray-600 mt-2">◈</span>
                        <input
                          type="text" value={b}
                          onChange={e => { const nb = [...exp.bullets]; nb[bi] = e.target.value; updateSection("experience", exp.id, "bullets", nb); }}
                          onKeyDown={e => {
                            if (e.key === "Enter") { e.preventDefault(); const nb = [...exp.bullets]; nb.splice(bi + 1, 0, ""); updateSection("experience", exp.id, "bullets", nb); }
                            if (e.key === "Backspace" && b === "" && exp.bullets.length > 1) { const nb = exp.bullets.filter((_, i) => i !== bi); updateSection("experience", exp.id, "bullets", nb); }
                          }}
                          placeholder="Execute command..."
                          className="vm-input w-full p-2 text-xs flex-1 border-transparent focus:border-primary/50"
                        />
                        {exp.bullets.length > 1 && (
                          <button onClick={() => { const nb = exp.bullets.filter((_, i) => i !== bi); updateSection("experience", exp.id, "bullets", nb); }} className="text-gray-600 hover:text-danger p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <IconTrash />
                          </button>
                        )}
                      </div>
                    ))}
                    <button onClick={() => updateSection("experience", exp.id, "bullets", [...(exp.bullets || []), ""])} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary transition-colors mt-2">
                      <IconPlus /> Add Vector
                    </button>
                  </div>
                </EntryCard>
              ))}
            </Section>

            {/* ── Education ──────────────────────────────────── */}
            <Section title="Cognitive Training" onAdd={() => addToSection("education", { degree: "", field: "", school: "", startDate: "", endDate: "", gpa: "" })} addLabel="Add Training">
              {s.education.map(edu => (
                <EntryCard key={edu.id} title={edu.degree || edu.school || "New Training"} onDelete={() => removeFromSection("education", edu.id)}>
                  <Field label="Degree"     value={edu.degree}    onChange={v => updateSection("education", edu.id, "degree", v)} />
                  <Field label="Field"      value={edu.field}     onChange={v => updateSection("education", edu.id, "field", v)} />
                  <Field label="Facility"   value={edu.school}    onChange={v => updateSection("education", edu.id, "school", v)} />
                  <Field label="Rating"     value={edu.gpa}       onChange={v => updateSection("education", edu.id, "gpa", v)} />
                  <Field label="Start"      value={edu.startDate} onChange={v => updateSection("education", edu.id, "startDate", v)} />
                  <Field label="End"        value={edu.endDate}   onChange={v => updateSection("education", edu.id, "endDate", v)} />
                </EntryCard>
              ))}
            </Section>

            {/* ── Projects ───────────────────────────────────── */}
            <Section title="Special Projects" onAdd={() => addToSection("projects", { name: "", tech: "", description: "", link: "", bullets: [""] })} addLabel="Add Project">
              {s.projects.map(proj => (
                <EntryCard key={proj.id} title={proj.name || "Classified Build"} onDelete={() => removeFromSection("projects", proj.id)}>
                  <Field label="Codename"     value={proj.name}        onChange={v => updateSection("projects", proj.id, "name", v)} />
                  <Field label="Tech Matrix"  value={proj.tech}        onChange={v => updateSection("projects", proj.id, "tech", v)} />
                  <Field label="Uplink URL"   value={proj.link}        onChange={v => updateSection("projects", proj.id, "link", v)} />
                  <div />
                  <div className="col-span-1 sm:col-span-2">
                    <Field label="Directive Summary" value={proj.description} onChange={v => updateSection("projects", proj.id, "description", v)} multiline rows={2} />
                  </div>
                </EntryCard>
              ))}
            </Section>

            {/* ── Skills ─────────────────────────────────────── */}
            <Section title="Skill Protocols" onAdd={() => addToSection("skills", { category: "", items: [""] })} addLabel="Add Class">
              {s.skills.map((cat, ci) => (
                <div key={ci} className="bg-white/5 border border-white/10 rounded-xl p-4 mb-3 relative group focus-within:border-primary/40">
                  <div className="flex items-center justify-between mb-3">
                    <Field label="Class ID" value={cat.category} onChange={v => { const ns = [...s.skills]; ns[ci] = { ...ns[ci], category: v }; setResume(r => ({ ...r, skills: ns })); }} placeholder="Core Frameworks" />
                    <button onClick={() => removeFromSection("skills", cat.id || ci)} className="text-gray-500 hover:text-danger mt-4 ml-4"><IconTrash /></button>
                  </div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest block mb-2">Modules (CSV)</label>
                  <input
                    type="text" value={cat.items?.join(", ") || ""}
                    onChange={e => { const ns = [...s.skills]; ns[ci] = { ...ns[ci], items: e.target.value.split(",").map(x => x.trimStart()) }; setResume(r => ({ ...r, skills: ns })); }}
                    placeholder="React, Graph, Neutron..."
                    className="vm-input w-full"
                  />
                </div>
              ))}
            </Section>
            
             {/* ── Certifications ─────────────────────────────── */}
             <Section title="Clearances" onAdd={() => addToSection("certifications", { name: "", issuer: "", date: "" })} addLabel="Add Badge">
              {s.certifications.map(cert => (
                <EntryCard key={cert.id} title={cert.name || "New Badge"} onDelete={() => removeFromSection("certifications", cert.id)}>
                  <Field label="Badge Title" value={cert.name}   onChange={v => updateSection("certifications", cert.id, "name", v)} />
                  <Field label="Authority" value={cert.issuer} onChange={v => updateSection("certifications", cert.id, "issuer", v)} />
                  <Field label="Timestamp"   value={cert.date}   onChange={v => updateSection("certifications", cert.id, "date", v)} />
                </EntryCard>
              ))}
            </Section>

          </div>
        </div>

        {/* ── RIGHT PANEL — Preview ───────────────────────────── */}
        <div className="flex-1 flex flex-col bg-[#050505] relative z-10 min-w-0">
          
          <div className="h-16 border-b border-white/5 bg-black/60 backdrop-blur-xl flex items-center justify-between px-6 shrink-0 z-20">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
                {["modern", "minimal", "classic"].map(t => (
                  <button key={t} onClick={() => setTemplate(t)} className={`
                    px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                    ${template === t ? 'bg-primary/20 text-primary shadow-neon-cyan' : 'text-gray-500 hover:text-white'}
                  `}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button onClick={() => setPreviewMode(p => !p)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-wider">
                <IconEye /> {previewMode ? "Restore Editor" : "Focus Render"}
              </button>
              <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-wider shadow-neon-cyan hover:scale-105 transition-all">
                <IconDownload /> Deploy PDF
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto flex justify-center items-start p-8 md:p-12 bg-gradient-to-b from-black/40 to-[#020202]">
            <ScaledA4 previewRef={previewRef} resume={resume} template={template} previewMode={previewMode} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </DashboardLayout>
  );
}
