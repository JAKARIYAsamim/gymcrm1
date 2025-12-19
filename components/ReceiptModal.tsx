
import React, { useState } from 'react';
import { Transaction, GymSettings } from '../types';
import { Printer, CheckCircle2, Mail, Loader2, Send, Zap } from 'lucide-react';

interface ReceiptModalProps {
  transaction: Transaction | null;
  memberEmail?: string;
  onClose: () => void;
  settings: GymSettings;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ transaction, memberEmail, onClose, settings }) => {
  const [isSending, setIsSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  if (!transaction) return null;

  const formattedBillingMonths = transaction.billingMonths && transaction.billingMonths.length > 0
    ? transaction.billingMonths.map(m => new Date(m + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })).join(', ')
    : null;

  const handleSendEmail = () => {
    if (!memberEmail) {
        alert("No email address found for this member.");
        return;
    }

    setIsSending(true);
    const subject = `Payment Receipt from ${settings.gymName}: ${transaction.id}`;
    const body = `
Dear ${transaction.memberName},

Thank you for your payment. Here is your receipt from ${settings.gymName}.

Receipt ID: ${transaction.id}
Date: ${new Date(transaction.date).toLocaleDateString()}
Amount Paid: ৳${transaction.amount.toLocaleString()}
Billing Period: ${formattedBillingMonths || 'N/A'}

Regards,
${settings.gymName} Management
    `.trim();

    window.location.href = `mailto:${memberEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setTimeout(() => {
        setIsSending(false);
        setEmailSent(true);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-200/50 backdrop-blur-xl p-4 animate-in fade-in duration-300">
      <div className="relative w-full max-w-[400px] perspective-1000">
        
        <div className="bg-white rounded-[32px] overflow-hidden shadow-2xl transform transition-all ring-1 ring-black/5">
          
          <div className="bg-brand-black p-6 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-brand-lime rounded-full blur-3xl opacity-20 translate-x-1/2 -translate-y-1/2"></div>
             
             <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3">
                  {settings.gymLogo ? (
                    <img src={settings.gymLogo} className="w-10 h-10 object-contain" />
                  ) : (
                    <div className="w-10 h-10 bg-white/10 p-2 rounded-lg flex items-center justify-center backdrop-blur-md">
                      <Zap size={18} className="text-brand-lime" />
                    </div>
                  )}
                  <div className="flex flex-col">
                      <span className="font-black uppercase tracking-tighter text-sm">{settings.gymName}</span>
                      <span className="font-mono text-[8px] text-gray-500 tracking-widest uppercase">ID: {transaction.id.slice(-8).toUpperCase()}</span>
                  </div>
                </div>
                <div className="bg-white/10 p-2 rounded-full backdrop-blur-md">
                    <CheckCircle2 size={20} className="text-brand-lime" />
                </div>
             </div>

             <div className="text-center py-4">
                 <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                    ৳{transaction.amount.toLocaleString()}
                 </h1>
                 <p className="text-xs font-medium text-brand-lime mt-1 uppercase tracking-widest">Payment Successful</p>
             </div>
          </div>

          <div className="p-6 relative">
              <div className="absolute top-0 left-0 w-full flex justify-between -mt-3">
                  <div className="w-6 h-6 bg-gray-200/50 rounded-full -ml-3"></div>
                  {Array.from({length: 15}).map((_, i) => (
                      <div key={i} className="w-2 h-0.5 bg-gray-200 rounded-full self-center"></div>
                  ))}
                  <div className="w-6 h-6 bg-gray-200/50 rounded-full -mr-3"></div>
              </div>

              <div className="space-y-4 mt-4">
                  <div className="flex justify-between items-center pb-4 border-b border-dashed border-gray-100">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Member</span>
                      <span className="font-bold text-black">{transaction.memberName}</span>
                  </div>
                  
                  {formattedBillingMonths && (
                      <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">Billing Period</span>
                          <span className="font-mono text-xs font-bold text-black bg-gray-50 px-2 py-1 rounded text-right max-w-[180px] leading-relaxed">
                              {formattedBillingMonths}
                          </span>
                      </div>
                  )}

                  <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date Paid</span>
                      <span className="font-mono text-xs font-bold text-black">{new Date(transaction.date).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4 mt-2 space-y-2">
                      <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-gray-400 uppercase">Subtotal</span>
                          <span className="font-bold text-sm">৳{(transaction.originalAmount || transaction.amount).toLocaleString()}</span>
                      </div>
                      {transaction.discount ? (
                          <div className="flex justify-between items-center text-red-500">
                              <span className="text-xs font-bold uppercase">Discount</span>
                              <span className="font-bold text-sm">-৳{transaction.discount.toLocaleString()}</span>
                          </div>
                      ) : null}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                          <span className="text-xs font-black text-black uppercase">Total Paid</span>
                          <span className="font-black text-base">৳{transaction.amount.toLocaleString()}</span>
                      </div>
                  </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                  {memberEmail && (
                      <button 
                        onClick={handleSendEmail}
                        disabled={isSending || emailSent}
                        className={`w-full py-3 rounded-xl font-bold text-xs uppercase transition-all flex items-center justify-center gap-2 ${
                            emailSent 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-brand-lime text-black hover:bg-lime-400'
                        }`}
                      >
                          {isSending ? (
                              <><Loader2 size={14} className="animate-spin"/> Opening Mail App...</>
                          ) : emailSent ? (
                              <><CheckCircle2 size={14}/> Email Draft Opened</>
                          ) : (
                              <><Mail size={14}/> Email Receipt</>
                          )}
                      </button>
                  )}

                  <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 rounded-xl font-bold text-xs uppercase bg-gray-100 hover:bg-gray-200 transition-colors">Close</button>
                    <button onClick={() => window.print()} className="flex-1 py-3 rounded-xl font-bold text-xs uppercase bg-brand-black text-white hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                        <Printer size={14}/> Print
                    </button>
                  </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};
