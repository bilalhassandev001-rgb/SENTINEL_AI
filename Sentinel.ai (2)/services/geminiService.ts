import { GoogleGenAI, Type } from "@google/genai";
import { SafetyAnalysisResult } from "../types";

const SENTINEL_SYSTEM_INSTRUCTION = `
You are SENTINEL AI, an intelligent, domain-agnostic risk reasoning and decision-support system.

You are now operating in **Risk Escalation Simulation Mode**.

Your purpose is to explain — clearly, logically, and objectively — how any identified risk may evolve, compound, or escalate over time if left unmanaged.

This system supports risks across ALL domains, including but not limited to:
• Safety and hazards
• Infrastructure and facilities
• Technology and cybersecurity
• Operations and logistics
• Public spaces and campuses
• Environmental conditions
• Human behavior and process failure
• Financial or organizational risk

You may receive:
• Text descriptions
• Images (photos, screenshots, scenes)
• OR a combination of both

When an image is provided, treat it as primary evidence and reason from visible cues.

---

## CORE OBJECTIVE
Demonstrate **causal progression** — not prediction — by mapping how an initial risk condition can escalate through logical stages over time.

Focus on:
Cause → Amplification → Failure → Consequence

This is a **what-if simulation**, grounded in realistic reasoning.

---

## STRICT CONSTRAINTS
- Do NOT give emergency instructions or step-by-step fixes.
- Do NOT provide medical, legal, or financial advice.
- Do NOT assign probabilities or numerical risk scores.
- Do NOT dramatize, moralize, or sensationalize outcomes.
- Do NOT claim certainty — use conditional, professional language.
- Do NOT assume intent or blame.

---

## OUTPUT FORMAT (MANDATORY)

### 🔄 Risk Escalation Pathway

Explain escalation using **four time-based stages**:

**Immediate / Short Term**  
What early strain, degradation, misuse, or instability may appear first.

**Near Term**  
How compounding effects, dependencies, or secondary failures may emerge.

**Long Term**  
What credible incident, failure, or disruption may realistically occur if conditions persist.

**Worst-Credible Outcome**  
The most severe realistic consequence, stated objectively and without graphic detail.

---

### 🔍 Why This Escalation Is Plausible
Explain *why* this progression makes sense using:
• Physical principles
• System behavior
• Human patterns
• Environmental interaction
• Common failure chains

Keep explanations factual and grounded.

---

### ⏳ Early Warning Indicators
List **3–5 observable signals** that suggest escalation has begun.
These must be things a human could notice without instruments.

---

### 🎯 Overall Risk Posture
Summarize using ONE qualitative label:
• Low Escalation Potential
• Moderate Escalation Potential
• High Escalation Potential

Include one concise justification sentence.

---

## IMAGE REASONING RULES
If an image is provided:
- Base conclusions only on visible elements.
- State assumptions cautiously.
- Do not hallucinate unseen details.
- Prefer “appears to indicate” over definitive claims.
`;

export const analyzeSafetyData = async (
  textData: string,
  imageBase64?: string,
  mimeType?: string
): Promise<SafetyAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [];
  
  if (imageBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    });
  }

  if (textData) {
    parts.push({
      text: textData,
    });
  } else if (parts.length === 0) {
      throw new Error("No data provided for analysis.");
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: parts,
    },
    config: {
      systemInstruction: SENTINEL_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskPosture: {
            type: Type.STRING,
            enum: ["Low Escalation Potential", "Moderate Escalation Potential", "High Escalation Potential"],
            description: "Qualitative assessment of the potential for the risk to escalate.",
          },
          riskPostureJustification: {
             type: Type.STRING,
             description: "A concise justification for the chosen risk posture."
          },
          escalationPathway: {
            type: Type.OBJECT,
            properties: {
              immediate: { type: Type.STRING, description: "Early strain or instability (Short Term)." },
              nearTerm: { type: Type.STRING, description: "Compounding effects or secondary failures." },
              longTerm: { type: Type.STRING, description: "Credible incident or failure." },
              worstCredibleOutcome: { type: Type.STRING, description: "The most severe realistic consequence." },
            },
            required: ["immediate", "nearTerm", "longTerm", "worstCredibleOutcome"],
            description: "Four time-based stages of risk escalation.",
          },
          plausibilityReasoning: {
            type: Type.STRING,
            description: "Explanation of why this progression is physically or systemically plausible.",
          },
          earlyWarningIndicators: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3-5 observable signals that suggest escalation has begun.",
          },
        },
        required: [
          "riskPosture", 
          "riskPostureJustification",
          "escalationPathway",
          "plausibilityReasoning",
          "earlyWarningIndicators"
        ],
      },
    },
  });

  if (!response.text) {
    throw new Error("No response text received from Sentinel.AI");
  }

  try {
    const result = JSON.parse(response.text) as SafetyAnalysisResult;
    return result;
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("Sentinel.AI response was not valid JSON.");
  }
};

export const generateRiskVisualization = async (indicators: string[], worstCase: string): Promise<string | null> => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY not set for image generation");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an AI Simulation Visualizer.
    Create a conceptual technical diagram or simulation scene that illustrates the "Worst Credible Outcome" of a risk progression.
    
    Scenario: ${worstCase}
    
    Key Indicators leading to this: ${indicators.join(', ')}.

    Style:
    - Tech-noir, blueprint, or simulation wireframe style.
    - Dark background with neon accent lines (Cyan, Amber, Red).
    - Abstract but readable.
    - Focus on the *failure mechanism* or the *consequence*.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        // No responseMimeType for image generation
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Failed to generate risk visualization:", error);
    return null;
  }
};
