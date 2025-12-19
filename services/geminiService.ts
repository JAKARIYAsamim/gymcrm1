
import { GoogleGenAI } from "@google/genai";
import { Member, GymPackage } from "../types";

export const geminiService = {
  generateOnboardingPlan: async (member: Member, pkg: GymPackage): Promise<string> => {
    // Initializing the Gemini client immediately before use to ensure the most current API key is used.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      Create a personalized, short, and motivating welcome message and a high-level 1-week starter workout plan for a new gym member.
      
      Member Name: ${member.fullName}
      Package Tier: ${pkg.name}
      Package Features: ${pkg.features.join(', ')}
      
      Format the output with Markdown. Keep it professional, energetic, and futuristic ("GymOS" style).
      Structure:
      1. Welcome Message
      2. Key Focus for Week 1
      3. 3-Day Split Workout (Day 1, Day 2, Day 3)
    `;

    try {
      const response = await ai.models.generateContent({
        // Updated to the recommended model for basic text tasks.
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      // Extracting text via the .text property as defined in the SDK.
      return response.text || "Could not generate plan.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Error generating plan. Please try again later.";
    }
  }
};
