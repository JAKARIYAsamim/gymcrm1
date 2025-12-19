
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Member, GymPackage, AttendanceRecord, GymSettings } from '../types';
import { 
  Search, Filter, X, ChevronRight, Edit2, Trash2, Save, 
  Phone, Mail, MapPin, Hash, User, Calendar, Activity, 
  Sparkles, Loader2, Briefcase, MoreHorizontal, ArrowUpRight,
  Smartphone, Zap, RefreshCw, Ruler, Trophy, UserCircle2, Flag,
  AlertTriangle, Check, History, Clock, Upload, FileSpreadsheet,
  Droplet, Box, Printer
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface ClientsProps {
  members: Member[];
  packages: GymPackage[];
  settings: GymSettings;
  attendanceRecords: AttendanceRecord[];
  onUpdateMember: (member: Member) => void;
  onDeleteMember: (id: string) => void;
  onBulkAddMembers: (members: Member[]) => void;
}

interface InputGroupProps {
  label: string;
  icon: any;
  children: React.ReactNode;
}

const InputGroup: React.FC<InputGroupProps> = ({ label, icon: Icon, children }) => (
  <div className="space-y-1">
      <label className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">
          <Icon size={12} /> {label}
      </label>
      {children}
  </div>
);

export const Clients: React.FC<ClientsProps> = ({ members, packages, settings, attendanceRecords, onUpdateMember, onDeleteMember, onBulkAddMembers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Member>>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [filterPackage, setFilterPackage] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterGender, setFilterGender] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedMember) {
        setEditForm({ ...selectedMember });
        setIsEditing(false);
        setEditError(null);
        setShowDeleteModal(false);
    }
  }, [selectedMember]);

  const filteredMembers = useMemo(() => {
    return members.filter(m => {
        const matchesSearch = 
            m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (m.phone && m.phone.includes(searchTerm)) ||
            (m.serialNo && m.serialNo.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesPackage = filterPackage ? m.packageId === filterPackage : true;
        const matchesGender = filterGender ? m.gender === filterGender : true;
        
        let matchesStatus = true;
        if (filterStatus === 'paid') matchesStatus = m.status === 'active';
        if (filterStatus === 'unpaid') matchesStatus = m.status !== 'active';

        return matchesSearch && matchesPackage && matchesStatus && matchesGender;
    });
  }, [members, searchTerm, filterPackage, filterStatus, filterGender]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const XLSX = (window as any).XLSX;
    if (!XLSX) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        
        if (data.length === 0) {
            setIsImporting(false);
            return;
        }

        const importedMembers: Member[] = data.map((row: any, index: number) => {
          const findField = (keys: string[]) => {
              const foundKey = Object.keys(row).find(k => 
                  keys.some(search => k.toLowerCase().replace(/[^a-z0-9]/g, '') === search.toLowerCase().replace(/[^a-z0-9]/g, ''))
              );
              return foundKey ? row[foundKey] : undefined;
          };

          const fullName = findField(['FullName', 'Name', 'MemberName', 'ClientName']) || 'Imported Member';
          const pkgName = findField(['Package', 'Plan', 'Tier', 'Membership']);
          
          // Try to match package by name
          let pkgId = packages[0]?.id || '';
          if (pkgName) {
              const matchedPkg = packages.find(p => p.name.toLowerCase().includes(String(pkgName).toLowerCase()));
              if (matchedPkg) pkgId = matchedPkg.id;
          }

          // Format dates
          const joinDateRaw = findField(['JoinDate', 'Joined', 'RegistrationDate', 'DateJoined']);
          const dobRaw = findField(['DOB', 'DateOfBirth', 'Birthday']);
          
          const formatDate = (val: any) => {
              if (!val) return undefined;
              try {
                  const d = new Date(val);
                  return isNaN(d.getTime()) ? undefined : d.toISOString().split('T')[0];
              } catch { return undefined; }
          };

          return {
            id: `mem_${Date.now()}_${index}`,
            fullName: String(fullName),
            email: String(findField(['Email', 'EmailAddress', 'Mail']) || `${String(fullName).toLowerCase().replace(/\s/g, '.')}@example.com`),
            phone: String(findField(['Phone', 'Mobile', 'Contact', 'Number', 'Cell']) || '0000000000'),
            serialNo: String(findField(['Serial', 'SerialNo', 'MemberID', 'ID', 'Code']) || ''),
            joinDate: formatDate(joinDateRaw) || new Date().toISOString().split('T')[0],
            status: (findField(['Status', 'State'])?.toString().toLowerCase() === 'active' || !findField(['Status'])) ? 'active' : 'pending',
            packageId: pkgId,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(String(fullName))}&background=0A0A0A&color=D4FF00`,
            
            // Physical and Additional
            profession: String(findField(['Profession', 'Occupation', 'Job', 'Work']) || ''),
            address: String(findField(['Address', 'Street', 'Home', 'Location']) || ''),
            gender: String(findField(['Gender', 'Sex']) || 'male').toLowerCase() as any,
            dob: formatDate(dobRaw) || '',
            nationality: String(findField(['Nationality', 'Country', 'Citizen']) || 'Bangladeshi'),
            bloodGroup: String(findField(['Blood', 'BloodGroup', 'BloodType']) || ''),
            height: String(findField(['Height', 'H']) || ''),
            weight: String(findField(['Weight', 'W']) || ''),
            achievement: String(findField(['Achievement', 'Goal', 'Notes', 'TrainingGoal']) || '')
          };
        });

        onBulkAddMembers(importedMembers);
      } catch (err) {
        console.error('Import Error:', err);
        alert('Failed to process the file. Please ensure it is a valid Excel or CSV.');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleSaveEdit = () => {
    if (!selectedMember || !editForm.id) return;
    setEditError(null);
    if (editForm.serialNo) {
        const duplicate = members.find(m => m.serialNo === editForm.serialNo && m.id !== selectedMember.id);
        if (duplicate) {
            setEditError(`Serial Number "${editForm.serialNo}" is already taken.`);
            return;
        }
    }
    const updatedMember = { ...selectedMember, ...editForm } as Member;
    onUpdateMember(updatedMember);
    setSelectedMember(updatedMember);
    setIsEditing(false);
  };

  const confirmDelete = () => {
      if (selectedMember) {
          onDeleteMember(selectedMember.id);
          setShowDeleteModal(false);
          setSelectedMember(null);
      }
  };

  const handlePrintProfile = () => {
    window.print();
  };

  const generatePlan = async (member: Member) => {
    if (!process.env.API_KEY) {
      alert("API Key missing. Cannot generate AI plan.");
      return;
    }
    const pkg = packages.find(p => p.id === member.packageId);
    if (!pkg) return;

    setIsGenerating(true);
    try {
      const plan = await geminiService.generateOnboardingPlan(member, pkg);
      onUpdateMember({ ...member, aiWorkoutPlan: plan });
      setSelectedMember({ ...member, aiWorkoutPlan: plan });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const memberAttendance = useMemo(() => {
      if (!selectedMember) return { total: 0, thisMonth: 0, logs: [] };
      const records = attendanceRecords.filter(r => r.memberId === selectedMember.id);
      const currentMonth = new Date().toISOString().slice(0, 7);
      return { 
        total: records.length, 
        thisMonth: records.filter(r => r.date.startsWith(currentMonth)).length, 
        logs: records.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) 
      };
  }, [selectedMember, attendanceRecords]);

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col relative animate-in fade-in duration-500">
      
      {/* Print View Template (Hidden on screen) */}
      {selectedMember && (
          <div className="hidden print:block print:bg-white print:p-12 print:text-black w-[210mm] min-h-[297mm] mx-auto font-sans relative z-0">
              <div className="border-4 border-black p-8 rounded-[24px] h-full relative overflow-hidden">
                  <div className="flex justify-between items-start border-b-2 border-black pb-8 mb-8">
                      <div className="flex items-center gap-4">
                          {settings.gymLogo ? (
                            <img src={settings.gymLogo} className="w-16 h-16 object-contain" />
                          ) : (
                            <div className="w-16 h-16 bg-black text-white flex items-center justify-center rounded-xl">
                              <Zap fill="white" size={32} />
                            </div>
                          )}
                          <div>
                              <h1 className="text-4xl font-black uppercase tracking-tighter">{settings.gymName}</h1>
                              <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Member Master Record</p>
                              <p className="text-xs font-medium text-gray-400 mt-1">Status: {selectedMember.status.toUpperCase()}</p>
                          </div>
                      </div>
                      <div className="flex flex-col items-end">
                           <div className="w-24 h-24 rounded-2xl border-2 border-black mb-2 flex items-center justify-center overflow-hidden bg-gray-50">
                               <img src={selectedMember.avatarUrl} className="w-full h-full object-cover" />
                           </div>
                           <span className="font-mono text-sm font-bold">SERIAL NO: {selectedMember.serialNo || 'N/A'}</span>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                      <div className="col-span-2">
                          <h3 className="text-xs font-black uppercase tracking-widest bg-black text-white inline-block px-3 py-1 mb-4">01. Identity Details</h3>
                          <div className="grid grid-cols-2 gap-6">
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Full Name</p>
                                  <p className="text-lg font-bold border-b border-gray-200 py-1">{selectedMember.fullName}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Profession</p>
                                  <p className="text-lg font-bold border-b border-gray-200 py-1">{selectedMember.profession || 'N/A'}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Date of Birth</p>
                                  <p className="text-lg font-bold border-b border-gray-200 py-1">{selectedMember.dob || 'N/A'}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Gender</p>
                                  <p className="text-lg font-bold border-b border-gray-200 py-1 capitalize">{selectedMember.gender}</p>
                              </div>
                          </div>
                      </div>

                      <div className="col-span-2">
                          <h3 className="text-xs font-black uppercase tracking-widest bg-black text-white inline-block px-3 py-1 mb-4">02. Subscription & Communication</h3>
                          <div className="grid grid-cols-2 gap-6">
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Email Address</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.email}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Phone Number</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.phone}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Package Tier</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{packages.find(p => p.id === selectedMember.packageId)?.name || 'Custom'}</p>
                              </div>
                               <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Joining Date</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.joinDate}</p>
                              </div>
                              <div className="col-span-2">
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Residential Address</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.address || 'N/A'}</p>
                              </div>
                          </div>
                      </div>

                      <div className="col-span-2">
                          <h3 className="text-xs font-black uppercase tracking-widest bg-black text-white inline-block px-3 py-1 mb-4">03. Physical specs & training</h3>
                          <div className="grid grid-cols-3 gap-6">
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Height</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.height || '---'}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Weight</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.weight || '---'}</p>
                              </div>
                              <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase">Blood Group</p>
                                  <p className="text-base font-bold border-b border-gray-200 py-1">{selectedMember.bloodGroup || '---'}</p>
                              </div>
                          </div>
                          <div className="mt-6">
                              <p className="text-[10px] font-bold text-gray-400 uppercase">Fitness Goals</p>
                              <p className="text-base font-medium italic border-b border-gray-200 py-1">"{selectedMember.achievement || 'General Fitness'}"</p>
                          </div>
                      </div>
                  </div>
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                      <p className="font-mono text-[8px] text-gray-300 uppercase tracking-widest">Officially Archived Record - {settings.gymName} - ID: {selectedMember.id} - Generated: {new Date().toLocaleString()}</p>
                  </div>
              </div>
          </div>
      )}

      {/* Screen View (Visible UI) */}
      <div className="no-print h-full flex flex-col">
          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                            <Trash2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Delete Member?</h3>
                        <p className="text-gray-500 text-sm mb-6">
                            Are you sure you want to delete <span className="font-bold text-black">{selectedMember?.fullName}</span>?
                        </p>
                        <div className="flex gap-3 w-full">
                            <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">Cancel</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors shadow-lg shadow-red-500/30">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
          )}

          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8 shrink-0">
              <div>
                 <h1 className="text-[60px] font-medium tracking-tight leading-none text-brand-black uppercase">Roster</h1>
                 <div className="flex items-center gap-2 mt-2">
                     <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-100 shadow-sm">
                         <span className="w-2 h-2 bg-brand-lime rounded-full animate-pulse"></span>
                         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Database Active</span>
                     </div>
                     <span className="text-gray-400 text-xs font-mono">{filteredMembers.length} RECORDS FOUND</span>
                 </div>
              </div>

              <div className="bg-white p-2 rounded-[28px] shadow-soft flex flex-col md:flex-row items-center gap-2 border border-gray-100 w-full md:w-auto overflow-x-auto hide-scrollbar">
                 <div className="flex items-center px-4 gap-3 bg-gray-50 rounded-[20px] h-12 w-full md:w-64">
                    <Search className="text-gray-400" size={18} />
                    <input type="text" placeholder="Search..." className="w-full bg-transparent outline-none font-bold text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                 </div>
                 
                 <div className="flex gap-2 w-full md:w-auto">
                    <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                    <button 
                        onClick={() => fileInputRef.current?.click()} 
                        disabled={isImporting}
                        className="shrink-0 px-6 py-3 rounded-[20px] bg-gray-100 text-gray-500 hover:bg-brand-lime hover:text-black font-bold text-xs uppercase transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {isImporting ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} 
                        {isImporting ? 'Processing...' : 'Import'}
                    </button>
                    
                    <select className="bg-white border border-gray-100 px-4 py-3 rounded-[20px] font-bold text-[10px] uppercase outline-none cursor-pointer" value={filterPackage} onChange={(e) => setFilterPackage(e.target.value)}>
                        <option value="">All Tiers</option>
                        {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>

                    <select className="bg-white border border-gray-100 px-4 py-3 rounded-[20px] font-bold text-[10px] uppercase outline-none cursor-pointer" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="">All Status</option>
                        <option value="paid">Active</option>
                        <option value="unpaid">Due/Expired</option>
                    </select>

                    <select className="bg-white border border-gray-100 px-4 py-3 rounded-[20px] font-bold text-[10px] uppercase outline-none cursor-pointer" value={filterGender} onChange={(e) => setFilterGender(e.target.value)}>
                        <option value="">All Genders</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                 </div>
              </div>
          </div>

          {/* Roster Table */}
          <div className="flex-1 overflow-y-auto custom-scrollbar relative space-y-3 pb-20">
              <div className="grid grid-cols-12 gap-4 px-6 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <div className="col-span-5 md:col-span-4">Identity</div>
                    <div className="col-span-3 hidden md:block">Subscription</div>
                    <div className="col-span-3 hidden md:block">Contact</div>
                    <div className="col-span-7 md:col-span-2 text-right">Status</div>
              </div>

              {filteredMembers.map(member => (
                  <div key={member.id} onClick={() => setSelectedMember(member)} className={`group relative bg-white rounded-[24px] p-4 grid grid-cols-12 gap-4 items-center shadow-sm border border-transparent cursor-pointer transition-all hover:bg-brand-black hover:text-white ${selectedMember?.id === member.id ? 'ring-2 ring-brand-black' : ''}`}>
                      <div className="col-span-5 md:col-span-4 flex items-center gap-4 pl-2">
                          <img src={member.avatarUrl} className="w-12 h-12 rounded-[16px] object-cover bg-gray-100" />
                          <div className="min-w-0">
                              <h4 className="font-bold text-base truncate">{member.fullName}</h4>
                              <p className="text-xs text-gray-400 group-hover:text-gray-500 truncate">{member.profession || 'Member'}</p>
                          </div>
                      </div>
                      <div className="col-span-3 hidden md:block">
                          <span className="px-2 py-1 rounded-lg bg-gray-50 group-hover:bg-white/10 text-[10px] font-bold uppercase text-gray-600 group-hover:text-white">
                              {packages.find(p => p.id === member.packageId)?.name || 'Standard'}
                          </span>
                      </div>
                      <div className="col-span-3 hidden md:block text-sm font-mono text-gray-500 group-hover:text-gray-400">{member.phone}</div>
                      <div className="col-span-7 md:col-span-2 flex justify-end items-center gap-4 pr-2">
                          <div className={`text-[10px] font-bold uppercase tracking-wider ${member.status === 'active' ? 'text-green-600 group-hover:text-brand-lime' : 'text-orange-500'}`}>{member.status}</div>
                          <div className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-white/20 flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
                              <ArrowUpRight size={16} />
                          </div>
                      </div>
                  </div>
              ))}
          </div>

          {/* Profile Detail Drawer */}
          {selectedMember && (
            <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-100">
                 <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-white z-10 shrink-0">
                     <div>
                        <h2 className="text-2xl font-bold">{isEditing ? 'Advanced System Editor' : 'Member Profile'}</h2>
                        <p className="text-gray-400 text-xs font-mono uppercase tracking-widest mt-1">Ref: {selectedMember.id}</p>
                     </div>
                     <div className="flex gap-2">
                         {!isEditing && (
                             <>
                                <button onClick={handlePrintProfile} className="p-3 bg-brand-black text-brand-lime hover:bg-brand-black/90 rounded-full transition-all flex items-center gap-2 group">
                                    <Printer size={18} />
                                    <span className="text-xs font-bold uppercase tracking-widest hidden group-hover:block px-1">Print Report</span>
                                </button>
                                <button onClick={() => setIsEditing(true)} className="p-3 bg-gray-50 hover:bg-black hover:text-white rounded-full transition-colors">
                                    <Edit2 size={18} />
                                </button>
                             </>
                         )}
                         <button onClick={() => setSelectedMember(null)} className="p-3 bg-gray-50 hover:bg-gray-200 rounded-full transition-colors"><X size={18} /></button>
                     </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    {isEditing ? (
                        <div className="space-y-10 pb-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
                             {editError && <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-bold border border-red-100">{editError}</div>}
                             
                             {/* Core Records Section */}
                             <div className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-brand-lime bg-black px-4 py-1 rounded-full w-fit">
                                    <Box size={10}/> 01. Core Records
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <InputGroup label="Full Name" icon={User}>
                                        <input className="w-full bg-gray-50 rounded-xl p-4 font-bold outline-none border-2 border-transparent focus:border-black focus:bg-white transition-all" value={editForm.fullName || ''} onChange={e => setEditForm({...editForm, fullName: e.target.value})} />
                                    </InputGroup>
                                    <InputGroup label="Serial No" icon={Hash}>
                                        <input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-mono font-bold border-2 border-transparent focus:border-black focus:bg-white transition-all" value={editForm.serialNo || ''} onChange={e => setEditForm({...editForm, serialNo: e.target.value})} />
                                    </InputGroup>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputGroup label="Status" icon={Activity}>
                                        <select className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold border-2 border-transparent focus:border-black focus:bg-white transition-all" value={editForm.status || 'active'} onChange={e => setEditForm({...editForm, status: e.target.value as any})}>
                                            <option value="active">Active</option>
                                            <option value="pending">Pending</option>
                                            <option value="expired">Expired</option>
                                        </select>
                                    </InputGroup>
                                    <InputGroup label="Package Tier" icon={Box}>
                                        <select className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold border-2 border-transparent focus:border-black focus:bg-white transition-all" value={editForm.packageId || ''} onChange={e => setEditForm({...editForm, packageId: e.target.value})}>
                                            {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </InputGroup>
                                </div>
                                <InputGroup label="Join Date" icon={Calendar}>
                                    <input type="date" className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold border-2 border-transparent focus:border-black focus:bg-white transition-all" value={editForm.joinDate || ''} onChange={e => setEditForm({...editForm, joinDate: e.target.value})} />
                                </InputGroup>
                             </div>

                             {/* Contact Channel Section */}
                             <div className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 border-b border-gray-100 pb-2">
                                    <Smartphone size={10}/> 02. Contact Channels
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <InputGroup label="Email Address" icon={Mail}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})} /></InputGroup>
                                    <InputGroup label="Phone Number" icon={Phone}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-mono font-bold" value={editForm.phone || ''} onChange={e => setEditForm({...editForm, phone: e.target.value})} /></InputGroup>
                                </div>
                                <InputGroup label="Residential Address" icon={MapPin}><textarea rows={2} className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium resize-none" value={editForm.address || ''} onChange={e => setEditForm({...editForm, address: e.target.value})} /></InputGroup>
                             </div>

                             {/* Personal Profile Section */}
                             <div className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 border-b border-gray-100 pb-2">
                                    <UserCircle2 size={10}/> 03. Personal Profile
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputGroup label="Profession" icon={Briefcase}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium" value={editForm.profession || ''} onChange={e => setEditForm({...editForm, profession: e.target.value})} /></InputGroup>
                                    <InputGroup label="Gender" icon={UserCircle2}>
                                        <select className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold" value={editForm.gender || 'male'} onChange={e => setEditForm({...editForm, gender: e.target.value})}>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </InputGroup>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputGroup label="Date of Birth" icon={Calendar}><input type="date" className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium" value={editForm.dob || ''} onChange={e => setEditForm({...editForm, dob: e.target.value})} /></InputGroup>
                                    <InputGroup label="Nationality" icon={Flag}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium" value={editForm.nationality || ''} onChange={e => setEditForm({...editForm, nationality: e.target.value})} /></InputGroup>
                                </div>
                             </div>

                             {/* Physical Specs Section */}
                             <div className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 border-b border-gray-100 pb-2">
                                    <Activity size={10}/> 04. Physical Specs
                                </div>
                                <div className="grid grid-cols-3 gap-3">
                                    <InputGroup label="Height" icon={Ruler}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold text-center" value={editForm.height || ''} onChange={e => setEditForm({...editForm, height: e.target.value})} /></InputGroup>
                                    <InputGroup label="Weight" icon={Activity}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold text-center" value={editForm.weight || ''} onChange={e => setEditForm({...editForm, weight: e.target.value})} /></InputGroup>
                                    <InputGroup label="Blood" icon={Droplet}>
                                        <select className="w-full bg-gray-50 rounded-xl p-4 outline-none font-bold" value={editForm.bloodGroup || ''} onChange={e => setEditForm({...editForm, bloodGroup: e.target.value})}>
                                            <option value="">--</option>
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
                                <InputGroup label="Primary Fitness Goal" icon={Trophy}><input className="w-full bg-gray-50 rounded-xl p-4 outline-none font-medium italic" placeholder="e.g. Muscle gain..." value={editForm.achievement || ''} onChange={e => setEditForm({...editForm, achievement: e.target.value})} /></InputGroup>
                             </div>

                             {/* Action Buttons */}
                             <div className="pt-8 flex gap-3 sticky bottom-0 bg-white/90 backdrop-blur-md pb-4 border-t border-gray-50 pt-6">
                                 <button onClick={() => setIsEditing(false)} className="flex-1 py-4 font-bold text-gray-500 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors">Cancel</button>
                                 <button onClick={handleSaveEdit} className="flex-2 py-4 bg-brand-black text-white font-bold rounded-2xl shadow-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2 px-8">
                                    <Save size={18} className="text-brand-lime"/> Commit Updates
                                 </button>
                             </div>
                             
                             <div className="pt-2">
                                 <button onClick={() => setShowDeleteModal(true)} className="w-full py-4 text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-colors flex items-center justify-center gap-2">
                                    <Trash2 size={16}/> Wipe Member Record
                                 </button>
                             </div>
                        </div>
                    ) : (
                        <div className="space-y-8 pb-10">
                            {/* Profile Identity Header */}
                            <div className="flex flex-col items-center text-center">
                                <div className="relative mb-4">
                                    <img src={selectedMember.avatarUrl} className="w-32 h-32 rounded-[32px] object-cover shadow-2xl border-4 border-white bg-gray-50" />
                                    <div className={`absolute bottom-0 right-0 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center ${selectedMember.status === 'active' ? 'bg-brand-lime' : 'bg-orange-500'}`}>
                                        <Activity size={14} className="text-black" />
                                    </div>
                                </div>
                                <h3 className="text-3xl font-bold">{selectedMember.fullName}</h3>
                                <p className="text-gray-400 font-medium">{selectedMember.profession || 'Gym Member'}</p>
                                
                                <div className="flex gap-2 mt-4">
                                    <span className="font-mono text-xs font-bold bg-black text-white px-3 py-1.5 rounded-lg">#{selectedMember.serialNo || '---'}</span>
                                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide ${selectedMember.status === 'active' ? 'bg-brand-lime text-black' : 'bg-orange-100 text-orange-600'}`}>{selectedMember.status}</span>
                                </div>
                            </div>

                            {/* AI Workout Plan Section */}
                            <div className="bg-brand-black text-white p-6 rounded-[32px] shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-6 text-brand-lime opacity-20 group-hover:opacity-100 transition-opacity">
                                    <Sparkles size={24} />
                                </div>
                                <h4 className="text-sm font-bold flex items-center gap-2 mb-3">
                                    <Zap size={16} className="text-brand-lime fill-brand-lime"/> AI Optimization
                                </h4>
                                {selectedMember.aiWorkoutPlan ? (
                                    <div className="space-y-4">
                                        <div className="text-xs text-gray-400 line-clamp-3 overflow-hidden text-ellipsis leading-relaxed prose prose-invert max-w-none">
                                            {selectedMember.aiWorkoutPlan}
                                        </div>
                                        <button 
                                            onClick={() => generatePlan(selectedMember)}
                                            disabled={isGenerating}
                                            className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                                        >
                                            {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14}/>} 
                                            {isGenerating ? 'Regenerating...' : 'Regenerate Plan'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-xs text-gray-500 mb-4">No custom training plan generated yet.</p>
                                        <button 
                                            onClick={() => generatePlan(selectedMember)}
                                            disabled={isGenerating}
                                            className="w-full py-4 bg-brand-lime text-black rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-lime/20"
                                        >
                                            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16}/>}
                                            {isGenerating ? 'Analyzing Profile...' : 'Generate AI Onboarding Plan'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Attendance Statistics */}
                            <div className="grid grid-cols-2 gap-4">
                                 <div className="bg-gray-50 p-6 rounded-[28px] text-center border border-gray-100">
                                     <p className="text-[10px] text-gray-400 uppercase font-bold mb-2 flex items-center justify-center gap-2"><History size={12}/> Lifetime</p>
                                     <span className="text-4xl font-bold">{memberAttendance.total}</span>
                                     <p className="text-[10px] text-gray-400 mt-1">Check-ins</p>
                                 </div>
                                 <div className="bg-gray-50 p-6 rounded-[28px] text-center border border-gray-100">
                                     <p className="text-[10px] text-gray-400 uppercase font-bold mb-2 flex items-center justify-center gap-2"><Clock size={12}/> This Month</p>
                                     <span className="text-4xl font-bold text-brand-black">{memberAttendance.thisMonth}</span>
                                     <p className="text-[10px] text-gray-400 mt-1">Active Days</p>
                                 </div>
                            </div>

                            {/* Physical Stats Grid */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2"><Ruler size={14}/> Physical Profile</h4>
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="bg-gray-50 p-4 rounded-2xl text-center">
                                        <span className="block text-[9px] text-gray-400 uppercase font-bold">Height</span>
                                        <span className="block font-bold mt-1 text-sm">{selectedMember.height || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-2xl text-center">
                                        <span className="block text-[9px] text-gray-400 uppercase font-bold">Weight</span>
                                        <span className="block font-bold mt-1 text-sm">{selectedMember.weight || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-2xl text-center">
                                        <span className="block text-[9px] text-gray-400 uppercase font-bold">Blood</span>
                                        <span className="block font-bold mt-1 text-sm">{selectedMember.bloodGroup || '-'}</span>
                                    </div>
                                    <div className="col-span-2 bg-gray-50 p-4 rounded-2xl flex items-center gap-3">
                                        <Flag size={14} className="text-gray-400"/>
                                        <div>
                                            <span className="block text-[9px] text-gray-400 uppercase font-bold">Nationality</span>
                                            <span className="block font-bold text-sm">{selectedMember.nationality || '---'}</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-2xl text-center">
                                        <span className="block text-[9px] text-gray-400 uppercase font-bold">Gender</span>
                                        <span className="block font-bold mt-1 text-sm capitalize">{selectedMember.gender || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Goals & Achievement Section */}
                            {selectedMember.achievement && (
                                 <div className="bg-brand-lime/10 p-5 rounded-[28px] border border-brand-lime/20">
                                     <h4 className="flex items-center gap-2 text-[10px] font-black text-black uppercase tracking-widest mb-3">
                                         <Trophy size={14} className="text-brand-lime fill-brand-lime"/> Training Goals
                                     </h4>
                                     <p className="font-medium text-sm italic text-gray-700 leading-relaxed">"{selectedMember.achievement}"</p>
                                 </div>
                            )}

                            {/* Recent History Log */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-widest border-b border-gray-100 pb-2 flex items-center gap-2"><History size={14}/> Recent Activity</h4>
                                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                                    {memberAttendance.logs.length === 0 ? (
                                        <p className="text-xs text-gray-400 italic">No activity logs recorded.</p>
                                    ) : (
                                        memberAttendance.logs.slice(0, 5).map((log, i) => (
                                            <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs">
                                                <div className="font-bold">{new Date(log.date).toLocaleDateString()}</div>
                                                <div className="font-mono text-gray-500 bg-white px-2 py-0.5 rounded shadow-sm">{log.checkInTime}</div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Additional Info */}
                            <div className="grid grid-cols-1 gap-3">
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                                    <Mail size={16} className="text-gray-400" />
                                    <div className="min-w-0">
                                        <p className="text-[9px] font-bold text-gray-400 uppercase">Email</p>
                                        <p className="font-medium text-sm truncate">{selectedMember.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                                    <Phone size={16} className="text-gray-400" />
                                    <div>
                                        <p className="text-[9px] font-bold text-gray-400 uppercase">Phone</p>
                                        <p className="font-medium text-sm font-mono">{selectedMember.phone}</p>
                                    </div>
                                </div>
                                {selectedMember.address && (
                                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                                        <MapPin size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-[9px] font-bold text-gray-400 uppercase">Address</p>
                                            <p className="font-medium text-sm">{selectedMember.address}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                 </div>
            </div>
          )}
      </div>

      {/* Global CSS for printing handling */}
      <style>{`
          @media print {
              body * { visibility: hidden; }
              .no-print, aside, main > div:not(.hidden), .fixed { display: none !important; }
              .print-block, .print-block *, .print\\:block, .print\\:block * { visibility: visible !important; }
              .print\\:block { 
                  position: absolute !important; 
                  left: 0 !important; 
                  top: 0 !important; 
                  width: 100% !important; 
                  display: block !important; 
                  background: white !important;
                  color: black !important;
                  z-index: 9999 !important;
              }
              @page { size: A4; margin: 0; }
          }
      `}</style>
    </div>
  );
};
