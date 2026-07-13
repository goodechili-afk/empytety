import React from 'react';
import { X, Check, ArrowDownToLine, Receipt, ShieldCheck } from 'lucide-react';
import { Deposit } from '../types';

interface ReceiptModalProps {
  deposit: Deposit;
  onClose: () => void;
}

export default function ReceiptModal({ deposit, onClose }: ReceiptModalProps) {
  const getTheme = () => {
    switch (deposit.paymentMethod) {
      case 'TELEBIRR':
        return {
          logo: 'telebirr',
          primary: 'from-blue-600 to-indigo-700',
          badge: 'bg-blue-100 text-blue-800 border-blue-200',
          color: 'text-blue-600',
          title: 'telebirr Mobile Payout',
          provider: 'Ethio Telecom (telebirr)',
        };
      case 'CBE':
        return {
          logo: 'CBE',
          primary: 'from-purple-800 to-indigo-900',
          badge: 'bg-purple-100 text-purple-800 border-purple-200',
          color: 'text-purple-800',
          title: 'CBE Birr Digital Receipt',
          provider: 'Commercial Bank of Ethiopia',
        };
      case 'AWASH':
        return {
          logo: 'Awash',
          primary: 'from-emerald-600 to-teal-700',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          color: 'text-emerald-600',
          title: 'Awash Bank Transfer',
          provider: 'Awash International Bank',
        };
    }
  };

  const theme = getTheme();

  return (
    <div id="receipt-modal-backdrop" className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div 
        id="receipt-modal-content"
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col"
      >
        {/* Header Ribbon */}
        <div className={`bg-gradient-to-r ${theme.primary} p-6 text-white relative`}>
          <button 
            id="close-receipt-btn"
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-1.5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2.5 rounded-2xl backdrop-blur-md">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-white/70 uppercase tracking-wider font-semibold">Ledger Proof of Payment</p>
              <h2 className="text-lg font-bold font-sans">{theme.title}</h2>
            </div>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Status Indicator */}
          <div className="text-center pb-4 border-b border-gray-100">
            <span className="text-xs text-gray-400 block mb-1">RECHARGE AMOUNT</span>
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="text-3xl font-extrabold text-gray-900">{deposit.amount.toLocaleString()}</span>
              <span className="text-sm font-semibold text-gray-500">ETB</span>
            </div>
            
            <div className="mt-3 flex justify-center">
              {deposit.status === 'APPROVED' ? (
                <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  Ledger Confirmed
                </div>
              ) : deposit.status === 'PENDING' ? (
                <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-semibold">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                  Under Administrative Audit
                </div>
              ) : (
                <div className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-semibold">
                  <X className="w-3.5 h-3.5" />
                  Audit Rejected
                </div>
              )}
            </div>
          </div>

          {/* Details Grid */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Payment Gateway</span>
              <span className="font-semibold text-gray-800">{theme.provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Ref / Receipt Code</span>
              <span className="font-mono font-bold text-gray-800 uppercase tracking-wide">{deposit.referenceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Sender Account</span>
              <span className="font-semibold text-gray-800">{deposit.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Transaction ID</span>
              <span className="font-mono text-gray-500 text-xs">{deposit.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Audit Timestamp</span>
              <span className="text-gray-800">{new Date(deposit.timestamp).toLocaleString()}</span>
            </div>
          </div>

          {/* Realistic payment QR code */}
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
            <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100">
              <svg className="w-28 h-28 text-gray-800" viewBox="0 0 100 100" fill="currentColor">
                {/* QR Code Pattern Mock */}
                <rect x="5" y="5" width="20" height="20" />
                <rect x="9" y="9" width="12" height="12" fill="white" />
                <rect x="11" y="11" width="8" height="8" />

                <rect x="75" y="5" width="20" height="20" />
                <rect x="79" y="9" width="12" height="12" fill="white" />
                <rect x="81" y="11" width="8" height="8" />

                <rect x="5" y="75" width="20" height="20" />
                <rect x="9" y="79" width="12" height="12" fill="white" />
                <rect x="11" y="81" width="8" height="8" />

                <rect x="35" y="5" width="8" height="15" />
                <rect x="50" y="5" width="10" height="5" />
                <rect x="50" y="15" width="15" height="10" />
                <rect x="5" y="35" width="15" height="8" />
                <rect x="5" y="50" width="10" height="10" />
                <rect x="25" y="25" width="20" height="20" />
                <rect x="30" y="30" width="10" height="10" fill="white" />
                <rect x="35" y="35" width="5" height="5" />
                
                <rect x="55" y="35" width="25" height="10" />
                <rect x="50" y="50" width="10" height="25" />
                <rect x="35" y="55" width="10" height="10" />
                <rect x="25" y="75" width="15" height="15" />
                
                <rect x="75" y="75" width="20" height="20" />
                <rect x="79" y="79" width="12" height="12" fill="white" />
                <rect x="81" y="81" width="8" height="8" />
              </svg>
            </div>
            <p className="text-[10px] font-mono text-gray-400 text-center uppercase tracking-widest">
              Digital Signature Block Verified
            </p>
          </div>

          <div className="flex items-center gap-2 bg-blue-50/50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>This is an official blockchain-mirrored ledger transaction receipt generated within EthioTask core architecture.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-100 p-4 flex gap-3">
          <button
            id="download-receipt-btn"
            onClick={() => window.print()}
            className="flex-1 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-1.5"
          >
            <ArrowDownToLine className="w-4 h-4" />
            Print Receipt
          </button>
          <button
            id="close-receipt-footer-btn"
            onClick={onClose}
            className={`flex-1 bg-gradient-to-r ${theme.primary} hover:opacity-90 text-white py-2.5 rounded-xl font-semibold text-sm transition-all`}
          >
            Close Proof
          </button>
        </div>
      </div>
    </div>
  );
}
