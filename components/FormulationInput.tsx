
import React from 'react';
import type { FormulationData, FormulationType } from '../types';

interface FormulationInputProps {
    title: FormulationType;
    data: FormulationData;
    setData: React.Dispatch<React.SetStateAction<FormulationData>>;
}

const TextField: React.FC<{
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
}> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
        />
    </div>
);


const InputField: React.FC<{
    label: string;
    unit: string;
    value: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    step?: number;
    min?: number;
}> = ({ label, unit, value, onChange, step = 0.1, min = 0 }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <div className="relative">
            <input
                type="number"
                value={value}
                onChange={onChange}
                step={step}
                min={min}
                className="w-full pl-3 pr-16 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-slate-500 sm:text-sm">{unit}</span>
            </div>
        </div>
    </div>
);

const FormulationInput: React.FC<FormulationInputProps> = ({ title, data, setData }) => {
    const handleNumberChange = (field: keyof FormulationData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setData(prev => ({ ...prev, [field]: parseFloat(e.target.value) || 0 }));
    };

    const handleTextChange = (field: keyof FormulationData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setData(prev => ({ ...prev, [field]: e.target.value }));
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-slate-200">
            <h2 className={`text-2xl font-bold mb-4 ${title === 'Reference' ? 'text-slate-700' : 'text-blue-600'}`}>
                {title} Formulation
            </h2>
            <div className="space-y-4">
                 <TextField
                    label="Brand Name"
                    value={data.brandName}
                    onChange={handleTextChange('brandName')}
                    placeholder="e.g., BrandX"
                />
                 <TextField
                    label="Drug Strength"
                    value={data.drugStrength}
                    onChange={handleTextChange('drugStrength')}
                    placeholder="e.g., 500mg"
                />
                 <TextField
                    label="Dosage Form"
                    value={data.dosageForm}
                    onChange={handleTextChange('dosageForm')}
                    placeholder="e.g., Tablet"
                />
                <hr className="border-slate-200" />
                 <InputField
                    label="Drug Diameter"
                    unit="cm"
                    value={data.drugDiameter}
                    onChange={handleNumberChange('drugDiameter')}
                    step={0.01}
                />
                <InputField
                    label="Thickness"
                    unit="cm"
                    value={data.thickness}
                    onChange={handleNumberChange('thickness')}
                    step={0.01}
                />
                <InputField
                    label="Hardness"
                    unit="KgF"
                    value={data.hardness}
                    onChange={handleNumberChange('hardness')}
                />
                <InputField
                    label="Friability"
                    unit="g"
                    value={data.friability}
                    onChange={handleNumberChange('friability')}
                    step={0.01}
                />
                <InputField
                    label="pH"
                    unit=""
                    value={data.ph}
                    onChange={handleNumberChange('ph')}
                />
                 <InputField
                    label="Disintegration"
                    unit="min"
                    value={data.disintegration}
                    onChange={handleNumberChange('disintegration')}
                    step={1}
                />
                <InputField
                    label="Dissolution (T85)"
                    unit="min"
                    value={data.dissolution}
                    onChange={handleNumberChange('dissolution')}
                    step={1}
                />
            </div>
        </div>
    );
};

export default FormulationInput;