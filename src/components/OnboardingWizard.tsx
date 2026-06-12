import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowLeft, CheckCircle2, Building, BarChart4, Target, ShieldCheck, Database, Rocket, Sparkles } from "lucide-react";
import { BusinessContext } from "../types";

interface OnboardingWizardProps {
  onComplete: (context: BusinessContext) => void;
  isDarkMode: boolean;
}

const INDUSTRIES = [
  "SaaS & Digital Technology",
  "E-Commerce & Retail",
  "Professional Services & Consulting",
  "Healthcare & Life Sciences",
  "Real Estate & Construction",
  "Food, Beverage & Hospitality",
  "Manufacturing & Logistics"
];

const GOAL_OPTIONS = [
  "Increase Monthly Gross Revenue",
  "Reduce Subscriptions & SaaS Overhead Expenses",
  "Hire Key Technical or Operations Personnel",
  "Open Secondary Location/Branch Service Hub",
  "Launch New Product Feature or Premium Service Tier",
  "Improve Customer Margin LTV & Payback Velocity"
];

export default function OnboardingWizard({ onComplete, isDarkMode }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  // Account creation inputs
  const [email, setEmail] = useState("nuwajessy@gmail.com");
  const [password, setPassword] = useState("••••••••••••");
  
  // Business info inputs
  const [businessName, setBusinessName] = useState("Aetheric Labs");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [size, setSize] = useState("10-50 employees");
  
  // Financial inputs
  const [monthlyRevenue, setMonthlyRevenue] = useState("145000");
  const [monthlyExpenses, setMonthlyExpenses] = useState("95000");
  
  // Goals inputs
  const [selectedGoals, setSelectedGoals] = useState<string[]>([GOAL_OPTIONS[0], GOAL_OPTIONS[1]]);
  
  // Simulated file import
  const [importedFile, setImportedFile] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Simulated AI synthesis animation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusText, setStatusText] = useState("");

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      triggerAISynthesis();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const toggleGoal = (goal: string) => {
    if (selectedGoals.includes(goal)) {
      setSelectedGoals(selectedGoals.filter(g => g !== goal));
    } else {
      setSelectedGoals([...selectedGoals, goal]);
    }
  };

  const triggerAISynthesis = async () => {
    setIsGenerating(true);
    const timeline = [
      "Securing cloud transport layer...",
      "Analyzing baseline cash reserves...",
      "Aligning goals to McKinsey industry averages...",
      "Generating diagnostic forecast curves...",
      "Constructing advisory panel recommendations...",
      "Atrix Health Score initialized!"
    ];

    for (let i = 0; i < timeline.length; i++) {
      setStatusText(timeline[i]);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    onComplete({
      businessName: businessName || "Enterprise Partner",
      industry,
      size,
      monthlyRevenue: Number(monthlyRevenue) || 120000,
      monthlyExpenses: Number(monthlyExpenses) || 85000,
      goals: selectedGoals.length > 0 ? selectedGoals : ["Margin Optimization"]
    });
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsImporting(true);
    const file = e.dataTransfer.files[0];
    if (file) {
      setTimeout(() => {
        setImportedFile(file.name);
        setIsImporting(false);
      }, 1200);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsImporting(true);
    const file = e.target.files?.[0];
    if (file) {
      setTimeout(() => {
        setImportedFile(file.name);
        setIsImporting(false);
      }, 1200);
    }
  };

  return (
    <div id="onboarding-root" className={`min-h-screen py-16 px-6 flex flex-col items-center justify-center font-sans transition-colors duration-300 ${
      isDarkMode ? "bg-neutral-950 text-neutral-100" : "bg-neutral-50 text-slate-800"
    }`}>
      {/* Absolute Decorative Backdrops */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-tr from-blue-600/5 to-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl">
        {/* Atrix Brand Indicator */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
            A
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">Atrix</span>
            <span className="text-[10px] block tracking-widest text-blue-500 uppercase -mt-1 font-semibold">Intelligence</span>
          </div>
        </div>

        {/* Outer Bento Card container */}
        <div id="onboarding-card" className={`rounded-[24px] border p-8 md:p-10 shadow-xl transition-all ${
          isDarkMode 
            ? "bg-neutral-900/60 border-neutral-800/80 backdrop-blur-md" 
            : "bg-white border-slate-200/60 shadow-slate-200/50"
        }`}>
          {!isGenerating ? (
            <>
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest text-blue-500 font-bold block mb-1">Step {step} of {totalSteps}</span>
                  <h3 className="text-xl font-bold tracking-tight">
                    {step === 1 && "Create Corporate Account"}
                    {step === 2 && "Configure Core Entity"}
                    {step === 3 && "Select Industry Category"}
                    {step === 4 && "Aggregate Accounting Data"}
                    {step === 5 && "Define Stated Objectives"}
                    {step === 6 && "Model First Advisor Report"}
                  </h3>
                </div>
                <div className="flex gap-1.5">
                  {Array.from({ length: totalSteps }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i + 1 === step 
                          ? "w-8 bg-blue-600" 
                          : i + 1 < step 
                            ? "w-3 bg-emerald-500" 
                            : "w-2 bg-neutral-500/30"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Steps views */}
              <div className="min-h-[260px] flex flex-col justify-center">
                {step === 1 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <p className={`text-sm ${isDarkMode ? "text-neutral-400" : "text-slate-500"} mb-4`}>
                      Your records are strictly protected. Atrix utilizes high-security military-tier sandboxes so your records are never leaked.
                    </p>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Corporate Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                          isDarkMode 
                            ? "bg-neutral-950 border-neutral-800 text-white focus:border-blue-500" 
                            : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:bg-white"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Dashboard Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                          isDarkMode 
                            ? "bg-neutral-950 border-neutral-800 text-white focus:border-blue-500" 
                            : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:bg-white"
                        }`}
                      />
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Registered Business Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Acme Logistics, Inc"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                          isDarkMode 
                            ? "bg-neutral-950 border-neutral-800 focus:border-blue-500" 
                            : "bg-slate-50 border-slate-200 focus:border-blue-500 focus:bg-white"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Corporate Staffing Size</label>
                      <div className="grid grid-cols-3 gap-3">
                        {["1-10 staff", "10-50 employees", "50+ team"].map((option) => (
                          <button
                            key={option}
                            onClick={() => setSize(option)}
                            className={`py-3 rounded-xl border text-xs font-medium transition-all ${
                              size === option
                                ? "bg-blue-600 border-blue-600 text-white"
                                : isDarkMode
                                  ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                    <p className={`text-sm ${isDarkMode ? "text-neutral-400" : "text-slate-500"} mb-2`}>
                      Selecting an industry helps build benchmark margins from the best-performing market datasets.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                      {INDUSTRIES.map((ind) => (
                        <button
                          key={ind}
                          onClick={() => setIndustry(ind)}
                          className={`px-4 py-2.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between ${
                            industry === ind
                              ? "bg-blue-600 border-blue-600 text-white"
                              : isDarkMode
                                ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                          }`}
                        >
                          {ind}
                          {industry === ind && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                    <p className={`text-xs ${isDarkMode ? "text-neutral-400" : "text-slate-500"} mb-1`}>
                      Import bank statements via drag-and-drop or configure temporary baseline figures to model immediate predictions.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Est. Gross Monthly Revenue ($)</label>
                        <input
                          type="number"
                          value={monthlyRevenue}
                          onChange={(e) => setMonthlyRevenue(e.target.value)}
                          className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                            isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-200"
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Est. Monthly Expenses ($)</label>
                        <input
                          type="number"
                          value={monthlyExpenses}
                          onChange={(e) => setMonthlyExpenses(e.target.value)}
                          className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                            isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-200"
                          }`}
                        />
                      </div>
                    </div>

                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleFileDrop}
                      className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
                        importedFile
                          ? "border-emerald-500/50 bg-emerald-500/5"
                          : "border-neutral-500/20 hover:border-blue-500/40"
                      }`}
                    >
                      <input
                        type="file"
                        id="excel-upload"
                        onChange={handleFileSelect}
                        className="hidden"
                        accept=".csv,.xlsx,.xls"
                      />
                      <label htmlFor="excel-upload" className="cursor-pointer">
                        <Database className={`w-8 h-8 mx-auto mb-2 ${importedFile ? "text-emerald-500" : "text-neutral-400"}`} />
                        {isImporting ? (
                          <span className="text-xs font-semibold animate-pulse block">Decrypting spreadsheet...</span>
                        ) : importedFile ? (
                          <div className="text-xs">
                            <span className="font-semibold text-emerald-500 block">✓ {importedFile} Aggregated</span>
                            <span className="text-[10px] text-neutral-500 block mt-0.5">Click or drop to replace</span>
                          </div>
                        ) : (
                          <div className="text-xs">
                            <span className="font-semibold block">Optional: Upload ledger (CSV/Excel)</span>
                            <span className="text-[10px] text-neutral-500 block mt-0.5">Drag & drop files or browse files</span>
                          </div>
                        )}
                      </label>
                    </div>
                  </motion.div>
                )}

                {step === 5 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                    <p className={`text-xs ${isDarkMode ? "text-neutral-400" : "text-slate-500"} mb-3`}>
                      Your specified objectives direct the machine's recommendation logic towards custom targets.
                    </p>
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {GOAL_OPTIONS.map((goal) => {
                        const isSelected = selectedGoals.includes(goal);
                        return (
                          <button
                            key={goal}
                            onClick={() => toggleGoal(goal)}
                            className={`w-full px-4 py-2.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between ${
                              isSelected
                                ? "bg-indigo-600/15 border-indigo-500 text-indigo-400 font-bold"
                                : isDarkMode
                                  ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            <span>{goal}</span>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected ? "bg-indigo-500 border-indigo-500" : "border-neutral-500/30"
                            }`}>
                              {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 6 && (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 text-center">
                    <Rocket className="w-12 h-12 text-blue-500 mx-auto" />
                    <div>
                      <h4 className="font-bold text-lg">Ready for Diagnostics</h4>
                      <p className={`text-xs max-w-md mx-auto mt-2 leading-relaxed ${isDarkMode ? "text-neutral-400" : "text-slate-500"}`}>
                        Atrix is fully configured. Our analytics platform will process your input numbers to forecast net income projections and surface opportunities.
                      </p>
                    </div>
                    <div className={`px-4 py-3 rounded-xl border text-xs max-w-sm mx-auto flex items-center gap-3 ${
                      isDarkMode ? "bg-neutral-950 border-neutral-800" : "bg-slate-50 border-slate-100"
                    }`}>
                      <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span className="text-left leading-normal text-[11px] text-neutral-400">
                        Encryption Key Established: High-integrity corporate sandbox sandbox-ready.
                      </span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Back / Next buttons */}
              <div className="flex items-center justify-between border-t border-neutral-500/10 pt-6 mt-8">
                <button
                  onClick={handlePrev}
                  disabled={step === 1}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                    step === 1 
                      ? "opacity-30 cursor-not-allowed" 
                      : isDarkMode 
                        ? "text-neutral-300 hover:text-white hover:bg-neutral-800" 
                        : "text-slate-600 hover:text-black hover:bg-slate-100"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>

                <button
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 text-xs cursor-pointer"
                >
                  {step === totalSteps ? "Generate Advisors" : "Continue"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            // Generating synthesis screen
            <div className="text-center py-12 space-y-6">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 animate-pulse" />
                <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin" />
                <Sparkles className="w-6 h-6 text-blue-500 absolute inset-0 m-auto animate-bounce" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 block mb-2">Synthesizing Business Model</span>
                <p className="text-lg font-bold">Atrix Analytics Engine Operating</p>
                <p className={`text-xs mt-2 italic transition-all duration-300 ${isDarkMode ? "text-neutral-400" : "text-slate-500"}`}>
                  {statusText || "Assembling diagnostic tools..."}
                </p>
              </div>
              <div className="max-w-xs mx-auto bg-neutral-200/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full animate-infinite-width" style={{ width: '80%' }}></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
