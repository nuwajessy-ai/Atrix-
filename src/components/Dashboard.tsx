import { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, TrendingUp, TrendingDown, HelpCircle, Activity, ChevronRight, Layers, Users, Zap, 
  Briefcase, FileSpreadsheet, Globe, CheckCircle2, Moon, Sun, ArrowUpRight, ArrowDownRight, 
  MessageSquare, Send, FileText, Download, Loader2, RefreshCw, Plus, Trash2, Sliders, AlertTriangle, 
  Sparkles, Check, Lock, BookOpen, Clock, Settings, UserCheck
} from "lucide-react";
import { 
  BusinessContext, ChatMessage, AIInsights, BusinessGoal, SmartAlert, ExecutiveReport 
} from "../types";

interface DashboardProps {
  context: BusinessContext;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onLogout: () => void;
}

export default function Dashboard({ context, isDarkMode, toggleDarkMode, onLogout }: DashboardProps) {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"dashboard" | "insights" | "reports" | "goals" | "alerts">("dashboard");

  // Filter state for charts
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "6m" | "1y">("30d");

  // Dynamic Data & Status States
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [report, setReport] = useState<ExecutiveReport | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      role: "assistant",
      content: `### Welcome to Atrix Capital Advisory

I am **Atrix AI**, your luxury-tier CFO and strategy partner. I've aggregated operational data for **${context.businessName || "Aetheric Labs"}**. 

Based on your current net margins, we are ready to simulate scenarios. Try asking:
* *"Can we safely hire another operations representative?"*
* *"Why did expenses spike relative to revenue growth?"*
* *"What happens to our monthly cash runway if marketing budget scales 20%?"*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Editable Goals State
  const [goals, setGoals] = useState<BusinessGoal[]>([
    { id: "g1", title: "Increase Monthly Revenue", category: "revenue", target: "$180,000", progress: 68, eta: "Sept 30, 2026" },
    { id: "g2", title: "Reduce SaaS Subscriptions Overhead", category: "expense", target: "$12,000 Savings", progress: 45, eta: "July 12, 2026" },
    { id: "g3", title: "Hire a fraction head of marketing", category: "staff", target: "1 Headcount", progress: 90, eta: "June 30, 2026" },
    { id: "g4", title: "Open Dallas Distribution Hub", category: "branch", target: "1 Location", progress: 15, eta: "Dec 15, 2026" }
  ]);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalCategory, setNewGoalCategory] = useState<"revenue" | "expense" | "branch" | "staff" | "product">("revenue");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalEta, setNewGoalEta] = useState("");
  const [showGoalForm, setShowGoalForm] = useState(false);

  // Active Alert Triggered Details Modal state
  const [selectedAlert, setSelectedAlert] = useState<SmartAlert | null>(null);

  // Smart Preactive Alerts
  const alerts: SmartAlert[] = [
    {
      id: "a1",
      title: "Cost Burn Velocity Rising",
      type: "warning",
      message: `Monthly variable expenses for ${context.businessName} are trending 8.4% above historical parameters.`,
      actionableRecommendation: "Initiate subscription audit. Consolidate overlapping analytical tools (savings target: $1,400/mo)."
    },
    {
      id: "a2",
      title: "Logistical CAC Overhead Risk",
      type: "risk",
      message: "Customer Acquisition Costs on performance channels increased 14% over the last 14 days.",
      actionableRecommendation: "Reallocate top-of-funnel spend. Leverage secondary retention cycles or direct newsletters."
    },
    {
      id: "a3",
      title: "Working Reserve Security",
      type: "success",
      message: "Liquid capital reserves successfully exceed 4.5 months of baseline burn rate requirements.",
      actionableRecommendation: "Transfer surplus (approx $15,000) to standard high-yield capital reserves or automated bonds."
    }
  ];

  // Fetch AI Insights from server on mount
  useEffect(() => {
    fetchInsights();
  }, [context]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatOpen]);

  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const response = await fetch("/api/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context })
      });
      const data = await response.json();
      setInsights(data);
    } catch (err) {
      console.error("Error retrieving diagnostic report insights:", err);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const input = textToSend || chatInput;
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput("");
    setIsChatSending(true);

    try {
      const chatHistory = [...chatMessages, userMsg].map(msg => ({
        role: msg.role === "assistant" ? "assistant" : "user",
        content: msg.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          context
        })
      });
      const data = await res.json();

      setChatMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      console.error("AI Chat advisory connection issue:", err);
    } finally {
      setIsChatSending(false);
    }
  };

  const downloadExecutiveReport = async () => {
    setGeneratingReport(true);
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context })
      });
      const data = await res.json();
      setReport(data);
      setActiveTab("reports");
    } catch (e) {
      console.error("Error modeling luxury investor report:", e);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleAddGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    const goal: BusinessGoal = {
      id: `g-${Date.now()}`,
      title: newGoalTitle,
      category: newGoalCategory,
      target: newGoalTarget || "$20,000",
      progress: 0,
      eta: newGoalEta || "Dec 31, 2026"
    };

    setGoals([...goals, goal]);
    setNewGoalTitle("");
    setNewGoalTarget("");
    setNewGoalEta("");
    setShowGoalForm(false);
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const scaleGoalProgress = (id: string, amount: number) => {
    setGoals(goals.map(g => {
      if (g.id === id) {
        return { ...g, progress: Math.min(100, Math.max(0, g.progress + amount)) };
      }
      return g;
    }));
  };

  // Helper chart coordinates generator based on time range selected
  const getChartCoordinates = () => {
    switch (timeRange) {
      case "7d":
        return {
          points: "M0 50 L50 45 L100 48 L150 40 L200 42 L250 35 L300 28 L350 30 L400 15",
          rev: "$41,200", profit: "$12,400", exp: "$28,800"
        };
      case "90d":
        return {
          points: "M0 45 L50 42 L100 35 L150 48 L200 32 L250 25 L300 29 L350 18 L400 8",
          rev: "$482,900", profit: "$152,400", exp: "$330,500"
        };
      case "6m":
        return {
          points: "M0 40 L50 38 L100 42 L150 35 L200 29 L250 32 L300 18 L350 15 L400 5",
          rev: "$920,000", profit: "$285,400", exp: "$634,600"
        };
      case "1y":
        return {
          points: "M0 45 L50 40 L100 38 L150 35 L200 25 L250 28 L300 15 L350 12 L400 3",
          rev: `$${(context.monthlyRevenue * 12).toLocaleString()}`,
          profit: `$${((context.monthlyRevenue - context.monthlyExpenses) * 12).toLocaleString()}`,
          exp: `$${(context.monthlyExpenses * 12).toLocaleString()}`
        };
      case "30d":
      default:
        return {
          points: "M0 48 Q 50 44, 100 49 T 200 35 T 300 28 T 400 15",
          rev: `$${context.monthlyRevenue.toLocaleString()}`, 
          profit: `$${(context.monthlyRevenue - context.monthlyExpenses).toLocaleString()}`, 
          exp: `$${context.monthlyExpenses.toLocaleString()}`
        };
    }
  };

  const chartData = getChartCoordinates();
  const calculatedNetMargin = (((context.monthlyRevenue - context.monthlyExpenses) / context.monthlyRevenue) * 100).toFixed(1);

  return (
    <div id="atrix-dashboard-shell" className={`min-h-screen flex transition-colors duration-300 font-sans ${
      isDarkMode ? "bg-[#0A0A0B] text-neutral-100" : "bg-[#F8FAFC] text-slate-800"
    }`}>
      {/* Sidebar Navigation */}
      <aside className={`w-64 border-r flex flex-col p-6 shrink-0 z-10 transition-colors ${
        isDarkMode ? "bg-neutral-900 border-neutral-800/80" : "bg-white border-slate-200/80"
      }`}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold tracking-wider text-xl shadow-md cursor-pointer" onClick={() => setActiveTab("dashboard")}>
            A
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">Atrix</span>
            <span className="text-[10px] block tracking-widest text-blue-500 uppercase -mt-1 font-semibold">Intelligence</span>
          </div>
        </div>

        {/* Sidebar Nav anchors */}
        <nav className="space-y-1.5 flex-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "dashboard"
                ? isDarkMode ? "bg-neutral-800 text-white" : "bg-blue-50 text-blue-700"
                : isDarkMode ? "text-neutral-400 hover:bg-neutral-800/40 hover:text-white" : "text-slate-500 hover:bg-slate-50 hover:text-black"
            }`}
          >
            <Layers className="w-4.5 h-4.5" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab("insights")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "insights"
                ? isDarkMode ? "bg-neutral-800 text-white" : "bg-blue-50 text-blue-700"
                : isDarkMode ? "text-neutral-400 hover:bg-neutral-800/40 hover:text-white" : "text-slate-500 hover:bg-slate-50 hover:text-black"
            }`}
          >
            <Activity className="w-4.5 h-4.5" /> AI Advisory Insights
          </button>
          <button
            onClick={() => setActiveTab("reports")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "reports"
                ? isDarkMode ? "bg-neutral-800 text-white" : "bg-blue-50 text-blue-700"
                : isDarkMode ? "text-neutral-400 hover:bg-neutral-800/40 hover:text-white" : "text-slate-500 hover:bg-slate-50 hover:text-black"
            }`}
          >
            <FileText className="w-4.5 h-4.5" /> Executive Reports
          </button>
          <button
            onClick={() => setActiveTab("goals")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "goals"
                ? isDarkMode ? "bg-neutral-800 text-white" : "bg-blue-50 text-blue-700"
                : isDarkMode ? "text-neutral-400 hover:bg-neutral-800/40 hover:text-white" : "text-slate-500 hover:bg-slate-50 hover:text-black"
            }`}
          >
            <Briefcase className="w-4.5 h-4.5" /> Stated Goals
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "alerts"
                ? isDarkMode ? "bg-neutral-800 text-white" : "bg-blue-50 text-blue-700"
                : isDarkMode ? "text-neutral-400 hover:bg-neutral-800/40 hover:text-white" : "text-slate-500 hover:bg-slate-50 hover:text-black"
            }`}
          >
            <div className="relative">
              <AlertTriangle className="w-4.5 h-4.5" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
            </div>
            Active Alerts
          </button>
        </nav>

        {/* AI Limit Indicator Widget */}
        <div id="ai-usage-credit-panel" className={`p-4 rounded-2xl border mb-6 ${
          isDarkMode ? "bg-neutral-950/80 border-neutral-800/60" : "bg-slate-50 border-slate-100"
        }`}>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1">
              <Zap className="w-3 h-3 text-blue-500 fill-blue-500/20" /> Run-rate Pro
            </span>
            <span className="text-[9px] text-blue-500 font-bold uppercase">750/1000 AI</span>
          </div>
          <div className="w-full bg-neutral-200/50 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full" style={{ width: "75%" }} />
          </div>
          <p className="text-[10px] text-neutral-400 mt-2 leading-relaxed">
            Credits regenerate in 18 days. Currently utilizing state analysis algorithms.
          </p>
        </div>

        {/* User logout section */}
        <div className="flex items-center justify-between border-t border-neutral-500/10 pt-4 mt-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neutral-600 to-neutral-400 flex items-center justify-center text-xs font-bold text-white shadow-sm uppercase">
              {context.businessName.substring(0, 2)}
            </div>
            <div className="truncate max-w-[120px]">
              <p className="text-xs font-bold truncate leading-tight">{context.businessName}</p>
              <span className="text-[9px] text-neutral-400 truncate block">nuwajessy@gmail.com</span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-1 px-2 rounded-lg text-[10px] uppercase font-bold text-red-500 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-all cursor-pointer"
          >
            Leave
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Dynamic Global Header */}
        <header className={`h-16 border-b flex items-center justify-between px-8 shrink-0 transition-colors ${
          isDarkMode ? "bg-neutral-900/40 border-neutral-800/80" : "bg-white border-slate-200/80"
        }`}>
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-semibold tracking-tight italic text-neutral-500 hidden sm:inline">
              "Intelligence for Every Business."
            </h2>
            
            {/* Range Toggle inside Bento design */}
            {activeTab === "dashboard" && (
              <div className={`flex p-1 rounded-xl text-[11px] font-bold ${isDarkMode ? "bg-neutral-950" : "bg-slate-100"}`}>
                {(["7d", "30d", "90d", "6m", "1y"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      timeRange === r
                        ? isDarkMode ? "bg-neutral-800 text-white shadow-sm" : "bg-white text-slate-800 shadow-sm"
                        : "text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {r === "7d" && "7 Days"}
                    {r === "30d" && "30 Days"}
                    {r === "90d" && "90 Days"}
                    {r === "6m" && "6 Months"}
                    {r === "1y" && "1 Year"}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Refresh Insights */}
            <button
              onClick={fetchInsights}
              disabled={loadingInsights}
              className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                isDarkMode 
                  ? "bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-800" 
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-black shadow-sm"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingInsights ? "animate-spin text-indigo-500" : ""}`} />
              <span className="hidden md:inline">Sync Metrics</span>
            </button>

            {/* Dark Mode Switcher */}
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isDarkMode 
                  ? "bg-neutral-900 border-neutral-800 text-amber-300 hover:bg-neutral-800" 
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Top Indicator */}
            <div className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 ${
              isDarkMode ? "bg-neutral-950 border-neutral-800 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-700"
            }`}>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Feed</span>
            </div>
          </div>
        </header>

        {/* Dynamic Views Content Router */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 grid grid-cols-1 md:grid-cols-4 gap-6"
            >
              {/* Bento Row 1, Column 1: Health Score card */}
              <div className={`md:col-span-1 rounded-[24px] border p-6 flex flex-col justify-between transition-all relative overflow-hidden ${
                isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 hover:border-slate-300 shadow-sm"
              }`}>
                <div>
                  <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">Business Health Score</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold tracking-tight">
                      {insights?.healthScore || 84}
                    </span>
                    <span className="text-emerald-500 text-xs font-extrabold flex items-center">
                      <ArrowUpRight className="w-3 h-3" /> +3.2%
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                    Weighted index of direct expenses efficiency, monthly target completion, and cashflow reserve ratios relative to {context.industry}.
                  </p>
                </div>

                <div className="mt-6">
                  {/* Subtle graphical canvas sparkline indicator */}
                  <div className="h-10 flex items-end gap-1">
                    {[35, 48, 42, 60, 52, 70, 84].map((h, index) => (
                      <div 
                        key={index} 
                        className={`w-full rounded-t-sm transition-all duration-500 ${
                          index === 6 
                            ? "bg-blue-600 h-full" 
                            : h > 60 ? "bg-indigo-500/80 hover:bg-indigo-500" : "bg-neutral-400/20 hover:bg-neutral-400"
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[9px] text-neutral-400 font-bold mt-1 uppercase">
                    <span>Q1</span>
                    <span>Q2</span>
                    <span>Today</span>
                  </div>
                </div>
              </div>

              {/* Bento Row 1, Column 2 & 3: Interactive Revenue / Profit Spark Area charts */}
              <div className={`md:col-span-2 rounded-[24px] border p-6 flex flex-col justify-between transition-all ${
                isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 hover:border-slate-300 shadow-sm"
              }`}>
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-1">Financial Momentum ({timeRange})</h3>
                      <p className="text-3xl font-extrabold tracking-tight">{chartData.rev}</p>
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold flex items-center">
                      ↑ {calculatedNetMargin}% margin
                    </div>
                  </div>
                  <p className={`text-[11px] leading-relaxed mt-2 ${isDarkMode ? "text-neutral-400" : "text-neutral-500"}`}>
                    Aggregated cash trajectory. Target baseline: **{chartData.profit}** net gains, with operating overhead managed at **{chartData.exp}**.
                  </p>
                </div>

                <div className="mt-6 flex-1 flex flex-col justify-end">
                  {/* Beautiful customized SVG path dynamic graph */}
                  <div className="relative w-full h-[120px] bg-neutral-500/5 rounded-xl px-2 pt-4 border border-dashed border-neutral-500/5">
                    <svg viewBox="0 0 400 60" className="w-full h-full overflow-visible">
                      <path d={chartData.points} fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
                      <path d={`${chartData.points} V 60 H 0 Z`} fill="url(#blueGrad)" opacity="0.08" />
                      <defs>
                        <linearGradient id="blueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#2563EB" />
                          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="flex justify-between text-[9px] text-neutral-400 font-bold mt-2 uppercase tracking-wide">
                    <span>Baseline Alpha</span>
                    <span>Operational Midpoint</span>
                    <span>Projection Target</span>
                  </div>
                </div>
              </div>

              {/* Bento Row 1 & 2, Column 4: Quick AI Chat Widget Container */}
              <div className={`md:col-span-1 md:row-span-2 rounded-[24px] p-6 flex flex-col justify-between text-white relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-800 to-purple-900 shadow-xl shadow-indigo-950/20`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl" />
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl" />

                <div className="relative">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="text-xs font-semibold text-indigo-200 tracking-wider uppercase">Atrix AI Advisor</span>
                  </div>
                  <h4 className="text-lg font-bold tracking-tight text-white mb-2 leading-tight">
                    "Next operations cycle requires cost consolidation."
                  </h4>
                  <p className="text-xs text-indigo-200/80 leading-relaxed mb-6">
                    Our current simulation advises restructuring 3 non-value SaaS license platforms to secure an extra 1.5% margins.
                  </p>

                  <div className="space-y-2">
                    <button 
                      onClick={() => { handleSendMessage("Can I hire another employee?"); setActiveTab("dashboard"); setIsChatOpen(true); }}
                      className="w-full text-left bg-white/10 hover:bg-white/15 p-2.5 rounded-xl border border-white/10 text-[10px] font-medium text-white transition-all transition-colors"
                    >
                      "Can I safely hire another employee?"
                    </button>
                    <button 
                      onClick={() => { handleSendMessage("Why did profit decrease?"); setActiveTab("dashboard"); setIsChatOpen(true); }}
                      className="w-full text-left bg-white/10 hover:bg-white/15 p-2.5 rounded-xl border border-white/10 text-[10px] font-medium text-white transition-all transition-colors"
                    >
                      "Analyze variable overhead risks"
                    </button>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 relative">
                  <div className="flex gap-1">
                    <input
                      type="text"
                      placeholder="Ask your advisor..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (handleSendMessage(), setIsChatOpen(true))}
                      className="w-full bg-white/15 border border-white/20 rounded-lg px-3 py-2 text-xs placeholder:text-white/50 text-white outline-none focus:bg-white/20 focus:border-white/40"
                    />
                    <button
                      onClick={() => { handleSendMessage(); setIsChatOpen(true); }}
                      className="p-2 rounded-lg bg-white text-indigo-900 hover:bg-indigo-50 transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsChatOpen(true)}
                    className="w-full text-center text-indigo-300 hover:text-indigo-100 text-[10px] font-bold block mt-3 underline uppercase tracking-widest"
                  >
                    Open Expanded Board Chat
                  </button>
                </div>
              </div>

              {/* Bento Row 2, Column 1 & 2: Main AI Insights Smart Recommendations panel */}
              <div className={`md:col-span-2 rounded-[24px] border p-6 flex flex-col justify-between transition-all ${
                isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 hover:border-slate-300 shadow-sm"
              }`}>
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-1.5 mb-4">
                    <span className="w-1.5 h-5 bg-purple-500 rounded-full block" />
                    Proactive Corporate Insights
                  </h3>

                  {loadingInsights ? (
                    <div className="py-8 text-center space-y-3">
                      <Loader2 className="w-6 h-6 text-indigo-500 animate-spin mx-auto" />
                      <p className="text-xs text-neutral-400">Restructuring parameters...</p>
                    </div>
                  ) : insights ? (
                    <div className="space-y-4">
                      {insights.keyWins?.slice(0, 1).map((win, key) => (
                        <div key={key} className={`p-4 rounded-xl border flex gap-4 ${
                          isDarkMode ? "bg-neutral-950/40 border-neutral-800" : "bg-slate-50 border-slate-150"
                        }`}>
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-widest">Key Performance Win</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500">{win.metric}</span>
                            </div>
                            <h4 className="text-xs font-bold">{win.title}</h4>
                            <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">{win.description}</p>
                          </div>
                        </div>
                      ))}

                      {insights.improvements?.slice(0, 1).map((imp, key) => (
                        <div key={key} className={`p-4 rounded-xl border flex gap-4 ${
                          isDarkMode ? "bg-neutral-950/40 border-neutral-800" : "bg-slate-50 border-slate-150"
                        }`}>
                          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                            <Sliders className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-extrabold text-amber-500 uppercase tracking-widest">System Optimization Required</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500">{imp.estimatedImpact}</span>
                            </div>
                            <h4 className="text-xs font-bold">{imp.area}</h4>
                            <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                              <strong>Recommended:</strong> {imp.actionPlan}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-xs text-neutral-500">No static reports analyzed. Click 'Sync Metrics' to request.</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-neutral-500/10 pt-4 mt-6 flex justify-between items-center">
                  <span className="text-[10px] font-medium text-neutral-400">
                    Source heuristic analysis powered by Atrix v3.5
                  </span>
                  <button 
                    onClick={() => setActiveTab("insights")}
                    className="text-[10px] font-bold text-indigo-500 flex items-center hover:underline"
                  >
                    View Comprehensive Deep-dive <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Bento Row 2, Column 3: Split Mini KPIs card (Cash Flow, Expenses) */}
              <div className={`md:col-span-1 rounded-[24px] border p-1 px-1 flex flex-col justify-between transition-all ${
                isDarkMode ? "bg-neutral-900/10 border-neutral-800/20" : "bg-slate-100/10 border-slate-200/20"
              }`}>
                {/* Cash Flow Card nested within Bento style */}
                <div className={`p-5 rounded-t-[22px] border-b flex-1 flex flex-col justify-between ${
                  isDarkMode ? "bg-neutral-900/50 border-neutral-800" : "bg-white border-slate-100"
                }`}>
                  <div>
                    <h4 className="text-neutral-400 text-[10px] font-bold uppercase tracking-widest">Cash Runway Flow</h4>
                    <p className="text-2xl font-extrabold mt-1 tracking-tight">
                      ${(context.monthlyRevenue * 1.45).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-neutral-400 mt-2">
                    <span>90-Day Coverage</span>
                    <span className="text-emerald-500 font-bold">Stable</span>
                  </div>
                </div>

                {/* Expenses Card nested */}
                <div className={`p-5 rounded-b-[22px] flex-1 flex flex-col justify-between ${
                  isDarkMode ? "bg-neutral-900/30" : "bg-white"
                }`}>
                  <div>
                    <h4 className="text-neutral-400 text-[10px] font-bold uppercase tracking-widest">Operating Expenses</h4>
                    <p className="text-2xl font-extrabold mt-1 text-red-500 tracking-tight">
                      ${context.monthlyExpenses.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-neutral-400 mt-2">
                    <span>Burn Ratio: {((context.monthlyExpenses / context.monthlyRevenue) * 100).toFixed(0)}%</span>
                    <span className="text-amber-500 font-semibold">Monitor</span>
                  </div>
                </div>
              </div>

              {/* Bento Row 3, Column 1 & 2: Goals Progress Widget */}
              <div className={`md:col-span-2 rounded-[24px] border p-6 flex flex-col justify-between transition-all ${
                isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 hover:border-slate-300 shadow-sm"
              }`}>
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <span className="w-1.5 h-5 bg-indigo-500 rounded-full block" />
                      Dynamic Objectives Track ({goals.length} Goals)
                    </h3>
                    <button 
                      onClick={() => setActiveTab("goals")}
                      className="text-[10px] font-bold text-indigo-500 hover:underline"
                    >
                      + Manage Goals
                    </button>
                  </div>

                  {/* Highlighting top goal */}
                  {goals.length > 0 ? (
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-bold">{goals[0].title}</span>
                          <span className="text-indigo-500 font-bold">{goals[0].progress}% Completed</span>
                        </div>
                        <div className="w-full bg-neutral-200/50 dark:bg-neutral-800 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${goals[0].progress}%` }} 
                          />
                        </div>
                        <div className="flex justify-between text-[9px] text-neutral-400 mt-1 uppercase font-semibold">
                          <span>Target: {goals[0].target}</span>
                          <span>ETA: {goals[0].eta}</span>
                        </div>
                      </div>

                      {goals[1] && (
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold">{goals[1].title}</span>
                            <span className="text-indigo-500 font-bold">{goals[1].progress}% Completed</span>
                          </div>
                          <div className="w-full bg-neutral-200/50 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                              style={{ width: `${goals[1].progress}%` }} 
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500">No active goals modeled. Create some in the Stated Goals manager.</p>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-neutral-500/10 flex gap-4 text-[10px] text-neutral-400 font-bold uppercase">
                  <span className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Growth Trajectory Stable
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Audit coverage: Active
                  </span>
                </div>
              </div>

              {/* Bento Row 3, Column 3: Customer Growth indicator with client avatar overlaps */}
              <div className={`md:col-span-1 rounded-[24px] border p-6 flex flex-col justify-between transition-all ${
                isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 hover:border-slate-300 shadow-sm"
              }`}>
                <div>
                  <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">Customer Acquisition (LTV)</h3>
                  <p className="text-3xl font-extrabold tracking-tight">$8,420</p>
                  <p className="text-[11px] text-neutral-400 leading-relaxed mt-1">
                    Direct-to-consumer contracts increase margin metrics. Estimated customer acquisition payback time: 4.8 months.
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div 
                        key={i} 
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[9px] border text-white ${
                          i === 1 ? "bg-indigo-500" : i === 2 ? "bg-purple-500" : i === 3 ? "bg-pink-500" : "bg-blue-500"
                        } ${isDarkMode ? "border-neutral-950" : "border-white"}`}
                      >
                        U{i}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                    +48 This Week
                  </span>
                </div>
              </div>

              {/* Bento Row 3, Column 4: Forecast Market Pulse vertical style */}
              <div className="md:col-span-1 rounded-[24px] p-6 bg-neutral-950 flex flex-col justify-between text-neutral-300 border border-neutral-900 hover:border-neutral-800 transition-all">
                <div>
                  <h3 className="text-neutral-400 text-[10px] font-bold uppercase tracking-widest mb-1">Predictive Pulse</h3>
                  <div className="text-emerald-400 text-lg font-bold uppercase flex items-center gap-1 mb-2">
                    <TrendingUp className="w-4 h-4" /> Strong Expansion
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-normal">
                    Macro cost metrics signify strong consumer demand indices. Forecast indicates revenue expansion limits.
                  </p>
                </div>

                <div className="mt-4 flex items-end gap-1 h-12">
                  {[20, 30, 25, 40, 50, 65, 80, 72, 95].map((val, key) => (
                    <div 
                      key={key} 
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        val > 60 ? "bg-emerald-400" : "bg-neutral-700"
                      }`}
                      style={{ height: `${val}%` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* AI ADVISORY INSIGHTS TAB */}
          {activeTab === "insights" && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 max-w-4xl mx-auto space-y-8"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">Live Diagnostic Diagnostic</span>
                <h2 className="text-3xl font-extrabold tracking-tight mt-1">AI Advisory Insights</h2>
                <p className="text-sm text-neutral-400 mt-1">
                  Algorithmic structural auditing for {context.businessName}. Dynamic calculations aligned with professional metrics.
                </p>
              </div>

              {loadingInsights ? (
                <div className="py-20 text-center space-y-4">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent mx-auto" />
                  <p className="text-sm text-neutral-400">Synthesizing benchmark records...</p>
                </div>
              ) : insights ? (
                <>
                  {/* Executive Summary Narrative */}
                  <div className={`p-6 rounded-3xl border ${
                    isDarkMode ? "bg-neutral-900/40 border-neutral-800" : "bg-white border-slate-200/60 shadow-sm"
                  }`}>
                    <h3 className="font-bold text-sm text-[11px] text-indigo-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                      <Sparkles className="w-4 h-4" /> AI CFO Forecast Synthesis
                    </h3>
                    <p className="text-sm leading-relaxed">{insights.forecastText || "Atrix advisor completed scanning current overhead metrics. The baseline net income indicators demonstrate solid room for personnel expansions."}</p>
                  </div>

                  {/* Bento Insights Grid (Wins, Improvements, Risks, Opportunities) */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Key Wins */}
                    <div className={`p-6 rounded-3xl border ${
                      isDarkMode ? "bg-neutral-900/20 border-neutral-800/80" : "bg-white border-slate-200/50 shadow-sm"
                    }`}>
                      <h4 className="font-extrabold text-xs text-emerald-500 uppercase tracking-widest mb-4">★ Strategic Key Wins</h4>
                      <div className="space-y-4">
                        {insights.keyWins?.map((win, key) => (
                          <div key={key} className="border-l-2 border-emerald-500 pl-4 space-y-1">
                            <div className="flex justify-between items-center">
                              <h5 className="text-xs font-bold">{win.title}</h5>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">{win.metric}</span>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">{win.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Areas for Improvement */}
                    <div className={`p-6 rounded-3xl border ${
                      isDarkMode ? "bg-neutral-900/20 border-neutral-800/80" : "bg-white border-slate-200/50 shadow-sm"
                    }`}>
                      <h4 className="font-extrabold text-xs text-amber-500 uppercase tracking-widest mb-4">⚠ Areas for Improvement</h4>
                      <div className="space-y-4">
                        {insights.improvements?.map((imp, key) => (
                          <div key={key} className="border-l-2 border-amber-500 pl-4 space-y-1">
                            <div className="flex justify-between items-center">
                              <h5 className="text-xs font-bold">{imp.area}</h5>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500">{imp.estimatedImpact}</span>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">
                              <strong>Metrics:</strong> {imp.metric} <br />
                              <strong>Action Plan:</strong> {imp.actionPlan}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Risks */}
                    <div className={`p-6 rounded-3xl border ${
                      isDarkMode ? "bg-neutral-900/20 border-neutral-800/80" : "bg-white border-slate-200/50 shadow-sm"
                    }`}>
                      <h4 className="font-extrabold text-xs text-red-500 uppercase tracking-widest mb-4">⚡ Threats & Risks</h4>
                      <div className="space-y-4">
                        {insights.risks?.map((risk, key) => (
                          <div key={key} className="border-l-2 border-red-500 pl-4 space-y-1">
                            <div className="flex justify-between items-center">
                              <h5 className="text-xs font-bold">{risk.threat}</h5>
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-red-400/10 text-red-400 uppercase">{risk.severity} SEVERITY</span>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">
                              <strong>Recommended Protection:</strong> {risk.recommendedGuard}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Opportunities */}
                    <div className={`p-6 rounded-3xl border ${
                      isDarkMode ? "bg-neutral-900/20 border-neutral-800/80" : "bg-white border-slate-200/50 shadow-sm"
                    }`}>
                      <h4 className="font-extrabold text-xs text-indigo-500 uppercase tracking-widest mb-4">☘ Growth Opportunities</h4>
                      <div className="space-y-4">
                        {insights.opportunities?.map((opp, key) => (
                          <div key={key} className="border-l-2 border-indigo-500 pl-4 space-y-1">
                            <div className="flex justify-between items-center">
                              <h5 className="text-xs font-bold">{opp.title}</h5>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500">{opp.estimatedRoi} ROI</span>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed">{opp.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Next Best Actions Checklist */}
                  <div className={`p-6 rounded-3xl border ${
                    isDarkMode ? "bg-neutral-900/40 border-neutral-800" : "bg-white border-slate-200/60 shadow-sm"
                  }`}>
                    <h4 className="font-extrabold text-xs text-neutral-400 uppercase tracking-widest mb-4">✓ Tactical Next Steps</h4>
                    <div className="space-y-3">
                      {insights.nextBestActions?.map((act, index) => (
                        <div key={index} className={`p-4 rounded-2xl border flex items-center justify-between ${
                          isDarkMode ? "bg-neutral-950/60 border-neutral-800" : "bg-slate-50 border-slate-100"
                        }`}>
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold text-xs select-none">
                              {index + 1}
                            </div>
                            <div>
                              <p className="text-xs font-bold">{act.action}</p>
                              <span className="text-[10px] text-neutral-400">{act.reason}</span>
                            </div>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
                            act.difficulty === "LOW" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                          }`}>
                            {act.difficulty} Effort
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-20 text-center">
                  <p className="text-xs text-neutral-400">Atrix Analytics has not collected insights yet. Click the Sync button above.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* EXECUTIVE MEETING BOARD REPORTS TAB */}
          {activeTab === "reports" && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 max-w-4xl mx-auto space-y-8"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">Board Presentation Suite</span>
                  <h2 className="text-3xl font-extrabold tracking-tight mt-1">Executive Reports</h2>
                  <p className="text-sm text-neutral-400 mt-1">
                    Generate corporate statements outlining scenarios, operations and cash efficiency metrics.
                  </p>
                </div>
                <button
                  onClick={downloadExecutiveReport}
                  disabled={generatingReport}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-md hover:bg-blue-500 transition-all flex items-center gap-2 cursor-pointer"
                >
                  {generatingReport ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Modeling Report...
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-4 h-4" /> Synthesize Board Report
                    </>
                  )}
                </button>
              </div>

              {report ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`border rounded-w-[800px] shadow-2xl overflow-hidden ${
                    isDarkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200"
                  }`}
                >
                  {/* Luxurious Corporate Cover Page Design */}
                  <div className="p-16 border-b border-neutral-500/10 bg-gradient-to-br from-indigo-950 via-slate-900 to-neutral-950 text-white relative text-center min-h-[380px] flex flex-col justify-between">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.15),transparent)]" />
                    
                    <div className="flex justify-between items-center relative z-10">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">A</div>
                        <span className="text-xs font-semibold tracking-wider">Atrix Advisory Statement</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 uppercase tracking-widest">Confidential</span>
                    </div>

                    <div className="my-10 relative z-10 space-y-4">
                      <h3 className="text-4xl font-extrabold tracking-tight">OPERATIONAL HEALTH STATEMENT</h3>
                      <p className="text-sm text-neutral-400 max-w-lg mx-auto">
                        In-depth Scenario Projections and Strategic Allocation Recommendations prepared for the Board of Directors.
                      </p>
                    </div>

                    <div className="flex justify-between items-end border-t border-white/10 pt-6 relative z-10 text-xs text-neutral-400 font-medium">
                      <div className="text-left">
                        <p className="font-bold text-white uppercase tracking-wider text-[10px]">Entity</p>
                        <p>{context.businessName}</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-white uppercase tracking-wider text-[10px]">Sector</p>
                        <p>{context.industry}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-white uppercase tracking-wider text-[10px]">Generated Date</p>
                        <p>{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>
                    </div>
                  </div>

                  {/* Body Report Section */}
                  <div className="p-12 space-y-8 text-left">
                    <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed text-neutral-400 space-y-4">
                      {/* Formatted Board text representation */}
                      <p className="text-sm font-semibold text-indigo-500 uppercase tracking-wide">I. Executive Synthesis Report</p>
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: report.executiveSummary
                            .replace(/# (.*)/g, "<h3 class='text-xl font-bold mt-4 mb-2 text-white'>$1</h3>")
                            .replace(/## (.*)/g, "<h4 class='text-base font-bold mt-3 mb-1 text-indigo-300'>$1</h4>")
                            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                            .replace(/\* (.*)/g, "<li class='ml-4 list-disc mt-1'>$1</li>")
                        }} 
                      />
                    </div>

                    {/* KPI Tables */}
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-indigo-500 uppercase tracking-wide">II. Analytical KPI Dashboard</p>
                      <div className="grid grid-cols-3 gap-6">
                        {report.financialKpis?.map((kpi, k) => (
                          <div key={k} className={`p-4 rounded-2xl border ${
                            isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-100"
                          }`}>
                            <span className="text-[10px] text-neutral-400 uppercase font-bold tracking-widest">{kpi.name}</span>
                            <p className="text-2xl font-extrabold tracking-tight mt-1">{kpi.value}</p>
                            <span className={`text-[9px] font-bold block mt-2 uppercase tracking-wide ${
                              kpi.status === "OPTIMAL" ? "text-emerald-500" : "text-amber-500"
                            }`}>
                              ● {kpi.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Strategic Recommendations */}
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-indigo-500 uppercase tracking-wide">III. Capital Allocation Directives</p>
                      <div className={`border rounded-2xl overflow-hidden ${
                        isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-150"
                      }`}>
                        <table className="w-full text-xs">
                          <thead>
                            <tr className={`border-b text-[10px] text-neutral-400 font-bold uppercase tracking-widest ${
                              isDarkMode ? "bg-neutral-900 border-neutral-800" : "bg-slate-100 border-slate-200"
                            }`}>
                              <th className="px-5 py-3 text-left">Actionable Recommendation</th>
                              <th className="px-5 py-3 text-left">Strategic Rationale</th>
                              <th className="px-5 py-3 text-right">Est. Impact</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-500/10">
                            {report.recommendations?.map((rec, r) => (
                              <tr key={r} className="hover:bg-neutral-500/5 transition-colors">
                                <td className="px-5 py-4 font-bold">{rec.action}</td>
                                <td className="px-5 py-4 text-neutral-400">{rec.why}</td>
                                <td className="px-5 py-4 text-right font-extrabold text-emerald-500">{rec.estimatedImpact}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className={`p-12 text-center rounded-3xl border border-dashed ${
                  isDarkMode ? "bg-neutral-900/10 border-neutral-800" : "bg-slate-50 border-slate-200"
                }`}>
                  <FileSpreadsheet className="w-12 h-12 text-neutral-500 mx-auto mb-4" />
                  <h4 className="font-bold text-sm">No Statements Modeled</h4>
                  <p className="text-xs text-neutral-400 mt-1 max-w-xs mx-auto">
                    Click "Synthesize Board Report" at the top right to analyze recent metrics and compile an executive-paged cover presentation.
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* STATED GOALS TAB */}
          {activeTab === "goals" && (
            <motion.div
              key="goals"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 max-w-4xl mx-auto space-y-8"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">Milestone Allocations</span>
                  <h2 className="text-3xl font-extrabold tracking-tight mt-1">Stated Objectives</h2>
                  <p className="text-sm text-neutral-400 mt-1">
                    Manage critical target markers, simulated trajectories, and estimated execution dates.
                  </p>
                </div>
                <button
                  onClick={() => setShowGoalForm(!showGoalForm)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Custom Goal
                </button>
              </div>

              {/* Goal creation modal/form */}
              {showGoalForm && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  onSubmit={handleAddGoal}
                  className={`p-6 rounded-2xl border space-y-4 ${
                    isDarkMode ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"
                  }`}
                >
                  <h4 className="font-bold text-xs uppercase text-neutral-400">Initialize Stated Objective</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-widest mb-1">Objective Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Expand premium service tier margin"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        className={`w-full px-4 py-2 rounded-xl text-xs outline-none border ${
                          isDarkMode ? "bg-neutral-950 border-neutral-800 focus:border-blue-500" : "bg-slate-50 border-slate-200"
                        }`}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-widest mb-1">Target Measure</label>
                      <input
                        type="text"
                        placeholder="e.g. $45,000 monthly, +15% conversion"
                        value={newGoalTarget}
                        onChange={(e) => setNewGoalTarget(e.target.value)}
                        className={`w-full px-4 py-2 rounded-xl text-xs outline-none border ${
                          isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-widest mb-1">Stated Objective Category</label>
                      <select
                        value={newGoalCategory}
                        onChange={(e) => setNewGoalCategory(e.target.value as any)}
                        className={`w-full px-4 py-2 rounded-xl text-xs outline-none border ${
                          isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <option value="revenue">Gross Income / Profit Growth</option>
                        <option value="expense">Cost & SaaS Restructuring</option>
                        <option value="staff">Staffing & Operational Hirings</option>
                        <option value="branch">Branch & Infrastructure Expansion</option>
                        <option value="product">Product Launch / Premium Service</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-widest mb-1">Stated Completion Target ETA</label>
                      <input
                        type="text"
                        placeholder="e.g. October 15, 2026"
                        value={newGoalEta}
                        onChange={(e) => setNewGoalEta(e.target.value)}
                        className={`w-full px-4 py-2 rounded-xl text-xs outline-none border ${
                          isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-200"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowGoalForm(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500"
                    >
                      Create Milestone Target
                    </button>
                  </div>
                </motion.form>
              )}

              {/* Grid of All goals */}
              <div className="grid md:grid-cols-2 gap-6">
                {goals.map((g) => (
                  <div key={g.id} className={`p-6 rounded-3xl border flex flex-col justify-between transition-all ${
                    isDarkMode ? "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700" : "bg-white border-slate-200/60 shadow-sm"
                  }`}>
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          g.category === "revenue" ? "bg-emerald-500/10 text-emerald-500" :
                          g.category === "expense" ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500"
                        }`}>
                          {g.category}
                        </span>
                        <button
                          onClick={() => deleteGoal(g.id)}
                          className="text-neutral-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h4 className="font-bold text-sm">{g.title}</h4>
                      <p className="text-[11px] text-neutral-400 mt-1">Stated Margin Endpoint: {g.target}</p>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-neutral-500">Runway Progress</span>
                        <span className="font-bold">{g.progress}%</span>
                      </div>
                      <div className="w-full bg-neutral-200/50 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                          style={{ width: `${g.progress}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-2 border-t border-neutral-500/10">
                        <span>ETA: {g.eta}</span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => scaleGoalProgress(g.id, -10)}
                            className="p-1 rounded bg-neutral-500/10 hover:bg-neutral-500/20 text-neutral-400 text-[10px]"
                          >
                            -10%
                          </button>
                          <button
                            onClick={() => scaleGoalProgress(g.id, 10)}
                            className="p-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 text-[10px] font-bold"
                          >
                            +10%
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ACTIVE ALERTS TAB */}
          {activeTab === "alerts" && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 max-w-4xl mx-auto space-y-8"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">Proactive Cost Prevention</span>
                <h2 className="text-3xl font-extrabold tracking-tight mt-1">Smart Operational Alerts</h2>
                <p className="text-sm text-neutral-400 mt-1">
                  Atrix continuously models performance metrics. Below are detected cost fluctuations.
                </p>
              </div>

              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div 
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className={`p-6 rounded-3xl border flex gap-5 cursor-pointer hover:scale-[1.01] transition-all duration-300 ${
                      alert.type === "warning" ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40" :
                      alert.type === "risk" ? "bg-red-500/5 border-red-500/20 hover:border-red-500/40" :
                      "bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40"
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      alert.type === "warning" ? "bg-amber-500/10 text-amber-500" :
                      alert.type === "risk" ? "bg-red-500/10 text-red-500" :
                      "bg-emerald-500/10 text-emerald-500"
                    }`}>
                      <AlertTriangle className="w-6 h-6" />
                    </div>

                    <div className="space-y-1.5 flex-1 text-left">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-base">{alert.title}</h4>
                        <span className={`text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded ${
                          alert.type === "warning" ? "bg-amber-500/10 text-amber-500" :
                          alert.type === "risk" ? "bg-red-500/10 text-red-400" :
                          "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {alert.type} status
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {alert.message}
                      </p>
                      
                      <div className={`mt-3 p-3 rounded-xl text-xs border ${
                        isDarkMode ? "bg-neutral-950/60 border-neutral-900" : "bg-white border-slate-200"
                      }`}>
                        <strong>Recommended Action:</strong> {alert.actionableRecommendation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Future Capabilities Sidebar Placeholder cards */}
        <div className={`mx-8 mb-8 mt-auto p-6 rounded-3xl border ${
          isDarkMode ? "bg-neutral-900/10 border-neutral-900" : "bg-slate-50 border-slate-200"
        }`}>
          <h4 className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-3">Enterprise Suite Backlog</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {[
              { label: "AI Financial Forecast", icon: Clock },
              { label: "Industry Benchmarks", icon: Globe },
              { label: "Voice Advisory", icon: Activity },
              { label: "Document Scanning", icon: FileSpreadsheet },
              { label: "Investor Matching", icon: Users },
              { label: "Workflow Integrations", icon: Zap }
            ].map((f, i) => (
              <div 
                key={i} 
                className={`p-3 rounded-xl border text-center flex flex-col justify-between items-center opacity-40 hover:opacity-60 transition-all cursor-not-allowed ${
                  isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-slate-150"
                }`}
              >
                <f.icon className="w-5 h-5 text-neutral-400 mb-1" />
                <span className="text-[9px] leading-tight font-bold text-neutral-400 block">{f.label}</span>
                <span className="text-[8px] uppercase tracking-wider text-blue-500 font-extrabold mt-1 block">Q4 lock</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Slide-out Expanded AI Boardroom Advisor Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`fixed inset-y-0 right-0 w-full md:w-[480px] border-l shadow-2xl flex flex-col justify-between z-50 transition-colors ${
              isDarkMode ? "bg-[#0b0c10] border-neutral-800" : "bg-white border-slate-200"
            }`}
          >
            {/* Chat header */}
            <div className={`p-5 border-b flex items-center justify-between transition-colors ${
              isDarkMode ? "bg-neutral-900/40 border-neutral-800" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-widest text-indigo-400">Expanded AI Boardroom</h4>
                  <p className="text-[11px] text-neutral-400">Atrix Analytics Engine operational</p>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 rounded-lg text-xs font-bold border border-neutral-500/15 text-neutral-400 hover:text-white"
              >
                Close View
              </button>
            </div>

            {/* Message streams rendering beautifully formatted markdown */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-4 rounded-2xl max-w-[85%] text-xs space-y-2 whitespace-pre-wrap leading-relaxed border ${
                    msg.role === "user"
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isDarkMode 
                        ? "bg-neutral-900/60 border-neutral-800 text-neutral-200" 
                        : "bg-slate-50 border-slate-250 text-slate-800"
                  }`}>
                    <div className="flex justify-between items-center text-[9px] opacity-60 mb-1 border-b border-white/5 pb-1 uppercase font-bold">
                      <span>{msg.role === "user" ? "Director Answer" : "CFO Advisor Intelligence"}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    {/* Basic Markdown Parser for chat responses */}
                    <div 
                      className="space-y-1.5"
                      dangerouslySetInnerHTML={{
                        __html: msg.content
                          .replace(/### (.*)/g, "<h5 class='font-bold text-sm my-1 text-white'>$1</h5>")
                          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                          .replace(/\* (.*)/g, "<li class='ml-3 list-disc mt-0.5'>$1</li>")
                      }}
                    />
                  </div>
                </div>
              ))}
              {isChatSending && (
                <div className="flex justify-start">
                  <div className={`p-4 rounded-2xl border text-xs flex items-center gap-2 ${
                    isDarkMode ? "bg-neutral-900/60 border-neutral-800" : "bg-slate-50 border-slate-250"
                  }`}>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    <span className="text-neutral-400">Synthesizing macro margins...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input form bottom */}
            <div className={`p-5 border-t transition-colors ${
              isDarkMode ? "bg-neutral-900/20 border-neutral-800" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Inquire about custom budgets, staffing or overhead risks..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className={`w-full px-4 py-3 rounded-xl border text-xs outline-none transition-all ${
                    isDarkMode 
                      ? "bg-neutral-950 border-neutral-800 text-white placeholder:text-neutral-600 focus:border-blue-500" 
                      : "bg-white border-slate-250 text-slate-800 placeholder:text-slate-400 focus:border-blue-500"
                  }`}
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={isChatSending}
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20"
                >
                  Ask CFO
                </button>
              </div>
              <p className="text-[10px] text-neutral-400 mt-2 text-center">
                Atrix utilizes safe predictive model pipelines. Your underlying private numbers are fully encrypted.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alert recommendation micro modal */}
      <AnimatePresence>
        {selectedAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl relative ${
                isDarkMode ? "bg-neutral-900 border-neutral-800 text-white" : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <h4 className="font-extrabold text-base mb-2 flex items-center gap-1.5 text-indigo-400">
                <AlertTriangle className="w-5 h-5 text-indigo-500" /> Atrix System Advice
              </h4>
              <h5 className="font-bold text-sm mb-2">{selectedAlert.title}</h5>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                {selectedAlert.message}
              </p>
              <div className={`p-4 rounded-xl border mb-6 text-xs ${
                isDarkMode ? "bg-neutral-950 border-neutral-900" : "bg-slate-50 border-slate-150"
              }`}>
                <span className="font-bold uppercase text-[9px] text-indigo-400 tracking-wider block mb-1">Recommended Execution</span>
                {selectedAlert.actionableRecommendation}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    // Simulating executing recommendation
                    setChatMessages(prev => [...prev, {
                      id: `u-${Date.now()}`,
                      role: "user",
                      content: `Execute strategy: ${selectedAlert.title}`,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }, {
                      id: `ai-${Date.now()}`,
                      role: "assistant",
                      content: `### Strategic Objective Initialized

I have logged the operational directive for **${selectedAlert.title}** to our checklist. 
We've modeled that this action will preserve margins and recover an extra estimated metric over the next quarter. We will surface any tracking fluctuations automatically.`,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }]);
                    setSelectedAlert(null);
                    setIsChatOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Deploy Directive Plan
                </button>
                <button
                  onClick={() => setSelectedAlert(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-neutral-500/10 text-neutral-400 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
