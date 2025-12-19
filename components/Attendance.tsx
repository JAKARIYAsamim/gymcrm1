
import React, { useState, useEffect, useMemo } from 'react';
import { Member, AttendanceRecord } from '../types';
// Added ChevronRight to the icons imported from lucide-react to fix the 'Cannot find name ChevronRight' error.
import { QrCode, Search, Check, AlertCircle, Clock, CalendarDays, History, ListFilter, ArrowRight, X, User, ChevronRight } from 'lucide-react';

interface AttendanceProps {
  members: Member[];
  attendanceRecords: AttendanceRecord[];
  onCheckIn: (record: AttendanceRecord) => void;
}

export const Attendance: React.FC<AttendanceProps> = ({ members, attendanceRecords, onCheckIn }) => {
  const [viewMode, setViewMode] = useState<'terminal' | 'history'>('terminal');
  const [serialInput, setSerialInput] = useState('');
  const [lastCheckIn, setLastCheckIn] = useState<{ member: Member, time: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // History State
  const [historySearch, setHistorySearch] = useState('');
  const [historyMonth, setHistoryMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [selectedHistoryMember, setSelectedHistoryMember] = useState<{ member: Member, records: AttendanceRecord[] } | null>(null);

  // Get current local date in YYYY-MM-DD format robustly
  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const todayDate = getTodayStr();
  const todaysRecords = attendanceRecords.filter(r => r.date === todayDate);

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialInput) return;
    setError(null);
    setLastCheckIn(null);

    // Find member by Serial or Phone
    const member = members.find(m => m.serialNo === serialInput || m.phone === serialInput);

    if (!member) {
      setError("Member not found. Check Serial No or Phone.");
      return;
    }

    if (member.status !== 'active') {
        setError(`Warning: ${member.fullName}'s membership is ${member.status.toUpperCase()}.`);
        return; 
    }

    // Check if already present today
    const alreadyHere = todaysRecords.find(r => r.memberId === member.id);
    if (alreadyHere) {
      setError(`${member.fullName} is already checked in today at ${alreadyHere.checkInTime}.`);
      setSerialInput('');
      return;
    }

    // Create Record
    const now = new Date();
    const newRecord: AttendanceRecord = {
      id: `att_${Date.now()}`,
      memberId: member.id,
      date: todayDate,
      timestamp: now.toISOString(),
      checkInTime: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    };

    onCheckIn(newRecord);
    setLastCheckIn({ member, time: newRecord.checkInTime });
    setSerialInput('');
  };

  // Auto-clear success message after 5 seconds
  useEffect(() => {
    if (lastCheckIn) {
      const timer = setTimeout(() => setLastCheckIn(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [lastCheckIn]);

  // Filter History Logs with explicit date matching
  const filteredHistory = useMemo(() => {
      return attendanceRecords.filter(record => {
          const member = members.find(m => m.id === record.memberId);
          
          // Filter by Month - records are stored as YYYY-MM-DD
          const recordMonth = record.date.substring(0, 7); // Result: YYYY-MM
          const matchesMonth = historyMonth ? recordMonth === historyMonth : true;

          // Filter by Search
          const matchesSearch = !historySearch || (member && (
              member.fullName.toLowerCase().includes(historySearch.toLowerCase()) ||
              (member.serialNo && member.serialNo.includes(historySearch)) ||
              member.phone.includes(historySearch)
          ));

          return matchesMonth && matchesSearch;
      });
  }, [attendanceRecords, members, historySearch, historyMonth]);

  const openHistoryDetail = (memberId: string) => {
      const member = members.find(m => m.id === memberId);
      if (!member) return;
      
      // Get all records for this member in the selected month
      const records = attendanceRecords.filter(r => 
        r.memberId === memberId && 
        (historyMonth ? r.date.startsWith(historyMonth) : true)
      );

      setSelectedHistoryMember({ member, records });
  };

  const renderCalendarGrid = () => {
      if (!selectedHistoryMember || !historyMonth) return null;
      
      const parts = historyMonth.split('-');
      const year = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1; // 0-indexed
      
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const days = [];

      for (let i = 1; i <= daysInMonth; i++) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
          const isPresent = selectedHistoryMember.records.some(r => r.date === dateStr);
          
          days.push(
              <div key={i} className={`aspect-square rounded-[12px] flex flex-col items-center justify-center text-[10px] font-bold border-2 transition-all ${isPresent ? 'bg-brand-lime border-brand-lime text-black shadow-md scale-105' : 'bg-gray-50 border-transparent text-gray-300'}`}>
                  <span>{i}</span>
                  {isPresent && <div className="w-1 h-1 bg-black rounded-full mt-0.5"></div>}
              </div>
          );
      }
      return days;
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500 pb-20 relative">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <h1 className="text-[60px] font-medium tracking-tight leading-none text-brand-black">Attendance</h1>
          
          <div className="bg-white p-2 rounded-full shadow-soft flex gap-2">
              <button 
                  onClick={() => setViewMode('terminal')}
                  className={`px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'terminal' ? 'bg-brand-black text-white shadow-lg' : 'text-gray-400 hover:text-black hover:bg-gray-50'}`}
              >
                  <QrCode size={16}/> Entry Terminal
              </button>
              <button 
                  onClick={() => setViewMode('history')}
                  className={`px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'history' ? 'bg-brand-black text-white shadow-lg' : 'text-gray-400 hover:text-black hover:bg-gray-50'}`}
              >
                  <History size={16}/> Master Logs
              </button>
          </div>
      </div>

      {viewMode === 'terminal' ? (
        <div className="flex flex-col lg:flex-row gap-6 h-full">
            <div className="flex-1 flex flex-col gap-6">
                <div className="bg-white p-10 rounded-[40px] shadow-soft relative overflow-hidden flex-1 flex flex-col justify-center min-h-[400px]">
                    {lastCheckIn && (
                        <div className="absolute inset-0 z-20 bg-brand-lime/90 backdrop-blur-sm flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300">
                            <div className="w-24 h-24 bg-black text-brand-lime rounded-full flex items-center justify-center mb-6 shadow-xl">
                                <Check size={48} strokeWidth={4}/>
                            </div>
                            <h2 className="text-4xl font-bold mb-2">Welcome!</h2>
                            <h3 className="text-2xl font-medium">{lastCheckIn.member.fullName}</h3>
                            <div className="mt-4 px-4 py-2 bg-black/10 rounded-full font-mono font-bold">
                                Entry at {lastCheckIn.time}
                            </div>
                        </div>
                    )}

                    <div className="relative z-10 max-w-md mx-auto w-full">
                        <div className="text-center mb-10">
                            <div className="inline-block p-4 bg-brand-black rounded-[24px] text-white mb-4 shadow-lg">
                                <QrCode size={48} />
                            </div>
                            <h2 className="text-3xl font-bold">Quick Entry Terminal</h2>
                            <p className="text-gray-400 mt-2">Scan or enter Serial No / Phone</p>
                        </div>

                        <form onSubmit={handleCheckIn} className="relative">
                            <input 
                                autoFocus
                                type="text" 
                                placeholder="ID or Phone..." 
                                className={`w-full bg-gray-50 border-4 ${error ? 'border-red-100 bg-red-50 text-red-600' : 'border-transparent focus:bg-white focus:border-brand-lime'} rounded-[24px] py-6 px-8 text-3xl font-bold text-center outline-none transition-all placeholder:text-gray-200 shadow-sm`}
                                value={serialInput}
                                onChange={(e) => setSerialInput(e.target.value)}
                            />
                            <button 
                                type="submit"
                                className="absolute right-3 top-3 bottom-3 aspect-square bg-brand-black text-white rounded-[20px] flex items-center justify-center hover:scale-95 transition-transform shadow-lg"
                            >
                                <ArrowRight size={24} />
                            </button>
                        </form>

                        {error && (
                            <div className="mt-4 flex items-center justify-center gap-2 text-red-500 font-bold animate-in slide-in-from-top-2">
                                <AlertCircle size={20} /> {error}
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-brand-black text-white p-6 rounded-[32px] shadow-lg">
                        <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">
                            <Clock size={14} /> Total Today
                        </div>
                        <div className="text-5xl font-medium tracking-tight">{todaysRecords.length}</div>
                        <div className="text-sm text-brand-lime mt-2 font-medium">Verified Entries</div>
                    </div>
                    <div className="bg-white p-6 rounded-[32px] shadow-soft border border-gray-100">
                        <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">
                            <CalendarDays size={14} /> Local Date
                        </div>
                        <div className="text-2xl font-bold text-brand-black">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                        <div className="text-sm text-gray-400 mt-1 font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</div>
                    </div>
                </div>
            </div>

            <div className="w-full lg:w-[400px] bg-white rounded-[40px] shadow-soft p-8 flex flex-col border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold">Activity Feed</h3>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-brand-lime rounded-full animate-pulse"></span>
                        <span className="text-xs font-bold text-gray-400">LIVE</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                    {todaysRecords.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-300">
                            <Clock size={48} className="mb-4 opacity-50"/>
                            <p className="font-medium">No check-ins yet.</p>
                        </div>
                    ) : (
                        todaysRecords.map((record) => {
                            const member = members.find(m => m.id === record.memberId);
                            if (!member) return null;
                            return (
                                <div key={record.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-[24px] animate-in slide-in-from-right-4 transition-all hover:bg-white hover:shadow-sm">
                                    <img src={member.avatarUrl} className="w-12 h-12 rounded-[16px] bg-gray-200 object-cover border border-gray-100"/>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-sm truncate">{member.fullName}</h4>
                                        <p className="text-xs text-gray-500 font-mono">#{member.serialNo || '---'}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-mono font-bold text-xs">{record.checkInTime}</div>
                                        <div className="text-[9px] font-black text-brand-lime bg-black px-2 py-0.5 rounded-full mt-1 inline-block uppercase tracking-widest">Entry</div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        </div>
      ) : (
        <div className="bg-white rounded-[40px] shadow-soft flex flex-col h-full border border-gray-100 overflow-hidden relative">
             <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/30">
                 <div className="flex items-center gap-3 w-full md:w-auto">
                     <div className="bg-white px-4 py-3 rounded-[20px] flex items-center gap-3 border border-gray-200 focus-within:border-black transition-colors w-full md:w-80 shadow-sm">
                         <Search size={18} className="text-gray-400"/>
                         <input 
                            placeholder="Find member or serial..."
                            className="bg-transparent outline-none font-medium text-sm w-full"
                            value={historySearch}
                            onChange={(e) => setHistorySearch(e.target.value)}
                         />
                     </div>
                     
                     <div className="relative group flex items-center gap-2">
                         <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 z-10">
                                <CalendarDays size={18} />
                            </div>
                            <input 
                                type="month"
                                className="bg-white hover:bg-white focus:bg-white border border-gray-200 focus:border-brand-black rounded-[20px] pl-12 pr-10 py-3 outline-none font-bold text-sm uppercase cursor-pointer transition-all shadow-sm w-full md:w-auto"
                                value={historyMonth}
                                onChange={(e) => setHistoryMonth(e.target.value)}
                            />
                            {historyMonth && (
                                <button 
                                    onClick={() => setHistoryMonth('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-red-500 transition-colors z-10"
                                    title="Clear Month Filter"
                                >
                                    <X size={14} />
                                </button>
                            )}
                         </div>
                     </div>
                 </div>
                 <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest">
                     <ListFilter size={14}/> {filteredHistory.length} Total Logs
                 </div>
             </div>

             <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                 {filteredHistory.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center text-gray-300">
                         <History size={64} className="mb-4 opacity-10"/>
                         <p className="font-medium text-lg">No records for this selection.</p>
                     </div>
                 ) : (
                     <table className="w-full text-left border-collapse">
                         <thead>
                             <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                                 <th className="px-6 py-4">Date & Time</th>
                                 <th className="px-6 py-4">Identity</th>
                                 <th className="px-6 py-4">Ref #</th>
                                 <th className="px-6 py-4 text-right">View</th>
                             </tr>
                         </thead>
                         <tbody className="text-sm">
                             {filteredHistory.map(record => {
                                 const member = members.find(m => m.id === record.memberId);
                                 return (
                                     <tr 
                                        key={record.id} 
                                        onClick={() => member && openHistoryDetail(member.id)}
                                        className="group hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer"
                                     >
                                         <td className="px-6 py-4">
                                             <div className="font-bold">{new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                             <div className="text-[10px] text-gray-400 font-mono font-bold mt-0.5">{record.checkInTime}</div>
                                         </td>
                                         <td className="px-6 py-4">
                                             {member ? (
                                                 <div className="flex items-center gap-3">
                                                     <img src={member.avatarUrl} className="w-8 h-8 rounded-full bg-gray-100 object-cover border border-gray-200"/>
                                                     <span className="font-bold text-gray-700">{member.fullName}</span>
                                                 </div>
                                             ) : (
                                                 <span className="text-red-400 italic text-xs font-bold">Record Orphaned</span>
                                             )}
                                         </td>
                                         <td className="px-6 py-4">
                                             {member?.serialNo ? (
                                                 <span className="font-mono font-black text-gray-400 text-xs">#{member.serialNo}</span>
                                             ) : <span className="text-gray-200">---</span>}
                                         </td>
                                         <td className="px-6 py-4 text-right">
                                             <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-100 text-gray-300 group-hover:text-black group-hover:border-black transition-all">
                                                 <ChevronRight size={14} />
                                             </div>
                                         </td>
                                     </tr>
                                 )
                             })}
                         </tbody>
                     </table>
                 )}
             </div>

             {selectedHistoryMember && (
                 <div className="absolute inset-y-0 right-0 w-full md:w-[500px] bg-white shadow-2xl z-30 border-l border-gray-100 animate-in slide-in-from-right duration-300 flex flex-col">
                     <div className="p-8 border-b border-gray-100 bg-white z-10 flex justify-between items-start shrink-0">
                         <div>
                             <h2 className="text-2xl font-bold">Attendance Profile</h2>
                             <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">
                                {historyMonth ? new Date(historyMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'All-Time Activity'}
                             </p>
                         </div>
                         <button onClick={() => setSelectedHistoryMember(null)} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors">
                             <X size={20} />
                         </button>
                     </div>

                     <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                         <div className="flex items-center gap-5">
                             <img src={selectedHistoryMember.member.avatarUrl} className="w-20 h-20 rounded-[24px] object-cover bg-gray-50 border-2 border-white shadow-lg" />
                             <div>
                                 <h3 className="text-2xl font-bold">{selectedHistoryMember.member.fullName}</h3>
                                 <div className="flex gap-2 mt-2">
                                     <span className="text-[10px] bg-black text-white px-2 py-1 rounded-lg font-mono font-bold tracking-widest">#{selectedHistoryMember.member.serialNo}</span>
                                     <span className="text-[10px] bg-brand-lime text-black px-2 py-1 rounded-lg font-black uppercase tracking-widest">Active Status</span>
                                 </div>
                             </div>
                         </div>

                         <div className="grid grid-cols-2 gap-4">
                             <div className="bg-brand-black text-white p-6 rounded-[28px] shadow-lg">
                                 <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Selected Logs</span>
                                 <span className="text-4xl font-black">{selectedHistoryMember.records.length}</span>
                                 <p className="text-[10px] text-brand-lime font-bold mt-1 uppercase">Valid Entries</p>
                             </div>
                             {historyMonth && (
                                <div className="bg-gray-50 p-6 rounded-[28px] border border-gray-100">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Consistency</span>
                                    <span className="text-4xl font-black text-brand-black">
                                        {Math.round((selectedHistoryMember.records.length / new Date(parseInt(historyMonth.split('-')[0]), parseInt(historyMonth.split('-')[1]), 0).getDate()) * 100)}%
                                    </span>
                                </div>
                             )}
                         </div>

                         {historyMonth && (
                            <div className="bg-gray-50/50 p-6 rounded-[32px] border border-gray-100">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <CalendarDays size={14}/> Activity Heatmap
                                </h4>
                                <div className="grid grid-cols-7 gap-3">
                                    {renderCalendarGrid()}
                                </div>
                            </div>
                         )}

                         <div className="space-y-4 pb-12">
                             <h4 className="text-xs font-black uppercase tracking-widest border-b border-gray-100 pb-2">Record Timestamps</h4>
                             <div className="space-y-3">
                                 {selectedHistoryMember.records.length === 0 ? (
                                     <p className="text-xs text-gray-400 italic">No logs for this period.</p>
                                 ) : (
                                     selectedHistoryMember.records.map(r => (
                                         <div key={r.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-[20px] text-sm group hover:bg-brand-black hover:text-white transition-all border border-transparent hover:border-brand-black">
                                             <div className="font-bold flex items-center gap-3">
                                                 <div className="w-1.5 h-1.5 rounded-full bg-brand-lime"></div>
                                                 {new Date(r.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                                             </div>
                                             <div className="font-mono bg-white group-hover:bg-white/20 px-3 py-1 rounded-full text-gray-600 group-hover:text-white font-black text-xs shadow-sm">
                                                 {r.checkInTime}
                                             </div>
                                         </div>
                                     ))
                                 )}
                             </div>
                         </div>
                     </div>
                 </div>
             )}
        </div>
      )}
    </div>
  );
};
