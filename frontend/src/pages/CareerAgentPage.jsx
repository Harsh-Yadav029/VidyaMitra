/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

// ── SVG Icons ────────────────────────────────────────────────
const Icons = {
  Agent: ({ className = "" }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <path d="M12 2a7 7 0 0 1 7 7c0 3.87-3.13 7-7 7s-7-3.13-7-7a7 7 0 0 1 7-7z"/>
      <path d="M9 12s1 1 3 1 3-1 3-1"/>
      <path d="M9 9h.01M15 9h.01"/>
      <path d="M5 20a7 7 0 0 1 14 0"/>
    </svg>
  ),
  Send: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  ),
  Sparkle: ({ className = "" }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
    </svg>
  ),
  Resume: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  Interview: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  Jobs: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2"/>
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    </svg>
  ),
  Career: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  Copy: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  ),
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2-2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6M14 11v6"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="12" y1="5" x2="12" y2="19"/>
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
};

const SUGGESTIONS = [
  { icon: <Icons.Resume />, label: "Review my resume",     prompt: "Can you review my resume and suggest the top 3 improvements I should make?" },
  { icon: <Icons.Interview />, label: "Mock interview",    prompt: "Give me a mock interview question for a senior frontend developer role." },
  { icon: <Icons.Jobs />,    label: "Job search tips",     prompt: "What are the best strategies for finding a software engineering job in 2024?" },
  { icon: <Icons.Career />,  label: "Career roadmap",      prompt: "Help me create a 6-month career roadmap to become a senior full-stack engineer." },
  { icon: <Icons.Sparkle />, label: "Optimize LinkedIn",   prompt: "How do I optimize my LinkedIn profile to attract more recruiters?" },
  { icon: <Icons.Agent />,   label: "Salary negotiation",  prompt: "What are proven tactics to negotiate a higher salary offer?" },
];

const MonoLabel = ({ children, className = "" }) => (
  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${className}`}>
    {children}
  </span>
);

// ── Message bubble ────────────────────────────────────────────
const MessageBubble = ({ msg, onCopy }) => {
  const isUser = msg.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
    onCopy?.(msg.content);
  };

  const renderContent = (text) => {
    if (!text) return null;
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/g);
    return parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**")) {
        return <strong key={i} className="font-bold text-white tracking-wide">{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith("`") && p.endsWith("`")) {
        return <code key={i} className="bg-primary/20 text-primary px-1.5 py-0.5 rounded-md font-mono text-sm border border-primary/30 mx-0.5 shadow-neon-cyan">{p.slice(1, -1)}</code>;
      }
      if (p === "\n") return <br key={i} />;
      return p;
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15, scale: 0.98 }} 
      animate={{ opacity: 1, y: 0, scale: 1 }} 
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex gap-4 w-full ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className={`
        w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border shadow-lg
        ${isUser 
          ? "bg-gray-800 border-gray-700 text-gray-400" 
          : "bg-primary/10 border-primary/30 text-primary shadow-neon-cyan"
        }
      `}>
        {isUser ? <Icons.User /> : <Icons.Agent />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[80%]`}>
        <div className={`
          relative p-5 rounded-3xl text-[15px] leading-relaxed shadow-lg backdrop-blur-md
          ${isUser 
            ? "bg-gray-800 text-gray-200 border border-gray-700 rounded-tr-none" 
            : "bg-black/60 text-gray-200 border border-white/10 rounded-tl-none font-medium"
          }
        `}>
          {msg.loading ? (
            <div className="flex items-center gap-2 h-6 px-2">
              <div className="w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{renderContent(msg.content)}</div>
          )}
        </div>

        {!msg.loading && !isUser && (
          <button
            onClick={handleCopy}
            className={`
              mt-2 flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest transition-colors px-2 py-1 rounded
              ${copied ? "text-success" : "text-gray-500 hover:text-white hover:bg-white/5"}
            `}
          >
            <Icons.Copy /> {copied ? "Copied to Clipboard" : "Copy Output"}
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ── Conversation history item ─────────────────────────────────
const HistoryItem = ({ session, active, onClick, onDelete }) => (
  <div
    onClick={onClick}
    className={`
      group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300 border
      ${active 
        ? "bg-primary/20 border-primary/30 shadow-neon-cyan" 
        : "bg-transparent border-transparent hover:bg-white/5 hover:border-white/10"
      }
    `}
  >
    <div className="flex-1 min-w-0">
      <div className={`text-sm font-bold truncate mb-1 transition-colors ${active ? "text-white" : "text-gray-400 group-hover:text-gray-200"}`}>
        {session.title || "New Thread"}
      </div>
      <div className="flex items-center gap-2">
         <span className={`text-[9px] font-mono uppercase tracking-widest ${active ? "text-primary/80" : "text-gray-600"}`}>
           {session.msgCount} Msg{session.msgCount !== 1 ? "s" : ""}
         </span>
         <span className="w-1 h-1 rounded-full bg-gray-700" />
         <span className={`text-[9px] font-mono uppercase tracking-widest ${active ? "text-primary/80" : "text-gray-600"}`}>
           {session.date}
         </span>
      </div>
    </div>
    
    <button
      onClick={(e) => { e.stopPropagation(); onDelete(session.id); }}
      className={`
        p-1.5 rounded-lg transition-all duration-200
        ${active ? 'text-gray-400 hover:text-danger hover:bg-danger/20' : 'text-transparent group-hover:text-gray-500 hover:text-danger hover:bg-danger/20'}
      `}
    >
      <Icons.Trash />
    </button>
  </div>
);

// ── Main component ────────────────────────────────────────────
export default function CareerAgentPage() {
  const { user } = useAuth();
  const [messages, setMessages]         = useState([]);
  const [input, setInput]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [sessions, setSessions]         = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [sidebarOpen, setSidebarOpen]   = useState(true);
  
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const abortRef   = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/agent/sessions");
        const raw = res.data?.sessions || res.data || [];
        const normalised = raw.map(s => ({
          id:       s._id || s.id,
          title:    s.title || s.messages?.[0]?.content?.slice(0, 48) || "New Thread",
          date:     new Date(s.updatedAt || s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          msgCount: s.messages?.length || 0,
          messages: (s.messages || []).map((m, i) => ({
            id:      i,
            role:    m.role,
            content: m.content,
          })),
        }));
        setSessions(normalised);
      } catch { /* silently ignore */ }
    })();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startNewSession = () => {
    setMessages([]);
    setActiveSession(null);
    setInput("");
    inputRef.current?.focus();
  };

  const loadSession = (session) => {
    setMessages(session.messages || []);
    setActiveSession(session.id);
  };

  const deleteSession = async (id) => {
    try {
      await api.delete(`/agent/sessions/${id}`);
    } catch { /* best-effort */ }
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSession === id) startNewSession();
  };

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput("");

    const userMsg  = { id: Date.now(),     role: "user",      content };
    const thinkMsg = { id: Date.now() + 1, role: "assistant", content: "", loading: true };

    const nextMsgs = [...messages, userMsg, thinkMsg];
    setMessages(nextMsgs);
    setLoading(true);

    try {
      let sessionId = activeSession;
      if (!sessionId) {
        const created = await api.post("/agent/sessions");
        sessionId = created.data?.session?._id || created.data?._id || created.data?.sessionId;
        setActiveSession(sessionId);
      }

      const res = await api.post(`/agent/sessions/${sessionId}/message`, { message: content });

      const reply = res.data?.reply || res.data?.message || res.data?.response || "Neural uplink failure. Retrying protocol...";

      const finalMsgs = nextMsgs.map(m => m.id === thinkMsg.id ? { ...m, content: reply, loading: false } : m);
      setMessages(finalMsgs);

      const cleanMsgs = finalMsgs.filter(m => !m.loading);
      const title = cleanMsgs.find(m => m.role === "user")?.content?.slice(0, 48) || "New Thread";
      setSessions(prev => {
        const existing = prev.findIndex(s => s.id === sessionId);
        const entry = {
          id: sessionId, title,
          date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          msgCount: cleanMsgs.length,
          messages: cleanMsgs,
        };
        return existing >= 0 ? prev.map(s => s.id === sessionId ? entry : s) : [entry, ...prev];
      });
    } catch (err) {
      const errMsg = err?.response?.data?.message || "Quantum entanglement error. Try again.";
      setMessages(prev => prev.map(m => m.id === thinkMsg.id ? { ...m, content: errMsg, loading: false } : m));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isEmptyChat = messages.length === 0;

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-80px)] -mt-4 bg-black overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.05),transparent_70%)] pointer-events-none" />

        {/* ── Left Sidebar ── */}
        <div 
          className={`
            flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] bg-black/60 backdrop-blur-xl border-r border-white/5 z-20 relative
            ${sidebarOpen ? 'w-[280px] min-w-[280px]' : 'w-0 min-w-0'}
          `}
        >
          <div className="p-5 pb-3">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-neon-cyan shrink-0">
                   <Icons.Agent />
                </div>
                <div className="truncate">
                   <div className="text-sm font-bold text-white tracking-tight">VidyaMitra Agent</div>
                   <div className="flex items-center gap-2 mt-0.5">
                     <span className="w-1.5 h-1.5 rounded-full bg-success shadow-neon-success animate-pulse" />
                     <span className="text-[9px] font-mono text-success uppercase tracking-widest font-bold">Uplink Active</span>
                   </div>
                </div>
             </div>

             <button 
               onClick={startNewSession}
               className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-white/10 hover:border-primary/50 hover:bg-primary/10 text-gray-300 hover:text-white transition-all text-sm font-bold shadow-sm mb-6"
             >
               <Icons.Plus /> Initialize Thread
             </button>

             <MonoLabel className="text-gray-500">Comms Log</MonoLabel>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-6 scroller-hide bg-gradient-to-b from-transparent to-black/40">
             {sessions.length === 0 ? (
               <div className="text-center p-8 mt-4 text-gray-500 border border-white/5 border-dashed rounded-2xl mx-2">
                 <Icons.Agent className="opacity-50 mx-auto mb-3" />
                 <MonoLabel>No Active Threads</MonoLabel>
               </div>
             ) : (
               <div className="flex flex-col gap-1">
                 {sessions.map(s => (
                   <HistoryItem key={s.id} session={s} active={activeSession === s.id} onClick={() => loadSession(s)} onDelete={deleteSession} />
                 ))}
               </div>
             )}
          </div>
        </div>

        {/* ── Main Chat Area ── */}
        <div className="flex flex-col flex-1 min-w-0 relative z-10 bg-black/40">
          
          {/* Top bar */}
          <div className="h-16 px-6 border-b border-white/5 bg-black/60 backdrop-blur-md flex items-center justify-between shrink-0">
             <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSidebarOpen(v => !v)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <line x1="3" y1="12" x2="21" y2="12"/>
                    <line x1="3" y1="18" x2="21" y2="18"/>
                  </svg>
                </button>
                
                <div className="w-px h-6 bg-white/10" />
                
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-primary shadow-neon-cyan animate-pulse" />
                   <span className="text-base font-bold text-white tracking-tight">VidyaMitra Core</span>
                </div>
             </div>

             <div className="flex items-center gap-3">
               {loading && (
                 <button onClick={() => abortRef.current?.abort()} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-danger/10 border border-danger/20 text-danger hover:bg-danger hover:text-white transition-colors text-[10px] font-mono font-bold uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-sm bg-current" /> Terminate
                 </button>
               )}
               <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-success shadow-neon-success" />
                  <MonoLabel className="text-success">Gemini Protocol</MonoLabel>
               </div>
             </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col gap-8 scroller-smooth">
             {isEmptyChat ? (
                <div className="flex-1 flex flex-col items-center justify-center mt-[-10vh] max-w-[800px] mx-auto w-full">
                   <div className="w-20 h-20 rounded-3xl bg-primary/10 border-2 border-primary/20 flex flex-col items-center justify-center text-primary shadow-neon-cyan mb-8 relative">
                      <div className="absolute inset-0 bg-primary opacity-20 blur-xl rounded-3xl animate-pulse" />
                      <Icons.Sparkle className="w-8 h-8 relative z-10" />
                   </div>
                   
                   <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight text-center mb-6 leading-tight drop-shadow-md">
                     Neural Career Agent <br/> <span className="text-gray-500 font-normal">Awaiting Input</span>
                   </h2>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                      {SUGGESTIONS.map((s, i) => (
                        <motion.button
                          key={i}
                          initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                          onClick={() => sendMessage(s.prompt)}
                          className="flex flex-col items-start gap-4 p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 hover:bg-primary/5 hover:shadow-neon-cyan cursor-pointer transition-all w-full text-left group"
                        >
                           <div className="w-10 h-10 rounded-xl bg-black/40 flex items-center justify-center text-gray-500 group-hover:text-primary transition-colors border border-white/5">
                              {s.icon}
                           </div>
                           <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{s.label}</span>
                        </motion.button>
                      ))}
                   </div>
                </div>
             ) : (
                <div className="flex flex-col gap-6 max-w-[900px] mx-auto w-full">
                   {messages.map((msg, i) => <MessageBubble key={msg.id} msg={msg} />)}
                   <div ref={bottomRef} className="h-4" />
                </div>
             )}
          </div>

          {/* ── Input bar ── */}
          <div className="p-4 md:p-6 bg-black/60 border-t border-white/5 backdrop-blur-xl shrink-0">
             <div className="max-w-[900px] mx-auto w-full relative">
                <div className="flex justify-end mb-2 mr-2">
                   <MonoLabel className="text-gray-500">Return [Send] / Shift+Return [Break]</MonoLabel>
                </div>
                
                <div className="relative group rounded-2xl bg-white/5 border border-white/10 focus-within:border-primary/50 focus-within:bg-primary/5 focus-within:shadow-neon-cyan transition-all duration-300 backdrop-blur-md">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={e => {
                      setInput(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = Math.min(e.target.scrollHeight, 150) + "px";
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Initialize query transmission..."
                    className="w-full bg-transparent border-none text-white text-base py-4 pl-5 pr-16 resize-none focus:outline-none min-h-[56px] max-h-[150px] scroller-hide placeholder:text-gray-600"
                  />
                  
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading}
                    className={`
                      absolute right-2 bottom-2 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
                      ${!input.trim() || loading ? 'bg-white/10 text-gray-500 cursor-not-allowed' : 'bg-primary text-white shadow-neon-cyan hover:scale-105'}
                    `}
                  >
                    {loading ? <Icons.Sparkle className="animate-spin" /> : <Icons.Send />}
                  </button>
                </div>
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}