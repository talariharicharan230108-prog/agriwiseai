import { ai } from '../config/gemini.js';

// Structured schemas using Gemini SDK schema format
export const cropAdvisorySchema = {
  type: "OBJECT",
  properties: {
    advisoryTitle: { type: "STRING" },
    riskLevel: { type: "STRING", enum: ["Low", "Medium", "High", "Critical"] },
    summary: { type: "STRING" },
    actionableSteps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING", enum: ["Soil Preparation", "Fertilization", "Irrigation", "Pest Management", "Harvesting"] },
          task: { type: "STRING" },
          timing: { type: "STRING" },
          quantitativeRequirement: { type: "STRING" }
        },
        required: ["category", "task", "timing"]
      }
    },
    soilHealthAnalysis: {
      type: "OBJECT",
      properties: {
        status: { type: "STRING" },
        deficiencies: { type: "ARRAY", items: { type: "STRING" } },
        amendments: { type: "ARRAY", items: { type: "STRING" } }
      },
      required: ["status", "deficiencies", "amendments"]
    },
    economicTips: { type: "ARRAY", items: { type: "STRING" } }
  },
  required: ["advisoryTitle", "riskLevel", "summary", "actionableSteps", "soilHealthAnalysis"]
};

export const diseaseDiagnosticSchema = {
  type: "OBJECT",
  properties: {
    diseaseName: { type: "STRING" },
    pathogenType: { type: "STRING", enum: ["Fungal", "Bacterial", "Viral", "Nutritional Deficiency", "Pest Damage", "Healthy"] },
    confidenceScore: { type: "NUMBER" },
    symptomAnalysis: { type: "STRING" },
    immediateActions: { type: "ARRAY", items: { type: "STRING" } },
    preventativeMeasures: { type: "ARRAY", items: { type: "STRING" } },
    chemicalControl: { type: "STRING" },
    organicControl: { type: "STRING" }
  },
  required: ["diseaseName", "pathogenType", "confidenceScore", "symptomAnalysis", "immediateActions", "organicControl"]
};

const SYSTEM_PROMPT = `You are AgriWise AI, a world-class Agronomist, Soil Scientist, and Crop Pathology Specialist. 
Your objective is to generate accurate, environmentally sustainable, economically viable, and field-tested agronomical advice.

OPERATIONAL GUIDELINES:
1. Ground all recommendations in scientific agronomical principles adjusted for local climate, soil parameters, and crop phenology.
2. Prioritize Integrated Pest Management (IPM) - advocate organic/biological interventions before resorting to synthetic chemicals.
3. Always supply quantitative metrics (e.g., kg/hectare, liters/acre, application intervals in days).
4. Identify potential ecological and financial risks clearly with explicit mitigation steps.
5. Strictly conform to the requested JSON response schema without markdown wrappings or conversational fluff.`;

/**
 * Generate advisory recommendation plan using gemini-2.5-pro
 */
export const generateAdvisory = async (field, cropName, growthStage, userNotes) => {
  const prompt = `Generate a crop advisory plan for the following field parameters:
- Field Name: ${field.name}
- Area Size: ${field.size_acres} acres
- Soil Type: ${field.soil_type}
- Soil pH Level: ${field.ph_level ?? 'Not Measured'}
- Soil Nitrogen (N): ${field.nitrogen_ppm ?? 'Not Measured'} ppm
- Soil Phosphorus (P): ${field.phosphorus_ppm ?? 'Not Measured'} ppm
- Soil Potassium (K): ${field.potassium_ppm ?? 'Not Measured'} ppm
- Irrigation Source: ${field.irrigation_type}
- Location: Latitude ${field.latitude ?? 'Unknown'}, Longitude ${field.longitude ?? 'Unknown'}

Advisory Request Parameters:
- Target Crop: ${cropName}
- Current Growth Stage: ${growthStage}
- Farmer's Observations / Notes: ${userNotes ?? 'None'}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: cropAdvisorySchema
      }
    });

    if (!response.text) {
      throw new Error("No response content from Gemini API");
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Advisory Generation Error:", error);
    throw error;
  }
};

/**
 * Perform visual crop pathology diagnosis using gemini-3.6-flash
 */
export const diagnoseDisease = async (imageBuffer, mimeType) => {
  const prompt = `Analyze this image of crop damage. Diagnose the pathogen or problem, provide a confidence score, symptoms analysis, and detail immediate biological, organic, and chemical control measures.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          inlineData: {
            data: imageBuffer.toString('base64'),
            mimeType: mimeType
          }
        },
        prompt
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: diseaseDiagnosticSchema
      }
    });

    if (!response.text) {
      throw new Error("No response content from Gemini Vision API");
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Vision Diagnosis Error:", error);
    throw error;
  }
};
