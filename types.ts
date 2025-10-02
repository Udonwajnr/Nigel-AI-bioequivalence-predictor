export interface FormulationData {
  brandName: string;
  drugStrength: string;
  dosageForm: string;
  dissolution: number;
  drugDiameter: number;
  thickness: number;
  hardness: number;
  friability: number;
  ph: number;
  disintegration: number;
}

export interface PredictionResult {
  likelihood: number;
  justification: string;
}

export type FormulationType = 'Reference' | 'Test';

export interface PredictionRecord {
    id: string;
    timestamp: string;
    referenceData: FormulationData;
    testData: FormulationData;
    result: PredictionResult;
}

export interface UserProfile {
    name: string;
    avatar: string; // URL or base64 string
    email: string;
}

export type Page = 'dashboard' | 'bioequivalence-forecast' | 'analytics' | 'settings';