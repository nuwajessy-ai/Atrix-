export interface BusinessContext {
  businessName: string;
  industry: string;
  size: string;
  monthlyRevenue: number;
  monthlyExpenses: number;
  goals: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface KeyWin {
  title: string;
  metric: string;
  description: string;
}

export interface ImprovementArea {
  area: string;
  metric: string;
  actionPlan: string;
  estimatedImpact: string;
}

export interface SecurityRisk {
  threat: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  recommendedGuard: string;
}

export interface GrowthOpportunity {
  title: string;
  estimatedRoi: string;
  description: string;
}

export interface NextAction {
  action: string;
  reason: string;
  difficulty: "LOW" | "MEDIUM" | "HIGH";
}

export interface AIInsights {
  healthScore: number;
  keyWins: KeyWin[];
  improvements: ImprovementArea[];
  risks: SecurityRisk[];
  opportunities: GrowthOpportunity[];
  forecastText: string;
  nextBestActions: NextAction[];
}

export interface ExecutiveReport {
  executiveSummary: string;
  financialKpis: {
    name: string;
    value: string;
    status: "OPTIMAL" | "MONITOR" | "AT_RISK" | string;
  }[];
  recommendations: {
    action: string;
    why: string;
    estimatedImpact: string;
  }[];
}

export interface BusinessGoal {
  id: string;
  title: string;
  category: "revenue" | "expense" | "branch" | "staff" | "product";
  target: string;
  progress: number; // percentage 0-100
  eta: string;
}

export interface SmartAlert {
  id: string;
  title: string;
  type: "warning" | "risk" | "info" | "success";
  message: string;
  actionableRecommendation: string;
}
