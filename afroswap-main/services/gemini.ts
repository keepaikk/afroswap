
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateProductDescription(title: string, category: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a compelling, professional, and trustworthy product description for a P2P marketplace in Ghana. 
      Product Title: ${title}
      Category: ${category}
      Target Audience: Tech-savvy African buyers using crypto.
      Tone: Professional, detailed, and reassuring.`,
      config: {
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    });
    return response.text || "Failed to generate description.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating description with AI.";
  }
}

export async function categorizeProduct(title: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Categorize this product title into one of these: Electronics, Fashion, Furniture, Automotive, Health, Books, Other. Title: ${title}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING }
          }
        }
      }
    });
    const result = JSON.parse(response.text);
    return result.category || "Other";
  } catch (error) {
    return "Other";
  }
}
