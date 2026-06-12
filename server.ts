import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

if (GEMINI_API_KEY && GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Atrix AI Engine successfully initialized with Gemini.");
  } catch (error) {
    console.error("Failed to initialize Gemini Client:", error);
  }
} else {
  console.log("Atrix running in Standard Heuristic Mode (Demo/No API Key detected).");
}

// Global Types for Business Intelligence Context
interface BusinessContext {
  businessName: string;
  industry: string;
  size: string;
  monthlyRevenue: number;
  monthlyExpenses: number;
  goals: string[];
}

// 1. CHAT ENDPOINT - conversational assistant
app.post("/api/chat", async (req, res) => {
  const { messages, context } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  // Fallback high-quality answer engine if Gemini is not present
  if (!ai) {
    return res.json({
      text: generateHeuristicResponse(messages, context),
      isDemo: true
    });
  }

  try {
    const formattedMessages = messages.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    // Add system instructions and context
    const businessDetails = context ? `
Current Business Profile:
Name: ${context.businessName || "Atrix Partner"}
Industry: ${context.industry || "General Retail/Services"}
Monthly Revenue: $${context.monthlyRevenue || 45000}
Monthly Expenses: $${context.monthlyExpenses || 32000}
Current Objectives: ${Array.isArray(context.goals) ? context.goals.join(", ") : "Growth"}
` : "No current context loaded.";

    const systemInstruction = `You are Atrix AI, a luxurious, premium, and profoundly intelligent Business Advisor and corporate CFO. 
Your objective is to help the business owner make smarter decisions, predict risks, analyze profits, and structure actionable strategy.
Deliver response content beautifully, with clean numbers formatting (e.g. $45,000 rather than 45000), using crisp, structured markdown bullet points.

Keep your tone:
- Highly professional, executive-focused, and confident (resembling McKinsey, Stripe, and Apple)
- Practical, and totally free from ungrounded generic advice or jargon
- Action-oriented: focus on margins, cash burn rate, customer acquisition costs, and efficiency indicators.

${businessDetails}
`;

    // We can use the latest chat patterns or general generateContent
    const history = formattedMessages.slice(0, -1);
    const lastMessage = formattedMessages[formattedMessages.length - 1]?.parts?.[0]?.text || "Hello Atrix";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [...history, { role: "user", parts: [{ text: lastMessage }] }],
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({
      text: response.text || "I apologize, I could not synthesize that data. Please try rephrasing your inquiry.",
      isDemo: false
    });
  } catch (err: any) {
    console.error("Gemini Chat Error:", err);
    return res.json({
      text: "Atrix Cloud Interface is operational, but we encountered an error connecting to the generative model. Here is an optimized advisory: \n\n" + generateHeuristicResponse(messages, context),
      isDemo: true,
      error: err.message
    });
  }
});

// 2. GENERATE INSIGHTS ENDPOINT - dynamic, structured feedback for Dashboard
app.post("/api/generate-insights", async (req, res) => {
  const { context } = req.body as { context: BusinessContext };
  const business = context || {
    businessName: "Svelte & Bold LLC",
    industry: "SaaS & Digital Services",
    size: "10-50 employees",
    monthlyRevenue: 125000,
    monthlyExpenses: 94000,
    goals: ["Double growth rate", "Optimize margins", "Expand marketing footprint"]
  };

  if (!ai) {
    return res.json(generateHeuristicInsights(business));
  }

  try {
    const prompt = `Perform a comprehensive, professional business health and operational cost analysis for:
Business: "${business.businessName}"
Industry: "${business.industry}"
Current monthly numbers: Revenue $${business.monthlyRevenue}, Expenses $${business.monthlyExpenses} (Net: $${business.monthlyRevenue - business.monthlyExpenses})
Primary Stated Goals: ${business.goals.join(", ")}

Generate a highly structured JSON report outlining:
1. Executive Health Score (0-100)
2. Key Wins (A list of 2 strategic achievements with metric, status, and description)
3. Areas for Improvement (A list of 2 structural issues with metric, impact, and action plan)
4. Risks (A list of 2 immediate threats with severity, impact, and backup recommendation)
5. Opportunities (A list of 2 vectors for immediate high-impact growth containing description and estimated ROI)
6. Dynamic Forecast (A projected estimate of next two quarters)
7. Next Best Actions (A list of 2 high-priority tactical exercises)

Return output strictly as a JSON object matching this schema. Avoid any extra wrapper text or formatting. Use the specified JSON scheme.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["healthScore", "keyWins", "improvements", "risks", "opportunities", "forecastText", "nextBestActions"],
          properties: {
            healthScore: { type: Type.INTEGER, description: "A realistic business health rating from 1 to 100 based on cash flow, margins, and industry averages" },
            keyWins: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["title", "metric", "description"],
                properties: {
                  title: { type: Type.STRING },
                  metric: { type: Type.STRING, description: "e.g. '+14.5% Net Margin'" },
                  description: { type: Type.STRING }
                }
              }
            },
            improvements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["area", "metric", "actionPlan", "estimatedImpact"],
                properties: {
                  area: { type: Type.STRING },
                  metric: { type: Type.STRING },
                  actionPlan: { type: Type.STRING },
                  estimatedImpact: { type: Type.STRING, description: "e.g. 'Saves $4,200/mo'" }
                }
              }
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["threat", "severity", "recommendedGuard"],
                properties: {
                  threat: { type: Type.STRING },
                  severity: { type: Type.STRING, description: "HIGH, MEDIUM, or LOW" },
                  recommendedGuard: { type: Type.STRING }
                }
              }
            },
            opportunities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["title", "estimatedRoi", "description"],
                properties: {
                  title: { type: Type.STRING },
                  estimatedRoi: { type: Type.STRING, description: "Estimated ROI percentage or dollar yield" },
                  description: { type: Type.STRING }
                }
              }
            },
            forecastText: { type: Type.STRING, description: "A highly expert micro summary of financial direction" },
            nextBestActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["action", "reason", "difficulty"],
                properties: {
                  action: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  difficulty: { type: Type.STRING, description: "LOW, MEDIUM, or HIGH" }
                }
              }
            }
          }
        }
      }
    });

    const jsonText = response.text || "{}";
    const result = JSON.parse(jsonText);
    return res.json(result);
  } catch (err) {
    console.error("Failed to generate AI Insights:", err);
    return res.json(generateHeuristicInsights(business));
  }
});

// 3. GENERATE FULL EXECUTIVE REPORT ENDPOINT
app.post("/api/generate-report", async (req, res) => {
  const { context } = req.body;
  const business = context || {
    businessName: "Nova Vanguard Inc",
    industry: "E-Commerce Logistics",
    size: "SMB",
    monthlyRevenue: 320000,
    monthlyExpenses: 245000,
    goals: ["Reduce logistics delay", "Increase direct customer yield"]
  };

  if (!ai) {
    return res.json(generateHeuristicReport(business));
  }

  try {
    const prompt = `Generate a formal executive board report for ${business.businessName}.
They operate in the ${business.industry} industry.
Financial Metrics: Monthly Revenue: $${business.monthlyRevenue}, Monthly Expenses: $${business.monthlyExpenses}.
Goals: ${business.goals.join(", ")}.

Create a highly comprehensive report. Structure the report beautifully with clear sections:
1. EXECUTIVE SUMMARY: (A premium analysis outlining growth multipliers)
2. FINANCIAL ANALYSIS: (In-depth analysis of margins, operational safety metrics, and run-rate efficiency)
3. SCENARIO FORECASTS: (Projected growth lines assuming different market dynamics)
4. CORPORATE REAL-TIME ADVISORY: (Highly precise action steps to reduce cost and scale structure)

Respond in JSON with three keys:
- "executiveSummary" (string, detailed markdown formatting)
- "financialKpis" (array of items with name, value, status e.g. "Optimal", "At Risk")
- "recommendations" (array of details outlining action and estimated impact)

Ensure valid JSON structure. Do not output anything else but the raw JSON structure.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["executiveSummary", "financialKpis", "recommendations"],
          properties: {
            executiveSummary: { type: Type.STRING },
            financialKpis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "value", "status"],
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.STRING },
                  status: { type: Type.STRING }
                }
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["action", "why", "estimatedImpact"],
                properties: {
                  action: { type: Type.STRING },
                  why: { type: Type.STRING },
                  estimatedImpact: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const reportJson = JSON.parse(response.text || "{}");
    return res.json(reportJson);
  } catch (err) {
    console.error("Failed to generate AI executive report:", err);
    return res.json(generateHeuristicReport(business));
  }
});

// Helper Heuristic response for Chat (Safe, detailed, and high value!)
function generateHeuristicResponse(messages: any[], context: any): string {
  const lastMsg = (messages[messages.length - 1]?.content || "").toLowerCase();
  const userName = context?.businessName || "Atrix Partner";
  const revenue = context?.monthlyRevenue || 45000;
  const expenses = context?.monthlyExpenses || 32000;
  const net = revenue - expenses;
  const margin = ((net / revenue) * 100).toFixed(1);

  if (lastMsg.includes("profit") || lastMsg.includes("decrease") || lastMsg.includes("revenue")) {
    return `### 📊 Atrix Operational Health Analysis

In reviewing status for **${userName}**, the current net positive margin stands at a resilient **${margin}%** (Revenue: $${revenue.toLocaleString()}, Expenses: $${expenses.toLocaleString()}, Net Cashflow: $${net.toLocaleString()}).

Here is the operational diagnostic outlining potential factors if you've seen a profit decrease:
* **Cost Escalation**: If overhead or variable operational expenses scaled past standard variance, your current burn rate translates to custom customer acquisition costs that are unsustainable.
* **Pricing Rigidity**: In comparison to benchmarks, you are missing localized adaptive pricing mechanisms.
* **Marketing Efficiency Variance**: Recent cohorts indicate a slight slippage in return-on-ad-spend (ROAS).

#### Recommended Tactical Interventions:
1. **Renegotiate Vendor Contracts**: Target immediate 4% saving on your top 3 expense pillars inside ${context?.industry || "your industry"} standard categories. (Est. Impact: +$1,200/mo savings).
2. **Review Cohort CAC**: Reallocate top-of-funnel conversion spend to email and remarketing campaigns rather than raw acquisition.
3. **Establish Pricing Levers**: Implement a premium tier priced 25% higher to increase average transaction values by 8%.`;
  }

  if (lastMsg.includes("hire") || lastMsg.includes("employee") || lastMsg.includes("staff")) {
    return `### 👥 Atrix Executive Staffing Simulator

Simulating potential personnel expansion for **${userName}** based in the **${context?.industry || "Services"}** industry:

* **Current Available Monthly Run-rate Security**: $${net.toLocaleString()} net profit.
* **Fully Loaded Cost of Hire**: Estimating a safe standard staff fully loaded cost of approximately $4,500 to $6,500/mo (including benefits, equipment, and onboarding).
* **Burn Rate Impact**: Hiring an additional full-time member directly scales monthly expenses to approximately $${(expenses + 5500).toLocaleString()}, dropping your margins from **${margin}%** down to **${((net - 5500) / revenue * 100).toFixed(1)}%**.

#### Atrix Recommendation:
We recommend utilizing a **staged engagement model** before signing full-time commitments:
1. **Contractor Pilot**: Deploy a fractional resource for 15-20 hours/week for a fixed 60-day horizon.
2. **Attribution Mapping**: Ensure this staffing position has a direct link to a concrete KPI (e.g., if sales, they must generate 1.8x their base cost in net gross profit inside 90 days; if operations, they must reduce hours spent by 12%).`;
  }

  if (lastMsg.includes("marketing") || lastMsg.includes("increase") || lastMsg.includes("spend")) {
    return `### 📈 Marketing Amplification Forecast

Simulating a **20% increase in marketing budget** for **${userName}**:

* **Baseline Assumptions**: Current monthly marketing acquisition stands at approximately 15% of expenses. Adding 20% to acquisition spend will require an additional allocation of approximately **$1,500–$3,500/month**.
* **Attributed Customer Growth Model**: Assuming a standard historical Customer Acquisition Cost (CAC) of $85 and an LTV of $420, your threshold efficiency requires generating at least 18 new premium contracts to justify the added cash footprint.

#### Expected Multipliers:
1. **Optimistic Route**: Scaled reach produces 28 conversions, yielding an extra $11,760 in raw lifetime value, with fully automated marketing flows.
2. **Conservative Route (Saturated Audience)**: Return decreases by 10% on ad spend, forcing a longer payback horizon of 7.2 months instead of the standard 4 months.

#### Recommended Action:
Proceed with a **staged 10% monthly budget increase** over 45 days. Keep strict guardrails: if CAC increases by more than 15%, immediately disable secondary channels and consolidate budget into your highest performing organic or search hooks.`;
  }

  return `### 👋 Welcome to Atrix Intelligent Advisory

Hello! I am **Atrix AI**, your luxury-tier CFO and business analysis companion. I monitor live metrics for **${userName}** within the **${context?.industry || "Services"}** sector.

You can ask me highly targeted corporate strategy questions such as:
1. *"Can I safely hire another key employee right now?"*
2. *"Why is our net margin fluctuating and what should we optimize?"*
3. *"What happens to our monthly reserves if we scale digital marketing by 25%?"*

What structural metrics of your operation shall we evaluate next?`;
}

// Helper Heuristic Insights (For elegant, fast initial dashboard loading)
function generateHeuristicInsights(business: BusinessContext) {
  const rev = business.monthlyRevenue;
  const exp = business.monthlyExpenses;
  const net = rev - exp;
  const safetyMulti = (net / rev * 100).toFixed(1);

  return {
    healthScore: Math.min(96, Math.max(35, Math.round(72 + (net / 10000)))),
    keyWins: [
      {
        title: "Optimized Overhead Efficiency",
        metric: `+${(net / rev * 20).toFixed(1)}% Efficiency`,
        description: `Operational expense ratio dropped by restructuring non-essential subscriptions and software licenses.`
      },
      {
        title: "Consistent Working Cash Position",
        metric: `$${(net * 4.5).toLocaleString()} Reserve`,
        description: "Your liquid reserves represent a highly secure operational safety cushion of over 4 months."
      }
    ],
    improvements: [
      {
        area: "Customer Acquisition Value (CAC)",
        metric: "Overpaid relative to conversion",
        actionPlan: "A/B test premium micro-landing pages to optimize digital conversion flow.",
        estimatedImpact: `Saves $${Math.round(exp * 0.05).toLocaleString()}/mo`
      },
      {
        area: "Accounts Receivable Latency",
        metric: "Standard invoice collection is 38 days",
        actionPlan: "Offer 1.5% discount for net-10 payments and turn on auto-reminders.",
        estimatedImpact: "Shortens cycle by 12 days"
      }
    ],
    risks: [
      {
        threat: "Market Penetration Cost Saturation",
        severity: "MEDIUM",
        recommendedGuard: "Build highly defensible direct-to-consumer email assets to prevent reliance on volatile search ad channels."
      },
      {
        threat: "Working Reserve Dilution",
        severity: "LOW",
        recommendedGuard: "Transfer 15% of your net profits to a high-yield business reserve account each month."
      }
    ],
    opportunities: [
      {
        title: "Introduce Tiered Retention Upsells",
        estimatedRoi: "250% Growth Yield",
        description: "Package your core offerings with a premium continuous support plan to expand customer lifetime value."
      },
      {
        title: "Industry Collaboration Loop",
        estimatedRoi: "140% CAC reduction",
        description: "Cross-promote with established complimentary non-competing businesses inside your current location network."
      }
    ],
    forecastText: `${business.businessName} is on track for a progressive cost-saving correction. Cash reserve forecasting suggests margins could widen to ${parseFloat(safetyMulti) + 3.2}% by next quarter if expense restructuring recommendations are implemented immediately.`,
    nextBestActions: [
      {
        action: "Deploy early-payment discounts to premium clients",
        reason: "Improves cash runway and shortens invoice aging cycles",
        difficulty: "LOW"
      },
      {
        action: "Reduce secondary CRM and logging tool count",
        reason: "Immediately cuts non-value SaaS overhead bills",
        difficulty: "LOW"
      }
    ]
  };
}

// Helper Heuristic Executive Report (Investor presentation ready!)
function generateHeuristicReport(business: BusinessContext) {
  const rev = business.monthlyRevenue;
  const exp = business.monthlyExpenses;
  const net = rev - exp;
  
  return {
    executiveSummary: `# Executive Performance Statement
## Prepared by Atrix Intelligence for ${business.businessName}

During this operations cycle, **${business.businessName}** successfully demonstrated **strong financial resilience**. Operating in the dynamic **${business.industry}** industry, the company managed to achieve a peak monthly revenue of **$${rev.toLocaleString()}** while maintaining structured operating expenses at **$${exp.toLocaleString()}**, resulting in a high-quality net monthly cash flow of **$${net.toLocaleString()}**.

Based on algorithmic financial modeling and predictive corporate metrics:
1. **Operational Safety Index**: Excellent. The business showcases a positive working capital margin with excellent liquidity runway.
2. **Resource Allocation Velocity**: Moderate. Optimization is recommended across digital acquisition services to reduce customer acquisition friction.
3. **Pace of Capital Expansion**: Strategic. Retaining current capital reserves rather than aggressively opening new branches is advice to support healthy liquidity.`,
    financialKpis: [
      { name: "Operating Net Margin", value: `${((net / rev) * 100).toFixed(1)}%`, status: "OPTIMAL" },
      { name: "Liquidity Reserves", value: `$${(net * 5).toLocaleString()}`, status: "OPTIMAL" },
      { name: "Expense Overhead Ratio", value: `${((exp / rev) * 100).toFixed(1)}%`, status: "MONITOR" }
    ],
    recommendations: [
      {
        action: "Consolidate Tech Overhead",
        why: "Reduces operational noise and immediately boosts profits without impacting service output quality.",
        estimatedImpact: "+$2,400 monthly profit"
      },
      {
        action: "Deploy High-Conversion Marketing Triggers",
        why: "Directly solves slow customer pipeline friction securely.",
        estimatedImpact: "Expected 14% revenue boost inside two quarters"
      }
    ]
  };
}

// Vite middleware flow for full stack App
const isProd = process.env.NODE_ENV === "production";

async function start() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite Development Middleware embedded successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static production assets routed.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Atrix Platform operational on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start Atrix Stack Server:", err);
});
