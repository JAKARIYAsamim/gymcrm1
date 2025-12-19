
import React, { useState, useEffect } from 'react';
import { ViewState, Member, GymPackage, Transaction, AttendanceRecord, GymSettings } from './types';
import { storageService } from './services/storageService';
import { 
  LayoutDashboard, Users, CreditCard, Box, Zap, Download, UserPlus, QrCode, PieChart, FileSpreadsheet,
  Database, Activity, DollarSign, Package, ChevronRight, FileText, Settings as SettingsIcon, ShieldCheck
} from 'lucide-react';

import { Dashboard } from './components/Dashboard';
import { Clients } from './components/Clients';
import { Billing } from './components/Billing';
import { Packages } from './components/Packages';
import { AddMember } from './components/AddMember';
import { Attendance } from './components/Attendance';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [members, setMembers] = useState<Member[]>([]);
  const [packages, setPackages] = useState<GymPackage[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<GymSettings>(storageService.getSettings());
  const [isPersisted, setIsPersisted] = useState(true);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setMembers(storageService.getMembers());
    setPackages(storageService.getPackages());
    setTransactions(storageService.getTransactions());
    setAttendance(storageService.getAttendance());
    setSettings(storageService.getSettings());
  };

  const handleAddMember = (member: Member) => {
    storageService.saveMember(member);
    setMembers(prev => [...prev, member]);
    setIsPersisted(true);
  };

  const handleBulkAddMembers = (newMembers: Member[]) => {
    storageService.saveMembers(newMembers);
    refreshData();
  };

  const handleUpdateMember = (member: Member) => {
    storageService.saveMember(member);
    setMembers(prev => prev.map(m => m.id === member.id ? member : m));
  };

  const handleDeleteMember = (id: string) => {
    storageService.deleteMember(id);
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const handleAddTransaction = (tx: Transaction) => {
    storageService.addTransaction(tx);
    setTransactions(prev => [tx, ...prev]);
  };

  const handleSavePackage = (pkg: GymPackage) => {
    storageService.savePackage(pkg);
    setPackages(storageService.getPackages()); 
  };

  const handleDeletePackage = (id: string) => {
    storageService.deletePackage(id);
    setPackages(prev => prev.filter(p => p.id !== id));
  };

  const handleCheckIn = (record: AttendanceRecord) => {
    storageService.addAttendance(record);
    setAttendance(prev => [record, ...prev]);
  };

  const handleSaveSettings = (newSettings: GymSettings) => {
    storageService.saveSettings(newSettings);
    setSettings(newSettings);
  };

  const handleLoadDemoData = () => {
    storageService.loadDemoData();
    refreshData();
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure? This will delete ALL members, transactions, and attendance records.")) {
        storageService.clearAllData();
        setMembers([]);
        setTransactions([]);
        setAttendance([]);
        setSettings(storageService.getSettings());
        setPackages(storageService.getPackages());
        alert("System Reset Successfully. All data has been cleared.");
    }
  };

  const downloadData = () => {
    const json = storageService.exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenith_gym_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadExcel = (type: 'all' | 'members' | 'finance' | 'attendance' | 'packages' = 'all') => {
    const XLSX = (window as any).XLSX;
    if (!XLSX) {
      alert("Excel library is still loading. Please try again in a moment.");
      return;
    }

    const wb = XLSX.utils.book_new();

    if (type === 'all') {
        const totalRevenue = transactions.reduce((acc, curr) => acc + curr.amount, 0);
        const summaryData = [
            { 'Metric': 'Export Timestamp', 'Value': new Date().toLocaleString() },
            { 'Metric': 'Business Name', 'Value': settings.gymName },
            { 'Metric': 'Total Member Count', 'Value': members.length },
            { 'Metric': 'Active Subscription Count', 'Value': members.filter(m => m.status === 'active').length },
            { 'Metric': 'Total Gross Income', 'Value': `৳${totalRevenue.toLocaleString()}` },
            { 'Metric': 'Total Check-ins Logged', 'Value': attendance.length },
        ];
        const wsSummary = XLSX.utils.json_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, wsSummary, "Overview");
    }

    if (type === 'all' || type === 'members') {
        const membersData = members.map(m => ({
            'Serial No': m.serialNo || 'N/A',
            'Full Name': m.fullName,
            'Phone': m.phone,
            'Email': m.email,
            'Status': m.status.toUpperCase(),
            'Package': packages.find(p => p.id === m.packageId)?.name || 'Custom/Legacy',
            'Join Date': m.joinDate,
            'Gender': m.gender || 'N/A',
            'Profession': m.profession || 'N/A',
            'Date of Birth': m.dob || 'N/A',
            'Blood Group': m.bloodGroup || 'N/A',
            'Height (cm)': m.height || 'N/A',
            'Weight (kg)': m.weight || 'N/A',
            'Primary Address': m.address || 'N/A',
            'Training Goals': m.achievement || 'N/A'
        }));
        const wsMembers = XLSX.utils.json_to_sheet(membersData);
        XLSX.utils.book_append_sheet(wb, wsMembers, "Members Database");
    }

    if (type === 'all' || type === 'finance') {
        const txData = transactions.map(t => {
            const m = members.find(mem => mem.id === t.memberId);
            return {
                'ID': t.id,
                'Date': new Date(t.date).toLocaleDateString(),
                'Time': new Date(t.date).toLocaleTimeString(),
                'Member': t.memberName,
                'Serial': m?.serialNo || 'N/A',
                'Amount Paid (৳)': t.amount,
                'Discount (৳)': t.discount || 0,
                'Billing Period': t.billingMonths?.join(', ') || 'N/A',
                'Status': t.status.toUpperCase()
            };
        });
        const wsTx = XLSX.utils.json_to_sheet(txData);
        XLSX.utils.book_append_sheet(wb, wsTx, "Financial Logs");
    }

    if (type === 'all' || type === 'attendance') {
        const attData = attendance.map(a => {
            const member = members.find(m => m.id === a.memberId);
            return {
                'Date': a.date,
                'Check-In Time': a.checkInTime,
                'Name': member?.fullName || 'Unknown',
                'Serial': member?.serialNo || 'N/A',
                'Mobile': member?.phone || 'N/A',
                'Profile Status': member?.status?.toUpperCase() || 'N/A'
            };
        });
        const wsAtt = XLSX.utils.json_to_sheet(attData);
        XLSX.utils.book_append_sheet(wb, wsAtt, "Attendance Logs");
    }

    if (type === 'all' || type === 'packages') {
        const pkgData = packages.map(p => ({
            'Name': p.name,
            'Price (৳)': p.price,
            'Term (Months)': p.durationMonths,
            'Included Features': p.features.join(' • ')
        }));
        const wsPkg = XLSX.utils.json_to_sheet(pkgData);
        XLSX.utils.book_append_sheet(wb, wsPkg, "Packages");
    }

    const fileName = `${settings.gymName.replace(/\s+/g, '_')}_Export_${type}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const NavItem = ({ id, icon: Icon, label }: { id: ViewState, icon: any, label: string }) => (
    <button 
      onClick={() => setView(id)}
      className={`p-4 rounded-full transition-all duration-300 group relative ${view === id ? 'bg-brand-black text-white shadow-xl' : 'text-gray-400 hover:bg-white hover:text-black hover:shadow-md'}`}
    >
      <Icon size={24} strokeWidth={view === id ? 2.5 : 2} />
      <span className="absolute left-16 bg-black text-white text-xs font-bold px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-wider whitespace-nowrap z-50 shadow-xl">
          {label}
      </span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden selection:bg-brand-lime selection:text-black font-sans">
      
      <aside className="w-[100px] flex flex-col items-center py-8 z-50 shrink-0">
        <div className="mb-12">
            <div className="w-12 h-12 bg-brand-black text-white rounded-xl flex items-center justify-center shadow-lg cursor-pointer group relative" onClick={() => setView('dashboard')}>
                {settings.gymLogo ? (
                  <img src={settings.gymLogo} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <Zap fill="currentColor" size={24} className="text-white"/>
                )}
                {/* Active Indicator */}
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand-lime rounded-full border-2 border-[#F3F4F6]"></span>
            </div>
        </div>

        <nav className="flex-1 flex flex-col gap-6">
            <NavItem id="dashboard" icon={LayoutDashboard} label="Workspace" />
            <NavItem id="members" icon={Users} label="Database" />
            <NavItem id="add-member" icon={UserPlus} label="New Member" />
            <NavItem id="attendance" icon={QrCode} label="Attendance" />
            <NavItem id="billing" icon={CreditCard} label="Billing" />
            <NavItem id="reports" icon={PieChart} label="Reports" />
            <NavItem id="packages" icon={Box} label="Packages" />
            <NavItem id="settings" icon={SettingsIcon} label="Settings" />
        </nav>

        <div className="mt-auto flex flex-col gap-4 items-center">
            {/* Local Persistence Status */}
            <div className="group relative">
                <div className={`p-4 rounded-full transition-all duration-300 ${isPersisted ? 'text-green-500' : 'text-orange-500'} bg-white shadow-sm`}>
                    <ShieldCheck size={24} />
                </div>
                <span className="absolute left-16 bg-black text-white text-[10px] font-bold px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest whitespace-nowrap z-50 shadow-xl">
                    Data Preserved Locally
                </span>
            </div>

            <div className="relative group/excel">
                <button className="p-4 text-gray-400 group-hover/excel:text-green-600 group-hover/excel:bg-white rounded-full transition-all duration-300 shadow-sm">
                    <FileSpreadsheet size={24} />
                </button>
                
                <div className="absolute left-16 bottom-0 w-64 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-[24px] shadow-2xl opacity-0 group-hover/excel:opacity-100 group-hover/excel:translate-x-0 -translate-x-4 pointer-events-none group-hover/excel:pointer-events-auto transition-all duration-300 overflow-hidden z-50">
                    <div className="p-4 bg-brand-black text-white flex items-center gap-2">
                        <FileSpreadsheet size={16} className="text-brand-lime"/>
                        <span className="text-[10px] font-black uppercase tracking-widest">Export Center</span>
                    </div>
                    <div className="p-2 flex flex-col gap-1">
                        <button onClick={() => downloadExcel('members')} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                                <Users size={14} className="text-gray-400 group-hover/item:text-black"/>
                                <span className="text-xs font-bold">Members Database</span>
                            </div>
                            <ChevronRight size={12} className="text-gray-300 group-hover/item:translate-x-1 transition-transform"/>
                        </button>
                        <button onClick={() => downloadExcel('finance')} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                                <DollarSign size={14} className="text-gray-400 group-hover/item:text-black"/>
                                <span className="text-xs font-bold">Financial History</span>
                            </div>
                            <ChevronRight size={12} className="text-gray-300 group-hover/item:translate-x-1 transition-transform"/>
                        </button>
                        <button onClick={() => downloadExcel('attendance')} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                                <Activity size={14} className="text-gray-400 group-hover/item:text-black"/>
                                <span className="text-xs font-bold">Attendance Logs</span>
                            </div>
                            <ChevronRight size={12} className="text-gray-300 group-hover/item:translate-x-1 transition-transform"/>
                        </button>
                        <button onClick={() => downloadExcel('packages')} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                                <Package size={14} className="text-gray-400 group-hover/item:text-black"/>
                                <span className="text-xs font-bold">Gym Tiers</span>
                            </div>
                            <ChevronRight size={12} className="text-gray-300 group-hover/item:translate-x-1 transition-transform"/>
                        </button>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button onClick={() => downloadExcel('all')} className="flex items-center justify-between p-4 bg-brand-lime hover:bg-brand-lime/90 rounded-xl transition-all shadow-lg shadow-brand-lime/20 text-black">
                            <div className="flex items-center gap-3">
                                <FileText size={14}/>
                                <span className="text-xs font-black uppercase tracking-tighter">Download All (Master)</span>
                            </div>
                            <Download size={14}/>
                        </button>
                    </div>
                </div>
            </div>

            <button onClick={downloadData} title="Backup JSON" className="p-4 text-gray-400 hover:text-black hover:bg-white rounded-full transition-colors shadow-sm relative group">
                <Download size={24} />
                 <span className="absolute left-16 bg-black text-white text-xs font-bold px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-wider whitespace-nowrap z-50 shadow-xl">
                    Full Backup
                </span>
            </button>
             <button className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-md">
                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(settings.gymName)}&background=000&color=fff`} />
            </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 lg:p-10 relative">
          <div className="max-w-[1600px] mx-auto h-full">
            {view === 'dashboard' && (
                <Dashboard 
                    gymName={settings.gymName}
                    members={members} 
                    packages={packages} 
                    transactions={transactions} 
                    attendanceRecords={attendance} 
                    onLoadDemoData={handleLoadDemoData}
                    onClearData={handleClearData}
                />
            )}
            {view === 'members' && <Clients members={members} packages={packages} settings={settings} attendanceRecords={attendance} onUpdateMember={handleUpdateMember} onDeleteMember={handleDeleteMember} onBulkAddMembers={handleBulkAddMembers} />}
            {view === 'add-member' && <AddMember settings={settings} members={members} packages={packages} onAddMember={handleAddMember} onSuccessRedirect={() => setView('members')} />}
            {view === 'attendance' && <Attendance members={members} attendanceRecords={attendance} onCheckIn={handleCheckIn} />}
            {view === 'packages' && <Packages packages={packages} onSave={handleSavePackage} onDelete={handleDeletePackage} />}
            {view === 'billing' && <Billing members={members} packages={packages} transactions={transactions} settings={settings} onAddTransaction={handleAddTransaction} />}
            {view === 'reports' && <Reports members={members} transactions={transactions} attendanceRecords={attendance} />}
            {view === 'settings' && <Settings settings={settings} onSave={handleSaveSettings} />}
          </div>
      </main>

    </div>
  );
};

export default App;
