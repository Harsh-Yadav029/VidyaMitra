import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

// ── SVG Icons ──────────────────────────────────────────────
const Icon = ({ d, size = 18, viewBox = "0 0 24 24" }) => (
  <svg width={size} height={size} viewBox={viewBox} fill="none"
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round">
    {typeof d === "string" ? <path d={d} /> : d}
  </svg>
);

const icons = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  resume:    <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></>,
  builder:   <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></>,
  score:     <><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></>,
  interview: <><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></>,
  jobs:      <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" /></>,
  tracker:   <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  agent:     <><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></>,
  profile:   <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  admin:     <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></>,
  logout:    <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
  chevron:   <><polyline points="15 18 9 12 15 6" /></>,
};

const NavIcon = ({ name }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round"
    className="flex-shrink-0 transition-transform duration-300">
    {icons[name]}
  </svg>
);

// ── Nav item ────────────────────────────────────────────────
const NavItem = ({ to, icon, label, badge, isGlowActive = false }) => {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + "/");

  return (
    <Link to={to} className="block no-underline">
      <motion.div 
        className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 cursor-pointer overflow-hidden transition-all duration-300
          ${active ? 'text-white' : 'text-gray-400 hover:text-white'}
        `}
        whileHover={{ x: 4 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Active / Hover Background layer */}
        <div className={`absolute inset-0 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0 hover:opacity-10'}`}>
           <div className={`w-full h-full ${isGlowActive ? 'bg-primary/20' : 'bg-white/10'}`} />
        </div>

        {/* Active Indicator Line */}
        {active && (
           <motion.div 
             layoutId="activeIndicator"
             className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full ${isGlowActive ? 'bg-primary shadow-[0_0_8px_rgba(0,240,255,0.8)]' : 'bg-white'}`}
           />
        )}

        <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-lg 
           ${active ? (isGlowActive ? 'text-primary' : 'text-white bg-white/10') : 'text-gray-400 bg-transparent'}
        `}>
          <NavIcon name={icon} />
        </div>
        
        <span className="relative z-10 flex-1 text-[14px] font-medium tracking-wide">{label}</span>
        
        {badge && (
          <span className={`relative z-10 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full uppercase tracking-widest
            ${badge === 'admin' ? 'bg-secondary/20 text-secondary border border-secondary/30' : 'bg-white/10 text-gray-300 border border-white/20'}
          `}>
            {badge}
          </span>
        )}
      </motion.div>
    </Link>
  );
};

// ── Section label ───────────────────────────────────────────
const SectionLabel = ({ children }) => (
  <div className="text-[10px] font-bold font-mono text-gray-500 uppercase tracking-[0.15em] px-4 py-3 mt-2">
    {children}
  </div>
);

// ── Sidebar ─────────────────────────────────────────────────
const Sidebar = () => {
  const { user, logout } = useAuth();
  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "U";

  return (
    <aside className="fixed top-4 left-4 bottom-4 w-[240px] z-50 flex flex-col glass-panel shadow-glass overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent before:pointer-events-none border border-glass-border">
      
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/5 relative z-10">
        <div className="relative w-8 h-8 rounded-xl bg-gradient-ai flex items-center justify-center flex-shrink-0 shadow-neon-purple group">
          <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <span className="text-white text-sm font-bold tracking-tighter">VM</span>
        </div>
        <div>
          <div className="text-base font-bold text-white tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">VidyaMitra</div>
          <div className="text-[9px] font-mono text-primary tracking-[0.2em] mt-1 font-bold">AI CO-PILOT</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden relative z-10 scrollbar-hide">
        <SectionLabel>Menu</SectionLabel>

        <NavItem to="/dashboard"  icon="dashboard" label="Dashboard" />
        <NavItem to="/resume"     icon="resume"    label="Resume" />
        <NavItem to="/score"      icon="score"     label="AI Score" />
        <NavItem to="/builder"    icon="builder"   label="Resume Builder" />
        <NavItem to="/interview"  icon="interview" label="Interview" />
        <NavItem to="/jobs"       icon="jobs"      label="Jobs Match" />
        <NavItem to="/agent"      icon="agent"     label="Career Agent" isGlowActive={true} />
        <NavItem to="/profile"    icon="profile"   label="Profile" />

        {user?.role === "admin" && (
          <>
            <SectionLabel>Admin Environment</SectionLabel>
            <NavItem to="/admin" icon="admin" label="Admin Panel" badge="admin" />
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="border-t border-white/5 p-3 relative z-10">
        {/* User row */}
        <motion.div className="flex items-center gap-3 p-2.5 rounded-xl mb-1 cursor-pointer hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="relative w-9 h-9 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0 text-primary group overflow-hidden">
            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="text-xs font-bold z-10">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-white tracking-wide truncate">{user?.name}</div>
            <div className="text-[10px] text-gray-400 truncate font-mono">{user?.email}</div>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.button onClick={logout} 
          className="flex items-center gap-3 w-full p-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 mt-1 cursor-pointer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center justify-center w-9 h-9">
            <NavIcon name="logout" />
          </div>
          <span className="text-[13px] font-medium tracking-wide">Disconnect Session</span>
        </motion.button>
      </div>
    </aside>
  );
};

export default Sidebar;