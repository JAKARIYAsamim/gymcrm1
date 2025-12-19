import React, { useState } from 'react';
import { GymPackage } from '../types';
import { Plus, Trash2, Tag, CheckCircle2, Edit, X } from 'lucide-react';

interface PackagesProps {
    packages: GymPackage[];
    onSave: (pkg: GymPackage) => void;
    onDelete: (id: string) => void;
}

export const Packages: React.FC<PackagesProps> = ({ packages, onSave, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [form, setForm] = useState<Partial<GymPackage>>({ features: [] });
    const [featureInput, setFeatureInput] = useState('');

    const handleAddFeature = () => {
        if (!featureInput) return;
        setForm(prev => ({
            ...prev,
            features: [...(prev.features || []), featureInput]
        }));
        setFeatureInput('');
    };

    const handleRemoveFeature = (indexToRemove: number) => {
        setForm(prev => ({
            ...prev,
            features: prev.features?.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleSave = () => {
        if(!form.name || !form.price) return;
        const newPkg: GymPackage = {
            id: form.id || `pkg_${Date.now()}`,
            name: form.name,
            price: Number(form.price),
            durationMonths: Number(form.durationMonths || 1),
            features: form.features || []
        };
        onSave(newPkg);
        setIsEditing(false);
        setForm({ features: [] });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const startEdit = (pkg: GymPackage) => {
        setForm({ ...pkg });
        setIsEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const startCreate = () => {
        setForm({ features: [] });
        setIsEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="h-full animate-in fade-in duration-500 pb-20">
             <div className="flex justify-between items-end mb-12">
                <h1 className="text-[60px] font-medium tracking-tight leading-none">Packages</h1>
                {!isEditing && (
                    <button 
                        onClick={startCreate}
                        className="bg-brand-black text-white px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-lg"
                    >
                        <Plus size={20}/> Create Package
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="bg-white p-10 rounded-[40px] shadow-soft max-w-2xl mx-auto">
                    <h2 className="text-3xl font-bold mb-8">{form.id ? 'Edit Package' : 'Setup New Package'}</h2>
                    <div className="space-y-6">
                        <input 
                            placeholder="Package Name (e.g., Gold Tier)" 
                            className="w-full bg-gray-50 p-5 rounded-[20px] outline-none font-bold text-lg focus:bg-white focus:ring-2 ring-black transition-all"
                            value={form.name || ''}
                            onChange={e => setForm({...form, name: e.target.value})}
                        />
                         <div className="grid grid-cols-2 gap-6">
                            <input 
                                type="number"
                                placeholder="Price (৳)" 
                                className="w-full bg-gray-50 p-5 rounded-[20px] outline-none focus:bg-white focus:ring-2 ring-black transition-all"
                                value={form.price || ''}
                                onChange={e => setForm({...form, price: Number(e.target.value)})}
                            />
                            <input 
                                type="number"
                                placeholder="Duration (Months)" 
                                className="w-full bg-gray-50 p-5 rounded-[20px] outline-none focus:bg-white focus:ring-2 ring-black transition-all"
                                value={form.durationMonths || ''}
                                onChange={e => setForm({...form, durationMonths: Number(e.target.value)})}
                            />
                        </div>
                        
                        <div className="bg-gray-50 p-6 rounded-[24px]">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Features</label>
                            <div className="flex gap-3 mt-3">
                                <input 
                                    className="flex-1 bg-white p-3 rounded-xl outline-none shadow-sm"
                                    placeholder="Add a feature (e.g. 24/7 Access)"
                                    value={featureInput}
                                    onChange={e => setFeatureInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleAddFeature()}
                                />
                                <button onClick={handleAddFeature} className="bg-black text-white px-4 rounded-xl font-bold hover:bg-gray-800">+</button>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {form.features?.map((f, i) => (
                                    <span key={i} className="bg-white border border-gray-200 pl-4 pr-2 py-2 rounded-full text-sm font-medium shadow-sm flex items-center gap-2">
                                        {f}
                                        <button 
                                            onClick={() => handleRemoveFeature(i)}
                                            className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <X size={14} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4 pt-6">
                            <button onClick={() => setIsEditing(false)} className="flex-1 py-4 font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-colors">Cancel</button>
                            <button onClick={handleSave} className="flex-1 py-4 bg-brand-lime text-black font-bold rounded-xl shadow-glow-lime hover:scale-[1.02] transition-transform">
                                {form.id ? 'Update Package' : 'Save Package'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {packages.map(pkg => (
                        <div key={pkg.id} className="bg-white p-8 rounded-[40px] shadow-soft flex flex-col justify-between group hover:-translate-y-2 transition-transform duration-300 border border-transparent hover:border-brand-lime">
                            <div>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-brand-lime/20 text-brand-black rounded-2xl">
                                        <Tag size={24} />
                                    </div>
                                    <button onClick={() => onDelete(pkg.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><Trash2 size={20} /></button>
                                </div>
                                <h3 className="text-2xl font-bold">{pkg.name}</h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-5xl font-medium tracking-tight">৳{pkg.price}</span>
                                    <span className="text-gray-400 font-medium">/ {pkg.durationMonths} mo</span>
                                </div>
                                <ul className="mt-8 space-y-4">
                                    {pkg.features.map((f, i) => (
                                        <li key={i} className="flex items-center gap-3 text-sm font-medium text-gray-600">
                                            <CheckCircle2 size={18} className="text-brand-lime fill-brand-lime text-black" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <button 
                                onClick={() => startEdit(pkg)}
                                className="w-full mt-10 bg-gray-50 text-black py-4 rounded-[20px] font-bold group-hover:bg-brand-black group-hover:text-white transition-colors shadow-sm flex items-center justify-center gap-2"
                            >
                                <Edit size={16}/> Edit Package
                            </button>
                        </div>
                    ))}
                    
                    {/* Add Button Card */}
                    <button 
                        onClick={startCreate}
                        className="rounded-[40px] border-4 border-dashed border-gray-200 flex flex-col items-center justify-center gap-4 text-gray-300 hover:text-brand-black hover:border-brand-black hover:bg-white transition-all min-h-[400px]"
                    >
                        <Plus size={48} />
                        <span className="font-bold text-lg">Add New Tier</span>
                    </button>
                </div>
            )}
        </div>
    )
}