
import React, { useMemo, useState } from 'react';
import { Member, Transaction, AttendanceRecord } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, CartesianGrid, Legend 
} from 'recharts';
import { TrendingUp, Users, DollarSign, Calendar, AlertCircle, CheckCircle2, XCircle, Search, Filter, ChevronLeft, ChevronRight, UserCheck } from 'lucide-react';

interface ReportsProps {
  members: Member[];
  transactions: Transaction[];
  attendanceRecords: AttendanceRecord[];
}

export const Reports: React.FC<ReportsProps> = ({ members, transactions, attendanceRecords }) => {
  // Helper to format YYYY-MM in Local Time consistently
  const getLocalMonthKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const [selectedMonth, setSelectedMonth] = useState<string>(getLocalMonthKey(new Date()));
  const [detailView, setDetailView] = useState<'paid' | 'unpaid'>('unpaid');
  const [showAttendedOnly, setShowAttendedOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fixed Date Parsing: Manual split to avoid timezone-induced month shifts
  const getParsedTargetDate = (monthStr: string) => {
      const [y, m] = monthStr.split('-').map(Number);
      return new Date(y, m - 1, 1);
  };

  const handleMonthNav = (direction: 'prev' | 'next') => {
      const date = getParsedTargetDate(selectedMonth);
      date.setMonth(date.getMonth() + (direction === 'next' ? 1 : -1));
      setSelectedMonth(getLocalMonthKey(date));
  };

  // 1. Generate Last 12 Months Keys relative to the SELECTED month
  const months = useMemo(() => {
    const result = [];
    const targetDate = getParsedTargetDate(selectedMonth);
    
    for (let i = 11; i >= 0; i--) {
        const d = new Date(targetDate.getFullYear(), targetDate.getMonth() - i, 1);
        result.push(getLocalMonthKey(d));
    }
    return result;
  }, [selectedMonth]);

  // 2. Calculate Financials & Membership Stats per Month (For Charts)
  const chartData = useMemo(() => {
      return months.map(monthKey => {
          // Income calculation
          const income = transactions.reduce((sum, t) => {
              const txDate = new Date(t.date);
              if (getLocalMonthKey(txDate) === monthKey) {
                  return sum + t.amount;
              }
              return sum;
          }, 0);

          // Total members calculation (joined on or before this month)
          const totalMembersAtTime = members.filter(m => {
              const joinMonth = m.joinDate.slice(0, 7);
              return joinMonth <= monthKey;
          }).length;

          // Paid count calculation: Check if billingMonths array includes this month
          const paidMemberIds = new Set<string>();
          transactions.forEach(t => {
              if (t.billingMonths?.includes(monthKey)) {
                  paidMemberIds.add(t.memberId);
              }
          });
          
          const paidCount = paidMemberIds.size;
          const unpaidCount = Math.max(0, totalMembersAtTime - paidCount);

          return {
              monthStr: monthKey,
              monthLabel: new Date(monthKey + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
              income,
              paid: paidCount,
              unpaid: unpaidCount,
              total: totalMembersAtTime
          };
      });
  }, [months, transactions, members]);

  // 3. Detailed Stats for Selected Month
  const selectedMonthStats = useMemo(() => {
      const data = chartData.find(d => d.monthStr === selectedMonth) || { income: 0, paid: 0, unpaid: 0, total: 0 };
      const currentIndex = chartData.findIndex(cd => cd.monthStr === selectedMonth);
      const prevData = currentIndex > 0 ? chartData[currentIndex - 1] : null;

      const incomeGrowth = prevData && prevData.income > 0 
        ? ((data.income - prevData.income) / prevData.income) * 100 
        : 0;

      // Filter members eligible for this specific month (Joined on or before this month)
      const eligibleMembers = members.filter(m => m.joinDate.slice(0, 7) <= selectedMonth);
      
      // Filter members who attended this month
      const attendedMemberIds = new Set(
          attendanceRecords
              .filter(r => r.date.startsWith(selectedMonth))
              .map(r => r.memberId)
      );

      const paidMembersList = eligibleMembers.filter(m => {
           return transactions.some(t => t.memberId === m.id && t.billingMonths?.includes(selectedMonth));
      });

      const unpaidMembersList = eligibleMembers.filter(m => {
           return !transactions.some(t => t.memberId === m.id && t.billingMonths?.includes(selectedMonth));
      });

      return {
          data,
          incomeGrowth,
          paidList: paidMembersList,
          unpaidList: unpaidMembersList,
          attendedIds: attendedMemberIds
      };
  }, [selectedMonth, chartData, members, transactions, attendanceRecords]);

  // Filter the list based on search, paid/unpaid status, and attendance toggle
  const displayedList = useMemo(() => {
      let list = detailView === 'paid' ? selectedMonthStats.paidList : selectedMonthStats.unpaidList;
      
      // Apply Attendance Filter
      if (showAttendedOnly) {
          list = list.filter(m => selectedMonthStats.attendedIds.has(m.id));
      }

      // Apply Search Filter
      return list.filter(m => 
        m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (m.serialNo && m.serialNo.includes(searchTerm)) || 
        (m.phone && m.phone.includes(searchTerm))
      );
  }, [detailView, selectedMonthStats, searchTerm, showAttendedOnly]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-brand-black text-white p-4 rounded-xl shadow-xl text-xs z-50">
          <p className="font-bold mb-2 text-gray-400 border-b border-gray-700 pb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
              <div key={index} className="flex justify-between gap-4 mb-1">
                  <span style={{ color: entry.color }}>{entry.name}:</span>
                  <span className="font-mono font-bold">
                    {entry.name.includes('Income') ? '৳' : ''}{entry.value.toLocaleString()}
                  </span>
              </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="animate-in fade-in duration-500 pb-20 space-y-8">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-[60px] font-medium tracking-tight leading-none text-brand-black">Reports</h1>
                <p className="text-gray-400 font-medium ml-1">Financial & Membership Analytics</p>
            </div>
            
            {/* Improved Month Selector with Nav Arrows */}
            <div className="flex items-center gap-2">
                <div className="bg-white p-1 rounded-full shadow-soft border border-gray-100 flex items-center gap-1">
                    <button 
                        onClick={() => handleMonthNav('prev')}
                        className="p-3 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-black"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                            <Calendar size={18} />
                        </div>
                        <input 
                            type="month"
                            value={selectedMonth} 
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="bg-transparent hover:bg-gray-50 border-2 border-transparent focus:border-brand-black rounded-[20px] pl-11 pr-4 py-3 outline-none font-bold text-sm uppercase tracking-wider cursor-pointer transition-all min-w-[180px]"
                        />
                    </div>

                    <button 
                        onClick={() => handleMonthNav('next')}
                        className="p-3 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-black"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Monthly Income Card */}
            <div key={`income-${selectedMonth}`} className="bg-brand-black text-white p-8 rounded-[40px] shadow-lg relative overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-lime/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2 text-brand-lime">
                        <DollarSign size={20} /> 
                        <span className="text-xs font-bold uppercase tracking-widest">
                            Income ({new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })})
                        </span>
                    </div>
                    <div className="text-5xl font-medium tracking-tight mb-2">৳{selectedMonthStats.data.income.toLocaleString()}</div>
                    <div className={`text-sm font-bold flex items-center gap-1 ${selectedMonthStats.incomeGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {selectedMonthStats.incomeGrowth >= 0 ? '+' : ''}{selectedMonthStats.incomeGrowth.toFixed(1)}% 
                        <span className="text-gray-500 font-normal">vs prev month</span>
                    </div>
                </div>
            </div>

            {/* Paid Members Card */}
            <div key={`paid-${selectedMonth}`} className="bg-white p-8 rounded-[40px] shadow-soft border border-gray-100 animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-2 mb-4 text-gray-400">
                    <Users size={20} /> <span className="text-xs font-bold uppercase tracking-widest">Paid Members</span>
                </div>
                <div className="flex items-end gap-4">
                    <div className="text-5xl font-medium tracking-tight text-brand-black">{selectedMonthStats.data.paid}</div>
                    <div className="mb-2 text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-md">
                        Cleared
                    </div>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full mt-6 overflow-hidden">
                    <div 
                        className="bg-brand-lime h-full rounded-full transition-all duration-1000" 
                        style={{ width: `${selectedMonthStats.data.total > 0 ? (selectedMonthStats.data.paid / selectedMonthStats.data.total) * 100 : 0}%` }}
                    ></div>
                </div>
            </div>

             {/* Unpaid Members Card */}
             <div key={`unpaid-${selectedMonth}`} className="bg-white p-8 rounded-[40px] shadow-soft border border-gray-100 animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-2 mb-4 text-gray-400">
                    <AlertCircle size={20} /> <span className="text-xs font-bold uppercase tracking-widest">Unpaid / Due</span>
                </div>
                <div className="flex items-end gap-4">
                    <div className="text-5xl font-medium tracking-tight text-brand-black">{selectedMonthStats.data.unpaid}</div>
                    <div className="mb-2 text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded-md">
                        Pending
                    </div>
                </div>
                <div className="mt-6 text-xs text-gray-400 font-medium">
                    {((selectedMonthStats.data.unpaid / (selectedMonthStats.data.total || 1)) * 100).toFixed(0)}% of eligible members
                </div>
            </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Income Chart */}
            <div className="bg-white p-8 rounded-[40px] shadow-soft border border-gray-100 flex flex-col min-h-[400px]">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-bold">Income Trends</h3>
                    <div className="bg-gray-50 p-2 rounded-full text-gray-400">
                        <TrendingUp size={20} />
                    </div>
                </div>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis 
                                dataKey="monthLabel" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12, fontWeight: 'bold'}} 
                                dy={10}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12}}
                            />
                            <Tooltip cursor={{fill: '#f9fafb'}} content={<CustomTooltip />} />
                            <Bar 
                                dataKey="income" 
                                name="Income" 
                                fill="#0A0A0A" 
                                radius={[8, 8, 8, 8]} 
                                barSize={40}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Paid vs Unpaid Chart */}
            <div className="bg-white p-8 rounded-[40px] shadow-soft border border-gray-100 flex flex-col min-h-[400px]">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-bold">Payment Coverage</h3>
                    <div className="flex gap-4 text-xs font-bold">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-brand-lime"></span> Paid
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-gray-200"></span> Unpaid
                        </div>
                    </div>
                </div>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D4FF00" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#D4FF00" stopOpacity={0.1}/>
                                </linearGradient>
                                <linearGradient id="colorUnpaid" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#E5E7EB" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#E5E7EB" stopOpacity={0.1}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis 
                                dataKey="monthLabel" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12, fontWeight: 'bold'}} 
                                dy={10}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#9CA3AF', fontSize: 12}}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area 
                                type="monotone" 
                                dataKey="paid" 
                                name="Paid Members" 
                                stackId="1" 
                                stroke="#D4FF00" 
                                fill="url(#colorPaid)" 
                                strokeWidth={3}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="unpaid" 
                                name="Unpaid Members" 
                                stackId="1" 
                                stroke="#E5E7EB" 
                                fill="url(#colorUnpaid)" 
                                strokeWidth={3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* Detailed Breakdown List */}
        <div className="bg-white rounded-[40px] shadow-soft border border-gray-100 overflow-hidden flex flex-col h-[600px]">
            {/* List Header */}
            <div className="p-8 pb-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-100">
                <div>
                    <h3 className="text-2xl font-bold">Monthly Breakdown</h3>
                    <p className="text-gray-400 text-sm font-medium">Detailed roster for {new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto">
                    {/* Attendance Filter Toggle */}
                    <button 
                        onClick={() => setShowAttendedOnly(!showAttendedOnly)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${showAttendedOnly ? 'bg-brand-lime text-black shadow-[0_4px_12px_rgba(212,255,0,0.3)]' : 'bg-gray-100 text-gray-400 hover:text-black'}`}
                    >
                        <UserCheck size={16} /> 
                        {showAttendedOnly ? 'Attended Only' : 'All Eligible'}
                    </button>

                    {/* Status Toggle */}
                    <div className="bg-gray-50 p-1 rounded-full flex gap-1">
                        <button 
                            onClick={() => setDetailView('unpaid')}
                            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${detailView === 'unpaid' ? 'bg-red-500 text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
                        >
                            Unpaid
                        </button>
                        <button 
                            onClick={() => setDetailView('paid')}
                            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${detailView === 'paid' ? 'bg-brand-black text-white shadow-lg' : 'text-gray-400 hover:text-black'}`}
                        >
                            Paid
                        </button>
                    </div>

                    {/* Search */}
                    <div className="bg-gray-50 px-4 py-2 rounded-full flex items-center gap-2 border border-transparent focus-within:border-black focus-within:bg-white transition-all flex-1 md:flex-none">
                        <Search size={16} className="text-gray-400"/>
                        <input 
                            placeholder="Search list..." 
                            className="bg-transparent outline-none text-sm font-bold w-full md:w-48"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
                {displayedList.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-300">
                        <Filter size={48} className="mb-4 opacity-50"/>
                        <p className="font-medium text-center">
                            No {detailView} members found {showAttendedOnly ? 'who attended this month' : ''}.
                        </p>
                    </div>
                ) : (
                    displayedList.map(member => (
                        <div key={member.id} className="flex items-center justify-between p-4 rounded-[20px] hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group animate-in slide-in-from-bottom-2">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img src={member.avatarUrl} className="w-12 h-12 rounded-[16px] object-cover bg-gray-200" />
                                    <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${detailView === 'paid' ? 'bg-brand-lime text-black' : 'bg-red-500 text-white'}`}>
                                        {detailView === 'paid' ? <CheckCircle2 size={12}/> : <XCircle size={12}/>}
                                    </div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-bold text-base">{member.fullName}</h4>
                                        {member.serialNo && <span className="text-[10px] bg-black text-white px-1.5 py-0.5 rounded font-mono">#{member.serialNo}</span>}
                                        {selectedMonthStats.attendedIds.has(member.id) && (
                                            <span className="text-[10px] bg-brand-lime/20 text-black px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter flex items-center gap-1">
                                                <UserCheck size={10}/> Attended
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400 group-hover:text-gray-500">{member.phone}</p>
                                </div>
                            </div>
                            
                            <div className="text-right">
                                {detailView === 'paid' ? (
                                    <div className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                        Payment Cleared
                                    </div>
                                ) : (
                                    <div className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full">
                                        Payment Due
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

    </div>
  );
};
