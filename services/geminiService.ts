import { GoogleGenAI } from "@google/genai";
import { SelectionPath, MarketCondition, AssetDefinition, SessionConfig, ThresholdConfig } from "../types";

const getAIInstance = () => {
    if (!process.env.API_KEY) {
        console.error("API Key is missing");
        return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeScenario = async (selection: SelectionPath, asset: AssetDefinition, times: SessionConfig, lookback: number, thresholds: ThresholdConfig) => {
  const ai = getAIInstance();
  if (!ai) return "API Key missing. Cannot generate analysis.";

  const prompt = `
    Act as a senior quantitative trader and market psychologist specializing in ${asset.name} (${asset.ticker}) futures.
    
    Analyze the following intraday market structure scenario based on historical tendencies for this specific asset class (${asset.sector}).
    
    **Configuration:**
    - Volatility Lookback: ${lookback}-Day Average
    - Asia Session: ${times.asia.start} - ${times.asia.end}
    - London Session: ${times.london.start} - ${times.london.end}
    - New York Session: ${times.ny.start} - ${times.ny.end}
    - **Asia Retracement Ref:** ${thresholds.asiaRetrace} (User Custom)
    - **London Retracement Ref:** ${thresholds.londonRetrace} (User Custom)

    **Market Scenario:**
    1. Asia Session Range: ${selection.asiaRange || 'Not set'} (Relative to ${lookback}-day average)
    2. London Open: ${selection.londonOpen ? selection.londonOpen.replace('Midpoint', `Ref ${thresholds.asiaRetrace}`) : 'Not set'}
    3. London Price Action: ${selection.londonSweep || 'Not set'}
    4. New York Open: ${selection.nyOpen ? selection.nyOpen.replace('Midpoint', `Ref ${thresholds.londonRetrace}`) : 'Not set'}

    Provide a concise, bulleted analysis covering:
    - **Asset Specifics:** Mention characteristics specific to ${asset.ticker} (e.g., volatility, correlation, session timing).
    - **Institutional Intent:** What is the likely algorithm objective (e.g., liquidity grab, trend continuation)?
    - **Trapped Traders:** Who is currently offsides relative to the ${thresholds.asiaRetrace} / ${thresholds.londonRetrace} levels?
    - **Likely Target:** Where is the liquidity draw?
    - **Execution Protocol:** Suggest a low-risk entry criteria.
    
    Keep the tone professional, direct, and data-driven. Do not use markdown headers, just bold text for keys.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error analyzing scenario:", error);
    return "Unable to generate analysis at this time. Please check your API connection.";
  }
};