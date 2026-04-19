import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

// ── Icons ──────────────────────────────────────────────────────
const IconGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
    <path d="M44.5 20H24v8.5h11.8C34.7 33.9 29.8 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" fill="#FFC107"/>
    <path d="M6.3 14.7l7 5.1C15.1 16.1 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 16.3 2 9.7 7.4 6.3 14.7z" fill="#FF3D00"/>
    <path d="M24 46c5.5 0 10.5-1.9 14.3-5.1l-6.6-5.6C29.7 36.9 26.9 38 24 38c-5.7 0-10.6-3.8-12.4-9l-7 5.3C8.4 41.5 15.6 46 24 46z" fill="#4CAF50"/>
    <path d="M44.5 20H24v8.5h11.8c-.9 2.9-2.8 5.4-5.3 7.1l6.6 5.6C41.5 37.9 45 32 45 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2"/>
  </svg>
);
const IconEye = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
const Spinner = ({ dark }) => (
  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke={dark ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"} strokeWidth="3"/>
    <path d="M12 2a10 10 0 0 1 10 10" stroke={dark ? "#000" : "#fff"} strokeWidth="3" strokeLinecap="round"/>
  </svg>
);

// ── Input field ────────────────────────────────────────────────
const InputField = ({ label, type, value, onChange, placeholder, rightEl, error }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">{label}</label>
    <div className="relative flex items-center">
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-[46px] bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.05] border rounded-xl px-4 text-sm text-white font-medium outline-none transition-all duration-250 placeholder-gray-600
          ${error
            ? "border-red-500/50 focus:border-red-400"
            : "border-white/[0.08] focus:border-[#2563EB]/60 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.12)]"
          }`}
      />
      {rightEl && <div className="absolute right-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors">{rightEl}</div>}
    </div>
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="text-[11px] text-red-400 font-medium overflow-hidden"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

// ── Main page ──────────────────────────────────────────────────
export default function AuthPage({ mode: initialMode = "login" }) {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, isAuthenticated } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const isLogin = mode === "login";

  useEffect(() => { if (isAuthenticated) navigate("/dashboard", { replace: true }); }, [isAuthenticated, navigate]);
  useEffect(() => { setMode(initialMode); }, [initialMode]);

  const switchMode = () => {
    setMode(m => m === "login" ? "register" : "login");
    setError(""); setFieldErrors({});
    setName(""); setEmail(""); setPassword("");
  };

  const validate = () => {
    const errs = {};
    if (!isLogin && !name.trim()) errs.name = "Name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email format";
    if (!password) errs.password = "Password is required";
    else if (!isLogin && password.length < 8) errs.password = "Minimum 8 characters";
    return errs;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError(""); setFieldErrors({});
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setLoading(true);
    try {
      if (isLogin) await login(email, password);
      else await register(name, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Authentication failed. Please verify credentials.");
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(""); setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      if (err?.code !== "auth/popup-closed-by-user") setError("Google sign-in was interrupted.");
    } finally { setGoogleLoading(false); }
  };

  // ── Apple 3D spring tilt ──
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xS = useSpring(x, { stiffness: 280, damping: 36 });
  const yS = useSpring(y, { stiffness: 280, damping: 36 });
  const rotateX = useTransform(yS, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(xS, [-0.5, 0.5], ["-5deg", "5deg"]);

  const onMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return (
    <div className="relative min-h-screen bg-[#080808] font-sans flex items-center justify-center p-6 overflow-hidden">

      {/* Ambient blobs */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[10%] left-[10%] w-[50%] h-[50%] rounded-full bg-[#2563EB]/[0.06] blur-[120px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] rounded-full bg-[#6d28d9]/[0.05] blur-[100px]" />
      </div>

      {/* Logo back to home */}
      <div className="absolute top-7 left-7 z-50">
        <Link to="/" className="flex items-center gap-2.5 opacity-70 hover:opacity-100 transition-opacity">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
            <span className="text-white text-[11px] font-bold">VM</span>
          </div>
          <span className="text-white font-bold tracking-tight text-sm">VidyaMitra</span>
        </Link>
      </div>

      {/* 3D Card Container */}
      <motion.div
        style={{ perspective: 1400 }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative z-10 w-full flex justify-center"
      >
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[440px]"
        >
          {/* Glass card */}
          <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-8 sm:p-10 shadow-[0_24px_64px_rgba(0,0,0,0.6),inset_0_1px_rgba(255,255,255,0.06)]">

            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex w-12 h-12 rounded-2xl bg-[#2563EB]/10 border border-[#2563EB]/20 items-center justify-center mb-5 shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.75">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-white mb-1.5 tracking-tight">
                {isLogin ? "Welcome back" : "Create account"}
              </h1>
              <p className="text-sm text-gray-500">
                {isLogin ? "Continue your career journey." : "Begin optimising your trajectory."}
              </p>
            </div>

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold text-center"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Google button */}
            <motion.button
              onClick={handleGoogle}
              disabled={loading || googleLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-3 h-[46px] px-4 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] rounded-xl text-sm font-semibold text-white transition-all duration-200 disabled:opacity-50 mb-5"
            >
              {googleLoading ? <Spinner /> : <IconGoogle />}
              {googleLoading ? "Authenticating..." : "Continue with Google"}
            </motion.button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-[10px] uppercase tracking-widest font-mono text-gray-600">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <AnimatePresence>
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <InputField label="Full Name" type="text" value={name} onChange={setName} placeholder="Jane Doe" error={fieldErrors.name} />
                  </motion.div>
                )}
              </AnimatePresence>

              <InputField label="Email Address" type="email" value={email} onChange={setEmail} placeholder="you@company.com" error={fieldErrors.email} />

              <div>
                <InputField
                  label="Password"
                  type={showPwd ? "text" : "password"}
                  value={password} onChange={setPassword}
                  placeholder="••••••••"
                  error={fieldErrors.password}
                  rightEl={
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="p-1">
                      {showPwd ? <IconEyeOff /> : <IconEye />}
                    </button>
                  }
                />
                {isLogin && (
                  <div className="flex justify-end mt-2">
                    <button type="button" className="text-[11px] text-gray-600 hover:text-gray-300 transition-colors font-medium">Forgot password?</button>
                  </div>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={loading || googleLoading}
                whileHover={{ scale: 1.01, boxShadow: "0 0 32px rgba(37,99,235,0.5)" }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-[48px] mt-1 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-bold rounded-xl transition-all duration-200 shadow-[0_0_20px_rgba(37,99,235,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Spinner /> : (isLogin ? "Sign In" : "Create Account")}
              </motion.button>
            </form>

            <p className="mt-7 text-center text-sm text-gray-600">
              {isLogin ? "No account? " : "Already have one? "}
              <button onClick={switchMode} className="text-[#60a5fa] font-semibold hover:text-white transition-colors">
                {isLogin ? "Sign up free" : "Sign in"}
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}