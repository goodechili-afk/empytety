import React, { useState } from 'react';
import {
  Users,
  TrendingUp,
  CreditCard,
  History,
  Lock,
  Unlock,
  Sliders,
  Check,
  X,
  Search,
  CheckCircle,
  FileText,
  DollarSign,
  AlertCircle,
  Shield,
  HelpCircle,
  Activity,
  UserPlus
} from 'lucide-react';
import {
  User,
  Wallet,
  Transaction,
  Deposit,
  Withdrawal,
  AuditLog,
  PaymentMethod
} from '../types';

interface AdminPanelProps {
  stats: {
    totalUsers: number;
    totalDeposited: number;
    totalWithdrawn: number;
    totalCommissionDistributed: number;
    totalReferralBonuses: number;
    pendingDeposits: number;
    pendingWithdrawals: number;
  };
  users: User[];
  wallets: Record<string, Wallet>;
  transactions: Transaction[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  auditLogs: AuditLog[];
  onApproveDeposit: (id: string) => void;
  onRejectDeposit: (id: string) => void;
  onApproveWithdrawal: (id: string) => void;
  onRejectWithdrawal: (id: string) => void;
  onAdjustBalance: (userId: string, amount: number, action: 'CREDIT' | 'DEBIT', reason: string) => void;
  onToggleUserStatus: (userId: string) => void;
}

export default function AdminPanel({
  stats,
  users,
  wallets,
  transactions,
  deposits,
  withdrawals,
  auditLogs,
  onApproveDeposit,
  onRejectDeposit,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onAdjustBalance,
  onToggleUserStatus,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DEPOSITS' | 'WITHDRAWALS' | 'USERS' | 'HISTORY_LOGS' | 'AUDIT'>('OVERVIEW');
  const [userSearch, setUserSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  // Modals / Dropdowns for manual adjustments
  const [adjustingUserId, setAdjustingUserId] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustAction, setAdjustAction] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [adjustReason, setAdjustReason] = useState('');

  // Filtering lists
  const filteredUsers = users.filter(u => 
    u.phone.includes(userSearch) || u.referralCode.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredHistory = transactions.filter(t => 
    t.phone.includes(historySearch) || 
    t.description.toLowerCase().includes(historySearch.toLowerCase()) ||
    t.id.toLowerCase().includes(historySearch.toLowerCase()) ||
    t.type.toLowerCase().includes(historySearch.toLowerCase())
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingUserId || !adjustAmount || isNaN(parseFloat(adjustAmount))) return;
    onAdjustBalance(adjustingUserId, parseFloat(adjustAmount), adjustAction, adjustReason);
    setAdjustingUserId(null);
    setAdjustAmount('');
    setAdjustReason('');
  };

  return (
    <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl p-6 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-black p-2.5 rounded-2xl text-white">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">History Guard 4.0</span>
            <h1 className="text-xl font-extrabold tracking-tight font-sans text-slate-900">Administrative Command Centre</h1>
          </div>
        </div>

        {/* Audit Status indicator */}
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-mono font-bold">
          <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-600" />
          <span>REAL-TIME AUDIT ACTIVE</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1.5 overflow-x-auto py-4 shrink-0 no-scrollbar">
        {[
          { id: 'OVERVIEW', label: 'Financial System Overview', icon: TrendingUp },
          { id: 'DEPOSITS', label: 'Recharge Audits', count: stats.pendingDeposits, icon: DollarSign },
          { id: 'WITHDRAWALS', label: 'Payout Requests', count: stats.pendingWithdrawals, icon: CreditCard },
          { id: 'USERS', label: 'User Directory', icon: Users },
          { id: 'HISTORY_LOGS', label: 'Transaction History', icon: History },
          { id: 'AUDIT', label: 'Cybersecurity Logs', icon: FileText }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              id={`admin-tab-${tab.id.toLowerCase()}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-black text-white border-black font-bold shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-black hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                  isActive ? 'bg-white text-black font-extrabold' : 'bg-red-50 text-red-600 border border-red-100'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Content Workspace */}
      <div className="flex-1 overflow-y-auto pr-1">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Quick Statistics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm">
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">TOTAL USER BASE</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalUsers}</p>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">Verified Ethiopian GSMs</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm">
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">GROSS RECHARGED</span>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.totalDeposited.toLocaleString()} <span className="text-xs">ETB</span></p>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">CBE, Telebirr & Awash</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm">
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">GROSS PAYOUTS</span>
                <p className="text-2xl font-extrabold text-rose-600 mt-1">{stats.totalWithdrawn.toLocaleString()} <span className="text-xs">ETB</span></p>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">Processed Payouts</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm">
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-medium">TASK COMMISSION PAID</span>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalCommissionDistributed.toLocaleString()} <span className="text-xs">ETB</span></p>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">L1/L2/L3 Commission Included</span>
              </div>
            </div>

            {/* Custom SVG Ledger Revenue Chart */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">Cash Flow Balance History Sheet</h3>
              
              <div className="h-64 flex items-end justify-between gap-6 px-4 pt-4 relative border-b border-l border-slate-200">
                {/* Background Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5">
                  <div className="border-t border-slate-900 w-full" />
                  <div className="border-t border-slate-900 w-full" />
                  <div className="border-t border-slate-900 w-full" />
                  <div className="border-t border-slate-900 w-full" />
                </div>

                {/* Simulated Chart Bars */}
                <div className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-emerald-600 hover:bg-emerald-500 rounded-t-lg transition-all" 
                    style={{ height: `${Math.max(10, Math.min(100, (stats.totalDeposited / (stats.totalDeposited + stats.totalWithdrawn + 1000)) * 100))}%` }} 
                  />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Deposits</span>
                </div>

                <div className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-rose-600 hover:bg-rose-500 rounded-t-lg transition-all" 
                    style={{ height: `${Math.max(10, Math.min(100, (stats.totalWithdrawn / (stats.totalDeposited + stats.totalWithdrawn + 1000)) * 100))}%` }} 
                  />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Payouts</span>
                </div>

                <div className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-slate-800 hover:bg-slate-700 rounded-t-lg transition-all" 
                    style={{ height: `${Math.max(10, Math.min(100, (stats.totalCommissionDistributed / (stats.totalDeposited + 1000)) * 100))}%` }} 
                  />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Commissions</span>
                </div>

                <div className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-slate-400 hover:bg-slate-550 rounded-t-lg transition-all" 
                    style={{ height: `${Math.max(10, Math.min(100, (stats.totalReferralBonuses / (stats.totalDeposited + 1000)) * 100))}%` }} 
                  />
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Referral Network</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 mt-4">
                <span>Total Active Deposits: {stats.totalDeposited.toLocaleString()} ETB</span>
                <span className="text-slate-600 font-mono">History Health Index: 100.00% Sync</span>
              </div>
            </div>

            {/* Network Safety Info */}
            <div className="bg-amber-50/50 border border-amber-200 text-amber-850 rounded-2xl p-4 flex gap-3 text-xs">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold uppercase tracking-wider text-amber-900">Compliance Enforcement</p>
                <p className="mt-1 text-slate-600">
                  Every user interaction—recharges, task rewards, payouts, and VIP upgrades—triggers an un-falsifiable blockchain-style history entry. Direct history manipulation is forbidden. Please audit CBE and telebirr references carefully before approval.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DEPOSITS APPROVALS */}
        {activeTab === 'DEPOSITS' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Recharge Requests Ledger Audit</h3>
            
            {deposits.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-slate-550 shadow-sm">
                <CheckCircle className="w-12 h-12 text-emerald-600/30 mx-auto mb-3" />
                <p>No deposit requests logged in system ledger.</p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-800">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase text-[10px] tracking-wider font-mono">
                    <tr>
                      <th className="p-4">Timestamp</th>
                      <th className="p-4">User Phone</th>
                      <th className="p-4">Gateway</th>
                      <th className="p-4">Reference ID</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ledger Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {deposits.map((dep) => (
                      <tr id={`deposit-row-${dep.id}`} key={dep.id} className="hover:bg-slate-50/50">
                        <td className="p-4 text-slate-500">{new Date(dep.timestamp).toLocaleString()}</td>
                        <td className="p-4 font-semibold text-slate-900">{dep.phone}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            dep.paymentMethod === 'TELEBIRR' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            dep.paymentMethod === 'CBE' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                            'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          }`}>
                            {dep.paymentMethod}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold tracking-wider text-slate-900 uppercase">{dep.referenceNumber}</td>
                        <td className="p-4 font-bold text-slate-900">{dep.amount.toLocaleString()} ETB</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            dep.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            dep.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse' :
                            'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {dep.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {dep.status === 'PENDING' ? (
                            <div className="flex justify-end gap-1.5">
                              <button
                                id={`approve-deposit-btn-${dep.id}`}
                                onClick={() => onApproveDeposit(dep.id)}
                                className="bg-black hover:bg-slate-900 text-white p-1.5 rounded-lg transition-colors"
                                title="Approve Recharge"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                              <button
                                id={`reject-deposit-btn-${dep.id}`}
                                onClick={() => onRejectDeposit(dep.id)}
                                className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition-colors border border-red-100"
                                title="Reject & Void"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px] uppercase font-mono">Archived</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WITHDRAWALS REQUESTS */}
        {activeTab === 'WITHDRAWALS' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Pending Withdrawal Payouts</h3>
            
            {withdrawals.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-slate-500 shadow-sm">
                <CheckCircle className="w-12 h-12 text-emerald-600/30 mx-auto mb-3" />
                <p>No payout requests logged in system ledger.</p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-800">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase text-[10px] tracking-wider font-mono">
                    <tr>
                      <th className="p-4">Timestamp</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Gateway</th>
                      <th className="p-4">Target Bank Details</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ledger Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {withdrawals.map((wth) => (
                      <tr id={`withdrawal-row-${wth.id}`} key={wth.id} className="hover:bg-slate-50/50">
                        <td className="p-4 text-slate-500">{new Date(wth.timestamp).toLocaleString()}</td>
                        <td className="p-4 font-semibold text-slate-900">{wth.phone}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-semibold border border-slate-200">
                            {wth.paymentMethod}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold text-slate-900">{wth.accountHolderName}</p>
                          <p className="font-mono text-slate-500 text-[11px]">{wth.bankAccountNumber}</p>
                        </td>
                        <td className="p-4 font-bold text-rose-600">{wth.amount.toLocaleString()} ETB</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            wth.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            wth.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse' :
                            'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {wth.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {wth.status === 'PENDING' ? (
                            <div className="flex justify-end gap-1.5">
                              <button
                                id={`approve-withdrawal-btn-${wth.id}`}
                                onClick={() => onApproveWithdrawal(wth.id)}
                                className="bg-black hover:bg-slate-900 text-white p-1.5 rounded-lg transition-colors font-bold"
                                title="Execute payout"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                              <button
                                id={`reject-withdrawal-btn-${wth.id}`}
                                onClick={() => onRejectWithdrawal(wth.id)}
                                className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition-colors border border-red-100"
                                title="Reject & Refund"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px] uppercase font-mono">Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: USER DIRECTORY */}
        {activeTab === 'USERS' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Search and control bar */}
            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm shrink-0">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="user-search-input"
                type="text"
                placeholder="Search GSM phone line or user invitation referral code..."
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-800">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase text-[10px] tracking-wider font-mono">
                  <tr>
                    <th className="p-4">Phone Number</th>
                    <th className="p-4">Referral Code</th>
                    <th className="p-4">VIP tier</th>
                    <th className="p-4">Available Balance</th>
                    <th className="p-4">Total Recharged</th>
                    <th className="p-4">Total Payouts</th>
                    <th className="p-4">Security</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredUsers.map((user) => {
                    const wallet = wallets[user.id] || {
                      availableBalance: 0, lockedBalance: 0, totalRecharged: 0, totalWithdrawn: 0
                    };
                    return (
                      <tr id={`user-row-${user.id}`} key={user.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-bold text-slate-900">{user.phone}</td>
                        <td className="p-4 font-mono text-slate-600 font-bold uppercase">{user.referralCode}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 font-bold text-[10px]">
                            VIP {user.vipTier}
                          </span>
                        </td>
                        <td className="p-4 font-extrabold text-emerald-700">{wallet.availableBalance.toLocaleString()} ETB</td>
                        <td className="p-4 text-slate-500">{wallet.totalRecharged.toLocaleString()} ETB</td>
                        <td className="p-4 text-slate-500">{wallet.totalWithdrawn.toLocaleString()} ETB</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              id={`adjust-balance-btn-${user.id}`}
                              onClick={() => {
                                setAdjustingUserId(user.id);
                                setAdjustAction('CREDIT');
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-colors border border-slate-200"
                              title="Direct balance adjustment"
                            >
                              <Sliders className="w-3 h-3" />
                              <span>Adjust</span>
                            </button>
                            <button
                              id={`toggle-user-status-btn-${user.id}`}
                              onClick={() => onToggleUserStatus(user.id)}
                              className={`p-1.5 rounded-lg transition-colors border ${
                                user.status === 'ACTIVE'
                                  ? 'bg-red-50 hover:bg-red-100 text-red-600 border-red-100'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100'
                              }`}
                              title={user.status === 'ACTIVE' ? 'Suspend User' : 'Activate User'}
                            >
                              {user.status === 'ACTIVE' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Direct Balance Adjustment Dialog Popover */}
            {adjustingUserId && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <form 
                  id="adjust-balance-form"
                  onSubmit={handleAdjustSubmit} 
                  className="bg-white border border-slate-200 text-slate-900 rounded-3xl p-6 shadow-xl w-full max-w-sm"
                >
                  <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-800 flex items-center gap-2 mb-4">
                    <Sliders className="w-4 h-4 text-black" />
                    History balance adjustment
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Adjustment Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="adjust-action-credit"
                          type="button"
                          onClick={() => setAdjustAction('CREDIT')}
                          className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                            adjustAction === 'CREDIT'
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-800 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          Credit (Add funds)
                        </button>
                        <button
                          id="adjust-action-debit"
                          type="button"
                          onClick={() => setAdjustAction('DEBIT')}
                          className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                            adjustAction === 'DEBIT'
                              ? 'bg-rose-50 border-rose-600 text-rose-850 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          Debit (Subtract)
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Adjustment Amount (Birr)</label>
                      <input
                        id="adjust-amount-input"
                        type="number"
                        required
                        placeholder="e.g. 500"
                        value={adjustAmount}
                        onChange={e => setAdjustAmount(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-900 rounded-xl px-3 py-2 w-full focus:outline-none focus:border-black text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Audit Reason</label>
                      <input
                        id="adjust-reason-input"
                        type="text"
                        required
                        placeholder="e.g. CBE Bank Transfer mismatch patch"
                        value={adjustReason}
                        onChange={e => setAdjustReason(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-900 rounded-xl px-3 py-2 w-full focus:outline-none focus:border-black text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 mt-6">
                    <button
                      id="cancel-adjust-btn"
                      type="button"
                      onClick={() => setAdjustingUserId(null)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 py-2.5 rounded-xl font-semibold text-xs transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      id="submit-adjust-btn"
                      type="submit"
                      className="flex-1 bg-black hover:bg-slate-900 text-white py-2.5 rounded-xl font-bold text-xs transition-colors"
                    >
                      Apply history edit
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DOUBLE-ENTRY TRANSACTION LOG */}
        {activeTab === 'HISTORY_LOGS' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Unified Audited History System</h3>
              <span className="text-[10px] text-slate-500 font-mono font-bold">Immutable Double Entry History</span>
            </div>

            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm shrink-0">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="history-search-input"
                type="text"
                placeholder="Search by Transaction ID, sender mobile line, description, or history codes..."
                value={historySearch}
                onChange={e => setHistorySearch(e.target.value)}
                className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-800">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase text-[10px] tracking-wider font-mono">
                  <tr>
                    <th className="p-4">Transaction Reference ID</th>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Account Mobile</th>
                    <th className="p-4">History Type</th>
                    <th className="p-4">Description</th>
                    <th className="p-4 text-right">Debit / Credit</th>
                    <th className="p-4 text-right">Running Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {filteredHistory.map((txn) => (
                    <tr id={`transaction-row-${txn.id}`} key={txn.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-900">{txn.id}</td>
                      <td className="p-4 text-slate-500">{new Date(txn.timestamp).toLocaleString()}</td>
                      <td className="p-4 font-sans font-semibold text-slate-800">{txn.phone}</td>
                      <td className="p-4">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          txn.type === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          txn.type === 'WITHDRAWAL' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                          txn.type === 'VIP_UPGRADE' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                          'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          {txn.type}
                        </span>
                      </td>
                      <td className="p-4 font-sans text-slate-500 max-w-xs truncate" title={txn.description}>{txn.description}</td>
                      <td className={`p-4 text-right font-extrabold ${txn.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {txn.amount >= 0 ? '+' : ''}{txn.amount.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-800">{txn.balanceAfter.toLocaleString()} ETB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: CYBERSECURITY AUDIT LOGS */}
        {activeTab === 'AUDIT' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Operational Audit Logs</h3>
              <span className="text-[10px] text-amber-700 font-mono font-bold flex items-center gap-1">
                <Shield className="w-3 h-3 text-amber-600" /> HistoryGuard Active
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm font-mono text-[11px]">
              <div className="bg-slate-50 p-3 text-slate-500 uppercase text-[10px] tracking-wider font-bold border-b border-slate-100 flex justify-between">
                <span>System Event Log Stream</span>
                <span>IPv4 Bind Filter: Active</span>
              </div>
              <div className="p-4 space-y-3.5 max-h-[420px] overflow-y-auto divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <div id={`audit-log-${log.id}`} key={log.id} className="pt-3.5 first:pt-0">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>{new Date(log.timestamp).toISOString()}</span>
                      <span className="font-bold text-slate-500">IP: {log.ipAddress}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-bold text-slate-900 font-sans shrink-0">[{log.action}]</span>
                      <p className="text-slate-700 font-sans text-xs">{log.details}</p>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Actor: <span className="font-bold text-slate-500">{users.find(u => u.id === log.userId)?.phone || log.userId}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
