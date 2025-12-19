
import React, { useState } from 'react';
import { Member, GymPackage, GymSettings } from '../types';
import { 
  UserPlus, User, Mail, Phone, Box, Check, Hash, Calendar, 
  Briefcase, MapPin, Flag, Activity, Ruler, Trophy, UserCircle2, ArrowRight, RefreshCw, Loader2, AlertCircle, Printer, Zap, Droplet, FileText
} from 'lucide-react';
import { MemberReceiptModal } from './MemberReceiptModal';

interface AddMemberProps {
  settings: GymSettings;
  members: Member[];
  packages: GymPackage[];
  onAddMember: (member: Member) => void;
  onSuccessRedirect: () => void;
}

interface InputGroupProps {
  label: string;
  icon: any;
  children: React.ReactNode;
}

const InputGroup: React.FC<InputGroupProps> = ({ label, icon: Icon, children }) => (
  <div>
      <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
          <Icon size={12} /> {label}
      </label>
      {children}
  </div>
);

export const AddMember: React.FC<AddMemberProps> = ({ settings, members, packages, onAddMember, onSuccessRedirect }) => {
  const initialFormState: Partial<Member> = {
    fullName: '',
    email: '',
    phone: '',
    packageId: packages[0]?.id || '',
    status: 'active',
    serialNo: '',
    joinDate: new Date().toISOString().split('T')[0],
    profession: '',
    address: '',
    gender: 'male',
    dob: '',
    bloodGroup: '',
    height: '',
    weight: '',
    achievement: '',
    nationality: 'Bangladeshi'
  };

  const [formData, setFormData] = useState<Partial<Member>>(initialFormState);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastCreatedMember, setLastCreatedMember] = useState<Member | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!formData.fullName || !formData.email || !formData.packageId) {
        setError("Please fill in all required fields.");
        return;
    }

    if (formData.serialNo) {
        const isDuplicate = members.some(m => m.serialNo === formData.serialNo);
        if (isDuplicate) {
            setError(`Error: Serial Number "${formData.serialNo}" is already assigned to another member.`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
    }

    setIsSubmitting(true);

    const id = `mem_${Date.now()}`;
    const member: Member = {
      id,
      fullName: formData.fullName || '',
      email: formData.email || '',
      phone: formData.phone || '',
      joinDate: formData.joinDate || new Date().toISOString(),
      status: formData.status as any,
      packageId: formData.packageId || '',
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.fullName || 'User')}&background=0A0A0A&color=D4FF00`,
      serialNo: formData.serialNo,
      profession: formData.profession,
      address: formData.address,
      gender: formData.gender,
      dob: formData.dob,
      bloodGroup: formData.bloodGroup,
      height: formData.height,
      weight: formData.weight,
      achievement: formData.achievement,
      nationality: formData.nationality
    };

    onAddMember(member);
    setLastCreatedMember(member);
    setShowSuccessModal(true);
  };

  const handleReset = () => {
      setFormData(initialFormState);
      setShowSuccessModal(false);
      setShowReceipt(false);
      setIsSubmitting(false);
      setError(null);
      setLastCreatedMember(null);
  };

  const handleGoToDatabase = () => {
      setShowSuccessModal(false);
      setShowReceipt(false);
      onSuccessRedirect();
  };

  const handleViewReceipt = () => {
    setShowReceipt(true);
  };

  return (
    <div className="h-full flex flex-col items-center justify-start animate-in fade-in slide-in-from-bottom-8 duration-500 pb-20 overflow-y-auto relative">
      
      {/* SUCCESS MODAL OVERLAY */}
      {showSuccessModal && lastCreatedMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300 no-print">
              <div className="bg-white w-full max-w-md rounded-[48px] shadow-2xl p-2 relative overflow-hidden animate-in zoom-in-95 duration-300">
                  <div className="bg-brand-black text-white p-10 rounded-[40px] text-center relative overflow-hidden">
                       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-lime/20 blur-3xl rounded-full -mt-32"></div>
                       
                       <div className="relative z-10">
                           <div className="w-20 h-20 bg-brand-lime text-brand-black rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(212,255,0,0.6)]">
                               <Check size={40} strokeWidth={4} />
                           </div>
                           <h2 className="text-3xl font-bold tracking-tight mb-2">Registration Complete</h2>
                           <p className="text-gray-400 font-medium text-sm">New member profile created for <br/><span className="text-white font-bold">{lastCreatedMember.fullName}</span></p>
                       </div>
                  </div>
                  
                  <div className="p-4 space-y-3 mt-2">
                       <div className="grid grid-cols-2 gap-3">
                           <button 
                              onClick={handleViewReceipt}
                              className="py-4 bg-brand-lime text-black hover:bg-brand-lime/90 rounded-[24px] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand-lime/20"
                           >
                              <FileText size={18}/> Get Receipt
                           </button>
                           <button 
                              onClick={handleGoToDatabase}
                              className="py-4 bg-gray-50 hover:bg-gray-100 rounded-[24px] font-bold text-sm flex items-center justify-center gap-2 transition-colors group"
                           >
                              Database <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
                           </button>
                       </div>
                       <button 
                          onClick={handleReset}
                          className="w-full py-4 text-gray-400 hover:text-brand-black font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                       >
                          <RefreshCw size={14}/> Register Another Member
                       </button>
                  </div>
              </div>
          </div>
      )}

      {/* MEMBER RECEIPT MODAL (TOP LEVEL TO AVOID PRINT HIDING) */}
      {showReceipt && lastCreatedMember && (
          <MemberReceiptModal 
              member={lastCreatedMember}
              pkg={packages.find(p => p.id === lastCreatedMember.packageId)}
              settings={settings}
              onClose={() => setShowReceipt(false)}
          />
      )}

      {/* SCREEN FORM */}
      <div className="w-full max-w-4xl mb-12 no-print">
        <div className="text-center mb-10 mt-8">
            <div className="w-16 h-16 bg-brand-black text-white rounded-[24px] flex items-center justify-center mx-auto mb-6 shadow-xl overflow-hidden">
                {settings.gymLogo ? (
                  <img src={settings.gymLogo} className="w-full h-full object-cover" />
                ) : (
                  <UserPlus size={32} />
                )}
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">New Member Registration</h1>
            <p className="text-gray-400">Complete the profile below to generate a new membership for <span className="text-black font-bold">{settings.gymName}</span>.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 lg:p-10 rounded-[40px] shadow-soft space-y-8 relative overflow-hidden border border-gray-100">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-lime/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

            {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle size={20} />
                    <p className="font-bold text-sm">{error}</p>
                </div>
            )}

            <div className="space-y-6">
                <h3 className="text-lg font-bold border-b border-gray-100 pb-2 flex items-center gap-2"><UserCircle2 size={18} className="text-brand-lime"/> Personal & Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-3">
                        <InputGroup label="Serial No" icon={Hash}>
                            <input 
                                required
                                placeholder="0001" 
                                className={`w-full bg-gray-50 border-2 ${error && error.includes('Serial') ? 'border-red-300 bg-red-50' : 'border-transparent'} focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-mono font-bold text-lg transition-all`}
                                value={formData.serialNo}
                                onChange={e => setFormData({...formData, serialNo: e.target.value})}
                            />
                        </InputGroup>
                    </div>

                    <div className="md:col-span-3">
                        <InputGroup label="Join Date" icon={Calendar}>
                             <input 
                                required
                                type="date"
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium text-sm transition-all"
                                value={formData.joinDate}
                                onChange={e => setFormData({...formData, joinDate: e.target.value})}
                            />
                        </InputGroup>
                    </div>

                    <div className="md:col-span-6">
                         <InputGroup label="Full Name" icon={User}>
                            <input 
                                required
                                placeholder="e.g. John Doe" 
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-bold text-lg transition-all"
                                value={formData.fullName}
                                onChange={e => setFormData({...formData, fullName: e.target.value})}
                            />
                        </InputGroup>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="md:col-span-1">
                        <InputGroup label="Nationality" icon={Flag}>
                            <input 
                                placeholder="Bangladeshi" 
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                                value={formData.nationality}
                                onChange={e => setFormData({...formData, nationality: e.target.value})}
                            />
                        </InputGroup>
                    </div>
                    <div className="md:col-span-1">
                        <InputGroup label="Profession" icon={Briefcase}>
                            <input 
                                placeholder="Engineer" 
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                                value={formData.profession}
                                onChange={e => setFormData({...formData, profession: e.target.value})}
                            />
                        </InputGroup>
                    </div>
                    <div className="md:col-span-1">
                        <InputGroup label="Gender" icon={UserCircle2}>
                            <select 
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all cursor-pointer appearance-none"
                                value={formData.gender}
                                onChange={e => setFormData({...formData, gender: e.target.value})}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </InputGroup>
                    </div>
                    <div className="md:col-span-1">
                        <InputGroup label="Date of Birth" icon={Calendar}>
                            <input 
                                type="date"
                                className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium text-sm transition-all"
                                value={formData.dob}
                                onChange={e => setFormData({...formData, dob: e.target.value})}
                            />
                        </InputGroup>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <h3 className="text-lg font-bold border-b border-gray-100 pb-2 flex items-center gap-2"><MapPin size={18} className="text-brand-lime"/> Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Email Address" icon={Mail}>
                        <input 
                            required
                            type="email"
                            placeholder="john@example.com" 
                            className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                    </InputGroup>
                    <InputGroup label="Phone Number" icon={Phone}>
                        <input 
                            required
                            type="tel"
                            placeholder="+880 1..." 
                            className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                            value={formData.phone}
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                        />
                    </InputGroup>
                </div>
                <InputGroup label="Residential Address" icon={MapPin}>
                    <textarea 
                        rows={2}
                        placeholder="Current Living Address..." 
                        className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all resize-none"
                        value={formData.address}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                </InputGroup>
            </div>

            <div className="space-y-6">
                <h3 className="text-lg font-bold border-b border-gray-100 pb-2 flex items-center gap-2"><Activity size={18} className="text-brand-lime"/> Physical Profile & Goals</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <InputGroup label="Height (cm/ft)" icon={Ruler}>
                        <input 
                            placeholder="e.g. 175 cm" 
                            className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                            value={formData.height}
                            onChange={e => setFormData({...formData, height: e.target.value})}
                        />
                    </InputGroup>
                    <InputGroup label="Weight (kg)" icon={Activity}>
                        <input 
                            placeholder="e.g. 70 kg" 
                            className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                            value={formData.weight}
                            onChange={e => setFormData({...formData, weight: e.target.value})}
                        />
                    </InputGroup>
                    <InputGroup label="Blood Group" icon={Droplet}>
                        <select 
                            className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all cursor-pointer appearance-none"
                            value={formData.bloodGroup}
                            onChange={e => setFormData({...formData, bloodGroup: e.target.value})}
                        >
                            <option value="">-- Select --</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                        </select>
                    </InputGroup>
                </div>
                <InputGroup label="Fitness Achievement / Primary Goals" icon={Trophy}>
                    <input 
                        placeholder="e.g. Weight loss, Muscle gain, Endurance..." 
                        className="w-full bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-4 outline-none font-medium transition-all"
                        value={formData.achievement}
                        onChange={e => setFormData({...formData, achievement: e.target.value})}
                    />
                </InputGroup>
            </div>

            <div className="space-y-6">
                <h3 className="text-lg font-bold border-b border-gray-100 pb-2 flex items-center gap-2"><Box size={18} className="text-brand-lime"/> Membership Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                         <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                            Package Selection
                        </label>
                        <div className="relative">
                             <select 
                                className="w-full appearance-none bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-black rounded-[20px] p-5 outline-none font-bold transition-all cursor-pointer"
                                value={formData.packageId} 
                                onChange={e => setFormData({...formData, packageId: e.target.value})}
                            >
                                {packages.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} — ৳{p.price}</option>
                                ))}
                             </select>
                             <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
                        </div>
                    </div>
                    <div>
                         <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                            Initial Status
                        </label>
                        <div className="flex items-center gap-3 bg-gray-50 rounded-[20px] px-5 border-2 border-transparent focus-within:bg-white focus-within:border-brand-black transition-colors">
                             <div className={`w-3 h-3 rounded-full ${formData.status === 'active' ? 'bg-brand-lime' : 'bg-orange-500'}`}></div>
                             <select 
                                className="w-full bg-transparent outline-none font-medium text-sm py-5 cursor-pointer"
                                value={formData.status}
                                onChange={e => setFormData({...formData, status: e.target.value as any})}
                             >
                                 <option value="active">Active (Paid)</option>
                                 <option value="pending">Pending (Unpaid)</option>
                             </select>
                        </div>
                    </div>
                </div>
            </div>

            <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-brand-black text-white py-6 rounded-[32px] font-bold text-xl shadow-xl hover:bg-gray-800 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 mt-8 disabled:opacity-50 disabled:scale-100"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 size={24} className="animate-spin text-brand-lime" /> Finalizing Profile...
                    </>
                ) : (
                    <>
                        Create Membership <Check size={24} className="text-brand-lime" strokeWidth={3}/>
                    </>
                )}
            </button>
        </form>
      </div>
      
    </div>
  );
};
