
import { GoogleGenAI, Type } from "@google/genai";
import type { FormulationData, PredictionResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const predictionSchema = {
    type: Type.OBJECT,
    properties: {
        likelihood: {
            type: Type.INTEGER,
            description: "A numerical score from 0 (very unlikely) to 100 (very likely) representing the probability of bioequivalence."
        },
        justification: {
            type: Type.STRING,
            description: "A concise, scientific explanation for the predicted likelihood, highlighting the key contributing factors based on the provided data."
        }
    },
    required: ["likelihood", "justification"]
};

export const predictBioequivalence = async (reference: FormulationData, test: FormulationData): Promise<PredictionResult> => {
    const prompt = `
        As an expert pharmaceutical scientist specializing in biopharmaceutics, predict the likelihood of bioequivalence between two solid oral drug formulations based on their physicochemical and quality control parameters.

        Analyze the following data for a Reference and a Test drug formulation:

        **Reference Formulation:**
        - Brand Name: ${reference.brandName}
        - Drug Strength: ${reference.drugStrength}
        - Dosage Form: ${reference.dosageForm}
        - Drug Diameter: ${reference.drugDiameter} cm
        - Thickness: ${reference.thickness} cm
        - Hardness: ${reference.hardness} KgF
        - Friability: ${reference.friability} g
        - pH: ${reference.ph}
        - Disintegration Time: ${reference.disintegration} minutes
        - Dissolution (T85): ${reference.dissolution} minutes (time to 85% dissolution)

        **Test Formulation:**
        - Brand Name: ${test.brandName}
        - Drug Strength: ${test.drugStrength}
        - Dosage Form: ${test.dosageForm}
        - Drug Diameter: ${test.drugDiameter} cm
        - Thickness: ${test.thickness} cm
        - Hardness: ${test.hardness} KgF
        - Friability: ${test.friability} g
        - pH: ${test.ph}
        - Disintegration Time: ${test.disintegration} minutes
        - Dissolution (T85): ${test.dissolution} minutes (time to 85% dissolution)

        Evaluate the similarities and differences. For solid oral dosage forms like tablets, physical parameters like diameter, thickness, hardness, and friability are important for patient compliance and ensuring the drug's integrity. More critically, disintegration time and dissolution rate directly impact the drug's absorption in the body. Small differences in these key parameters (disintegration and dissolution) are crucial for establishing bioequivalence. Larger deviations suggest a lower likelihood. The other physical parameters should also be reasonably similar.

        Return your prediction as a JSON object with 'likelihood' (0-100) and a 'justification'.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: predictionSchema,
                temperature: 0.2
            },
        });

        const text = response.text.trim();
        const result = JSON.parse(text);

        if (typeof result.likelihood !== 'number' || typeof result.justification !== 'string') {
            throw new Error('Invalid response format from AI.');
        }

        return result as PredictionResult;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get prediction from AI. Please check the console for details.");
    }
};