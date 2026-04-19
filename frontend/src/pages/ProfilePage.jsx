import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

// ── Icons ─────────────────────────────────────────────────────
const Svg = ({ size = 16, sw = 1.75, children, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);
const IconUser    = () => <Svg><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></Svg>;
const IconLock    = () => <Svg><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Svg>;
const IconBell    = () => <Svg><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></Svg>;
const IconShield  = () => <Svg><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></Svg>;
const IconCamera  = () => <Svg><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></Svg>;
const IconTrash   = () => <Svg size={14}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></Svg>;
const IconEye     = () => <Svg size={14}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></Svg>;
const IconEyeOff  = () => <Svg size={14}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></Svg>;
const IconCheck   = () => <Svg size={14} sw={2.5}><polyline points="20 6 9 17 4 12"/></Svg>;
const IconX       = () => <Svg size={14} sw={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>;
const IconGoogle  = () => (
  <svg width="14" height="14" viewBox="0 0 48 48" fill="none">
    <path d="M44.5 20H24v8.5h11.8C34.7 33.9 29.8 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" fill="#FFC107"/>
    <path d="M6.3 14.7l7 5.1C15.1 16.1 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 16.3 2 9.7 7.4 6.3 14.7z" fill="#FF3D00"/>
    <path d="M24 46c5.5 0 10.5-1.9 14.3-5.1l-6.6-5.6C29.7 36.9 26.9 38 24 38c-5.7 0-10.6-3.8-12.4-9l-7 5.3C8.4 41.5 15.6 46 24 46z" fill="#4CAF50"/>
    <path d="M44.5 20H24v8.5h11.8c-.9 2.9-2.8 5.4-5.3 7.1l6.6 5.6C41.5 37.9 45 32 45 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2"/>
  </svg>
);
const IconLink = () => <Svg><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></Svg>;
const IconSpark = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IconSpin = ({ className }) => <Svg className={`animate-spin ${className}`}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity=".2"/><path d="M21 12a9 9 0 00-9-9"/></Svg>;

// ── Helpers ───────────────────────────────────────────────────
const MonoLabel = ({ children, className = "" }) => (
  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest text-gray-500 block ${className}`}>
    {children}
  </span>
);

const SectionCard = ({ children, className="" }) => (
  <div className={`bg-black/40 border border-white/5 rounded-2xl overflow-hidden glass-panel ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ icon, title, description, isDanger }) => (
  <div className={`px-6 py-5 border-b border-white/5 flex items-center gap-4 ${isDanger ? 'bg-danger/5' : 'bg-black/60'}`}>
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDanger ? 'bg-danger/10 border border-danger/20 text-danger shadow-neon-danger' : 'bg-primary/10 border border-primary/20 text-primary shadow-neon-cyan'}`}>
      {icon}
    </div>
    <div>
      <h2 className={`text-sm font-bold tracking-tight mb-0.5 ${isDanger ? 'text-danger' : 'text-white'}`}>{title}</h2>
      {description && <p className="text-xs font-medium text-gray-500">{description}</p>}
    </div>
  </div>
);

// ── Field Input ───────────────────────────────────────────────
const Field = ({ label, value, onChange, type = "text", placeholder, disabled, hint, multiline }) => (
  <div className="flex flex-col gap-1.5 w-full group">
    <MonoLabel>{label}</MonoLabel>
    {multiline ? (
      <textarea
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} rows={3}
        className="vm-input w-full resize-y text-sm font-medium disabled:opacity-50"
      />
    ) : (
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled}
        className="vm-input w-full text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      />
    )}
    {hint && <span className="text-[10px] font-medium text-gray-500">{hint}</span>}
  </div>
);

// ── Toggle Switch ─────────────────────────────────────────────
const Toggle = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 group">
    <div>
      <div className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">{label}</div>
      {description && <div className="text-xs font-medium text-gray-500 mt-1">{description}</div>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 outline-none ${checked ? 'bg-primary shadow-neon-cyan border border-primary/50' : 'bg-black/60 border border-white/10 filter grayscale'}`}
    >
      <motion.div 
         initial={false} animate={{ x: checked ? 20 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}
         className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
      />
    </button>
  </div>
);

// ── Skill Tag ─────────────────────────────────────────────────
const SkillTag = ({ label, onRemove }) => (
  <span className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-bold text-primary shadow-sm group">
    {label}
    {onRemove && (
      <button onClick={onRemove} className="text-gray-400 group-hover:text-white transition-colors">
        <IconX className="w-3" />
      </button>
    )}
  </span>
);

// ── Avatar ────────────────────────────────────────────────────
const Avatar = ({ user, size = 72 }) => {
  const initials = (user?.name || "U").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{ width: size, height: size }} className="rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold font-mono text-primary shadow-neon-cyan relative overflow-hidden shrink-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.3),transparent_50%)] pointer-events-none" />
      {user?.avatar ? (
        <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
      ) : (
        <span style={{ fontSize: size/2.5 }}>{initials}</span>
      )}
    </div>
  );
};

let _toastCounter = 0;

// ════════════════════════════════════════════════════════════════
//  MAIN
// ════════════════════════════════════════════════════════════════
export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [saving,    setSaving]    = useState(false);
  const [toasts,    setToasts]    = useState([]);

  const [name,       setName]       = useState("");
  const [email,      setEmail]      = useState("");
  const [phone,      setPhone]      = useState("");
  const [location,   setLocation]   = useState("");
  const [bio,        setBio]        = useState("");
  const [linkedin,   setLinkedin]   = useState("");
  const [github,     setGithub]     = useState("");
  const [website,    setWebsite]    = useState("");
  const [skills,     setSkills]     = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const [currentPwd,  setCurrentPwd]  = useState("");
  const [newPwd,      setNewPwd]      = useState("");
  const [confirmPwd,  setConfirmPwd]  = useState("");
  const [showPwd,     setShowPwd]     = useState(false);
  const [pwdStrength, setPwdStrength] = useState(0);

  const [notifs, setNotifs] = useState({ emailJobs: true, emailScore: true,  emailInterview: false, emailMarketing: false, pushAll: false });

  const TABS = [
    { id: "profile",       label: "Identity",    icon: <IconUser /> },
    { id: "security",      label: "Vault",       icon: <IconLock /> },
    { id: "notifications", label: "Comms",       icon: <IconBell /> },
    { id: "account",       label: "System",      icon: <IconShield /> },
  ];

  useEffect(() => {
    if (!user) return;
    setName(user.name      || "");
    setEmail(user.email    || "");
    setPhone(user.phone    || "");
    setLocation(user.location || "");
    setBio(user.bio        || "");
    setLinkedin(user.linkedin || "");
    setGithub(user.github  || "");
    setWebsite(user.website || "");
    setSkills(user.skills  || []);
  }, [user]);

  useEffect(() => {
    if (!newPwd) { setPwdStrength(0); return; }
    let score = 0;
    if (newPwd.length >= 8)           score++;
    if (/[A-Z]/.test(newPwd))         score++;
    if (/[0-9]/.test(newPwd))         score++;
    if (/[^A-Za-z0-9]/.test(newPwd))  score++;
    setPwdStrength(score);
  }, [newPwd]);

  const addToast = (message, type = "success") => {
    const id = ++_toastCounter;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const payload = { name, phone, location, bio, linkedin, github, website, skills };
      await api.put("/auth/profile", payload);
      if (typeof updateUser === "function") updateUser(payload);
      addToast("Profile synchronized successfully");
    } catch (err) { addToast(err?.response?.data?.message || "Sync failed", "error"); } 
    finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (!currentPwd || !newPwd || !confirmPwd) { addToast("Incomplete parameters", "error"); return; }
    if (newPwd !== confirmPwd)                 { addToast("Encryption mismatch", "error"); return; }
    if (newPwd.length < 8)                     { addToast("Encryption too weak", "error"); return; }
    setSaving(true);
    try {
      await api.put("/auth/change-password", { currentPassword: currentPwd, newPassword: newPwd });
      addToast("Encryption keys updated");
      setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
    } catch (err) { addToast(err?.response?.data?.message || "Key update failed", "error"); } 
    finally { setSaving(false); }
  };

  const handleSaveNotifs = async () => {
    setSaving(true);
    try {
      await api.put("/auth/notifications", { preferences: notifs });
      addToast("Comms configured");
    } catch { addToast("Configuration failed", "error"); }
    finally { setSaving(false); }
  };

  const addSkill = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      const sk = skillInput.trim();
      if (!skills.includes(sk)) setSkills(p => [...p, sk]);
      setSkillInput("");
    }
  };

  const strengthColors = ["border-white/10", "bg-danger", "bg-warning", "bg-secondary", "bg-success"];
  const strengthLabels = ["", "Vulnerable", "Marginal", "Adequate", "Impenetrable"];
  const isGoogleUser = user?.authProvider === "google";

  return (
    <DashboardLayout>
      <div className="max-w-[900px] mx-auto w-full pt-4 pb-20 relative px-4 md:px-8">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

        {/* ── Page header ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 border-b border-white/5 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-3 shadow-neon-cyan">
             <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
             <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-primary">System Config</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight leading-none mb-2">User Environment</h1>
          <p className="text-sm font-medium text-gray-400 m-0">Calibrate your identity, security protocols, and preferences.</p>
        </motion.div>

        {/* ── Profile hero card ── */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <SectionCard className="mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
              <div className="relative group">
                <Avatar user={user} size={88} />
                <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-black border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary/50 transition-colors shadow-lg">
                  <IconCamera />
                </button>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-white tracking-tight mb-1">{user?.name || "Unknown Identity"}</h2>
                <p className="text-sm font-medium text-gray-400 mb-4">{user?.email}</p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <span className="px-3 py-1 rounded-md bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono uppercase tracking-widest font-bold shadow-neon-cyan">
                    {user?.role || "Operative"}
                  </span>
                  {isGoogleUser && (
                    <span className="px-3 py-1 rounded-md bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-mono uppercase tracking-widest font-bold flex items-center gap-1.5 shadow-neon-purple">
                      <IconGoogle /> OAuth Link
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-md bg-success/10 border border-success/20 text-success text-[10px] font-mono uppercase tracking-widest font-bold flex items-center gap-1.5 shadow-neon-success">
                    <IconCheck /> Verified
                  </span>
                </div>
              </div>

              <div className="text-center md:text-right mt-4 md:mt-0 p-4 rounded-xl bg-black/40 border border-white/5">
                <MonoLabel>Initialization Log</MonoLabel>
                <p className="text-sm font-bold text-white mt-1">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—"}
                </p>
              </div>
            </div>
          </SectionCard>
        </motion.div>

        {/* ── Tabs ── */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-white/5 pb-2 relative z-10">
          {TABS.map((tab, i) => (
            <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={tab.id} onClick={() => setActiveTab(tab.id)} className={`
              flex items-center gap-2 px-5 py-3 rounded-t-xl text-xs font-bold uppercase tracking-wider transition-all
              ${activeTab === tab.id ? 'bg-primary/20 text-primary border-b-2 border-primary shadow-neon-cyan -mb-2 z-10' : 'text-gray-500 hover:text-white hover:bg-white/5'}
            `}>
              <span className={activeTab === tab.id ? 'text-primary' : 'text-gray-500'}>{tab.icon}</span> {tab.label}
            </motion.button>
          ))}
        </div>

        {/* ════════════════════════════════════════
            TAB: Profile
        ════════════════════════════════════════ */}
        <AnimatePresence mode="wait">
          {activeTab === "profile" && (
            <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <SectionCard>
                <SectionHeader icon={<IconUser />} title="Biometric Data" description="Personal identification metrics" />
                <div className="p-6 md:p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <Field label="Full Designation" value={name} onChange={setName} placeholder="Your full name" />
                    <Field label="Comm Link" value={email} onChange={setEmail} placeholder="you@domain.com" disabled={isGoogleUser} hint={isGoogleUser ? "Controlled by central authority" : undefined} />
                    <Field label="Signal Frequency" value={phone} onChange={setPhone} placeholder="+1 000 0000" type="tel" />
                    <Field label="Current Sector" value={location} onChange={setLocation} placeholder="City, Country" />
                  </div>
                  <Field label="Operator Briefing (Bio)" value={bio} onChange={setBio} placeholder="Summarize your operational background..." multiline />
                </div>
              </SectionCard>

              <SectionCard>
                 <SectionHeader icon={<IconLink/>} title="Extranet Uplinks" description="External nodes for synchronization" />
                 <div className="p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                   <Field label="LinkedIn Node" value={linkedin} onChange={setLinkedin} placeholder="https://..." type="url" />
                   <Field label="GitHub Node" value={github} onChange={setGithub} placeholder="https://..." type="url" />
                   <Field label="Personal Archive" value={website} onChange={setWebsite} placeholder="https://..." type="url" />
                 </div>
              </SectionCard>

              <SectionCard>
                 <SectionHeader icon={<IconSpark/>} title="Skill Vectors" description="Combat and technical specializations" />
                 <div className="p-6 md:p-8">
                   <div className="flex flex-wrap gap-2 mb-4">
                     <AnimatePresence>
                       {skills.map((sk, i) => (
                         <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} key={sk + i}>
                            <SkillTag label={sk} onRemove={() => setSkills(p => p.filter((_, j) => j !== i))} />
                         </motion.div>
                       ))}
                     </AnimatePresence>
                     {skills.length === 0 && <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">No vectors initialized</span>}
                   </div>
                   <input
                     value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill} placeholder="Initialize new module (Press Enter)..."
                     className="vm-input w-full text-sm font-medium"
                   />
                 </div>
              </SectionCard>

              <div className="flex justify-end pt-4">
                 <button onClick={handleSaveProfile} disabled={saving} className="vm-btn-primary px-8 shadow-neon-cyan flex items-center gap-2 text-xs">
                    {saving ? <IconSpin /> : <IconCheck />} {saving ? "Synchronizing..." : "Commit Changes"}
                 </button>
              </div>
            </motion.div>
          )}

          {/* ════════════════════════════════════════
              TAB: Security
          ════════════════════════════════════════ */}
          {activeTab === "security" && (
            <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <SectionCard>
                 <SectionHeader icon={<IconLock/>} title="Encryption Keys" description="Secure your access protocols" />
                 {isGoogleUser ? (
                    <div className="p-10 text-center flex flex-col items-center">
                       <div className="w-16 h-16 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center mb-4 text-secondary shadow-neon-purple"><IconGoogle/></div>
                       <h3 className="text-lg font-bold text-white mb-2">Centralized Authority Linked</h3>
                       <p className="text-sm font-medium text-gray-400 max-w-md">Your encryption keys are managed externally by Google. Local modification is disabled.</p>
                    </div>
                 ) : (
                    <div className="p-6 md:p-8 space-y-6 max-w-2xl">
                       <Field label="Active Key" value={currentPwd} onChange={setCurrentPwd} type={showPwd ? "text" : "password"} placeholder="Current password" />
                       
                       <div className="relative group">
                          <Field label="New Key Matrix" value={newPwd} onChange={setNewPwd} type={showPwd ? "text" : "password"} placeholder="Generate new password" />
                          <button onClick={() => setShowPwd(v => !v)} className="absolute right-4 top-[30px] text-gray-500 hover:text-white transition-colors">
                             {showPwd ? <IconEyeOff /> : <IconEye />}
                          </button>
                       </div>

                       <AnimatePresence>
                       {newPwd && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                             <div className="flex gap-2 h-1.5 mb-2 mt-1">
                               {[1,2,3,4].map(i => (
                                  <div key={i} className={`flex-1 rounded-full transition-colors duration-500 ${i <= pwdStrength ? strengthColors[pwdStrength] : 'bg-white/10'}`} />
                               ))}
                             </div>
                             {strengthLabels[pwdStrength] && <MonoLabel className={`!text-[10px] ${strengthColors[pwdStrength].replace('bg-', 'text-')}`}>{strengthLabels[pwdStrength]}</MonoLabel>}
                          </motion.div>
                       )}
                       </AnimatePresence>

                       <Field label="Confirm Key" value={confirmPwd} onChange={setConfirmPwd} type={showPwd ? "text" : "password"} placeholder="Verify new password" />

                       <div className="flex justify-end pt-2">
                         <button onClick={handleChangePassword} disabled={saving} className="vm-btn-primary px-8 shadow-neon-cyan flex items-center gap-2 text-xs">
                            {saving ? <IconSpin /> : <IconCheck />} {saving ? "Encrypting..." : "Update Keys"}
                         </button>
                       </div>
                    </div>
                 )}
              </SectionCard>
              
              <SectionCard>
                 <SectionHeader icon={<IconShield/>} title="Access Logs" description="Recent authentication records" />
                 <div className="p-6 px-8 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                    {[
                      { l: "Auth Protocol",  v: isGoogleUser ? "OAuth 2.0" : "Local Key" },
                      { l: "Status", v: "Active & Verified" },
                      { l: "Last Uplink",     v: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("en-IN") : "—" },
                      { l: "Session Count",    v: user?.loginCount ? `${user.loginCount} Cycles` : "—" },
                    ].map((row, i) => (
                      <div key={i} className="flex flex-col justify-between py-3 border-b border-white/5 last:border-0 md:[&:nth-child(3)]:border-0 md:[&:nth-child(4)]:border-0">
                         <MonoLabel className="mb-1">{row.l}</MonoLabel>
                         <span className="text-sm font-bold text-gray-200">{row.v}</span>
                      </div>
                    ))}
                 </div>
              </SectionCard>
            </motion.div>
          )}

          {/* ════════════════════════════════════════
              TAB: Notifications
          ════════════════════════════════════════ */}
          {activeTab === "notifications" && (
            <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <SectionCard>
                 <SectionHeader icon={<IconBell/>} title="Transmission Prefs" description="Configure alert frequencies" />
                 <div className="p-6 px-8">
                    <Toggle checked={notifs.emailJobs} onChange={v => setNotifs(p => ({ ...p, emailJobs: v }))} label="Vector Alerts" description="Notifications for matched operational nodes." />
                    <Toggle checked={notifs.emailScore} onChange={v => setNotifs(p => ({ ...p, emailScore: v }))} label="Evaluation Diagnostics" description="Receive automated feedback on biometric data." />
                    <Toggle checked={notifs.emailInterview} onChange={v => setNotifs(p => ({ ...p, emailInterview: v }))} label="Action Pings" description="Pre-engagement reminders for simulations." />
                    <Toggle checked={notifs.emailMarketing} onChange={v => setNotifs(p => ({ ...p, emailMarketing: v }))} label="System Broadcasts" description="Global platform updates and strategic insight." />
                 </div>
                 <div className="flex justify-end p-6 border-t border-white/5 bg-black/40">
                    <button onClick={handleSaveNotifs} disabled={saving} className="vm-btn-primary px-8 shadow-neon-cyan flex items-center gap-2 text-xs">
                       {saving ? <IconSpin /> : <IconCheck />} {saving ? "Configuring..." : "Save Preferences"}
                    </button>
                 </div>
              </SectionCard>
            </motion.div>
          )}

          {/* ════════════════════════════════════════
              TAB: Account
          ════════════════════════════════════════ */}
          {activeTab === "account" && (
            <motion.div key="account" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <SectionCard>
                 <SectionHeader icon={<IconShield/>} title="Core Architecture" description="System level identification" />
                 <div className="p-6 px-8 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                   {[
                     { label: "Entity ID",      value: user?._id ? `${user._id.slice(0, 8)}…` : "—" },
                     { label: "Tier",         value: "Base Tier" },
                     { label: "Clearance",         value: user?.role || "Operative" },
                     { label: "Initialized", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                   ].map((row, i) => (
                     <div key={i} className="flex flex-col py-3 border-b border-white/5 last:border-0 md:[&:nth-child(3)]:border-0 md:[&:nth-child(4)]:border-0">
                        <MonoLabel className="mb-1">{row.label}</MonoLabel>
                        <span className="text-sm font-bold text-gray-200">{row.value}</span>
                     </div>
                   ))}
                 </div>
              </SectionCard>

              <SectionCard isDanger>
                 <SectionHeader icon={<IconTrash/>} title="Critical Actions" description="Irreversible system commands" isDanger />
                 <div className="p-6 px-8 space-y-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-black/40 border border-white/5 rounded-xl">
                       <div>
                          <p className="text-sm font-bold text-white mb-1">Terminate Secure Link</p>
                          <p className="text-xs font-medium text-gray-500">Sever all active connection nodes globally.</p>
                       </div>
                       <button onClick={logout} className="px-6 py-2 rounded-xl border border-danger/30 text-danger text-xs font-bold uppercase tracking-wider hover:bg-danger/10 transition-colors shadow-neon-danger">Execute Logout</button>
                    </div>

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-danger/5 border border-danger/20 rounded-xl">
                       <div>
                          <p className="text-sm font-bold text-danger mb-1">Purge Identity</p>
                          <p className="text-xs font-medium text-danger/70">Wipe all biometric data, vectors, and archives.</p>
                       </div>
                       <button onClick={() => addToast("Requires elevated clearance. Contact root admin.", "error")} className="px-6 py-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-bold uppercase tracking-wider hover:bg-danger/20 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.4)]">Initiate Purge</button>
                    </div>
                 </div>
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Toast Container ── */}
      <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className={`
               flex items-center gap-3 px-5 py-4 rounded-2xl border backdrop-blur-xl shadow-2xl pointer-events-auto
               ${t.type === 'error' ? 'bg-black/90 border-danger/30 shadow-neon-danger' : 'bg-black/90 border-success/30 shadow-[0_0_20px_rgba(34,197,94,0.15)]'}
            `}>
               <span className={`w-2 h-2 rounded-full animate-pulse ${t.type === 'error' ? 'bg-danger' : 'bg-success'}`} />
               <span className="text-sm font-bold text-gray-200 tracking-wide">{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}