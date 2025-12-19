
import React, { useState, useEffect, useMemo } from 'react';
import { Member, GymPackage, Transaction, GymSettings } from '../types';
import { CreditCard, History, FileText, Check, Wallet, Search, User, Zap, Smartphone, Calendar, Percent, X, Filter } from 'lucide-react';
import { ReceiptModal } from './ReceiptModal';

interface BillingProps {
  members: Member[];
  packages: GymPackage[];
  transactions: Transaction[];
  settings: GymSettings;
  onAddTransaction: (tx: Transaction) => void;
}

export const Billing: React.FC<BillingProps> = ({ members, packages, transactions, settings, onAddTransaction }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [amount, setAmount] = useState<number>(0); 
  const [discount, setDiscount] = useState<number>(0);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [viewReceipt, setViewReceipt] = useState<Transaction | null>(null);
  const [historyFilter, setHistoryFilter] = useState('');

  const getLocalMonthKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const availableMonths = useMemo(() => {
    const months = [];
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    for (let i = 0; i < 13; i++) {
        const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
        months.push({
            id: getLocalMonthKey(d),
            label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        });
    }
    return months;
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!historyFilter.trim()) return transactions;
    const search = historyFilter.toLowerCase().trim();
    return transactions.filter(tx => {
      const member = members.find(m => m.id === tx.memberId);
      return (
        tx.memberName.toLowerCase().includes(search) ||
        tx.id.toLowerCase().includes(search) ||
        (member?.serialNo && member.serialNo.toLowerCase().includes(search)) ||
        (member?.phone && member.phone.includes(search))
      );
    });
  }, [transactions, historyFilter, members]);

  useEffect(() => {
      if (!searchQuery) {
          setSelectedMember(null);
          setAmount(0);
          setDiscount(0);
          setSelectedMonths([getLocalMonthKey(new Date())]);
          return;
      }
      const member = members.find(m => (m.serialNo === searchQuery) || (m.phone === searchQuery));
      if (member) {
          setSelectedMember(member);
          const pkg = packages.find(p => p.id === member.packageId);
          if (pkg) setAmount(pkg.price);
      } else {
          setSelectedMember(null);
          setAmount(0);
      }
  }, [searchQuery, members, packages]);

  useEffect(() => {
      if (selectedMember && selectedMonths.length > 0) {
          const pkg = packages.find(p => p.id === selectedMember.packageId);
          if (pkg) setAmount(pkg.price * selectedMonths.length);
      }
  }, [selectedMonths, selectedMember, packages]);

  const toggleMonth = (monthId: string) => {
      setSelectedMonths(prev => 
        prev.includes(monthId) ? prev.filter(m => m !== monthId) : [...prev, monthId].sort()
      );
  };

  const totalDue = Math.max(0, amount - discount);

  const processPayment = () => {
    if (!selectedMember) return;
    const newTx: Transaction = {
        id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        memberId: selectedMember.id,
        memberName: selectedMember.fullName,
        amount: totalDue,
        originalAmount: amount,
        discount: discount,
        billingMonths: selectedMonths,
        date: new Date().toISOString(),
        type: 'membership',
        status: 'paid'
    };
    onAddTransaction(newTx);
    setViewReceipt(newTx);
    setSearchQuery('');
    setSelectedMember(null);
    setAmount(0);
    setDiscount(0);
    setSelectedMonths([getLocalMonthKey(new Date())]);
  };

  return (
    <div className="h-[calc(100vh-6rem)] grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500 pb-4">
      <div className="bg-white rounded-[40px] shadow-soft flex flex-col relative overflow-hidden h-full border border-gray-100">
         <div className="absolute top-0 right-0 w-64 h-64 bg-brand-lime/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
         <div className="flex-1 overflow-y-auto custom-scrollbar p-8 relative z-10">
            <div className="space-y-6">
                <div>
                    <h2 className="text-4xl font-medium tracking-tight mb-2">POS Terminal</h2>
                    <p className="text-gray-400">Processing for <span className="font-bold text-black">{settings.gymName}</span></p>
                </div>
                <div>
                    <div className="relative group">
                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-black transition-colors">
                            <Search size={24} />
                        </div>
                        <input 
                            autoFocus
                            type="text"
                            placeholder="Enter ID or Mobile Number..." 
                            className="w-full bg-gray-50 hover:bg-gray-100 focus:bg-white focus:ring-4 ring-brand-lime/20 transition-all p-6 pl-16 rounded-[24px] outline-none font-bold text-xl placeholder:font-medium placeholder:text-gray-300"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"><X size={20}/></button>}
                    </div>
                </div>
                <div className="min-h-[120px]">
                    {selectedMember ? (
                        <div className="bg-brand-black text-white p-6 rounded-[32px] flex items-center gap-6 animate-in slide-in-from-bottom-4 shadow-xl">
                            <img src={selectedMember.avatarUrl} alt={selectedMember.fullName} className="w-20 h-20 rounded-[20px] object-cover border-2 border-brand-lime" />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-xl font-bold truncate">{selectedMember.fullName}</h3>
                                    {selectedMember.serialNo && (
                                        <button onClick={() => setHistoryFilter(selectedMember.serialNo || '')} className="bg-brand-lime text-black text-[10px] font-bold px-2 py-0.5 rounded-md font-mono hover:scale-105 transition-transform">#{selectedMember.serialNo}</button>
                                    )}
                                </div>
                                <div className="flex flex-col gap-1 text-sm text-gray-400">
                                    <span className="flex items-center gap-2"><Smartphone size={14}/> {selectedMember.phone}</span>
                                    <span className="flex items-center gap-2"><Zap size={14} className="text-brand-lime"/> {packages.find(p => p.id === selectedMember.packageId)?.name} Plan</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-gray-300 p-6 min-h-[120px]">
                            <User size={32} className="mb-2 opacity-50"/><p className="font-medium text-sm">Member details will appear here</p>
                        </div>
                    )}
                </div>
                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-4">Select Billing Months <span className="bg-gray-100 text-black px-2 py-0.5 rounded-full">{selectedMonths.length}</span></label>
                        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar hide-scrollbar">
                            {availableMonths.map((m) => {
                                const isSelected = selectedMonths.includes(m.id);
                                return (
                                    <button key={m.id} onClick={() => toggleMonth(m.id)} className={`shrink-0 px-4 py-3 rounded-2xl text-sm font-bold transition-all border-2 ${isSelected ? 'bg-brand-lime border-brand-lime text-black shadow-[0_4px_12px_rgba(212,255,0,0.3)]' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-white hover:border-gray-200'}`}>{m.label}</button>
                                )
                            })}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-4">Subtotal</label>
                            <div className="relative">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xl">৳</span>
                                <input type="number" className="w-full bg-gray-50 hover:bg-gray-100 transition-colors p-5 pl-12 rounded-[24px] outline-none font-bold text-lg" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                            </div>
                        </div>
                        <div className="col-span-2 md:col-span-1">
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-4">Discount</label>
                            <div className="relative">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xl">৳</span>
                                <input type="number" placeholder="0" className="w-full bg-gray-50 hover:bg-gray-100 transition-colors p-5 pl-12 rounded-[24px] outline-none font-bold text-lg text-red-500 placeholder:text-gray-300" value={discount || ''} onChange={(e) => setDiscount(Number(e.target.value))} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
         </div>
         <div className="p-8 pt-4 bg-white border-t border-gray-50 z-20">
            <div className="bg-gray-50 rounded-[32px] p-6 flex justify-between items-center border border-gray-100 mb-4">
                 <div className="flex items-center gap-3">
                     <div className="bg-white p-3 rounded-full shadow-sm"><Wallet className="text-brand-black" size={20} /></div>
                     <div className="flex flex-col"><span className="text-gray-500 font-medium text-xs uppercase tracking-wider">Total Due</span>{discount > 0 && <span className="text-[10px] text-red-500 font-bold">Discount applied</span>}</div>
                 </div>
                 <div className="text-4xl font-black tracking-tight truncate">৳{totalDue.toLocaleString()}</div>
            </div>
            <button onClick={processPayment} disabled={!selectedMember || amount <= 0} className="w-full bg-brand-lime text-black py-5 rounded-[32px] font-bold text-xl shadow-glow-lime hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 disabled:shadow-none transition-all flex items-center justify-center gap-3 active:scale-95">Confirm Payment <CreditCard size={24} /></button>
         </div>
      </div>
      <div className="bg-white rounded-[40px] p-8 shadow-soft flex flex-col h-full overflow-hidden border border-gray-100">
        <div className="flex flex-col gap-5 mb-8 shrink-0">
            <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Transaction History</h2><div className="bg-gray-100 p-2 rounded-full"><History size={20} /></div></div>
            <div className="relative group"><div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-black transition-colors"><Filter size={18} /></div><input type="text" placeholder="Filter by name, ID or Serial..." className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-black focus:bg-white rounded-2xl py-3 pl-11 pr-10 text-sm font-bold outline-none transition-all placeholder:font-medium placeholder:text-gray-300" value={historyFilter} onChange={(e) => setHistoryFilter(e.target.value)} />{historyFilter && <button onClick={() => setHistoryFilter('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"><X size={16} /></button>}</div>
        </div>
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
            {filteredTransactions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 animate-in fade-in"><Search size={48} className="mb-4 opacity-10" /><p className="font-medium">No transactions found.</p>{historyFilter && <button onClick={() => setHistoryFilter('')} className="text-xs text-brand-black font-bold mt-2 underline">Clear filter</button>}</div>
            ) : (
                filteredTransactions.map(tx => {
                    const member = members.find(m => m.id === tx.memberId);
                    return (
                        <div key={tx.id} className="group flex items-center justify-between p-5 bg-gray-50 rounded-[24px] hover:bg-brand-black hover:text-white hover:shadow-lg transition-all border border-transparent hover:border-brand-black cursor-default animate-in fade-in slide-in-from-right-2">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm text-brand-lime shrink-0"><Check size={20} strokeWidth={4} /></div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2"><h4 className="font-bold text-base truncate">{tx.memberName}</h4>{member?.serialNo && <span className="text-[10px] font-mono font-bold bg-white/10 group-hover:bg-white/20 px-1.5 rounded text-gray-400 group-hover:text-brand-lime">#{member.serialNo}</span>}</div>
                                    <div className="flex flex-wrap gap-2 mt-1"><p className="text-xs text-gray-400 group-hover:text-gray-500 font-medium">{new Date(tx.date).toLocaleDateString()}</p>{tx.billingMonths && tx.billingMonths.length > 0 && <span className="text-[10px] bg-white group-hover:bg-white/20 px-1.5 rounded text-gray-500 group-hover:text-gray-300 font-mono self-center truncate max-w-[100px]">{tx.billingMonths.length} Months</span>}</div>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0"><span className="font-bold text-lg">৳{tx.amount.toLocaleString()}</span><button onClick={() => setViewReceipt(tx)} className="text-xs font-bold text-gray-400 hover:text-black group-hover:text-black flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm transition-colors"><FileText size={12} /> Receipt</button></div>
                        </div>
                    );
                })
            )}
        </div>
      </div>
      {viewReceipt && (
          <ReceiptModal 
            transaction={viewReceipt} 
            memberEmail={members.find(m => m.id === viewReceipt.memberId)?.email}
            settings={settings}
            onClose={() => setViewReceipt(null)} 
          />
      )}
    </div>
  );
};
