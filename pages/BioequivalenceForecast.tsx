import React, { useState, useCallback } from 'react';
import type { FormulationData, PredictionResult, UserProfile } from '../types';
import Header from '../components/Header';
import FormulationInput from '../components/FormulationInput';
import ResultDisplay from '../components/ResultDisplay';
import { ArrowRightIcon } from '../components/icons/Icons';

interface BioequivalenceForecastProps {
    onPredict: (referenceData: FormulationData, testData: FormulationData) => Promise<PredictionResult>;
    userProfile: UserProfile;
}

const initialFormulationState: FormulationData = {
    brandName: '',
    drugStrength: '',
    dosageForm: 'Tablet',
    dissolution: 30,
    drugDiameter: 1.2,
    thickness: 0.6,
    hardness: 8.0,
    friability: 0.4,
    ph: 6.8,
    disintegration: 15,
};

const BioequivalenceForecast: React.FC<BioequivalenceForecastProps> = ({ onPredict, userProfile }) => {
    const [referenceData, setReferenceData] = useState<FormulationData>({ ...initialFormulationState, brandName: 'ReferenceDrug' });
    const [testData, setTestData] = useState<FormulationData>({ ...initialFormulationState, brandName: 'TestDrug' });
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handlePrediction = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setPrediction(null);

        try {
            const result = await onPredict(referenceData, testData);
            setPrediction(result);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [referenceData, testData, onPredict]);

    const isButtonDisabled = isLoading;

    return (
        <div className="max-w-7xl mx-auto">
            <Header 
                title="Bioequivalence Forecast"
                subtitle="Input physicochemical parameters to predict the likelihood of bioequivalence."
                userProfile={userProfile}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <FormulationInput
                    title="Reference"
                    data={referenceData}
                    setData={setReferenceData}
                />
                <FormulationInput
                    title="Test"
                    data={testData}
                    setData={setTestData}
                />
            </div>

            <div className="text-center mb-8">
                <button
                    onClick={handlePrediction}
                    disabled={isButtonDisabled}
                    className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-bold text-lg rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-100 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing...
                        </>
                    ) : (
                        <>
                            Predict Bioequivalence
                            <ArrowRightIcon className="ml-3 h-6 w-6" />
                        </>
                    )}
                </button>
            </div>

            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-md animate-fade-in" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            
            {prediction && !isLoading && !error && (
                 <ResultDisplay result={prediction} />
            )}
        </div>
    );
};

export default BioequivalenceForecast;