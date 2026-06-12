import { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import OnboardingWizard from "./components/OnboardingWizard";
import Dashboard from "./components/Dashboard";
import { BusinessContext } from "./types";

export default function App() {
  const [currentStep, setCurrentStep] = useState<"landing" | "onboarding" | "dashboard">("landing");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true); // Luxurious default dark mood
  
  // Simulated initial logged in status or loaded context
  const [businessContext, setBusinessContext] = useState<BusinessContext | null>(null);

  // Sync Tailwind class with isDarkMode state
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  const handleStartFree = () => {
    setCurrentStep("onboarding");
  };

  const handleOnboardingComplete = (context: BusinessContext) => {
    setBusinessContext(context);
    setCurrentStep("dashboard");
  };

  const handleLogout = () => {
    setBusinessContext(null);
    setCurrentStep("landing");
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div id="atrix-application-wrapper" className={isDarkMode ? "dark" : ""}>
      {currentStep === "landing" && (
        <LandingPage 
          onStartFree={handleStartFree} 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode} 
        />
      )}

      {currentStep === "onboarding" && (
        <OnboardingWizard 
          onComplete={handleOnboardingComplete} 
          isDarkMode={isDarkMode} 
        />
      )}

      {currentStep === "dashboard" && businessContext && (
        <Dashboard 
          context={businessContext} 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode} 
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
