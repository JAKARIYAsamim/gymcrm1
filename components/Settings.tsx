
import React, { useState } from 'react';
import { GymSettings } from '../types';
import { Save, Upload, Trash2, Building2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

interface SettingsProps {
  settings: GymSettings;
  onSave: (settings: GymSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [form, setForm] = useState<GymSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm(prev => ({ ...prev, gymLogo: reader.result as string }));
      setIsSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSave(form);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="h-full animate-in fade-in duration-500 pb-20 max-w-2xl mx-auto">
      <div className="mb-12 text-center">
        <h1 className="text-[60px] font-medium tracking-tight leading-none text-brand-black">Settings</h1>
        <p className="text-gray-400 font-medium mt-4 uppercase tracking-widest text-xs">Configure your GymOS Identity</p>
      </div>

      <div className="bg-white p-10 rounded-[40px] shadow-soft border border-gray-100 space-y-10 relative overflow-hidden">
        {/* Accent Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-lime/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

        <section className="space-y-6 relative z-10">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <Building2 className="text-brand-black" size={24} />
            <h3 className="text-xl font-bold">Business Identity</h3>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Gym Name</label>
            <input 
              type="text"
              placeholder="Enter your gym name..."
              className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-5 outline-none font-bold text-lg transition-all"
              value={form.gymName}
              onChange={(e) => {
                setForm({ ...form, gymName: e.target.value });
                setIsSaved(false);
              }}
            />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Gym Logo</label>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-40 h-40 bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden relative group">
                {form.gymLogo ? (
                  <img src={form.gymLogo} alt="Logo Preview" className="w-full h-full object-contain p-4" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-gray-300">
                    <ImageIcon size={40} />
                    <span className="text-[10px] font-bold uppercase">No Logo</span>
                  </div>
                )}
                
                {form.gymLogo && (
                  <button 
                    onClick={() => {
                      setForm({ ...form, gymLogo: '' });
                      setIsSaved(false);
                    }}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-4">
                <p className="text-sm text-gray-500 leading-relaxed">
                  This logo will appear on digital receipts, registration forms, and reports. 
                  Recommended size: <span className="font-bold text-black">Square (512x512px)</span>.
                </p>
                <label className="inline-flex items-center gap-2 px-6 py-4 bg-brand-black text-white rounded-[20px] font-bold text-sm cursor-pointer hover:bg-gray-800 transition-all shadow-lg active:scale-95">
                  <Upload size={18} />
                  Upload Image
                  <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </label>
              </div>
            </div>
          </div>
        </section>

        <div className="pt-6">
          <button 
            onClick={handleSave}
            disabled={isSaved}
            className={`w-full py-5 rounded-[24px] font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-xl ${
              isSaved 
              ? 'bg-green-100 text-green-600' 
              : 'bg-brand-lime text-black hover:scale-[1.01] shadow-glow-lime'
            }`}
          >
            {isSaved ? (
              <><CheckCircle2 size={24} /> Configuration Saved</>
            ) : (
              <><Save size={24} /> Save Changes</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
