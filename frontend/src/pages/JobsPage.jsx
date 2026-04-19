import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import AILoader from "../components/AILoader";

// ─── SVG Icons ────────────────────────────────────────────────
const Svg = ({ size = 14, sw = 1.75, children, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);
const IconSearch  = ({ className }) => <Svg size={14} className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Svg>;
const IconBrief   = ({ className }) => <Svg size={14} className={className}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></Svg>;
const IconPin     = () => <Svg size={12}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></Svg>;
const IconClock   = () => <Svg size={12}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Svg>;
const IconArrow   = () => <Svg size={12}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></Svg>;
const IconSpin    = ({ className="" }) => <Svg size={14} className={`animate-spin ${className}`}><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity=".25"/><path d="M21 12a9 9 0 00-9-9"/></Svg>;
const IconLink    = () => <Svg size={12}><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></Svg>;
const IconStar    = () => <Svg size={14}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></Svg>;
const IconStarF   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IconFilter  = () => <Svg size={14}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></Svg>;
const IconX       = () => <Svg size={14} sw={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></Svg>;
const IconGrid    = () => <Svg size={14}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></Svg>;
const IconList    = () => <Svg size={14}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></Svg>;

// ─── Helpers ──────────────────────────────────────────────────
const MonoLabel = ({ children, className = "" }) => (
  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${className}`}>
    {children}
  </span>
);

const fmtPosted = job => {
  if (job.postedAt) {
    const diff = (Date.now() - new Date(job.postedAt)) / 1000;
    if (diff < 3600)   return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400)  return `${Math.floor(diff/3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff/86400)}d ago`;
    return new Date(job.postedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short" });
  }
  if (job.postedDays != null) {
    if (job.postedDays === 0) return "Today";
    if (job.postedDays === 1) return "1 day ago";
    return `${job.postedDays} days ago`;
  }
  return "Recently";
};

const normaliseJob = j => ({
  ...j,
  _id:      j._id  || j.id  || String(Math.random()),
  applyUrl: j.applyUrl || j.apply_url || null,
  match:    j.match || j.matchScore   || null,
  postedAt: j.postedAt || (j.postedDays != null
    ? new Date(Date.now() - j.postedDays * 86400000).toISOString()
    : null),
});

const TYPE_COLORS = {
  "Full-time":  "bg-primary/10 border-primary/20 text-primary shadow-[0_0_10px_rgba(59,130,246,0.1)]",
  "Part-time":  "bg-secondary/10 border-secondary/20 text-secondary shadow-[0_0_10px_rgba(139,92,246,0.1)]",
  "Remote":     "bg-success/10 border-success/20 text-success shadow-[0_0_10px_rgba(34,197,94,0.1)]",
  "Contract":   "bg-warning/10 border-warning/20 text-warning shadow-[0_0_10px_rgba(245,158,11,0.1)]",
  "Internship": "bg-danger/10 border-danger/20 text-danger shadow-[0_0_10px_rgba(239,68,68,0.1)]",
};
const typeStyle = t => TYPE_COLORS[t] || "bg-white/5 border-white/10 text-gray-400";

// ─── Demo fallback jobs ───────────────────────────────────────
const DEMO_JOBS = [
  { _id:"1", title:"Software Engineer II",  company:"Google",   location:"Bangalore, IN", type:"Full-time",  salary:"₹28–40 LPA",  postedAt:new Date(Date.now()-86400000*1).toISOString(),  description:"Build and scale backend infrastructure for Google Search. Work with distributed systems, Go/C++, and internal tooling at massive scale.",          skills:["Go","C++","Distributed Systems","gRPC","Kubernetes"],           applyUrl:"https://careers.google.com",          logo:"G", match:92 },
  { _id:"2", title:"Frontend Engineer",     company:"Razorpay", location:"Bangalore, IN", type:"Full-time",  salary:"₹18–28 LPA",  postedAt:new Date(Date.now()-86400000*2).toISOString(),  description:"Own the React frontend for Razorpay's merchant dashboard. Drive performance improvements and build new payment flows used by millions.",        skills:["React","TypeScript","Next.js","CSS","GraphQL"],                  applyUrl:"https://razorpay.com/jobs",           logo:"R", match:88 },
  { _id:"3", title:"Full Stack Developer",  company:"Zepto",    location:"Mumbai, IN",    type:"Full-time",  salary:"₹15–22 LPA",  postedAt:new Date(Date.now()-86400000*3).toISOString(),  description:"Work on Zepto's core consumer app — React Native frontend, Node.js microservices, and real-time inventory for 10-minute delivery.",           skills:["Node.js","React Native","MongoDB","Redis","AWS"],                applyUrl:"https://www.zepto.team",              logo:"Z", match:84 },
  { _id:"4", title:"Backend Engineer",      company:"CRED",     location:"Remote",        type:"Remote",     salary:"₹20–32 LPA",  postedAt:new Date(Date.now()-86400000*5).toISOString(),  description:"Design and build high-throughput financial APIs. Ensure reliability and security of payment infrastructure.",                                   skills:["Kotlin","Go","PostgreSQL","Kafka","Docker"],                     applyUrl:"https://careers.cred.club",           logo:"C", match:79 },
  { _id:"5", title:"React Developer",       company:"Groww",    location:"Bangalore, IN", type:"Full-time",  salary:"₹16–24 LPA",  postedAt:new Date(Date.now()-86400000*7).toISOString(),  description:"Build Groww's investment platform frontend serving 50M+ users. Focus on performance, accessibility, and delightful UX for financial products.", skills:["React","TypeScript","Redux","Webpack","Jest"],                   applyUrl:"https://groww.in/careers",            logo:"G", match:75 },
  { _id:"6", title:"SDE Intern",            company:"Flipkart", location:"Bangalore, IN", type:"Internship", salary:"₹60–80K/mo",  postedAt:new Date(Date.now()-86400000*10).toISOString(), description:"6-month internship on Flipkart's supply chain team. Build internal tools, write production code, mentored by senior engineers.",               skills:["Java","Spring Boot","MySQL","REST APIs"],                        applyUrl:"https://www.flipkartcareers.com",      logo:"F", match:70 },
].map(normaliseJob);

// ─── Search input ─────────────────────────────────────────────
const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative flex-1 group">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors">
      <IconSearch/>
    </span>
    <input 
      value={value} 
      onChange={e => onChange(e.target.value)} 
      placeholder={placeholder}
      className="vm-input w-full pl-10 pr-10 text-sm font-medium"
    />
    {value && (
      <button 
        onClick={() => onChange("")} 
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
      >
        <IconX/>
      </button>
    )}
  </div>
);

// ─── Job detail panel ─────────────────────────────────────────
const JobDetail = ({ job, onClose, onSave, saved }) => {
  if (!job) return null;
  const hasValidUrl = job.applyUrl && job.applyUrl !== "#" && job.applyUrl.startsWith("http");

  return (
    <motion.div 
      initial={{ x: '100%', opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-black/80 backdrop-blur-2xl border-l border-white/10 flex flex-col z-[100] shadow-2xl"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      
      {/* Header */}
      <div className="p-6 border-b border-white/10 relative z-10 shrink-0 bg-black/40">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-xl font-bold font-mono text-primary shadow-neon-cyan shrink-0">
               {job.logo || job.company?.[0]}
            </div>
            <div>
              <p className="text-xl font-bold text-white tracking-tight mb-1">{job.title}</p>
              <p className="text-sm font-medium text-gray-400">{job.company}</p>
            </div>
          </div>
          <button 
             onClick={onClose} 
             className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-gray-400 transition-all"
          >
            <IconX/>
          </button>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-2.5">
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase border ${typeStyle(job.type)}`}>
            {job.type}
          </span>
          {job.location && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono tracking-widest uppercase font-bold text-gray-400 border border-white/10 bg-white/5">
              <IconPin/> {job.location}
            </span>
          )}
          {job.salary && (
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase text-success border border-success/20 bg-success/10 shadow-neon-success">
              {job.salary}
            </span>
          )}
          {job.match && (
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-widest uppercase text-secondary border border-secondary/20 bg-secondary/10 shadow-neon-purple">
              {job.match}% MATCH
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 scroller-smooth relative z-10">
        {job.description && (
          <div className="mb-8 p-5 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[50px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
            <MonoLabel className="text-primary mb-3 text-sm flex items-center gap-2"><IconBrief className="w-4 h-4" /> Operational Scope</MonoLabel>
            <p className="text-sm text-gray-300 leading-relaxed font-medium relative z-10">{job.description}</p>
          </div>
        )}
        
        {job.skills?.length > 0 && (
          <div className="mb-8">
            <MonoLabel className="text-gray-500 mb-3 ml-1 block">Required Frameworks</MonoLabel>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((sk, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg text-xs font-bold text-gray-300 bg-black/60 border border-white/10 shadow-sm">{sk}</span>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <MonoLabel className="text-gray-500 mb-3 ml-1 block">Vector Details</MonoLabel>
          <div className="flex flex-col gap-2 p-3 bg-black/40 border border-white/5 rounded-xl">
            {[
              { k:"Faction",  v: job.company },
              { k:"Sector",   v: job.location },
              { k:"Designation", v: job.type },
              { k:"Value",    v: job.salary || "Undisclosed" },
              { k:"Logged",   v: fmtPosted(job) },
            ].map(row => (
              <div key={row.k} className="flex justify-between items-center px-3 py-2 rounded-lg bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">{row.k}</span>
                <span className="text-xs font-bold text-gray-200 text-right">{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        {hasValidUrl && (
          <div className="p-4 bg-black/60 border border-white/10 rounded-xl mb-4 text-center">
            <MonoLabel className="mb-1 text-gray-500">Destination URL</MonoLabel>
            <p className="text-[10px] font-mono text-primary truncate opacity-80">{job.applyUrl}</p>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="p-6 border-t border-white/10 bg-black/60 backdrop-blur-xl shrink-0 flex gap-3 z-10 relative">
        <button onClick={() => onSave(job._id)} className={`
          flex items-center gap-2 px-5 py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-all
          ${saved ? 'bg-warning/10 text-warning border border-warning/20 shadow-neon-warning' : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white'}
        `}>
          {saved ? <IconStarF/> : <IconStar/>} {saved ? "Marked" : "Mark"}
        </button>

        {hasValidUrl ? (
          <a href={job.applyUrl} target="_blank" rel="noreferrer noopener" className="flex-1 no-underline">
            <button className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold uppercase tracking-wider shadow-neon-cyan hover:scale-[1.02] transition-all">
              Initiate Application <IconArrow/>
            </button>
          </a>
        ) : (
          <button disabled className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/5 text-gray-600 border border-white/5 text-sm font-bold uppercase tracking-wider cursor-not-allowed">
            <IconLink/> Node Unreachable
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── Job card ─────────────────────────────────────────────────
const JobCard = ({ job, onSelect, selected, onSave, saved, view }) => {
  const isList = view === "list";

  if (isList) return (
    <div 
       onClick={() => onSelect(job)} 
       className={`
         flex items-center gap-4 p-4 cursor-pointer transition-all border-b border-white/5 group relative
         ${selected ? 'bg-primary/5 border-l-2 border-l-primary shadow-[inset_20px_0_40px_rgba(59,130,246,0.05)]' : 'border-l-2 border-l-transparent hover:bg-white/[0.02]'}
       `}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-mono font-bold shrink-0 shadow-sm border ${typeStyle(job.type)}`}>
        {job.logo || job.company?.[0]}
      </div>

      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-3 mb-1">
          <p className="text-sm font-bold text-gray-200 truncate group-hover:text-white transition-colors">{job.title}</p>
          <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-widest font-bold border shrink-0 ${typeStyle(job.type)}`}>
             {job.type}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
          <span className="text-gray-400">{job.company}</span>
          {job.location && <span className="flex items-center gap-1"><IconPin/>{job.location}</span>}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0">
        {job.match && <span className="text-[10px] font-mono font-bold text-primary drop-shadow-sm">{job.match}% MATCH</span>}
        <span className="text-[9px] font-mono uppercase text-gray-500 tracking-widest">{fmtPosted(job)}</span>
      </div>
    </div>
  );

  return (
    <div 
       onClick={() => onSelect(job)} 
       className={`
         flex flex-col p-5 rounded-2xl cursor-pointer transition-all duration-300 relative group
         ${selected ? 'bg-primary/10 border border-primary/30 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : 'bg-white/[0.02] border border-white/10 hover:border-white/20 hover:bg-white/[0.04]'}
       `}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-mono font-bold shrink-0 border ${typeStyle(job.type)}`}>
            {job.logo || job.company?.[0]}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-200 mb-0.5">{job.title}</p>
            <p className="text-[11px] text-gray-500 font-mono uppercase tracking-widest font-bold">{job.company}</p>
          </div>
        </div>
        <button 
           onClick={e => { e.stopPropagation(); onSave(job._id); }} 
           className={`p-2 rounded-lg transition-colors ${saved ? 'text-warning bg-warning/10' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
        >
          {saved ? <IconStarF/> : <IconStar/>}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 relative z-10">
        <span className={`px-2 py-1 rounded-md text-[9px] font-mono uppercase tracking-widest font-bold border ${typeStyle(job.type)}`}>
          {job.type}
        </span>
        {job.location && <span className="flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-mono uppercase tracking-widest font-bold text-gray-400 bg-black/60 border border-white/10"><IconPin/>{job.location}</span>}
        {job.salary && <span className="px-2 py-1 rounded-md text-[9px] font-mono uppercase tracking-widest font-bold text-success bg-success/10 border border-success/20">{job.salary}</span>}
      </div>

      {job.description && (
        <p className="text-xs text-gray-400 font-medium leading-relaxed mb-4 line-clamp-2 relative z-10">
          {job.description}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
        <div className="flex items-center gap-1.5 text-gray-500">
          <IconClock/><span className="text-[10px] font-mono uppercase tracking-widest">{fmtPosted(job)}</span>
        </div>
        {job.match && (
          <span className="text-[10px] font-mono font-bold text-primary px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 shadow-neon-cyan drop-shadow-sm">
            {job.match}% MATCH
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Filter pill ──────────────────────────────────────────────
const FilterPill = ({ label, active, onClick }) => (
  <button 
     onClick={onClick} 
     className={`
       px-4 py-1.5 rounded-full text-xs font-bold transition-all
       ${active ? 'bg-primary/20 text-primary shadow-neon-cyan border border-primary/40' : 'bg-transparent text-gray-500 border border-white/10 hover:border-white/30 hover:text-white'}
     `}
  >
     {label}
  </button>
);

// ════════════════════════════════════════════════════════════════
//  MAIN PAGE
// ════════════════════════════════════════════════════════════════
const JobsPage = () => {
  const [jobs,       setJobs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [searching,  setSearching]  = useState(false);
  const [query,      setQuery]      = useState("");
  const [location,   setLocation]   = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selected,   setSelected]   = useState(null);
  const [savedIds,   setSavedIds]   = useState(new Set());
  const [viewMode,   setViewMode]   = useState("grid");
  const [showFilters,setShowFilters]= useState(false);
  const [sortBy,     setSortBy]     = useState("recent");
  const searchTimer = useRef();

  const JOB_TYPES = ["All", "Full-time", "Part-time", "Remote", "Contract", "Internship"];

  useEffect(() => {
    const load = async () => {
      try {
        const res  = await api.get("/jobs");
        const list = (res.data?.jobs || res.data || []).map(normaliseJob);
        setJobs(list.length > 0 ? list : DEMO_JOBS);
      } catch {
        setJobs(DEMO_JOBS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const doSearch = useCallback(async (q, loc) => {
    if (!q.trim() && !loc.trim()) { setSearching(false); return; }
    setSearching(true);
    try {
      const res  = await api.get(`/jobs/search?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`);
      const list = (res.data?.jobs || res.data || []).map(normaliseJob);
      setJobs(list.length > 0 ? list : DEMO_JOBS.filter(j =>
        j.title.toLowerCase().includes(q.toLowerCase()) ||
        j.company.toLowerCase().includes(q.toLowerCase())
      ));
    } catch {
      setJobs(DEMO_JOBS.filter(j =>
        j.title.toLowerCase().includes(q.toLowerCase())   ||
        j.company.toLowerCase().includes(q.toLowerCase()) ||
        (j.location||"").toLowerCase().includes(loc.toLowerCase())
      ));
    } finally { setSearching(false); }
  }, []);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    if (!query && !location) { 
       setJobs(DEMO_JOBS); 
       setSearching(false);
       return; 
    }
    setSearching(true);
    searchTimer.current = setTimeout(() => doSearch(query, location), 600);
    return () => clearTimeout(searchTimer.current);
  }, [query, location, doSearch]);

  const toggleSave = id => setSavedIds(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const filtered = jobs
    .filter(j => typeFilter === "All" || j.type === typeFilter)
    .sort((a, b) => {
      if (sortBy === "match")  return (b.match||0) - (a.match||0);
      if (sortBy === "salary") return (b.salary||"").localeCompare(a.salary||"");
      return new Date(b.postedAt||0) - new Date(a.postedAt||0);
    });

  return (
    <DashboardLayout>
      <div className="max-w-[1200px] mx-auto w-full pb-20 relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pt-4 border-b border-white/5 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-3 shadow-neon-cyan">
               <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
               <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-primary">Global Network</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-none mb-2">Job Matrix</h1>
            <p className="text-sm font-medium text-gray-400 capitalize m-0">Synchronize your skills with active market nodes.</p>
          </div>
          {savedIds.size > 0 && (
             <div className="bg-warning/10 border border-warning/20 px-4 py-2 rounded-xl flex items-center gap-3 shadow-neon-warning">
                <IconStarF className="text-warning w-4 h-4" />
                <span className="text-xs font-bold text-warning uppercase tracking-wider">{savedIds.size} Node{savedIds.size!==1?"s":""} Marked</span>
             </div>
          )}
        </motion.div>

        {/* Search & Action Bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col lg:flex-row gap-4 mb-8">
           <div className="flex-1 flex flex-col sm:flex-row gap-4">
              <SearchInput value={query} onChange={setQuery} placeholder="Search Designations & Factions..." />
              <SearchInput value={location} onChange={setLocation} placeholder="Specify Sector..." />
           </div>
           
           <div className="flex gap-4 shrink-0">
             <button onClick={() => setShowFilters(f=>!f)} className={`
                flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all
                ${showFilters ? 'bg-primary/20 text-primary border border-primary/30 shadow-neon-cyan' : 'bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 hover:text-white'}
             `}>
                <IconFilter/> Parameters
             </button>
             
             <div className="flex items-center gap-1 p-1.5 bg-black/40 border border-white/10 rounded-xl">
               {[{v:"grid",I:IconGrid},{v:"list",I:IconList}].map(({v,I}) => (
                 <button key={v} onClick={() => setViewMode(v)} className={`
                    w-10 h-10 rounded-lg flex items-center justify-center transition-all
                    ${viewMode === v ? 'bg-primary border border-primary/20 text-white shadow-neon-cyan' : 'text-gray-500 hover:text-white'}
                 `}>
                    <I/>
                 </button>
               ))}
             </div>
           </div>
        </motion.div>

        {/* Expanded filter row */}
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-8">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6 p-5 bg-black/40 border border-white/5 rounded-2xl">
                <div className="flex-1 flex flex-wrap gap-2">
                  <MonoLabel className="w-full mb-1 text-gray-500 ml-1 block">Classification</MonoLabel>
                  {JOB_TYPES.map(t => <FilterPill key={t} label={t} active={typeFilter===t} onClick={() => setTypeFilter(t)}/>)}
                </div>
                <div className="w-full md:w-px h-px md:h-12 bg-white/10" />
                <div className="flex flex-col gap-3">
                  <MonoLabel className="text-gray-500 ml-1">Sort Vector</MonoLabel>
                  <div className="flex gap-2">
                    {[{v:"recent",l:"Chronological"},{v:"match",l:"Resonance %"},{v:"salary",l:"Compensation"}].map(s => (
                      <FilterPill key={s.v} label={s.l} active={sortBy===s.v} onClick={() => setSortBy(s.v)}/>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results count & status */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-black/40 border border-white/5">
             <MonoLabel className="text-gray-300">
                {loading ? "Initializing..." : `Found ${filtered.length} nodes`}
             </MonoLabel>
             {searching && <IconSpin className="text-primary w-4 h-4 shadow-[0_0_10px_rgba(59,130,246,0.5)] rounded-full" />}
          </div>
        </div>

        {/* Job grid / list */}
        {loading ? (
          <div className={`grid gap-4 ${viewMode==="grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
             {Array(6).fill(0).map((_,i) => (
               <div key={i} className="glass-panel animate-pulse h-48" />
             ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-black/40 border border-white/5 rounded-3xl mt-10">
             <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-600 mb-6 drop-shadow-xl">
                <IconBrief className="w-8 h-8"/>
             </div>
             <p className="text-xl font-bold text-white tracking-tight mb-2">No Active Nodes Detected</p>
             <p className="text-sm font-medium text-gray-500">Recalibrate your search parameters or check back later.</p>
          </div>
        ) : (
          <div className={`grid gap-5 ${viewMode==="grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 bg-black/40 border border-white/5 rounded-2xl overflow-hidden shadow-2xl"}`}>
             {filtered.map((job, i) => (
                <motion.div key={job._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={viewMode==="grid" ? "h-full" : ""}>
                  <JobCard
                    job={job} view={viewMode}
                    selected={selected?._id === job._id}
                    onSelect={j => setSelected(selected?._id===j._id ? null : j)}
                    onSave={toggleSave}
                    saved={savedIds.has(job._id)}
                  />
                </motion.div>
             ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
               onClick={() => setSelected(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]" />
            <JobDetail job={selected} onClose={() => setSelected(null)} onSave={toggleSave} saved={savedIds.has(selected._id)}/>
          </>
        )}
      </AnimatePresence>

    </DashboardLayout>
  );
};

export default JobsPage;