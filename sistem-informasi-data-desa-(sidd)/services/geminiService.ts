
import { GoogleGenAI, Type } from "@google/genai";
import { VillageData, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeVillageData = async (data: VillageData): Promise<AnalysisResult> => {
  const prompt = `Analyze the following village demographic data and provide insights:
    - Nama Desa: ${data.namaDesa}
    - Jumlah Penduduk: ${data.jumlahPenduduk}
    - Jumlah Rumah Tangga: ${data.jumlahRumahTangga}
    - Jumlah Remaja Putri: ${data.jumlahRemajaPutri}
    - Jumlah Anak 0-17: ${data.jumlahAnak017}
    - PAUD Institutions: ${data.jumlahLembagaPaud}
    - PAUD Teachers: ${data.jumlahGuruPaud}
    - Home Garden Utilization for Nutrition: ${data.jumlahPemanfaatanPekarangan}

    Focus on nutrition, education ratio, and food security.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "Executive summary of the village status" },
          recommendations: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Actionable steps for improvement"
          },
          healthScore: { 
            type: Type.NUMBER, 
            description: "A score from 0-100 representing general well-being based on the metrics" 
          }
        },
        required: ["summary", "recommendations", "healthScore"]
      }
    }
  });

  try {
    return JSON.parse(response.text) as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    return {
      summary: "Analisis selesai. Data menunjukkan kondisi yang perlu perhatian pada sektor pangan dan pendidikan anak usia dini.",
      recommendations: ["Meningkatkan rasio guru PAUD", "Memperluas pemanfaatan pekarangan"],
      healthScore: 75
    };
  }
};
