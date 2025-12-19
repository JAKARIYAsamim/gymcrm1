
import React, { useMemo } from 'react';
import { Member, GymPackage, Transaction, AttendanceRecord } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';
import { ArrowUpRight, Search, SlidersHorizontal, Calendar, Activity, TrendingUp, Users, Database, Trash2 } from 'lucide-react';

interface DashboardProps {
  gymName: string;
  members: Member[];
  packages: GymPackage[];
  transactions: Transaction[];
  attendanceRecords: AttendanceRecord[];
  onLoadDemoData: () => void;
  onClearData: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ gymName, members, packages, transactions, attendanceRecords, onLoadDemoData, onClearData }) => {
  const activeMembers = members.filter(m => m.status === 'active').length;
  const newLeads = members.filter(m => m.status === 'pending');
  const totalRevenue = transactions.reduce((acc, curr) => acc + curr.amount, 0);

  const revenueData = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dayStr = d.toISOString().split('T')[0]; 
        const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
        const dailyTotal = transactions
            .filter(t => t.date.startsWith(dayStr))
            .reduce((sum, t) => sum + t.amount, 0);
        data.push({ name: dayLabel, value: dailyTotal });
    }
    return data;
  }, [transactions]);

  const trafficData = useMemo(() => {
    const hoursMap: Record<number, number> = {};
    const startHour = 6; 
    const endHour = 22; 
    for (let i = startHour; i <= endHour; i++) hoursMap[i] = 0;
    attendanceRecords.forEach(record => {
        const date = new Date(record.timestamp);
        const hour = date.getHours();
        if (hour >= startHour && hour <= endHour) hoursMap[hour] = (hoursMap[hour] || 0) + 1;
    });
    return Object.entries(hoursMap).map(([hour, visitors]) => {
        const h = parseInt(hour);
        const label = h > 12 ? `${h - 12}pm` : h === 12 ? '12pm' : `${h}am`;
        return { time: label, visitors };
    });
  }, [attendanceRecords]);

  const pieData = useMemo(() => {
    const distribution = packages.map(pkg => ({
        name: pkg.name,
        value: members.filter(m => m.packageId === pkg.id).length
    })).filter(d => d.value > 0);
    return distribution.length === 0 ? [{ name: 'No Data', value: 1 }] : distribution;
  }, [members, packages]);

  const COLORS = ['#D4FF00', '#0A0A0A', '#9CA3AF', '#F3F4F6'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-brand-black text-white p-3 rounded-xl shadow-xl text-xs">
          <p className="font-bold mb-1 opacity-50">{label || payload[0].name}</p>
          <p className="text-brand-lime font-mono text-lg font-bold">
            {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  const currentDate = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long' });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
          <div className="flex flex-col gap-6">
               <div className="flex items-center gap-2">
                    <div className="bg-brand-black text-white rounded-full px-6 py-3 flex items-center gap-3 shadow-xl w-fit">
                        <span className="font-medium text-sm">{gymName}</span>
                        <div className="w-px h-4 bg-gray-700"></div>
                        <div className="flex items-center gap-2 text-gray-400 text-xs font-mono">
                            <Calendar size={14} /> {currentDate}
                        </div>
                    </div>
                </div>
              <h1 className="text-[80px] leading-none font-medium tracking-tight text-brand-black uppercase">
                  WORKSPACE
              </h1>
          </div>
          
          <div className="flex flex-col items-end gap-4 pb-4">
              <div className="flex gap-2">
                  <button onClick={onLoadDemoData} className="flex items-center gap-2 px-4 py-2 bg-white text-gray-600 rounded-full text-xs font-bold hover:bg-brand-black hover:text-white transition-colors border border-gray-200 shadow-sm"><Database size={14}/> Add Demo Data</button>
                  <button onClick={onClearData} className="flex items-center gap-2 px-4 py-2 bg-white text-red-500 rounded-full text-xs font-bold hover:bg-red-500 hover:text-white transition-colors border border-gray-200 shadow-sm"><Trash2 size={14}/> Reset System</button>
              </div>
              <div className="text-right">
                  <p className="text-gray-400 font-medium">System Status</p>
                  <div className="flex items-center gap-2 justify-end">
                      <span className="w-2 h-2 bg-brand-lime rounded-full animate-pulse"></span>
                      <span className="font-bold text-sm">Operational</span>
                  </div>
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-brand-black text-white p-6 rounded-[32px] shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity text-brand-lime"><ArrowUpRight size={24} /></div>
              <p className="text-gray-400 text-sm font-medium mb-1">Total Revenue</p>
              <h3 className="text-4xl font-medium tracking-tight mb-2">৳{totalRevenue.toLocaleString()}</h3>
              <div className="inline-flex items-center gap-1 bg-white/10 px-2 py-1 rounded-full text-[10px] font-bold text-brand-lime">Lifetime</div>
          </div>
          <div className="bg-white p-6 rounded-[32px] shadow-soft border border-transparent hover:border-gray-100 transition-colors">
              <div className="flex justify-between items-start mb-2"><p className="text-gray-400 text-sm font-medium">Active Members</p><Users size={20} className="text-gray-300" /></div>
              <h3 className="text-4xl font-medium tracking-tight text-brand-black">{activeMembers}</h3>
              <div className="w-full bg-gray-100 h-1.5 rounded-full mt-4 overflow-hidden">
                  <div className="bg-brand-black h-full rounded-full" style={{width: members.length > 0 ? `${(activeMembers/members.length)*100}%` : '0%'}}></div>
              </div>
          </div>
          <div className="bg-white p-6 rounded-[32px] shadow-soft border border-transparent hover:border-gray-100 transition-colors">
              <div className="flex justify-between items-start mb-2"><p className="text-gray-400 text-sm font-medium">Retention Rate</p><Activity size={20} className="text-gray-300" /></div>
              <h3 className="text-4xl font-medium tracking-tight text-brand-black">{members.length > 0 ? Math.round((activeMembers / members.length) * 100) : 0}<span className="text-xl text-gray-400">%</span></h3>
              <p className="text-xs text-green-600 mt-2 font-bold flex items-center gap-1"><TrendingUp size={12}/> Current Status</p>
          </div>
           <div className="bg-white p-6 rounded-[32px] shadow-soft border border-transparent hover:border-gray-100 transition-colors">
              <div className="flex justify-between items-start mb-2"><p className="text-gray-400 text-sm font-medium">Gym Capacity</p><div className={`w-3 h-3 rounded-full ${activeMembers > 100 ? 'bg-red-500' : 'bg-green-500'}`}></div></div>
              <h3 className="text-4xl font-medium tracking-tight text-brand-black">{Math.min(100, Math.round((activeMembers / 150) * 100))}<span className="text-xl text-gray-400">%</span></h3>
              <p className="text-xs text-gray-400 mt-2">Based on 150 Max</p>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[400px]">
          <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-soft flex flex-col relative overflow-hidden">
               <div className="flex justify-between items-center mb-6 z-10">
                   <h3 className="text-2xl font-bold">Financial Performance</h3>
                   <div className="bg-gray-50 rounded-full px-4 py-2 text-xs font-bold text-gray-500">Last 7 Days</div>
               </div>
               <div className="flex-1 w-full min-h-0 z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData}>
                            <defs><linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#D4FF00" stopOpacity={0.4}/><stop offset="95%" stopColor="#D4FF00" stopOpacity={0}/></linearGradient></defs>
                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#000', strokeWidth: 1, strokeDasharray: '4 4' }} />
                            <Area type="monotone" dataKey="value" stroke="#D4FF00" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                    </ResponsiveContainer>
               </div>
               <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none"></div>
          </div>
          <div className="lg:col-span-4 bg-brand-black text-white p-8 rounded-[40px] shadow-lg flex flex-col">
              <h3 className="text-xl font-bold mb-4">Memberships</h3>
              <div className="flex-1 min-h-0 relative">
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                              {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                          <span className="text-3xl font-bold block">{activeMembers}</span>
                          <span className="text-xs text-gray-500 uppercase tracking-widest">Active</span>
                      </div>
                  </div>
              </div>
              <div className="flex justify-center flex-wrap gap-4 mt-4">
                  {pieData.slice(0, 3).map((entry, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs text-gray-400">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>{entry.name}
                      </div>
                  ))}
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="bg-white p-8 rounded-[40px] shadow-soft flex flex-col gap-6">
                <div className="flex justify-between items-center"><h3 className="text-2xl font-bold flex items-center gap-3">New Leads <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full">{newLeads.length}</span></h3><div className="flex gap-2"><button className="p-3 bg-gray-50 rounded-full hover:bg-black hover:text-white transition-colors"><Search size={16}/></button></div></div>
                <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
                    {newLeads.length === 0 && <div className="w-full py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-3xl">No pending leads available</div>}
                    {newLeads.map((lead) => (
                        <div key={lead.id} className="min-w-[240px] bg-gray-50 p-5 rounded-[24px] flex flex-col gap-3 group hover:bg-brand-black hover:text-white transition-all cursor-pointer">
                             <div className="flex justify-between items-start"><img src={lead.avatarUrl} className="w-12 h-12 rounded-full object-cover border-2 border-white group-hover:border-gray-700" /><div className="bg-white text-black p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><ArrowUpRight size={14} /></div></div>
                             <div><h4 className="font-bold">{lead.fullName}</h4><p className="text-xs text-gray-400 group-hover:text-gray-500">{lead.email}</p></div>
                             <div className="mt-auto pt-2"><span className="text-[10px] font-bold uppercase tracking-wider bg-white px-2 py-1 rounded-md text-black">Pending</span></div>
                        </div>
                    ))}
                </div>
           </div>
           <div className="bg-white p-8 rounded-[40px] shadow-soft flex flex-col">
               <div className="flex justify-between items-center mb-6"><h3 className="text-2xl font-bold">Gym Traffic</h3><div className="flex items-center gap-2 text-xs font-bold text-gray-400"><div className="w-2 h-2 bg-brand-lime rounded-full"></div> Total Check-ins</div></div>
               <div className="flex-1 min-h-[200px]">
                   <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={trafficData}>
                           <Tooltip cursor={{fill: '#f3f4f6'}} content={<CustomTooltip />} />
                           <Bar dataKey="visitors" radius={[4, 4, 4, 4]}>{trafficData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.visitors > 5 ? '#0A0A0A' : '#E5E7EB'} />)}</Bar>
                       </BarChart>
                   </ResponsiveContainer>
               </div>
           </div>
      </div>
    </div>
  );
};
