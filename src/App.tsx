import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  RefreshCw, 
  AlertCircle, 
  Smartphone, 
  BookOpen,
  ArrowRight,
  Database,
  ExternalLink
} from 'lucide-react';
import MobileApp from './components/MobileApp';
import AdminPanel from './components/AdminPanel';
import ReceiptModal from './components/ReceiptModal';
import { 
  User, 
  Wallet, 
  Transaction, 
  Deposit, 
  Withdrawal, 
  SystemNotification, 
  TaskState, 
  PaymentMethod,
  AuditLog
} from './types';

export default function App() {
  // Current client session
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    return localStorage.getItem('ethiotask_userId');
  });

  // Client states
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [tasks, setTasks] = useState<TaskState[]>([]);
  const [referrals, setReferrals] = useState<{ l1: any[]; l2: any[]; l3: any[] }>({ l1: [], l2: [], l3: [] });
  const [userTransactions, setUserTransactions] = useState<Transaction[]>([]);
  const [userDeposits, setUserDeposits] = useState<Deposit[]>([]);
  const [userWithdrawals, setUserWithdrawals] = useState<Withdrawal[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);

  const isAdmin = !!(user && (user.phone.includes('0924643520') || user.phone === '0924643520'));

  // Admin states
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalDeposited: 0,
    totalWithdrawn: 0,
    totalCommissionDistributed: 0,
    totalReferralBonuses: 0,
    pendingDeposits: 0,
    pendingWithdrawals: 0
  });
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminWallets, setAdminWallets] = useState<Record<string, Wallet>>({});
  const [adminTransactions, setAdminTransactions] = useState<Transaction[]>([]);
  const [adminDeposits, setAdminDeposits] = useState<Deposit[]>([]);
  const [adminWithdrawals, setAdminWithdrawals] = useState<Withdrawal[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AuditLog[]>([]);

  // UI state for showing receipt modal
  const [viewingDepositReceipt, setViewingDepositReceipt] = useState<Deposit | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  // 1. Fetch user specific state
  const fetchUserState = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/state`);
      if (!res.ok) throw new Error('Could not pull user state ledger');
      const data = await res.json();
      setUser(data.user);
      setWallet(data.wallet);
      setUserTransactions(data.transactions);
      setUserDeposits(data.deposits);
      setUserWithdrawals(data.withdrawals);
      setNotifications(data.notifications);
      setReferrals(data.referrals);
    } catch (e: any) {
      console.error(e);
      setSyncError('User session synchronization failed.');
    }
  };

  // 2. Fetch admin dashboard data
  const fetchAdminState = async () => {
    try {
      const res = await fetch('/api/admin/all-state', {
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (!res.ok) throw new Error('Admin ledger request failed');
      const data = await res.json();
      setAdminStats(data.stats);
      setAdminUsers(data.users);
      setAdminWallets(data.wallets);
      setAdminTransactions(data.transactions);
      setAdminDeposits(data.deposits);
      setAdminWithdrawals(data.withdrawals);
      setAdminAuditLogs(data.auditLogs);
    } catch (e) {
      console.error('Error fetching admin stats:', e);
    }
  };

  // 3. Synchronize all lists
  const syncWorkspace = async () => {
    setIsSyncing(true);
    setSyncError('');
    
    let activeUserPhone = '';
    if (currentUserId) {
      try {
        const res = await fetch(`/api/users/${currentUserId}/state`);
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setWallet(data.wallet);
          setUserTransactions(data.transactions);
          setUserDeposits(data.deposits);
          setUserWithdrawals(data.withdrawals);
          setNotifications(data.notifications);
          setReferrals(data.referrals);
          activeUserPhone = data.user.phone;
        }
      } catch (e) {
        console.error(e);
      }

      // Fetch daily tasks
      try {
        const tRes = await fetch(`/api/users/${currentUserId}/tasks`);
        if (tRes.ok) {
          const tData = await tRes.json();
          setTasks(tData.tasks);
        }
      } catch (err) {
        console.error('Error syncing tasks pool:', err);
      }
    } else {
      // Clear client session states
      setUser(null);
      setWallet(null);
      setTasks([]);
      setUserTransactions([]);
      setUserDeposits([]);
      setUserWithdrawals([]);
      setNotifications([]);
    }

    // Fetch administrative dashboard if matching verified phone number
    const isUserAdmin = activeUserPhone.includes('0924643520') || activeUserPhone === '0924643520';
    if (isUserAdmin) {
      try {
        const res = await fetch('/api/admin/all-state', {
          headers: { 'x-admin-phone': activeUserPhone }
        });
        if (res.ok) {
          const data = await res.json();
          setAdminStats(data.stats);
          setAdminUsers(data.users);
          setAdminWallets(data.wallets);
          setAdminTransactions(data.transactions);
          setAdminDeposits(data.deposits);
          setAdminWithdrawals(data.withdrawals);
          setAdminAuditLogs(data.auditLogs);
        }
      } catch (e) {
        console.error(e);
      }
    }

    setIsSyncing(false);
  };

  // Trigger sync on startup and when currentUserId changes
  useEffect(() => {
    syncWorkspace();
  }, [currentUserId]);

  /* =========================================
     CLIENT ACTIONS BINDINGS
     ========================================= */

  const handleLogin = async (phone: string) => {
    setSyncError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Authentication rejected');
      }
      const data = await res.json();
      localStorage.setItem('ethiotask_userId', data.user.id);
      setCurrentUserId(data.user.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRegister = async (phone: string, sponsorCode: string) => {
    setSyncError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phone, 
          referredByCode: sponsorCode,
          deviceFingerprint: navigator.userAgent 
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Registration failed');
      }
      const data = await res.json();
      localStorage.setItem('ethiotask_userId', data.user.id);
      setCurrentUserId(data.user.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ethiotask_userId');
    setCurrentUserId(null);
  };

  const handleSubmitDeposit = async (amount: number, method: PaymentMethod, ref: string) => {
    if (!currentUserId) return;
    const res = await fetch('/api/wallet/deposit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId, amount, paymentMethod: method, referenceNumber: ref })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Deposit log failed.');
    }
    await syncWorkspace();
  };

  const handleSubmitWithdrawal = async (amount: number, method: PaymentMethod, bankAccount: string, accountHolder: string) => {
    if (!currentUserId) return;
    const res = await fetch('/api/wallet/withdraw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userId: currentUserId, 
        amount, 
        paymentMethod: method, 
        bankAccountNumber: bankAccount, 
        accountHolderName: accountHolder 
      })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Payout submission refused.');
    }
    await syncWorkspace();
  };

  const handlePurchaseVip = async (tier: number) => {
    if (!currentUserId) return;
    const res = await fetch('/api/vip/purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId, tier })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'VIP upgrade rejected.');
    }
    await syncWorkspace();
  };

  const handleTapTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/tap`, { method: 'POST' });
      if (res.ok) {
        // Optimistic / light state reload to maintain fast frame updates
        const data = await res.json();
        setTasks(prev => prev.map(t => t.id === taskId ? data.task : t));
        
        // If task is complete, trigger a major sync for balance update
        if (data.task.status === 'COMPLETED') {
          syncWorkspace();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReadNotification = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearNotifications = async () => {
    if (!currentUserId) return;
    try {
      await fetch(`/api/users/${currentUserId}/notifications/clear`, { method: 'POST' });
      setNotifications([]);
    } catch (e) {
      console.error(e);
    }
  };


  /* =========================================
     ADMIN PANEL ACTIONS BINDINGS
     ========================================= */

  const handleApproveDeposit = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/deposits/${id}/approve`, {
        method: 'POST',
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (res.ok) {
        await syncWorkspace();
        // Automatically open the receipt for a cool visualization!
        const approvedDep = adminDeposits.find(d => d.id === id);
        if (approvedDep) {
          setViewingDepositReceipt({ ...approvedDep, status: 'APPROVED' });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRejectDeposit = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/deposits/${id}/reject`, {
        method: 'POST',
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (res.ok) await syncWorkspace();
    } catch (e) {
      console.error(e);
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}/approve`, {
        method: 'POST',
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (res.ok) await syncWorkspace();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${id}/reject`, {
        method: 'POST',
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (res.ok) await syncWorkspace();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdjustBalance = async (userId: string, amount: number, action: 'CREDIT' | 'DEBIT', reason: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/adjust-balance`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-phone': user?.phone || ''
        },
        body: JSON.stringify({ amount, action, reason })
      });
      if (res.ok) {
        await syncWorkspace();
      } else {
        const err = await res.json();
        alert(err.error || 'Adjustment failed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-status`, {
        method: 'POST',
        headers: { 'x-admin-phone': user?.phone || '' }
      });
      if (res.ok) await syncWorkspace();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="application-root-container" className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col font-sans">
      
      {/* Top Navigation Ribbon */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-black p-2 rounded-xl text-white shadow-sm">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900">EthioTask Sandbox Workspace</h1>
            <p className="text-[11px] text-slate-500 font-medium">Double-Entry Financial Accounting Ledger & PWA Simulation</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="workspace-sync-btn"
            onClick={syncWorkspace}
            disabled={isSyncing}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing Ledger...' : 'Sync Workspace'}</span>
          </button>

          <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-600 px-2.5 py-1 rounded-full font-mono font-bold tracking-wider">
            PORT: 3000
          </span>
        </div>
      </header>

      {/* Main Interactive Workplace (Conditional Grid / Centered layout) */}
      {isAdmin ? (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 overflow-hidden bg-[#F9FAFB]">
          {/* Left Side: Virtual Smartphone Viewport */}
          <section className="lg:col-span-4 flex flex-col items-center justify-center bg-white border border-slate-200 rounded-3xl p-4 shrink-0 overflow-hidden relative shadow-sm">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-100/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] text-slate-600">
              <Smartphone className="w-3.5 h-3.5 text-black" />
              <span className="font-medium">EthioTask Client View (PWA)</span>
            </div>
            <MobileApp
              user={user}
              wallet={wallet}
              tasks={tasks}
              referrals={referrals}
              transactions={userTransactions}
              deposits={userDeposits}
              withdrawals={userWithdrawals}
              notifications={notifications}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onLogout={handleLogout}
              onSubmitDeposit={handleSubmitDeposit}
              onSubmitWithdrawal={handleSubmitWithdrawal}
              onPurchaseVip={handlePurchaseVip}
              onTapTask={handleTapTask}
              onReadNotification={handleReadNotification}
              onClearNotifications={handleClearNotifications}
            />
          </section>

          {/* Right Side: Command Administrative Desk */}
          <section className="lg:col-span-8 flex flex-col h-full overflow-hidden">
            <AdminPanel
              stats={adminStats}
              users={adminUsers}
              wallets={adminWallets}
              transactions={adminTransactions}
              deposits={adminDeposits}
              withdrawals={adminWithdrawals}
              auditLogs={adminAuditLogs}
              onApproveDeposit={handleApproveDeposit}
              onRejectDeposit={handleRejectDeposit}
              onApproveWithdrawal={handleApproveWithdrawal}
              onRejectWithdrawal={handleRejectWithdrawal}
              onAdjustBalance={handleAdjustBalance}
              onToggleUserStatus={handleToggleUserStatus}
            />
          </section>
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[#F9FAFB]">
          {/* Centered Virtual Smartphone Viewport */}
          <section className="w-full max-w-sm flex flex-col items-center justify-center bg-white border border-slate-200 rounded-3xl p-4 shrink-0 overflow-hidden relative shadow-md">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-100/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] text-slate-600">
              <Smartphone className="w-3.5 h-3.5 text-black" />
              <span className="font-medium">EthioTask Client View (PWA)</span>
            </div>
            <MobileApp
              user={user}
              wallet={wallet}
              tasks={tasks}
              referrals={referrals}
              transactions={userTransactions}
              deposits={userDeposits}
              withdrawals={userWithdrawals}
              notifications={notifications}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onLogout={handleLogout}
              onSubmitDeposit={handleSubmitDeposit}
              onSubmitWithdrawal={handleSubmitWithdrawal}
              onPurchaseVip={handlePurchaseVip}
              onTapTask={handleTapTask}
              onReadNotification={handleReadNotification}
              onClearNotifications={handleClearNotifications}
            />
          </section>
        </main>
      )}

      {/* Quick Instructional Bottom Bar */}
      <footer className="bg-white border-t border-slate-200 px-6 py-3.5 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-slate-600 shrink-0" />
          {isAdmin ? (
            <span>You are logged in as <strong>Administrator</strong>. You have full side-by-side access to user state, ledger auditing, and deposit/withdrawal clearances.</span>
          ) : (
            <span>To access administrative ledger controls and verify user actions, log in with the administrator phone number <strong>0924643520</strong>.</span>
          )}
        </div>
        <span className="text-slate-400 font-mono">EMPTETY Ledger Security v1.1.0</span>
      </footer>

      {/* Receipt Proof slip popover */}
      {viewingDepositReceipt && (
        <ReceiptModal
          deposit={viewingDepositReceipt}
          onClose={() => setViewingDepositReceipt(null)}
        />
      )}

    </div>
  );
}
