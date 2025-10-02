import React, { useState, useCallback, useEffect } from 'react';
import type { FormulationData, PredictionResult, PredictionRecord, Page, UserProfile } from './types';
import { predictBioequivalence } from './services/geminiService';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import BioequivalenceForecast from './pages/BioequivalenceForecast';

const initialHistory: PredictionRecord[] = [
    {
        id: '2024-08-01T10:00:00.000Z',
        timestamp: new Date('2024-08-01T10:00:00.000Z').toLocaleString(),
        referenceData: {
            brandName: 'BrandX',
            drugStrength: '500mg',
            dosageForm: 'Tablet',
            dissolution: 20,
            drugDiameter: 1.2,
            thickness: 0.6,
            hardness: 8.0,
            friability: 0.4,
            ph: 6.8,
            disintegration: 15,
        },
        testData: {
            brandName: 'GenericX',
            drugStrength: '500mg',
            dosageForm: 'Tablet',
            dissolution: 22,
            drugDiameter: 1.21,
            thickness: 0.62,
            hardness: 7.8,
            friability: 0.5,
            ph: 6.7,
            disintegration: 16,
        },
        result: {
            likelihood: 90,
            justification: 'The test formulation exhibits very similar physical properties and in-vitro performance (disintegration, dissolution) compared to the reference product. The minor differences are well within acceptable pharmaceutical limits, indicating a high likelihood of bioequivalence.',
        },
    },
    {
        id: '2024-08-02T14:30:00.000Z',
        timestamp: new Date('2024-08-02T14:30:00.000Z').toLocaleString(),
        referenceData: {
            brandName: 'BrandY',
            drugStrength: '100mg',
            dosageForm: 'Tablet',
            dissolution: 25,
            drugDiameter: 0.8,
            thickness: 0.4,
            hardness: 6.0,
            friability: 0.6,
            ph: 7.0,
            disintegration: 20,
        },
        testData: {
            brandName: 'GenericY',
            drugStrength: '100mg',
            dosageForm: 'Tablet',
            dissolution: 45,
            drugDiameter: 0.8,
            thickness: 0.4,
            hardness: 6.1,
            friability: 0.55,
            ph: 7.0,
            disintegration: 30,
        },
        result: {
            likelihood: 65,
            justification: 'While the physical parameters (diameter, thickness, hardness) are very similar, the test product shows a significantly slower dissolution rate (45 min vs 25 min) and longer disintegration time (30 min vs 20 min). These differences may impact the rate of absorption, leading to a moderate likelihood of bioequivalence.',
        },
    },
    {
        id: '2024-08-03T09:15:00.000Z',
        timestamp: new Date('2024-08-03T09:15:00.000Z').toLocaleString(),
        referenceData: {
            brandName: 'BrandZ',
            drugStrength: '20mg',
            dosageForm: 'Tablet',
            dissolution: 30,
            drugDiameter: 0.6,
            thickness: 0.3,
            hardness: 4.0,
            friability: 0.8,
            ph: 6.5,
            disintegration: 10,
        },
        testData: {
            brandName: 'GenericZ',
            drugStrength: '20mg',
            dosageForm: 'Tablet',
            dissolution: 65,
            drugDiameter: 0.7,
            thickness: 0.35,
            hardness: 7.0,
            friability: 0.2,
            ph: 6.5,
            disintegration: 25,
        },
        result: {
            likelihood: 25,
            justification: 'The test product shows substantial differences in critical parameters. The disintegration time is more than double, and the dissolution rate is significantly slower. Furthermore, the tablet is much harder (7.0 vs 4.0 KgF) and larger, which all point to a different formulation strategy that is very likely to result in different bioavailability. Bioequivalence is unlikely.',
        },
    },
];

const defaultProfile: UserProfile = {
    name: 'Demo User',
    avatar: 'https://avatar.vercel.sh/user.png',
    email: 'user@example.com'
};


const App: React.FC = () => {
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [history, setHistory] = useState<PredictionRecord[]>([]);
    const [userProfile, setUserProfile] = useState<UserProfile>(defaultProfile);
    const [notification, setNotification] = useState<string | null>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('predictionHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            } else {
                setHistory(initialHistory);
            }

            const storedProfile = localStorage.getItem('userProfile');
            if(storedProfile) {
                setUserProfile(JSON.parse(storedProfile));
            }

        } catch (error) {
            console.error("Failed to load data from localStorage:", error);
            setHistory(initialHistory);
            setUserProfile(defaultProfile);
        }
    }, []);
    
    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => {
            setNotification(null);
        }, 3000); // Hide after 3 seconds
    };

    const updateHistory = (newHistory: PredictionRecord[]) => {
        setHistory(newHistory);
        try {
            localStorage.setItem('predictionHistory', JSON.stringify(newHistory));
        } catch (error) {
            console.error("Failed to save history to localStorage:", error);
        }
    };

    const handleUpdateProfile = (newProfile: UserProfile) => {
        setUserProfile(newProfile);
         try {
            localStorage.setItem('userProfile', JSON.stringify(newProfile));
            showNotification('Profile updated successfully!');
        } catch (error) {
            console.error("Failed to save profile to localStorage:", error);
        }
    };
    
    const handlePrediction = useCallback(async (referenceData: FormulationData, testData: FormulationData): Promise<PredictionResult> => {
        const result = await predictBioequivalence(referenceData, testData);
        const newRecord: PredictionRecord = {
            id: new Date().toISOString(),
            timestamp: new Date().toLocaleString(),
            referenceData,
            testData,
            result,
        };
        updateHistory([newRecord, ...history]);
        return result;
    }, [history]);
    
    const handleClearHistory = () => {
        updateHistory([]);
        showNotification('Prediction history has been cleared successfully.');
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'bioequivalence-forecast':
                return <BioequivalenceForecast onPredict={handlePrediction} userProfile={userProfile} />;
            case 'analytics':
                return <Analytics history={history} userProfile={userProfile} />;
            case 'settings':
                return <Settings 
                            historyCount={history.length} 
                            onClearHistory={handleClearHistory}
                            userProfile={userProfile}
                            onUpdateProfile={handleUpdateProfile}
                        />;
            case 'dashboard':
            default:
                return <Dashboard history={history} userProfile={userProfile} onNavigate={setCurrentPage} />;
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-100 text-slate-800">
            <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
            <div className="flex-1 flex flex-col relative">
                {notification && (
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in" role="alert">
                        {notification}
                    </div>
                )}
                <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
}

export default App;