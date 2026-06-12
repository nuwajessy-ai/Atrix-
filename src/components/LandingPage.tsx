import { motion } from "motion/react";
import { ArrowRight, BarChart3, TrendingUp, Shield, HelpCircle, Activity, ChevronRight, Layers, Users, Zap, Briefcase, FileSpreadsheet, Globe, CheckCircle2 } from "lucide-react";

interface LandingPageProps {
  onStartFree: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export default function LandingPage({ onStartFree, isDarkMode, toggleDarkMode }: LandingPageProps) {
  const testimonials = [
    {
      quote: "Atrix answered staffing and marketing ROI questions that would have cost us thousands of dollars in fractional CFO bills. Best software upgrade of the year.",
      author: "Marcus Vance",
      role: "CEO, Vanguard Logistics",
      metrics: "Reduced custom expenses by $12k/mo"
    },
    {
      quote: "The forecasting accuracy is remarkable. Being able to ask the chatbot about hiring risk with real data saves us hours of modeling.",
      author: "Elena Rostov",
      role: "Founder, Bloom Custom SaaS",
      metrics: "+28% Net Profit Margin increase"
    }
  ];

  return (
    <div id="landing-container" className={`min-h-screen transition-colors duration-300 font-sans ${
      isDarkMode ? "bg-neutral-950 text-neutral-100" : "bg-neutral-50 text-neutral-900"
    }`}>
      {/* Premium Elegant Header */}
      <nav id="landing-navbar" className={`sticky top-0 z-40 backdrop-blur-md px-6 py-4 border-b ${
        isDarkMode ? "border-neutral-900 bg-neutral-950/80" : "border-neutral-200/60 bg-white/80"
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold tracking-wider text-xl shadow-md">
              A
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">Atrix</span>
              <span className="text-[10px] block tracking-widest text-blue-500 uppercase -mt-1 font-semibold">Intelligence</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className={`transition-colors ${isDarkMode ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-black"}`}>Core Features</a>
            <a href="#demo" className={`transition-colors ${isDarkMode ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-black"}`}>Intelligence</a>
            <a href="#trust" className={`transition-colors ${isDarkMode ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-black"}`}>Security</a>
            <a href="#testimonials" className={`transition-colors ${isDarkMode ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-black"}`}>Executive Reviews</a>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark Mode Toggle Switch */}
            <button
              id="theme-toggler"
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg border text-xs transition-all ${
                isDarkMode 
                  ? "bg-neutral-900 border-neutral-800 text-amber-400 hover:bg-neutral-800" 
                  : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
            
            <button
              id="start-button-header"
              onClick={onStartFree}
              className="px-4 py-2 text-sm rounded-lg font-medium bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
            >
              Start Free <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 overflow-hidden">
        {/* Subtle Decorative Backdrops */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-blue-600/10 to-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-6 border ${
              isDarkMode 
                ? "bg-blue-950/40 border-blue-900 text-blue-400" 
                : "bg-blue-50 border-blue-100 text-blue-600"
            }`}>
              <Zap className="w-3.5 h-3.5 fill-current" /> Release v3.5: Advanced Generative Projections
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight leading-none mb-6"
          >
            Your AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500">Business Advisor</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className={`text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10 ${
              isDarkMode ? "text-neutral-400" : "text-neutral-600"
            }`}
          >
            Track performance, uncover strategic cost wins, forecast growth reserves, and make smarter operational decisions with luxury-tier business intelligence.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <button
              id="landing-cta-start"
              onClick={onStartFree}
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              Start Free <ArrowRight className="w-5 h-5" />
            </button>
            <button
              id="landing-cta-demo"
              onClick={onStartFree}
              className={`w-full sm:w-auto px-8 py-4 rounded-xl font-semibold transition-all border text-base flex items-center justify-center gap-2 cursor-pointer ${
                isDarkMode 
                  ? "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800 hover:text-white" 
                  : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              Book Executive Demo
            </button>
          </motion.div>
        </div>

        {/* Brand Indicators */}
        <div id="trust-logos-row" className="max-w-6xl mx-auto border-t border-b border-neutral-500/10 py-8 px-4 text-center">
          <p className="text-xs uppercase tracking-widest text-neutral-500 font-bold mb-6">Empowering executive decisions worldwide</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-6 justify-center items-center opacity-70">
            <span className="font-extrabold tracking-tight text-lg">STRIPE-LEVEL</span>
            <span className="font-extrabold tracking-tight text-lg text-blue-500">VEC-DIGITAL</span>
            <span className="font-semibold tracking-wide text-lg">LINEAR.SYS</span>
            <span className="font-mono tracking-tight text-lg font-bold">VERCEL_NET</span>
            <span className="italic tracking-tight text-lg font-serif">Aura Labs</span>
            <span className="font-extrabold tracking-tight text-lg">N-BIZ</span>
          </div>
        </div>
      </section>

      {/* Interactive Mock Dashboard Preview Container */}
      <section id="features" className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">Intelligent Architecture</h2>
          <p className={`text-base max-w-xl mx-auto ${isDarkMode ? "text-neutral-400" : "text-neutral-500"}`}>
            Engineered with deep operational heuristics and modern language model modeling.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          <div className={`p-8 rounded-2xl border transition-all ${
            isDarkMode ? "bg-neutral-900/40 border-neutral-800 hover:border-neutral-700" : "bg-white border-neutral-100 shadow-md hover:shadow-lg"
          }`}>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">AI Cost Heuristics</h3>
            <p className={`text-sm leading-relaxed ${isDarkMode ? "text-neutral-400" : "text-neutral-600"}`}>
              Instantly scan operating metrics to identify non-essential vendor overlaps, license duplications, and overhead waste pipelines.
            </p>
          </div>

          <div className={`p-8 rounded-2xl border transition-all ${
            isDarkMode ? "bg-neutral-900/40 border-neutral-800 hover:border-neutral-700" : "bg-white border-neutral-100 shadow-md hover:shadow-lg"
          }`}>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Continuous Projections</h3>
            <p className={`text-sm leading-relaxed ${isDarkMode ? "text-neutral-400" : "text-neutral-600"}`}>
              Machine intelligence forecasts the next three quarters of cash flow, assessing risks like seasonal drop-offs or inventory depletion.
            </p>
          </div>

          <div className={`p-8 rounded-2xl border transition-all ${
            isDarkMode ? "bg-neutral-900/40 border-neutral-800 hover:border-neutral-700" : "bg-white border-neutral-100 shadow-md hover:shadow-lg"
          }`}>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-6">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Custom Smart Alerts</h3>
            <p className={`text-sm leading-relaxed ${isDarkMode ? "text-neutral-400" : "text-neutral-600"}`}>
              Receive elegant direct-to-impact notifications if overhead patterns suddenly spike or customer acquisition metrics shift.
            </p>
          </div>
        </div>

        {/* Testimonials */}
        <div id="testimonials" className="mt-24 pt-16 border-t border-neutral-500/10">
          <div className="grid md:grid-cols-2 gap-12">
            {testimonials.map((t, i) => (
              <div key={i} className={`p-8 rounded-2xl border ${
                isDarkMode ? "bg-neutral-900/20 border-neutral-800/80" : "bg-white border-neutral-200/50 shadow-sm"
              }`}>
                <p className="text-lg italic font-medium leading-relaxed mb-6">
                  "{t.quote}"
                </p>
                <div className="flex justify-between items-center border-t border-neutral-500/10 pt-4">
                  <div>
                    <h4 className="font-bold text-sm">{t.author}</h4>
                    <span className="text-xs text-neutral-500">{t.role}</span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-500/10 text-blue-500">
                    {t.metrics}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Integrity Row */}
        <div id="trust" className={`mt-24 p-8 md:p-12 rounded-3xl border text-center relative overflow-hidden ${
          isDarkMode ? "bg-gradient-to-br from-neutral-900 to-neutral-950 border-neutral-800" : "bg-white border-neutral-200 shadow-md"
        }`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl" />
          <Shield className="w-12 h-12 text-blue-500 mx-auto mb-6" />
          <h3 className="text-2xl font-bold mb-3">Privacy-First Architecture</h3>
          <p className={`text-sm max-w-xl mx-auto leading-relaxed mb-6 ${isDarkMode ? "text-neutral-400" : "text-neutral-500"}`}>
            Financial inputs are securely aggregated. Atrix utilizes highly isolated, sandbox-ready processing layers with multi-layered encryption so your underlying accounting records never train public models.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-500 font-semibold uppercase">
            <span>● 256-bit AES Encryption</span>
            <span>● SOC2 Compliant Audited</span>
            <span>● Automatic Backups</span>
            <span>● Zero Public AI Training</span>
          </div>
        </div>
      </section>

      {/* Premium Dark CTA Footer Footer */}
      <footer className={`py-12 border-t px-6 text-center ${
        isDarkMode ? "border-neutral-900 bg-neutral-950" : "border-neutral-200 bg-neutral-100"
      }`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center gap-2 mb-4">
            <span className="text-lg font-bold">Atrix</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-500/10 text-blue-500 font-bold">v3.5 PRO</span>
          </div>
          <p className="text-xs text-neutral-500">
            Intelligent Business Analytics. Designed for executive operations, board representation, and continuous margin management.
          </p>
          <p className="text-[10px] text-neutral-400/80 mt-6">
            © {new Date().getFullYear()} Atrix Intelligence Corp. "Intelligence for Every Business." All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
