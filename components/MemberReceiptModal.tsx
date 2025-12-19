
import React, { useRef, useState } from 'react';
import { Member, GymPackage, GymSettings } from '../types';
import { Printer, CheckCircle2, Zap, Smartphone, User, Hash, Calendar, MapPin, Ruler, Droplet, Activity, Download, Loader2, Trophy, Briefcase, Flag } from 'lucide-react';

interface MemberReceiptModalProps {
  member: Member;
  pkg: GymPackage | undefined;
  onClose: () => void;
  settings: GymSettings;
}

export const MemberReceiptModal: React.FC<MemberReceiptModalProps> = ({ member, pkg, onClose, settings }) => {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    const html2canvas = (window as any).html2canvas;
    if (!html2canvas || !receiptRef.current) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2, // High quality
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      const link = document.createElement('a');
      link.download = `receipt_${member.fullName.replace(/\s+/g, '_')}_${member.serialNo}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Failed to download receipt', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-black/40 backdrop-blur-xl p-4 animate-in fade-in duration-300 no-print">
      <div className="relative w-full max-w-[500px] flex flex-col max-h-[95vh]">
        
        {/* Scrollable Receipt Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar rounded-[40px] shadow-2xl ring-1 ring-black/5 bg-white mb-4" id="member-receipt-print-target">
          <div ref={receiptRef} className="bg-white">
            
            {/* Header Section */}
            <div className="bg-brand-black p-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-brand-lime rounded-full blur-3xl opacity-20 translate-x-1/2 -translate-y-1/2"></div>
               
               <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                    {settings.gymLogo ? (
                      <img src={settings.gymLogo} className="w-14 h-14 object-contain" />
                    ) : (
                      <div className="w-14 h-14 bg-white/10 p-2 rounded-xl flex items-center justify-center backdrop-blur-md">
                        <Zap size={28} className="text-brand-lime" />
                      </div>
                    )}
                    <div className="flex flex-col">
                        <span className="font-black uppercase tracking-tighter text-xl">{settings.gymName}</span>
                        <span className="font-mono text-[10px] text-gray-500 tracking-widest uppercase">ID: {member.id.toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="bg-brand-lime p-2 rounded-full shadow-lg shadow-brand-lime/20">
                      <CheckCircle2 size={24} className="text-black" strokeWidth={3} />
                  </div>
               </div>

               <div className="text-center py-2 relative z-10">
                   <div className="w-28 h-28 rounded-3xl border-4 border-brand-lime mx-auto mb-4 overflow-hidden bg-gray-900 shadow-2xl">
                       <img src={member.avatarUrl} className="w-full h-full object-cover" />
                   </div>
                   <h1 className="text-3xl font-black tracking-tighter text-white uppercase mb-1">
                      {member.fullName}
                   </h1>
                   <div className="inline-flex items-center gap-2 bg-brand-lime/10 px-4 py-1.5 rounded-full">
                       <span className="w-1.5 h-1.5 bg-brand-lime rounded-full animate-pulse"></span>
                       <p className="text-[10px] font-black text-brand-lime uppercase tracking-[0.2em]">Membership Activated</p>
                   </div>
               </div>
            </div>

            {/* Receipt Body */}
            <div className="p-8 relative">
                {/* Visual Separator */}
                <div className="absolute top-0 left-0 w-full flex justify-between -mt-4 px-2">
                    <div className="w-8 h-8 bg-gray-200/50 rounded-full -ml-5"></div>
                    {Array.from({length: 20}).map((_, i) => (
                        <div key={i} className="w-2 h-1 bg-gray-100 rounded-full self-center"></div>
                    ))}
                    <div className="w-8 h-8 bg-gray-200/50 rounded-full -mr-5"></div>
                </div>

                <div className="space-y-8 mt-2">
                    {/* Primary Stats */}
                    <div className="grid grid-cols-2 gap-6 pb-6 border-b border-dashed border-gray-200">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Hash size={10}/> Serial No</p>
                            <p className="font-mono text-xl font-black text-black">#{member.serialNo || 'N/A'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 flex items-center justify-end gap-1"><Calendar size={10}/> Join Date</p>
                            <p className="font-bold text-base text-black">{new Date(member.joinDate).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Personal Profile Block */}
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] flex items-center gap-2">
                            <User size={12}/> Profile Identity
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 rounded-2xl p-4">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold mb-1"><Briefcase size={8} className="inline mr-1"/> Profession</span>
                                <span className="block font-bold text-sm text-black">{member.profession || 'N/A'}</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold mb-1"><Flag size={8} className="inline mr-1"/> Nationality</span>
                                <span className="block font-bold text-sm text-black">{member.nationality || 'N/A'}</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold mb-1"><Calendar size={8} className="inline mr-1"/> Date of Birth</span>
                                <span className="block font-bold text-sm text-black">{member.dob || 'N/A'}</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold mb-1"><User size={8} className="inline mr-1"/> Gender</span>
                                <span className="block font-bold text-sm text-black capitalize">{member.gender || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Subscription Block */}
                    <div className="bg-brand-black text-white rounded-[28px] p-6 flex items-center justify-between shadow-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 text-brand-lime rounded-2xl flex items-center justify-center">
                                <Zap size={24} />
                            </div>
                            <div>
                                <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Plan Selection</p>
                                <p className="font-bold text-lg text-white">{pkg?.name || 'Custom Plan'}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Valued at</p>
                            <p className="font-black text-2xl text-brand-lime">৳{pkg?.price.toLocaleString() || '0'}</p>
                        </div>
                    </div>

                    {/* Body Specs */}
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] flex items-center gap-2">
                            <Activity size={12}/> Physical Specs
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="bg-white border border-gray-100 rounded-2xl p-4 text-center">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold"><Ruler size={10} className="inline mb-1"/> Height</span>
                                <span className="block font-black text-sm">{member.height || '-'}</span>
                            </div>
                            <div className="bg-white border border-gray-100 rounded-2xl p-4 text-center">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold"><Activity size={10} className="inline mb-1"/> Weight</span>
                                <span className="block font-black text-sm">{member.weight || '-'}</span>
                            </div>
                            <div className="bg-white border border-gray-100 rounded-2xl p-4 text-center">
                                <span className="block text-[8px] text-gray-400 uppercase font-bold"><Droplet size={10} className="inline mb-1"/> Blood</span>
                                <span className="block font-black text-sm">{member.bloodGroup || '-'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Goals */}
                    {member.achievement && (
                        <div className="bg-brand-lime/5 border border-brand-lime/20 rounded-2xl p-5">
                             <p className="text-[9px] font-bold text-brand-black/40 uppercase mb-2 flex items-center gap-2">
                                <Trophy size={10}/> Fitness Ambition
                             </p>
                             <p className="font-medium text-sm text-gray-700 italic">"{member.achievement}"</p>
                        </div>
                    )}

                    {/* Contact Channels */}
                    <div className="grid grid-cols-1 gap-4 pt-2">
                        <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                            <Smartphone size={16} className="text-gray-400 shrink-0" />
                            <span className="font-mono font-bold text-sm">{member.phone}</span>
                        </div>
                        <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                            <User size={16} className="text-gray-400 shrink-0" />
                            <span className="font-medium text-gray-600 text-sm truncate">{member.email}</span>
                        </div>
                        {member.address && (
                            <div className="flex items-start gap-4 bg-gray-50 p-4 rounded-2xl">
                                <MapPin size={16} className="text-gray-400 mt-1 shrink-0" />
                                <span className="font-medium text-gray-600 text-sm leading-relaxed">{member.address}</span>
                            </div>
                        )}
                    </div>
                    
                    {/* Footer Auth */}
                    <div className="pt-8 border-t border-gray-100 flex flex-col items-center gap-4">
                        <div className="w-full h-8 flex gap-0.5 opacity-20">
                            {Array.from({length: 60}).map((_, i) => (
                                <div key={i} className="flex-1 bg-black" style={{ height: '100%', opacity: Math.random() > 0.5 ? 1 : 0.4 }}></div>
                            ))}
                        </div>
                        <p className="text-[8px] font-mono text-gray-300 uppercase tracking-[0.5em] text-center">
                            Official Archive Record • {member.id.toUpperCase()}
                        </p>
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col gap-3 no-print shrink-0 pb-4">
            <div className="grid grid-cols-2 gap-3">
                <button 
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="flex-1 bg-white text-black py-4 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-50 transition-all shadow-xl disabled:opacity-50"
                >
                    {isDownloading ? <Loader2 size={16} className="animate-spin"/> : <Download size={16} />} 
                    Download PNG
                </button>
                <button 
                    onClick={handlePrint}
                    className="flex-1 bg-brand-lime text-black py-4 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-xl shadow-brand-lime/20"
                >
                    <Printer size={16} /> Print Receipt
                </button>
            </div>
            <button 
                onClick={onClose}
                className="w-full bg-brand-black text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-2xl border border-white/10"
            >
                Continue to Database
            </button>
        </div>
      </div>

      <style>{`
          @media print {
              body * { visibility: hidden !important; }
              .no-print { display: none !important; }
              #member-receipt-print-target, #member-receipt-print-target * { visibility: visible !important; }
              #member-receipt-print-target { 
                  position: absolute !important; 
                  left: 50% !important; 
                  top: 0 !important; 
                  transform: translateX(-50%) !important; 
                  width: 500px !important; 
                  display: block !important; 
                  background: white !important;
                  z-index: 99999 !important;
                  box-shadow: none !important;
                  overflow: visible !important;
                  height: auto !important;
                  max-height: none !important;
              }
              @page { size: portrait; margin: 1cm; }
          }
      `}</style>
    </div>
  );
};
