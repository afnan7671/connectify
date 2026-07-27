import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, Sparkles, Heart, MessageCircle, UserPlus, ShieldAlert, User, AtSign, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const LoginPage: React.FC = () => {
  const { login, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [btnPos, setBtnPos] = useState({ x: 0, y: 0, rotate: 0 });
  const [isShaking, setIsShaking] = useState(false);
  const [tooltip, setTooltip] = useState({ text: "", show: false });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [mouseParallax, setMouseParallax] = useState({ x: 0, y: 0 });

  const btnRef = useRef<HTMLButtonElement>(null);

  const isValid =
    mode === "login"
      ? email.length >= 3 && password.length >= 4
      : fullname.length >= 2 && username.length >= 3 && email.length >= 4 && password.length >= 4;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Parallax effect for Left side
    const { clientX, clientY } = e;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    setMouseParallax({
      x: (clientX - cx) * 0.02,
      y: (clientY - cy) * 0.02,
    });

    if (isValid) {
      if (btnPos.x !== 0 || btnPos.y !== 0) {
        setBtnPos({ x: 0, y: 0, rotate: 0 });
      }
      return;
    }

    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;

    const distX = clientX - btnCenterX;
    const distY = clientY - btnCenterY;
    const distance = Math.sqrt(distX * distX + distY * distY);

    const threshold = 90;

    if (distance < threshold) {
      const angle = Math.atan2(distY, distX);
      const pushDist = threshold - distance;

      const randomOffsetX = (Math.random() - 0.5) * 40;
      const randomOffsetY = (Math.random() - 0.5) * 40;

      const moveX = Math.cos(angle + Math.PI) * (pushDist * 2.2) + randomOffsetX;
      const moveY = Math.sin(angle + Math.PI) * (pushDist * 2.2) + randomOffsetY;
      const rotate = (Math.random() - 0.5) * 16;

      // Constrain within bounds
      const clampedX = Math.max(-100, Math.min(100, moveX));
      const clampedY = Math.max(-80, Math.min(80, moveY));

      setBtnPos({ x: clampedX, y: clampedY, rotate });

      const funnyMessages = [
        "Fill all fields first 😄",
        "Nice try 😜",
        "Type your credentials!",
        "Password missing!",
        "Catch me if you can 🚀",
        "Complete the form first!",
      ];
      setTooltip({
        text: funnyMessages[Math.floor(Math.random() * funnyMessages.length)],
        show: true,
      });

      setTimeout(() => setTooltip((t) => ({ ...t, show: false })), 1800);
    }
  };

  const handleRunawayClick = (e: React.MouseEvent) => {
    if (!isValid) {
      e.preventDefault();
      setIsShaking(true);
      setTooltip({ text: "Nope! Fill fields first! 😜", show: true });
      setTimeout(() => {
        setIsShaking(false);
        setTooltip((t) => ({ ...t, show: false }));
      }, 1000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setIsLoading(true);
    setErrorMessage("");

    let ok = false;
    if (mode === "login") {
      ok = await login(email, password);
    } else {
      ok = await signUp({ email, password, username, fullname });
    }

    if (ok) {
      setIsLoading(false);
      setIsSuccess(true);
    } else {
      setIsLoading(false);
      setErrorMessage(
        mode === "login"
          ? "Invalid email or password. Please check your credentials."
          : "Sign up failed. User or email may already exist."
      );
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex h-screen w-full overflow-hidden bg-[#0b0c10] text-[#e5e2e1] selection:bg-[#ff4c83] selection:text-white"
    >
      {/* Background Aurora Effect */}
      <div className="aurora-bg absolute inset-0 pointer-events-none opacity-40" />

      {/* LEFT SIDE (60% Desktop) */}
      <div className="hidden lg:flex relative w-[60%] h-full flex-col justify-center px-16 z-10 overflow-hidden">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div
          animate={{ x: mouseParallax.x, y: mouseParallax.y }}
          transition={{ type: "spring", stiffness: 100, damping: 30 }}
          className="relative max-w-2xl z-20"
        >
          {/* Brand Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-white/10 text-xs font-semibold uppercase tracking-widest text-pink-300 mb-6 shadow-lg">
            <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
            <span>Digital Luxury Experience</span>
          </div>

          <h1 className="font-heading text-5xl xl:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.15]">
            Connect with Friends. <br />
            <span className="bg-gradient-to-r from-pink-400 via-rose-400 to-purple-500 bg-clip-text text-transparent">
              Share Your Story.
            </span>
          </h1>

          <p className="font-body text-lg text-white/70 max-w-lg mb-12 leading-relaxed">
            Join creators, artists, and friends worldwide on the most vibrant social media network. Your world, connected in high definition.
          </p>

          {/* Floating UI Elements Showcase */}
          <div className="relative w-full h-72 pointer-events-none">
            {/* Main Glass Post Card */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-8 glass-card rounded-2xl p-4 w-72 shadow-2xl border border-white/15 backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="story-ring story-ring-active">
                  <img
                    src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80"
                    alt="Story creator"
                    className="w-10 h-10 rounded-full object-cover border border-black/40"
                  />
                </div>
                <div>
                  <p className="font-heading text-xs font-bold text-white">@sarah.creates</p>
                  <p className="text-[10px] text-white/60">Kyoto, Japan • 2h ago</p>
                </div>
              </div>
              <div className="h-32 rounded-xl overflow-hidden mb-3 relative group">
                <img
                  src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80"
                  alt="Post preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <div className="flex items-center justify-between text-white/80 text-xs px-1">
                <span className="flex items-center gap-1 text-rose-400 font-semibold">
                  <Heart className="w-4 h-4 fill-rose-400" /> 2,450
                </span>
                <span className="flex items-center gap-1 text-white/70">
                  <MessageCircle className="w-4 h-4" /> 184
                </span>
              </div>
            </motion.div>

            {/* Floating Like Notification */}
            <motion.div
              animate={{ y: [0, -16, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-6 left-4 glass-card rounded-full py-2.5 px-5 flex items-center gap-3 border border-pink-500/30 shadow-xl"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center text-white">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-white">Alex liked your photo</p>
                <p className="text-[10px] text-white/60">Just now</p>
              </div>
            </motion.div>

            {/* Floating Follower Pill */}
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute top-12 left-12 glass-card rounded-2xl p-3 flex items-center gap-3 border border-purple-500/30 shadow-xl"
            >
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
                alt="Creator"
                className="w-9 h-9 rounded-full object-cover"
              />
              <div className="text-xs">
                <p className="font-semibold text-white">prod_jay</p>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <UserPlus className="w-3 h-3" /> Started following you
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* RIGHT SIDE (40% Desktop, 100% Mobile) */}
      <div className="w-full lg:w-[40%] h-full flex flex-col justify-center items-center px-6 sm:px-12 z-20 bg-[#0e0f14]/80 backdrop-blur-3xl border-l border-white/5 overflow-y-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md glass-panel rounded-3xl p-8 sm:p-10 flex flex-col items-center border border-white/10 shadow-2xl relative"
        >
          {/* Logo Header */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-600 p-[2px] shadow-[0_0_30px_rgba(255,76,131,0.5)] mb-3">
              <div className="w-full h-full bg-[#0b0c10] rounded-[14px] flex items-center justify-center">
                <span className="font-heading font-extrabold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-300">
                  C
                </span>
              </div>
            </div>
            <h2 className="font-heading text-2xl font-bold text-white tracking-tight">Connectify</h2>
            <p className="text-xs text-white/50 mt-1">
              {mode === "login"
                ? "Enter your credentials to access your feed"
                : "Create your account to join the community"}
            </p>
          </div>

          {/* MODE TOGGLE SWITCH (SIGN IN vs SIGN UP) */}
          <div className="w-full grid grid-cols-2 bg-black/40 p-1 rounded-xl border border-white/10 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage("");
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-white/15 text-white shadow-md border border-white/10"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMessage("");
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                mode === "signup"
                  ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* ERROR ALERT BANNER */}
          {errorMessage && (
            <div className="w-full mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="w-full space-y-4 relative">
            {/* SIGN UP ADDITIONAL FIELDS */}
            {mode === "signup" && (
              <>
                {/* Full Name */}
                <div className="relative group">
                  <label className="block text-xs font-semibold text-white/70 mb-1.5 ml-1">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={fullname}
                      onChange={(e) => setFullname(e.target.value)}
                      placeholder="Alex Vance"
                      required
                      className="w-full glass-input px-4 py-3 pl-11 rounded-xl text-sm text-white placeholder-white/30 focus:border-pink-400 transition-all duration-200"
                    />
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-pink-400 transition-colors" />
                  </div>
                </div>

                {/* Username */}
                <div className="relative group">
                  <label className="block text-xs font-semibold text-white/70 mb-1.5 ml-1">Username</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="alex_vance"
                      required
                      className="w-full glass-input px-4 py-3 pl-11 rounded-xl text-sm text-white placeholder-white/30 focus:border-pink-400 transition-all duration-200"
                    />
                    <AtSign className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-pink-400 transition-colors" />
                  </div>
                </div>
              </>
            )}

            {/* Email / Username Field */}
            <div className="relative group">
              <label className="block text-xs font-semibold text-white/70 mb-1.5 ml-1">
                {mode === "login" ? "Username or Email Address" : "Email Address"}
              </label>
              <div className="relative">
                <input
                  type={mode === "login" ? "text" : "email"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === "login" ? "alex_vance or alex@connectify.io" : "alex@connectify.io"}
                  required
                  className="w-full glass-input px-4 py-3 pl-11 rounded-xl text-sm text-white placeholder-white/30 focus:border-pink-400 transition-all duration-200"
                />
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-pink-400 transition-colors" />
              </div>
            </div>

            {/* Password Field */}
            <div className="relative group">
              <div className="flex justify-between items-center mb-1.5 ml-1">
                <label className="text-xs font-semibold text-white/70">Password</label>
                {mode === "login" && (
                  <a href="#forgot" className="text-[11px] font-semibold text-pink-400 hover:text-pink-300 transition-colors">
                    Forgot?
                  </a>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full glass-input px-4 py-3 pl-11 pr-11 rounded-xl text-sm text-white placeholder-white/30 focus:border-pink-400 transition-all duration-200"
                />
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-pink-400 transition-colors" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between py-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-white/70 hover:text-white transition-colors">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded bg-black/40 border-white/20 text-pink-500 focus:ring-pink-500"
                />
                <span>Remember this device</span>
              </label>
              <span className="text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> Bcrypt + JWT
              </span>
            </div>

            {/* RUNAWAY LOGIN/SIGNUP BUTTON CONTAINER */}
            <div className="relative w-full pt-2 min-h-[54px] flex justify-center items-center">
              {/* Tooltip Popup */}
              <AnimatePresence>
                {tooltip.show && !isValid && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: -45, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute -top-6 bg-purple-900/90 border border-pink-400/50 text-pink-200 px-3 py-1.5 rounded-full text-xs font-semibold shadow-2xl backdrop-blur-md whitespace-nowrap z-30 pointer-events-none"
                  >
                    {tooltip.text}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-900/90 border-b border-r border-pink-400/50 rotate-45" />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                ref={btnRef}
                type={isValid ? "submit" : "button"}
                onClick={handleRunawayClick}
                style={{
                  transform: `translate(${btnPos.x}px, ${btnPos.y}px) rotate(${btnPos.rotate}deg)`,
                }}
                className={`w-full py-3.5 rounded-xl font-heading text-sm font-bold tracking-wide uppercase transition-all duration-200 flex items-center justify-center gap-2 shadow-xl ${
                  isShaking ? "shake-active" : ""
                } ${
                  isValid
                    ? "btn-insta text-white hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    : "bg-white/10 text-white/50 border border-white/10 cursor-not-allowed"
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {mode === "login" ? "Authenticating..." : "Creating Account..."}
                  </span>
                ) : isSuccess ? (
                  <span className="flex items-center gap-2 text-emerald-300">
                    <Check className="w-5 h-5 text-emerald-400" /> Success! Entering Connectify...
                  </span>
                ) : (
                  <>
                    <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Social Logins */}
          <div className="w-full my-6 flex items-center gap-3">
            <div className="h-[1px] flex-1 bg-white/10" />
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Or Continue With</span>
            <div className="h-[1px] flex-1 bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={() => login("google_user@connectify.io", "password123")}
              className="glass-card py-2.5 rounded-xl flex justify-center items-center gap-2 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition-all hover:scale-[1.02]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Google</span>
            </button>

            <button
              onClick={() => login("github_user@connectify.io", "password123")}
              className="glass-card py-2.5 rounded-xl flex justify-center items-center gap-2 hover:bg-white/10 text-xs font-semibold text-white border border-white/10 transition-all hover:scale-[1.02]"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              <span>GitHub</span>
            </button>
          </div>

          <p className="text-xs text-white/50 mt-6 text-center">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-pink-400 font-semibold hover:underline"
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-pink-400 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </p>

          <button
            type="button"
            onClick={() => {
              setMode("login");
              setEmail("alex@connectify.io");
              setPassword("password123");
            }}
            className="text-[11px] text-white/40 hover:text-white/70 mt-3 transition-colors underline"
          >
            Auto-fill demo credentials
          </button>
        </motion.div>
      </div>
    </div>
  );
};
