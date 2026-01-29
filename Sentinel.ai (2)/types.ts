export type RiskPosture = 
  | "Low Escalation Potential" 
  | "Moderate Escalation Potential" 
  | "High Escalation Potential";

export interface EscalationPathway {
  immediate: string;
  nearTerm: string;
  longTerm: string;
  worstCredibleOutcome: string;
}

export interface SafetyAnalysisResult {
  riskPosture: RiskPosture;
  riskPostureJustification: string;
  escalationPathway: EscalationPathway;
  plausibilityReasoning: string;
  earlyWarningIndicators: string[];
}

export interface AnalysisError {
  message: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  inputText: string;
  inputImage?: string; // Base64
  analysis: SafetyAnalysisResult;
  visualization?: string | null;
}
