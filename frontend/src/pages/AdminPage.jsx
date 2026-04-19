import React, { useState, useEffect, useCallback } from "react";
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
const IconUsers   = () => <Svg><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></Svg>;
const IconResume  = () => <Svg><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></Svg>;
const IconStats   = () => <Svg><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></Svg>;
const IconShield  = () => <Svg><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></Svg>;
const IconSearch  = () => <Svg><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>;
const IconTrash   = () => <Svg><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></Svg>;
const IconBan     = () => <Svg><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></Svg>;
const IconCheck   = () => <Svg sw={2.5}><polyline points="20 6 9 17 4 12"/></Svg>;
const IconCrown   = () => <Svg><path d="M2 19l2-10 5 5 3-8 3 8 5-5 2 10H2z"/></Svg>;
const IconRefresh = () => <Svg><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></Svg>;
const IconEye     = () => <Svg><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></Svg>;
const IconX       = () => <Svg sw={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>;
const IconGoogle  = () => (
   <svg width="14" height="14" viewBox="0 0 48 48" fill="none">
     <path d="M44.5 20H24v8.5h11.8C34.7 33.9 29.8 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" fill="#FFC107"/>
     <path d="M6.3 14.7l7 5.1C15.1 16.1 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 16.3 2 9.7 7.4 6.3 14.7z" fill="#FF3D00"/>
     <path d="M24 46c5.5 0 10.5-1.9 14.3-5.1l-6.6-5.6C29.7 36.9 26.9 38 24 38c-5.7 0-10.6-3.8-12.4-9l-7 5.3C8.4 41.5 15.6 46 24 46z" fill="#4CAF50"/>
     <path d="M44.5 20H24v8.5h11.8c-.9 2.9-2.8 5.4-5.3 7.1l6.6 5.6C41.5 37.9 45 32 45 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2"/>
   </svg>
 );

// ── Helpers ───────────────────────────────────────────────────
const MonoLabel = ({ children, className = "" }) => (
  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest text-gray-500 block ${className}`}>{children}</span>
);

const Badge = ({ label, theme, className="" }) => (
  <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase border ${theme} ${className}`}>
    {label}
  </span>
);

const AvatarInitials = ({ name = "", size = 32 }) => {
  const initials = (name || "U").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{ width: size, height: size }} className="rounded-xl flex items-center justify-center bg-primary/10 border border-primary/20 text-primary font-bold font-mono shadow-neon-cyan shrink-0">
      <span style={{ fontSize: size/2.5 }}>{initials}</span>
    </div>
  );
};

// ── Confirm Modal ─────────────────────────────────────────────
const ConfirmModal = ({ open, title, message, confirmLabel, isDanger, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onCancel} />
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="relative bg-black/80 border border-white/10 rounded-2xl w-full max-w-sm flex flex-col shadow-2xl overflow-hidden glass-panel">
        <div className={`p-6 border-b border-white/5 ${isDanger ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary'}`}>
           <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        </div>
        <div className="p-6">
           <p className="text-sm font-medium text-gray-400 mb-6">{message}</p>
           <div className="flex gap-3">
              <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors">Abort</button>
              <button onClick={onConfirm} className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg hover:scale-[1.02] transition-transform ${isDanger ? 'bg-danger text-white hover:bg-danger/90' : 'bg-primary text-white hover:bg-primary/90'}`}>{confirmLabel}</button>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

// ── User Detail Drawer ────────────────────────────────────────
const UserDrawer = ({ user: u, open, onClose, onRoleChange, onToggleActive }) => {
  if (!open || !u) return null;
  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="w-full max-w-sm bg-black/80 backdrop-blur-3xl border-l border-white/10 h-full flex flex-col shadow-2xl relative z-10 glass-panel">
        <div className="px-6 py-5 border-b border-white/10 bg-black/40 shrink-0 flex items-center justify-between">
            <MonoLabel>Operative Details</MonoLabel>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/5 text-gray-500 hover:text-white hover:bg-white/10 transition-colors"><IconX/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scroller-smooth space-y-8">
           <div className="flex items-center gap-4">
              <AvatarInitials name={u.name} size={64} />
              <div>
                 <h2 className="text-lg font-bold text-white mb-1 leading-tight">{u.name}</h2>
                 <p className="text-sm font-medium text-gray-400 mb-2 truncate">{u.email}</p>
                 <div className="flex flex-wrap gap-2">
                    <Badge label={u.role} theme={u.role === 'admin' ? 'bg-warning/10 border-warning/20 text-warning shadow-neon-warning' : 'bg-primary/10 border-primary/20 text-primary shadow-neon-cyan'} />
                    <Badge label={u.isActive !== false ? 'Active' : 'Inactive'} theme={u.isActive !== false ? 'bg-success/10 border-success/20 text-success' : 'bg-danger/10 border-danger/20 text-danger'} />
                    {u.authProvider === 'google' && <Badge label="OAuth" theme="bg-secondary/10 border-secondary/20 text-secondary" />}
                 </div>
              </div>
           </div>

           <div className="space-y-4 bg-white/5 border border-white/5 rounded-xl p-5">
             {[
               { l: "UUID", v: u._id?.slice(0, 16) + "…" },
               { l: "Initialized", v: u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—" },
               { l: "Last Uplink", v: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString("en-IN") : "—" },
               { l: "Session Cycles", v: u.loginCount ?? 0 },
               { l: "Archives (Resumes)", v: u.resumeCount ?? 0 }
             ].map((row, i) => (
                <div key={i} className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
                   <MonoLabel>{row.l}</MonoLabel>
                   <span className="text-sm font-bold text-white">{row.v}</span>
                </div>
             ))}
           </div>

           <div>
              <MonoLabel className="mb-4">System Commands</MonoLabel>
              <div className="space-y-3">
                 <button onClick={() => onRoleChange(u._id, u.role === "admin" ? "user" : "admin")} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white tracking-wider uppercase hover:bg-white/10 transition-colors">
                    <IconCrown /> {u.role === "admin" ? "Demote to Operative" : "Promote to Admin"}
                 </button>
                 <button onClick={() => onToggleActive(u._id, u.isActive !== false)} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors ${u.isActive !== false ? 'bg-danger/10 border-danger/20 text-danger hover:bg-danger/20' : 'bg-success/10 border-success/20 text-success hover:bg-success/20'}`}>
                    {u.isActive !== false ? <><IconBan /> Deactivate Node</> : <><IconCheck /> Activate Node</>}
                 </button>
              </div>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

// ── MAIN ─────────────────────────────────────────────────────
export default function AdminPage() {
  const { user: me } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [resumes, setResumes] = useState([]);
  const [resumesLoading, setResumesLoading] = useState(false);

  const [confirmModal, setConfirmModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data.stats || res.data);
    } catch {
      setStats({ totalUsers: 0, newUsersToday: 0, totalResumes: 0, resumesThisWeek: 0, totalScores: 0, avgScore: 0, totalInterviews: 0, activeUsers: 0 });
    } finally { setStatsLoading(false); }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try { const res = await api.get("/admin/users"); setUsers(res.data.users || res.data || []); } 
    catch { setUsers([]); } finally { setUsersLoading(false); }
  }, []);

  const fetchResumes = useCallback(async () => {
    setResumesLoading(true);
    try { const res = await api.get("/admin/resumes"); setResumes(res.data.resumes || res.data || []); } 
    catch { setResumes([]); } finally { setResumesLoading(false); }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    if (activeTab === "resumes") fetchResumes();
  }, [activeTab, fetchUsers, fetchResumes]);

  const handleRoleChange = async (userId, newRole) => {
    if (userId === me?._id) { addToast("Cannot modify own privileges", "error"); return; }
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(p => p.map(u => u._id === userId ? { ...u, role: newRole } : u));
      if (selectedUser?._id === userId) setSelectedUser(p => ({ ...p, role: newRole }));
      addToast(`Clearance elevated to ${newRole}`);
    } catch (err) { addToast(err?.response?.data?.message || "Privilege update failed", "error"); }
  };

  const handleToggleActive = async (userId, currentlyActive) => {
    if (userId === me?._id) { addToast("Cannot self-terminate", "error"); return; }
    setConfirmModal({
      title: currentlyActive ? "Deactivate User Node" : "Activate User Node",
      message: currentlyActive ? "Sever the active session for this operative. Reconnection denied until further notice." : "Restore communication channels for operative.",
      confirmLabel: currentlyActive ? "Deactivate" : "Activate",
      isDanger: currentlyActive,
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          await api.patch(`/admin/users/${userId}/status`, { isActive: !currentlyActive });
          setUsers(p => p.map(u => u._id === userId ? { ...u, isActive: !currentlyActive } : u));
          if (selectedUser?._id === userId) setSelectedUser(p => ({ ...p, isActive: !currentlyActive }));
          addToast(currentlyActive ? "Node Terminated" : "Node Restored");
        } catch (err) { addToast(err?.response?.data?.message || "Execution failed", "error"); }
      },
      onCancel: () => setConfirmModal(null)
    });
  };

  const handleDeleteUser = (userId) => {
    if (userId === me?._id) { addToast("Self-deletion denied.", "error"); return; }
    setConfirmModal({
      title: "Purge Identity",
      message: "Irreversible operation. Permanently annihilates the operative's archives, logs, and biometric signatures.",
      confirmLabel: "Initiate Purge",
      isDanger: true,
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          await api.delete(`/admin/users/${userId}`);
          setUsers(p => p.filter(u => u._id !== userId));
          if (drawerOpen && selectedUser?._id === userId) { setDrawerOpen(false); setSelectedUser(null); }
          addToast("Operative Purged");
        } catch (err) { addToast(err?.response?.data?.message || "Purge execution failed", "error"); }
      },
      onCancel: () => setConfirmModal(null)
    });
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase());
    const matchRole   = roleFilter === "all" || u.role === roleFilter;
    const matchStatus = statusFilter === "all" || (statusFilter === "active" && u.isActive !== false) || (statusFilter === "inactive" && u.isActive === false);
    return matchSearch && matchRole && matchStatus;
  });

  const TABS = [
    { id: "overview", label: "Dashboard",       icon: <IconStats /> },
    { id: "users",    label: "Operative Roster", icon: <IconUsers /> },
    { id: "resumes",  label: "Vault Archives",   icon: <IconResume /> },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-[1200px] flex flex-col h-[calc(100vh-80px)] relative mx-auto w-full pb-6 px-4 md:px-8">
        <div className="absolute -top-40 right-20 w-[600px] h-[600px] bg-warning/5 rounded-full blur-[150px] pointer-events-none" />

        {/* ── Page header ── */}
        <div className="flex items-end justify-between mb-8 shrink-0 relative z-10 pt-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-warning/10 border border-warning/30 rounded-full mb-3 shadow-neon-warning">
               <span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
               <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-warning">God Mode Active</span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Central Authority</h1>
            <p className="text-sm font-medium text-gray-400">Oversee global platform health and agent status.</p>
          </div>
          <button onClick={() => { fetchStats(); if (activeTab === "users") fetchUsers(); if (activeTab === "resumes") fetchResumes(); }} className="px-5 py-2.5 rounded-xl border border-white/10 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-white/5 transition-colors">
            <IconRefresh /> Refresh Sync
          </button>
        </div>

        {/* ── Tabs ── */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-white/5 pb-2 shrink-0 relative z-10">
          {TABS.map((tab, i) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`
              flex items-center gap-2 px-6 py-3 rounded-t-xl text-xs font-bold uppercase tracking-wider transition-all
              ${activeTab === tab.id ? 'bg-primary/20 text-primary border-b-2 border-primary shadow-neon-cyan -mb-2 z-10' : 'text-gray-500 hover:text-white hover:bg-white/5'}
            `}>
              <span className={activeTab === tab.id ? 'text-primary' : 'text-gray-500'}>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-h-0 relative z-10 w-full mb-10 overflow-hidden">
        <AnimatePresence mode="wait">
          {/* ════════════════════════════
              TAB: Overview
          ════════════════════════════ */}
          {activeTab === "overview" && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full overflow-y-auto scroller-smooth pb-10 space-y-6">
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                 {[
                   { label: "Active Operatives", value: stats?.totalUsers, sub: `+${stats?.newUsersToday ?? 0} cycles`, color: "text-primary shadow-neon-cyan border-primary/20 bg-primary/5", icon: <IconUsers/> },
                   { label: "Stored Archives", value: stats?.totalResumes, sub: `+${stats?.resumesThisWeek ?? 0} cycles`, color: "text-secondary shadow-neon-purple border-secondary/20 bg-secondary/5", icon: <IconResume/> },
                   { label: "Matrix Scans", value: stats?.totalScores, sub: `Mean Sync: ${stats?.avgScore ?? "0"}%`, color: "text-success shadow-neon-success border-success/20 bg-success/5", icon: <IconStats/> },
                   { label: "Live Simulations", value: stats?.totalInterviews, sub: `${stats?.activeUsers ?? 0} anomalies`, color: "text-warning shadow-neon-warning border-warning/20 bg-warning/5", icon: <IconShield/> },
                 ].map((s, i) => (
                    <div key={i} className={`p-6 rounded-2xl border backdrop-blur-md flex flex-col ${s.color}`}>
                       <div className="flex items-center justify-between mb-4 text-current">
                          <MonoLabel className="!text-current">{s.label}</MonoLabel>
                          {s.icon}
                       </div>
                       {statsLoading ? (
                         <div className="h-8 w-1/2 bg-white/10 rounded animate-pulse" />
                       ) : (
                         <h3 className="text-4xl font-bold font-mono tracking-tighter mb-1 relative z-10 drop-shadow-md">{s.value ?? "0"}</h3>
                       )}
                       <p className="text-[10px] font-bold font-mono uppercase tracking-widest text-current/60">{s.sub}</p>
                    </div>
                 ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-black/40 border border-white/5 rounded-2xl p-6 glass-panel">
                    <h3 className="text-lg font-bold text-white mb-6">Recent Additions</h3>
                    {usersLoading ? (
                       <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />)}</div>
                    ) : users.length === 0 ? (
                       <p className="text-sm text-gray-500 font-mono">No new operatives detected.</p>
                    ) : (
                       <div className="space-y-4">
                          {users.slice(0, 5).map(u => (
                             <div key={u._id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-default">
                                <div className="flex items-center gap-3 min-w-0">
                                   <AvatarInitials name={u.name} size={36} />
                                   <div className="min-w-0">
                                      <p className="text-sm font-bold text-white truncate">{u.name}</p>
                                      <p className="text-[10px] font-mono text-gray-400 truncate">{u.email}</p>
                                   </div>
                                </div>
                                <Badge label={u.role} theme={u.role === 'admin' ? 'bg-warning/10 text-warning border-warning/20' : 'bg-primary/10 text-primary border-primary/20'} />
                             </div>
                          ))}
                       </div>
                    )}
                 </div>

                 <div className="bg-black/40 border border-white/5 rounded-2xl p-6 glass-panel h-max">
                    <h3 className="text-lg font-bold text-white mb-6">Global Directives</h3>
                    <div className="space-y-3">
                       <button onClick={() => setActiveTab("users")} className="w-full text-left p-4 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors group">
                          <p className="text-sm font-bold text-primary mb-1 flex items-center gap-2 drop-shadow-md"><IconUsers/> Audit Operatives</p>
                          <p className="text-xs text-primary/70">Modify clearances, ban malicious nodes, manage identities.</p>
                       </button>
                       <button onClick={() => setActiveTab("resumes")} className="w-full text-left p-4 rounded-xl bg-secondary/10 border border-secondary/20 hover:bg-secondary/20 transition-colors group">
                          <p className="text-sm font-bold text-secondary mb-1 flex items-center gap-2 drop-shadow-md"><IconResume/> Review Vault Archives</p>
                          <p className="text-xs text-secondary/70">Inspect injected resumes and enforce data hygiene.</p>
                       </button>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {/* ════════════════════════════
              TAB: Users
          ════════════════════════════ */}
          {activeTab === "users" && (
            <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col">
              
              <div className="flex flex-wrap gap-4 mb-4 shrink-0 p-4 bg-black/40 border border-white/5 rounded-2xl glass-panel relative z-10">
                 <div className="relative flex-1 min-w-[200px]">
                    <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Filter operative designations..." className="vm-input w-full pl-9 h-10 border-transparent bg-white/5 hover:bg-white/10" />
                 </div>
                 <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="vm-input h-10 border-transparent bg-white/5 hover:bg-white/10">
                    <option value="all">All Clearances</option><option value="user">Operatives</option><option value="admin">Administrators</option>
                 </select>
                 <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="vm-input h-10 border-transparent bg-white/5 hover:bg-white/10">
                    <option value="all">All Statuses</option><option value="active">Active Nodes</option><option value="inactive">Terminated Nodes</option>
                 </select>
              </div>

              <div className="flex-1 border border-white/5 rounded-2xl bg-black/40 glass-panel overflow-hidden flex flex-col relative z-10">
                 <div className="grid grid-cols-[2fr_2fr_100px_100px_80px_120px] p-4 border-b border-white/10 bg-black/60 shrink-0">
                    {["Designation", "Comm Link", "Clearance", "Node", "Archives", "Override"].map(c => <MonoLabel key={c}>{c}</MonoLabel>)}
                 </div>
                 
                 <div className="flex-1 overflow-y-auto scroller-smooth">
                    {usersLoading ? (
                       <div className="p-4 space-y-2">{[...Array(6)].map((_,i) => <div key={i} className="h-12 bg-white/5 rounded animate-pulse"/>)}</div>
                    ) : filteredUsers.length === 0 ? (
                       <div className="h-full flex items-center justify-center text-gray-500 font-mono text-sm uppercase">Empty Manifest</div>
                    ) : (
                       filteredUsers.map((u, i) => (
                          <div key={u._id} className="grid grid-cols-[2fr_2fr_100px_100px_80px_120px] px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors items-center group">
                             <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => { setSelectedUser(u); setDrawerOpen(true); }}>
                                <AvatarInitials name={u.name} size={30} />
                                <div className="min-w-0">
                                   <p className="text-sm font-bold text-gray-200 group-hover:text-white truncate flex items-center gap-2">
                                      {u.name} {u._id === me?._id && <span className="bg-warning/20 text-warning px-1.5 py-0.5 rounded text-[8px] uppercase tracking-widest font-mono">You</span>}
                                   </p>
                                </div>
                             </div>
                             <div className="text-xs text-gray-400 truncate flex items-center gap-2">
                                {u.authProvider === 'google' && <IconGoogle/>} {u.email}
                             </div>
                             <div><Badge label={u.role} theme={u.role === 'admin' ? 'bg-warning/10 text-warning border-warning/20' : 'bg-primary/10 text-primary border-primary/20'} /></div>
                             <div className={`text-[10px] font-mono font-bold uppercase ${u.isActive !== false ? 'text-success' : 'text-danger'}`}>{u.isActive !== false ? 'Active' : 'Offline'}</div>
                             <div className="text-sm font-bold font-mono text-gray-400">{u.resumeCount ?? 0}</div>
                             <div className="flex gap-2">
                                <button onClick={() => { setSelectedUser(u); setDrawerOpen(true); }} className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors"><IconEye/></button>
                                <button disabled={u._id === me?._id} onClick={() => handleRoleChange(u._id, u.role === "admin" ? "user" : "admin")} className="p-1.5 rounded-lg text-gray-500 hover:text-warning hover:bg-warning/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"><IconCrown/></button>
                                <button disabled={u._id === me?._id} onClick={() => handleDeleteUser(u._id)} className="p-1.5 rounded-lg text-gray-500 hover:text-danger hover:bg-danger/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"><IconTrash/></button>
                             </div>
                          </div>
                       ))
                    )}
                 </div>
              </div>
            </motion.div>
          )}

          {/* ════════════════════════════
              TAB: Resumes
          ════════════════════════════ */}
          {activeTab === "resumes" && (
            <motion.div key="resumes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col pt-2">
              <div className="flex-1 border border-white/5 rounded-2xl bg-black/40 glass-panel overflow-hidden flex flex-col relative z-10">
                 <div className="grid grid-cols-[2.5fr_2fr_120px_100px_80px] p-4 border-b border-white/10 bg-black/60 shrink-0">
                    {["Archive Record", "Origin Node", "Ingested", "Matrix Score", "Override"].map(c => <MonoLabel key={c}>{c}</MonoLabel>)}
                 </div>
                 <div className="flex-1 overflow-y-auto scroller-smooth">
                    {resumesLoading ? (
                       <div className="p-4 space-y-2">{[...Array(6)].map((_,i) => <div key={i} className="h-12 bg-white/5 rounded animate-pulse"/>)}</div>
                    ) : resumes.length === 0 ? (
                       <div className="h-full flex items-center justify-center text-gray-500 font-mono text-sm uppercase">Vault Empty</div>
                    ) : (
                       resumes.map(r => {
                          const score = r.score ?? r.overallScore ?? null;
                          const scoreColor = score >= 80 ? 'text-success shadow-neon-success' : score >= 60 ? 'text-warning shadow-neon-warning' : score ? 'text-danger shadow-neon-danger' : 'text-gray-500';
                          return (
                             <div key={r._id} className="grid grid-cols-[2.5fr_2fr_120px_100px_80px] px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors items-center group">
                                <div className="flex items-center gap-3 min-w-0">
                                   <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary shrink-0"><IconResume/></div>
                                   <div className="min-w-0">
                                      <p className="text-sm font-bold text-gray-200 group-hover:text-white truncate">{r.originalName || r.filename || "Archive"}</p>
                                      <p className="text-[9px] font-mono uppercase text-gray-500">{r.fileSize ? `${(r.fileSize / 1024).toFixed(0)} KB` : "—"}</p>
                                   </div>
                                </div>
                                <div className="flex items-center gap-3 min-w-0">
                                   <AvatarInitials name={r.userId?.name || "?"} size={24} />
                                   <div className="min-w-0">
                                      <p className="text-xs font-bold text-gray-300 truncate">{r.userId?.name || "Unknown"}</p>
                                      <p className="text-[10px] text-gray-500 truncate">{r.userId?.email || ""}</p>
                                   </div>
                                </div>
                                <div className="text-xs font-mono text-gray-400">
                                   {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" }) : "—"}
                                </div>
                                <div>
                                   {score != null ? (
                                      <span className={`px-2 py-1 bg-black/40 border border-white/5 rounded-md text-xs font-mono font-bold ${scoreColor}`}>{score}%</span>
                                   ) : <span className="text-[10px] font-mono text-gray-500 uppercase">Unrated</span>}
                                </div>
                                <div>
                                   <button onClick={() => setConfirmModal({
                                      title: "Incinerate Archive",
                                      message: "Irreversible deletion from the Vault. Matrix scores linked to this file will be lost.",
                                      confirmLabel: "Incinerate", isDanger: true,
                                      onConfirm: async () => {
                                         setConfirmModal(null);
                                         try { await api.delete(`/admin/resumes/${r._id}`); setResumes(p => p.filter(x => x._id !== r._id)); addToast("Archive Incinerated"); } 
                                         catch { addToast("Incineration failed", "error"); }
                                      }, onCancel: () => setConfirmModal(null)
                                   })} className="p-1.5 rounded-lg text-gray-500 hover:text-danger hover:bg-danger/10 transition-colors"><IconTrash/></button>
                                </div>
                             </div>
                          )
                       })
                    )}
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
         {drawerOpen && <UserDrawer user={selectedUser} open={drawerOpen} onClose={() => { setDrawerOpen(false); setSelectedUser(null); }} onRoleChange={handleRoleChange} onToggleActive={handleToggleActive} />}
         {confirmModal && <ConfirmModal open={!!confirmModal} {...confirmModal} onCancel={confirmModal.onCancel} />}
      </AnimatePresence>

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