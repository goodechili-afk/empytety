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
  const [viewAdminPanel, setViewAdminPanel] = useState(false);

  // Automatically set view mode when admin status changes
  useEffect(() => {
    if (isAdmin) {
      setViewAdminPanel(true);
    } else {
      setViewAdminPanel(false);
    }
  }, [isAdmin]);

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

  const handleRegister = async (phone: string, fullName: string) => {
    setSyncError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phone, 
          fullName,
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
      
      {/* Admin Top Navigation Ribbon - Only shown if logged in as Admin */}
      {isAdmin && (
        <header className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between shrink-0 shadow-md font-sans">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-widest text-emerald-400 uppercase">ADMIN COMMAND PANEL</h1>
              <p className="text-[10px] text-slate-400">Manage recharges, verify payouts, and audit logs</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewAdminPanel(false)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                !viewAdminPanel
                  ? 'bg-white text-slate-900 font-extrabold'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Client App View
            </button>
            <button
              onClick={() => setViewAdminPanel(true)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                viewAdminPanel
                  ? 'bg-white text-slate-900 font-extrabold'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Admin Control view
            </button>
            
            <button
              id="workspace-sync-btn"
              onClick={syncWorkspace}
              disabled={isSyncing}
              className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
            </button>
          </div>
        </header>
      )}

      {/* Main Content Viewports */}
      {isAdmin && viewAdminPanel ? (
        <main className="flex-1 flex flex-col overflow-hidden">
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
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center bg-[#F9FAFB] md:py-8 w-full px-0 sm:px-4">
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
        </main>
      )}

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
