import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Wifi,
  Battery,
  User as UserIcon,
  Sparkles,
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Coins,
  Cpu,
  Trophy,
  Users as UsersIcon,
  Image as ImageIcon,
  Bell,
  Clock,
  LogOut,
  Send,
  Lock,
  ExternalLink,
  Plus,
  RefreshCw,
  Copy,
  Check,
  CheckCircle,
  HelpCircle,
  QrCode,
  Headphones
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Wallet,
  Transaction,
  Deposit,
  Withdrawal,
  SystemNotification,
  TaskState,
  PaymentMethod
} from '../types';
import { INITIAL_VIP_PLANS, INITIAL_NFTS } from '../data/mockData';

interface MobileAppProps {
  user: User | null;
  wallet: Wallet | null;
  tasks: TaskState[];
  referrals: {
    l1: any[];
    l2: any[];
    l3: any[];
  };
  transactions: Transaction[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  notifications: SystemNotification[];
  onLogin: (phone: string) => void;
  onRegister: (phone: string, sponsorCode: string) => void;
  onLogout: () => void;
  onSubmitDeposit: (amount: number, method: PaymentMethod, ref: string) => Promise<any>;
  onSubmitWithdrawal: (amount: number, method: PaymentMethod, bankAccount: string, accountHolder: string) => Promise<any>;
  onPurchaseVip: (tier: number) => Promise<any>;
  onTapTask: (taskId: string) => void;
  onReadNotification: (id: string) => void;
  onClearNotifications: () => void;
}

export default function MobileApp({
  user,
  wallet,
  tasks,
  referrals,
  transactions,
  deposits,
  withdrawals,
  notifications,
  onLogin,
  onRegister,
  onLogout,
  onSubmitDeposit,
  onSubmitWithdrawal,
  onPurchaseVip,
  onTapTask,
  onReadNotification,
  onClearNotifications,
}: MobileAppProps) {
  // Mobile UI screens: 'AUTH' | 'DASHBOARD' | 'TASKS' | 'VIP' | 'NFTS' | 'REFERRALS' | 'HISTORY' | 'DEPOSIT' | 'WITHDRAW' | 'NOTIFS'
  const [activeScreen, setActiveScreen] = useState<string>('AUTH');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [sponsorCode, setSponsorCode] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Form states
  const [depAmount, setDepAmount] = useState('');
  const [depGateway, setDepGateway] = useState<PaymentMethod>('TELEBIRR');
  const [depReference, setDepReference] = useState('');
  const [depError, setDepError] = useState('');
  const [depSuccess, setDepSuccess] = useState(false);
  const [revealAgentNumber, setRevealAgentNumber] = useState(false);

  const [wthAmount, setWthAmount] = useState('');
  const [wthGateway, setWthGateway] = useState<PaymentMethod>('TELEBIRR');
  const [wthAccount, setWthAccount] = useState('');
  const [wthHolder, setWthHolder] = useState('');
  const [wthError, setWthError] = useState('');
  const [wthSuccess, setWthSuccess] = useState(false);

  const [copiedLink, setCopiedLink] = useState(false);
  const [depPhotoName, setDepPhotoName] = useState('');
  const [vipError, setVipError] = useState('');
  const [vipSuccess, setVipSuccess] = useState(false);

  // Floating score ticks on tapping tasks
  const [clicks, setClicks] = useState<{ id: number; x: number; y: number; amount: number }[]>([]);

  // Route back to auth if user is null
  useEffect(() => {
    if (!user) {
      setActiveScreen('AUTH');
      setOtpSent(false);
      setOtpCode('');
    } else if (activeScreen === 'AUTH') {
      setActiveScreen('DASHBOARD');
    }
  }, [user]);

  // Mark all unread notifications as read when entering the notifications screen
  useEffect(() => {
    if (activeScreen === 'NOTIFS' && notifications.length > 0) {
      notifications.forEach(notif => {
        if (!notif.read) {
          onReadNotification(notif.id);
        }
      });
    }
  }, [activeScreen, notifications, onReadNotification]);

  // Handle direct authentication without OTP
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      alert('Phone number is required.');
      return;
    }
    setIsVerifying(true);
    try {
      if (isRegisterMode) {
        await onRegister(phoneNumber, sponsorCode);
      } else {
        await onLogin(phoneNumber);
      }
    } catch (err: any) {
      alert(err.message || 'Authentication failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepError('');
    setDepSuccess(false);
    const amt = parseFloat(depAmount);
    if (isNaN(amt) || amt <= 0) {
      setDepError('Provide a valid deposit amount.');
      return;
    }
    if (!depReference.trim()) {
      setDepError('Transaction reference code is required.');
      return;
    }
    if (!depPhotoName) {
      setDepError('Please upload a photo proof of deposit (screenshot) to the verified agent.');
      return;
    }

    try {
      await onSubmitDeposit(amt, depGateway, depReference);
      setDepSuccess(true);
      setDepAmount('');
      setDepReference('');
      setDepPhotoName('');
    } catch (err: any) {
      setDepError(err.message || 'Deposit submission failed.');
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWthError('');
    setWthSuccess(false);
    const amt = parseFloat(wthAmount);
    if (isNaN(amt) || amt <= 0) {
      setWthError('Provide a valid payout amount.');
      return;
    }
    if (wallet && wallet.availableBalance < amt) {
      setWthError('Insufficient available ledger balance.');
      return;
    }
    if (!wthAccount.trim() || !wthHolder.trim()) {
      setWthError('Full bank details are required.');
      return;
    }

    try {
      await onSubmitWithdrawal(amt, wthGateway, wthAccount, wthHolder);
      setWthSuccess(true);
      setWthAmount('');
      setWthAccount('');
      setWthHolder('');
    } catch (err: any) {
      setWthError(err.message || 'Payout submission failed.');
    }
  };

  const handleVipUpgrade = async (tier: number) => {
    setVipError('');
    setVipSuccess(false);
    const plan = INITIAL_VIP_PLANS.find(p => p.tier === tier);
    if (!plan) return;

    if (wallet && wallet.availableBalance < plan.cost) {
      setVipError(`Insufficient ledger balance. This tier upgrade requires ${plan.cost} ETB.`);
      return;
    }

    try {
      await onPurchaseVip(tier);
      setVipSuccess(true);
      setTimeout(() => setVipSuccess(false), 3000);
    } catch (err: any) {
      setVipError(err.message || 'VIP Purchase transaction declined.');
    }
  };

  // Click task handler with floating labels
  const handleTaskTap = (e: React.MouseEvent<HTMLButtonElement>, task: TaskState) => {
    if (task.status === 'COMPLETED') return;

    // Trigger tap
    onTapTask(task.id);

    // Create a bubble effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const clickId = Date.now() + Math.random();

    setClicks(prev => [...prev, { id: clickId, x, y, amount: task.reward }]);
    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== clickId));
    }, 1000);
  };

  const copyReferralLink = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.referralCode);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Notification badge calculation
  const unreadNotifs = notifications.filter(n => !n.read).length;

  return (
    <div className="relative mx-auto w-full max-w-[390px] h-[780px] bg-white border-[10px] border-slate-200 rounded-[55px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col font-sans select-none">
      
      {/* Smartphone Status Bar */}
      <div className="h-10 bg-slate-50 px-6 pt-3 flex items-center justify-between text-slate-800 shrink-0 z-40 relative border-b border-slate-100">
        <span className="text-[11px] font-bold tracking-tight font-sans">Ethio Telecom</span>
        
        {/* Dynamic notch mock */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-100 border border-slate-200/50 rounded-full flex items-center justify-center">
          <div className="w-3 h-3 bg-slate-200 rounded-full absolute left-4" />
          <div className="w-12 h-1 bg-slate-300 rounded-full" />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-bold font-mono text-slate-700">
          <span className="text-[10px] font-sans">LTE</span>
          <Wifi className="w-3.5 h-3.5" />
          <Battery className="w-4 h-4 text-emerald-600 fill-emerald-600/30" />
        </div>
      </div>

      {/* Main viewport */}
      <div className="flex-1 overflow-hidden relative flex flex-col bg-[#F9FAFB]">
        
        {/* SCREEN 1: SIMPLIFIED AUTHENTICATION */}
        {activeScreen === 'AUTH' && (
          <div className="absolute inset-0 bg-[#F9FAFB] px-6 py-8 flex flex-col justify-between overflow-y-auto">
            <div className="text-center pt-8">
              <div className="w-16 h-16 bg-black rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                <span className="text-4xl font-extrabold text-emerald-500 font-mono">e</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 mt-4 tracking-tight">EMPTETY</h2>
              <p className="text-[10px] text-slate-500 mt-1 font-mono uppercase tracking-widest">EMPTETY SYSTEM CO.</p>
            </div>

            <div className="my-auto space-y-6">
              <form id="auth-phone-form" onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 block font-semibold">Enter Phone Number</label>
                  <input
                    id="auth-phone-input"
                    type="tel"
                    required
                    placeholder="e.g. 0912345678"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value.replace(/\s+/g, ''))}
                    className="bg-white border border-slate-200 text-slate-950 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold shadow-sm"
                  />
                </div>

                {isRegisterMode && (
                  <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-150">
                    <label className="text-xs text-slate-500 block font-semibold">Sponsor Referral Code (Optional)</label>
                    <input
                      id="auth-sponsor-input"
                      type="text"
                      placeholder="e.g. ABEBE111"
                      value={sponsorCode}
                      onChange={e => setSponsorCode(e.target.value)}
                      className="bg-white border border-slate-200 text-slate-950 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold uppercase tracking-widest placeholder-slate-400 shadow-sm"
                    />
                  </div>
                )}

                <button
                  id="auth-submit-btn"
                  type="submit"
                  disabled={isVerifying}
                  className="w-full bg-black hover:bg-slate-900 text-white font-extrabold py-3.5 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  <span>
                    {isVerifying 
                      ? 'Securing Access...' 
                      : (isRegisterMode ? 'Register & Get 500 ETB Welcome Bonus' : 'Log In')
                    }
                  </span>
                </button>
              </form>
            </div>

            <div className="text-center">
              <button
                id="auth-toggle-mode-btn"
                onClick={() => {
                  setIsRegisterMode(!isRegisterMode);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                {isRegisterMode ? (
                  <span>Already registered? <span className="text-black font-extrabold underline">Log In</span></span>
                ) : (
                  <span>New account? <span className="text-black font-extrabold underline">Register here</span></span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* LOGGED IN NAVIGATION HEADER (Shown on active app screens) */}
        {user && activeScreen !== 'AUTH' && (
          <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0 z-30">
            <div className="flex items-center gap-2">
              <div className="bg-slate-100 border border-slate-200 p-1.5 rounded-xl text-slate-800 flex items-center justify-center">
                <Sparkles className="w-4 h-4 shrink-0" />
              </div>
              <div>
                <p className="text-[11px] text-slate-900 font-extrabold font-mono tracking-wider">{user.phone}</p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[9px] text-slate-500 font-extrabold font-mono uppercase">VIP {user.vipTier} Partner</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <a
                id="header-cs-btn"
                href="https://wa.me/251924643520"
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 p-2 rounded-xl text-emerald-600 relative flex items-center justify-center gap-1.5 transition-all"
                title="Customer Service"
              >
                <Headphones className="w-4 h-4 text-emerald-600" />
                <span className="text-[10px] font-black font-mono tracking-tight text-emerald-600">CS</span>
              </a>

              <button
                id="header-notif-btn"
                onClick={() => setActiveScreen('NOTIFS')}
                className="bg-slate-50 border border-slate-200 p-2 rounded-xl text-slate-600 hover:text-black relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-black text-white font-black text-[8px] px-1.5 py-0.5 rounded-full">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              
              <button
                id="header-logout-btn"
                onClick={onLogout}
                className="bg-slate-50 border border-slate-200 p-2 rounded-xl text-slate-600 hover:text-red-600 transition-colors"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 2: MAIN DASHBOARD */}
        {user && wallet && activeScreen === 'DASHBOARD' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            {/* Ledger Balances Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Your Balance</span>
              <div className="flex items-baseline justify-between mt-1">
                <h3 className="text-2xl font-black text-slate-900 font-mono tracking-tight">{wallet.availableBalance.toLocaleString()} <span className="text-xs font-sans text-slate-500">ETB</span></h3>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100 px-2 py-0.5 rounded-md">Available</span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Locked Payouts</span>
                  <span className="font-bold text-slate-800 font-mono">{wallet.lockedBalance.toLocaleString()} ETB</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Commissions</span>
                  <span className="font-bold text-slate-800 font-mono">{wallet.commissionEarned.toLocaleString()} ETB</span>
                </div>
              </div>
            </div>

            {/* HOW IT WORKS GUIDE */}
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 space-y-2.5 shadow-sm">
              <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                How It Works & Payout Rules
              </h4>
              <div className="space-y-2 text-[10px] text-emerald-850 font-medium">
                <div className="flex gap-2">
                  <span className="font-extrabold text-emerald-700 font-mono shrink-0">1.</span>
                  <p>Start with a free <span className="font-extrabold text-emerald-900">500 ETB Welcome Bonus</span> instantly upon registration.</p>
                </div>
                <div className="flex gap-2">
                  <span className="font-extrabold text-emerald-700 font-mono shrink-0">2.</span>
                  <p>Complete 4 daily tasks on the <span className="font-bold uppercase text-emerald-900">Task</span> hub to earn <span className="font-extrabold text-emerald-900">200 ETB total commission</span> (+50 ETB commission per task), raising your balance to 700 ETB.</p>
                </div>
                <div className="flex gap-2">
                  <span className="font-extrabold text-emerald-700 font-mono shrink-0">3.</span>
                  <p>Your initial 500 ETB bonus is not withdrawable. To unlock payout access and continue tasks, deposit 500 ETB to reach 1200 ETB total balance and upgrade to <span className="font-extrabold uppercase text-emerald-900">VIP 1</span>.</p>
                </div>
                <div className="flex gap-2">
                  <span className="font-extrabold text-emerald-700 font-mono shrink-0">4.</span>
                  <p>As a VIP 1 partner, complete 5 high-commission tasks to scale your earnings to <span className="font-extrabold text-emerald-900">1500+ ETB</span> and request instant payouts!</p>
                </div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-4 gap-2">
              <button
                id="dashboard-deposit-btn"
                onClick={() => { setActiveScreen('DEPOSIT'); setDepSuccess(false); setDepError(''); }}
                className="bg-white border border-slate-200 hover:bg-slate-50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-slate-700 shadow-sm"
              >
                <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg border border-emerald-100">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold">Deposit</span>
              </button>

              <button
                id="dashboard-withdraw-btn"
                onClick={() => { setActiveScreen('WITHDRAW'); setWthSuccess(false); setWthError(''); }}
                className="bg-white border border-slate-200 hover:bg-slate-50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-slate-700 shadow-sm"
              >
                <div className="bg-rose-50 text-rose-600 p-1.5 rounded-lg border border-rose-100">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold">Withdraw</span>
              </button>

              <button
                id="dashboard-invite-btn"
                onClick={() => setActiveScreen('REFERRALS')}
                className="bg-white border border-slate-200 hover:bg-slate-50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-slate-700 shadow-sm"
              >
                <div className="bg-indigo-50 text-indigo-600 p-1.5 rounded-lg border border-indigo-100">
                  <UsersIcon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold">Invite</span>
              </button>

              <button
                id="dashboard-vip-btn"
                onClick={() => { setActiveScreen('VIP'); setVipError(''); setVipSuccess(false); }}
                className="bg-white border border-slate-200 hover:bg-slate-50 p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-slate-700 shadow-sm"
              >
                <div className="bg-purple-50 text-purple-600 p-1.5 rounded-lg border border-purple-100">
                  <Trophy className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold">VIP</span>
              </button>
            </div>

            {/* Announcement banner scrolling ticker */}
            <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 overflow-hidden relative shadow-sm">
              <div className="flex gap-2 items-center text-[10px] text-slate-500 shrink-0 font-mono uppercase tracking-widest font-extrabold z-10 bg-white pr-2 border-r border-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-black animate-bounce" />
                <span>HOT</span>
              </div>
              <div className="animate-marquee whitespace-nowrap text-[10px] text-slate-700 font-mono font-bold pl-2 inline-block">
                Curator +251911*** completed Oromo Gadaa curation earning 800 ETB! • Sponsor +251922*** awarded 12% upgrade bonus! • CBE instant recharges pending approval •
              </div>
            </div>

            {/* Main Task Launch Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white relative overflow-hidden shadow-sm">
              <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5">
                <Cpu className="w-32 h-32" />
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] bg-white/10 text-slate-300 font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider font-mono">Micro Curation Station</span>
                  <h3 className="text-lg font-extrabold tracking-tight mt-1">Ready to index daily pools?</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Active VIP Level: {user.vipTier}</p>
                </div>
              </div>

              <div className="mt-5 flex gap-3 items-center">
                <button
                  id="dashboard-start-tasks-btn"
                  onClick={() => setActiveScreen('TASKS')}
                  className="bg-white hover:bg-slate-100 text-slate-900 px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Tap Daily Tasks</span>
                </button>
                <span className="text-[10px] font-mono font-bold text-slate-300">
                  {tasks.filter(t => t.status === 'COMPLETED').length} / {tasks.length} Done Today
                </span>
              </div>
            </div>

            {/* Secondary features cards: NFT catalog & Referral Tree */}
            <div className="grid grid-cols-2 gap-3">
              <div 
                id="bento-nft"
                onClick={() => setActiveScreen('NFTS')}
                className="bg-white border border-slate-200 hover:border-slate-300 p-4 rounded-xl transition-all flex flex-col justify-between h-28 cursor-pointer shadow-sm"
              >
                <ImageIcon className="w-5 h-5 text-indigo-600" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">NFT Catalog</h4>
                  <p className="text-[9px] text-slate-500 mt-0.5">Curated digital assets</p>
                </div>
              </div>

              <div 
                id="bento-referral"
                onClick={() => setActiveScreen('REFERRALS')}
                className="bg-white border border-slate-200 hover:border-slate-300 p-4 rounded-xl transition-all flex flex-col justify-between h-28 cursor-pointer shadow-sm"
              >
                <UsersIcon className="w-5 h-5 text-emerald-600" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Referral Network</h4>
                  <p className="text-[9px] text-slate-500 mt-0.5">3-level commission tree</p>
                </div>
              </div>
            </div>

            {/* Quick accounting activity */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Ledger Feed</h4>
                <button 
                  id="dashboard-view-history-btn"
                  onClick={() => setActiveScreen('HISTORY')} 
                  className="text-[10px] text-slate-900 font-bold uppercase hover:underline"
                >
                  Full Sheet
                </button>
              </div>

              {transactions.length === 0 ? (
                <p className="text-[10px] text-slate-500 text-center py-2">No transactions logged yet.</p>
              ) : (
                <div className="space-y-2 max-h-24 overflow-y-auto">
                  {transactions.slice(0, 3).map((txn) => (
                    <div id={`dashboard-txn-${txn.id}`} key={txn.id} className="flex justify-between items-center text-[10px] py-1 border-b border-slate-100 last:border-0">
                      <div className="truncate pr-2">
                        <p className="font-semibold text-slate-800">{txn.description}</p>
                        <p className="text-[8px] text-slate-400 font-mono">{new Date(txn.timestamp).toLocaleTimeString()}</p>
                      </div>
                      <span className={`font-mono font-bold shrink-0 ${txn.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {txn.amount >= 0 ? '+' : ''}{txn.amount} ETB
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCREEN 3: TASK ENGINE (CLICKER INTERACTION) */}
        {user && activeScreen === 'TASKS' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="tasks-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">TASK Hub</h3>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <Cpu className="w-10 h-10 text-slate-400 mx-auto animate-spin mb-3" />
                <h4 className="text-xs font-bold text-slate-800">Synchronizing tasks ledger...</h4>
                <p className="text-[10px] text-slate-500 mt-1">Fetching global delivery queue cues.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Score panel */}
                <div className="bg-white border border-slate-200 p-3 rounded-xl flex justify-between items-center text-xs shadow-sm">
                  <span className="text-slate-500 font-semibold">Tasks completed today:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {tasks.filter(t => t.status === 'COMPLETED').length} / {tasks.length}
                  </span>
                </div>

                {/* Main active curation task */}
                {tasks.find(t => t.status === 'AVAILABLE') ? (() => {
                  const activeTask = tasks.find(t => t.status === 'AVAILABLE')!;
                  const nft = INITIAL_NFTS.find(n => n.id === activeTask.nftId) || INITIAL_NFTS[0];
                  const progressPct = (activeTask.tapsCompleted / activeTask.tapsRequired) * 100;
                  
                  return (
                    <div id={`active-task-${activeTask.id}`} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-sm">
                      {/* NFT Visual frame */}
                      <div className="relative h-44 rounded-xl overflow-hidden border border-slate-100">
                        <img 
                          src={nft.imageUrl} 
                          alt={nft.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                        
                        <div className="absolute bottom-3 left-3 right-3 text-white">
                          <span className="text-[8px] bg-black text-white px-1.5 py-0.5 rounded uppercase font-bold font-mono border border-slate-700">Digital Asset Queue Verified</span>
                          <h4 className="text-sm font-extrabold mt-1 truncate text-white">{nft.name}</h4>
                          <p className="text-[9px] text-slate-300">Creator: {nft.artist}</p>
                        </div>
                      </div>

                      {/* Micro Specs */}
                      <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px]">COMMISSION</span>
                          <span className="font-bold text-emerald-700 font-mono">+{activeTask.reward} ETB</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[8px]">QUEUE WEIGHT</span>
                          <span className="font-bold text-slate-800 font-mono">VIP {user.vipTier}</span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-bold font-mono text-slate-500">
                          <span>ASSET DELIVERY STATUS</span>
                          <span>{activeTask.tapsCompleted} / {activeTask.tapsRequired} STEPS</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                          <div 
                            className="bg-black h-full transition-all duration-150" 
                            style={{ width: `${progressPct}%` }} 
                          />
                        </div>
                      </div>

                      {/* Giant clicker button with satisfying tactile feedback */}
                      <div className="flex justify-center py-4 relative">
                        <button
                          id="task-clicker-button"
                          onClick={(e) => handleTaskTap(e, activeTask)}
                          className="w-24 h-24 bg-black rounded-full border-[5px] border-slate-200 flex flex-col items-center justify-center text-white font-black hover:bg-slate-900 transition-all shadow-sm active:scale-95 shrink-0 select-none relative overflow-hidden"
                        >
                          <Cpu className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
                          <span className="text-[11px] font-mono font-black tracking-wider mt-1">{progressPct > 0 ? `${Math.round(progressPct)}%` : 'DELIVER'}</span>
                          
                          {/* Inner glowing halo */}
                          <div className="absolute inset-0 border border-slate-400 rounded-full animate-ping pointer-events-none" style={{ animationDuration: '3s' }} />
                        </button>

                        {/* Floating reward text effect */}
                        <AnimatePresence>
                          {clicks.map((click) => (
                            <motion.span
                              key={click.id}
                              initial={{ opacity: 1, y: click.y - 10, scale: 0.8 }}
                              animate={{ opacity: 0, y: click.y - 80, scale: 1.2 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              className="absolute text-emerald-700 font-black text-xs font-mono drop-shadow-sm pointer-events-none z-40"
                              style={{ left: click.x }}
                            >
                              +{(click.amount / activeTask.tapsRequired).toFixed(2)} ETB
                            </motion.span>
                          ))}
                        </AnimatePresence>
                      </div>

                      <p className="text-[10px] text-slate-500 text-center">
                        Tap the delivery button to compile the digital metadata assets. Commissions disburse instantly upon final network verification.
                      </p>
                    </div>
                  );
                })() : (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
                    <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                    <h4 className="text-sm font-extrabold text-slate-900">Daily Pools Indexed Successfully</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      You have reached the maximum daily limit allowed for VIP {user.vipTier}.
                    </p>
                    <button
                      id="tasks-upgrade-vip-btn"
                      onClick={() => setActiveScreen('VIP')}
                      className="mt-4 bg-black hover:bg-slate-900 text-white font-black px-4 py-2 rounded-xl text-xs uppercase shadow-sm"
                    >
                      Upgrade VIP capacity
                    </button>
                  </div>
                )}

                {/* Showcase list of remaining tasks for today */}
                <div className="space-y-2">
                  <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Today's Remaining Pool</h4>
                  {tasks.filter(t => t.status === 'COMPLETED').map((task) => {
                    const nft = INITIAL_NFTS.find(n => n.id === task.nftId) || INITIAL_NFTS[0];
                    return (
                      <div id={`task-card-${task.id}`} key={task.id} className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center opacity-70 shadow-sm">
                        <div className="flex items-center gap-3">
                          <img src={nft.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover border border-slate-100" />
                          <div>
                            <p className="text-[11px] font-bold text-slate-800 truncate w-36">{task.name}</p>
                            <p className="text-[9px] text-slate-500 font-mono">Commission: {task.reward} ETB</p>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-md uppercase">
                          Verified
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SCREEN 4: VIP UPGRADES TIER SHOWCASE */}
        {user && wallet && activeScreen === 'VIP' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="vip-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">VIP Tier packages</h3>
            </div>

            {/* Error & Success prompts */}
            {vipError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl text-xs">
                {vipError}
              </div>
            )}
            {vipSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-3 rounded-xl text-xs font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> VIP Upgrade verified! Pool re-indexed.
              </div>
            )}

            {/* Header info */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs text-slate-500 shadow-sm">
              <span className="font-extrabold text-slate-800 block uppercase mb-1">VIP Accounting Scaling</span>
              Upgrading unlocks more curation tasks per day, higher baseline task reward payouts, and higher commission multiplier indices. Commission cost is deducted directly from available balances.
            </div>

            {/* Showcase list */}
            <div className="space-y-3">
              {INITIAL_VIP_PLANS.map((plan) => {
                const isCurrent = user.vipTier === plan.tier;
                const isLower = user.vipTier > plan.tier;
                
                return (
                  <div 
                    id={`vip-card-${plan.tier}`}
                    key={plan.tier} 
                    className={`border rounded-2xl p-4 flex justify-between items-center relative transition-all shadow-sm ${
                      isCurrent 
                        ? 'bg-slate-50 border-black' 
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-1 max-w-[180px]">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-black ${isCurrent ? 'text-black' : 'text-slate-900'}`}>
                          {plan.name}
                        </span>
                        {isCurrent && (
                          <span className="bg-black text-white font-black text-[8px] px-1.5 py-0.5 rounded uppercase">Active</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">{plan.description}</p>
                      
                      <div className="flex gap-2 text-[9px] font-mono font-bold pt-1.5 text-slate-400">
                        <span>{plan.dailyLimit} Tasks/day</span>
                        <span>•</span>
                        <span>{plan.commissionMultiplier}x Reward</span>
                      </div>
                    </div>

                    <div className="text-right">
                      {plan.cost > 0 ? (
                        <p className="text-xs font-black font-mono text-slate-900 mb-2">{plan.cost} ETB</p>
                      ) : (
                        <p className="text-xs font-black text-emerald-700 mb-2 font-mono">FREE</p>
                      )}

                      {isCurrent ? (
                        <span className="text-[10px] text-black font-bold uppercase font-mono">Selected</span>
                      ) : isLower ? (
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Downgrade Locked</span>
                      ) : (
                        <button
                          id={`purchase-vip-btn-${plan.tier}`}
                          onClick={() => handleVipUpgrade(plan.tier)}
                          className="bg-black hover:bg-slate-900 text-white font-black px-3 py-1.5 rounded-lg text-[10px] uppercase transition-all shadow-sm"
                        >
                          Unlock
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SCREEN 5: NFT CATALOG */}
        {user && activeScreen === 'NFTS' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="nfts-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">NFT Collections</h3>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {INITIAL_NFTS.map((nft) => (
                <div id={`nft-item-card-${nft.id}`} key={nft.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="relative h-44 border-b border-slate-100">
                    <img 
                      src={nft.imageUrl} 
                      alt={nft.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    
                    <span className="absolute top-3 right-3 bg-black/85 backdrop-blur-md text-[9px] font-bold font-mono text-white px-2.5 py-1 rounded-full border border-slate-850 shadow-sm">
                      ETB {nft.price.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div>
                      <h4 className="text-xs font-black text-slate-900">{nft.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{nft.description}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 text-[9px] font-mono border-t border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[8px]">ARTIST</span>
                        <span className="font-bold text-slate-800">{nft.artist}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[8px]">BLOCKCHAIN</span>
                        <span className="font-bold text-slate-800 truncate block w-20">{nft.blockchain}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[8px]">BASE REWARD</span>
                        <span className="font-bold text-emerald-700">{nft.dailyReward} ETB/day</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SCREEN 6: REFERRAL NETWORK PROMOTIONS */}
        {user && activeScreen === 'REFERRALS' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="referrals-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Commission Network</h3>
            </div>

            {/* Explainer card */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2.5 shadow-sm">
              <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 uppercase font-mono">
                <Trophy className="w-4 h-4 text-slate-800" />
                3-Level Referral Matrix
              </h4>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Invite friends and scale your earnings! Earn automatic commissions from the task rewards of your downlines across three tier steps:
              </p>
              <div className="grid grid-cols-3 gap-2 text-center pt-1.5">
                <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl shadow-sm">
                  <span className="text-xs font-bold text-emerald-700 block">10%</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase">Level 1</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl shadow-sm">
                  <span className="text-xs font-bold text-amber-700 block">5%</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase">Level 2</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl shadow-sm">
                  <span className="text-xs font-bold text-indigo-600 block">2%</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase">Level 3</span>
                </div>
              </div>
            </div>

            {/* Referral Code copy */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2 text-xs shadow-sm">
              <span className="text-[10px] text-slate-500 block uppercase font-mono font-bold tracking-wider">Referral Code</span>
              <div className="flex gap-2">
                <div className="bg-slate-50 border border-slate-200 text-black px-3.5 py-2.5 rounded-xl font-mono font-bold uppercase tracking-wider flex-1 text-center border-dashed">
                  {user.referralCode}
                </div>
                <button
                  id="copy-ref-link-btn"
                  onClick={copyReferralLink}
                  className="bg-black hover:bg-slate-900 text-white px-3 py-2.5 rounded-xl font-bold flex items-center justify-center transition-all shadow-sm"
                  title="Copy referral code"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copiedLink ? (
                <p className="text-[9px] text-emerald-700 font-bold text-center">Referral code copied!</p>
              ) : (
                <p className="text-[9px] text-slate-400 font-medium text-center italic">No need to copy any link.</p>
              )}
            </div>

            {/* Network Count Stats */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Network Partner Breakdown</h4>
              
              <div className="space-y-2">
                <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />
                    <span className="text-xs font-semibold text-slate-800">Level 1 (Directs)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-xs">{referrals.l1.length} accounts</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 bg-amber-600 rounded-full" />
                    <span className="text-xs font-semibold text-slate-800">Level 2 (Indirects)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-xs">{referrals.l2.length} accounts</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
                    <span className="text-xs font-semibold text-slate-800">Level 3 (Generations)</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-xs">{referrals.l3.length} accounts</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 7: ACCOUNT HISTORY & TRANS_LOGS */}
        {user && activeScreen === 'HISTORY' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="history-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Account logs</h3>
            </div>

            {/* List of transactions */}
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs bg-white rounded-2xl border border-slate-200 shadow-sm">
                No ledger activity logged yet.
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((txn) => (
                  <div id={`history-txn-row-${txn.id}`} key={txn.id} className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-sm">
                    <div className="space-y-1 max-w-[210px]">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                          txn.type === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          txn.type === 'WITHDRAWAL' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                          txn.type === 'VIP_UPGRADE' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                          'bg-indigo-50 text-indigo-700 border-indigo-100'
                        }`}>
                          {txn.type}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">{new Date(txn.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-[11px] text-slate-800 leading-tight font-semibold">{txn.description}</p>
                      <p className="text-[8px] text-slate-400 font-mono">Reference: {txn.id}</p>
                    </div>

                    <span className={`font-mono font-bold text-xs ${txn.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {txn.amount >= 0 ? '+' : ''}{txn.amount} ETB
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCREEN 8: DEPOSIT SYSTEM PAYMENT CHANNELS */}
        {user && activeScreen === 'DEPOSIT' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="deposit-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Balance Recharge</h3>
            </div>

            {depError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl text-xs">
                {depError}
              </div>
            )}
            {depSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-xl text-xs space-y-2 shadow-sm">
                <p className="font-bold uppercase">Deposit submission logged!</p>
                <p className="text-slate-600">Your transfer reference code has been securely broadcast to the ledger auditors. Please allow up to 5 minutes for approval inside the Admin Command Panel.</p>
              </div>
            )}

            <form id="deposit-form" onSubmit={handleDepositSubmit} className="space-y-4">
              {/* Payment gateway selection */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Payment Gateway Provider</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'TELEBIRR', label: 'Telebirr', desc: 'Fast & Instant Payout' }
                  ].map((gateway) => {
                    return (
                      <button
                        id={`deposit-gateway-${gateway.id.toLowerCase()}`}
                        key={gateway.id}
                        type="button"
                        onClick={() => setDepGateway(gateway.id as PaymentMethod)}
                        className="p-3 border bg-slate-50 border-black text-black font-bold rounded-xl flex flex-col items-center justify-center shadow-sm"
                      >
                        <span className="text-xs">{gateway.label}</span>
                        <span className="text-[7px] text-slate-400 mt-0.5">{gateway.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Account deposit address instructions */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-2 shadow-sm">
                <span className="font-extrabold text-slate-800 block uppercase font-mono">Transfer Instructions</span>
                
                <p className="text-slate-500 leading-relaxed text-[11px]">
                  Execute a transfer to our verified deposit agent on <span className="font-bold text-slate-900">Telebirr</span> for instant automated activation:
                </p>
                <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs font-mono shadow-sm space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gateway Account:</span>
                    <span className="font-bold text-slate-800">Verified Agent (Fast Way)</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-slate-400">GSM / Acc Number:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-emerald-700">
                        {revealAgentNumber ? '+251924643520' : '+2519246*****'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText('+251924643520');
                          setRevealAgentNumber(true);
                          alert('Copied verified agent phone +251924643520 to clipboard!');
                        }}
                        className="bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 p-1 rounded text-emerald-700 flex items-center gap-0.5 text-[9px] uppercase font-bold transition-all"
                      >
                        <Copy className="w-3 h-3" /> Reveal & Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Amount to recharge (ETB)</label>
                <input
                  id="deposit-amount-input"
                  type="number"
                  required
                  placeholder="e.g. 500"
                  value={depAmount}
                  onChange={e => setDepAmount(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold shadow-sm"
                />
              </div>

              {/* Screenshot Proof Uploader */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Screenshot Proof (Photo Proof of Deposit)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-50 transition-colors relative">
                  <input
                    id="deposit-photo-upload"
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setDepPhotoName(e.target.files[0].name);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <ImageIcon className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] font-bold text-slate-600 block">
                    {depPhotoName ? `✓ ${depPhotoName}` : "Click or drag/drop to upload photo proof"}
                  </span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">JPEG, PNG up to 5MB (Required)</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Transaction Reference Number</label>
                <input
                  id="deposit-ref-input"
                  type="text"
                  required
                  placeholder="e.g. TXN12345678"
                  value={depReference}
                  onChange={e => setDepReference(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold uppercase tracking-widest placeholder-slate-300 shadow-sm"
                />
              </div>

              {/* Payment Slow warning contacts on CS */}
              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-[10px] text-amber-900 space-y-1 flex items-start gap-2">
                <Headphones className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold uppercase block text-amber-950">Payment Slow?</span>
                  <p className="text-slate-600 leading-normal">If your transaction is slow to verify, contact CS directly for instant processing:</p>
                  <a
                    href="https://wa.me/251924643520"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 mt-1 hover:underline"
                  >
                    <span>Contact CS Agent WhatsApp</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              <button
                id="deposit-submit-btn"
                type="submit"
                className="w-full bg-black hover:bg-slate-900 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                Submit proof of transfer
              </button>
            </form>
          </div>
        )}

        {/* SCREEN 9: WITHDRAW SYSTEM SETTINGS */}
        {user && wallet && activeScreen === 'WITHDRAW' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <button 
                id="withdraw-back-btn"
                onClick={() => setActiveScreen('DASHBOARD')} 
                className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
              >
                Back
              </button>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Request Payout</h3>
            </div>

            {wthError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-xl text-xs">
                {wthError}
              </div>
            )}
            {wthSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-xl text-xs space-y-2 shadow-sm">
                <p className="font-bold uppercase">Withdrawal Pending!</p>
                <p className="text-slate-600">Your available ledger balance has been lock-staged. The administrative payout department is validating branch details. Check status inside your history logs.</p>
              </div>
            )}

            {/* Current Balance */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex justify-between items-center text-xs shadow-sm">
              <span className="text-slate-500">Available ledger balance:</span>
              <span className="font-bold text-emerald-700 font-mono">{wallet.availableBalance.toLocaleString()} ETB</span>
            </div>

            <form id="withdrawal-form" onSubmit={handleWithdrawSubmit} className="space-y-4">
              {/* Payment gateway selection */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Payment Gateway Provider</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'TELEBIRR', label: 'telebirr' },
                    { id: 'CBE', label: 'CBE Birr' },
                    { id: 'AWASH', label: 'Awash' },
                    { id: 'DASHEN', label: 'Dashen Bank' },
                    { id: 'BOA', label: 'Abyssinia (BOA)' }
                  ].map((gateway) => {
                    const isSel = wthGateway === gateway.id;
                    return (
                      <button
                        id={`withdraw-gateway-${gateway.id.toLowerCase()}`}
                        key={gateway.id}
                        type="button"
                        onClick={() => setWthGateway(gateway.id as PaymentMethod)}
                        className={`p-2.5 border rounded-xl flex flex-col items-center justify-center transition-all shadow-sm ${
                          isSel
                            ? 'bg-slate-50 border-black text-black font-bold font-mono'
                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 font-mono'
                        }`}
                      >
                        <span className="text-[11px]">{gateway.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inputs */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Amount to withdraw (ETB)</label>
                <input
                  id="withdraw-amount-input"
                  type="number"
                  required
                  placeholder="e.g. 100"
                  value={wthAmount}
                  onChange={e => setWthAmount(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Mobile Account / Card / Bank Number</label>
                <input
                  id="withdraw-account-input"
                  type="text"
                  required
                  placeholder="e.g. 0912345678 or Bank Account"
                  value={wthAccount}
                  onChange={e => setWthAccount(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black font-mono w-full font-bold shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 block font-semibold">Account Holder Full Name</label>
                <input
                  id="withdraw-holder-input"
                  type="text"
                  required
                  placeholder="e.g. Abebe Kebede"
                  value={wthHolder}
                  onChange={e => setWthHolder(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black w-full font-semibold shadow-sm"
                />
              </div>

              <button
                id="withdraw-submit-btn"
                type="submit"
                className="w-full bg-black hover:bg-slate-900 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
              >
                Validate & request payout
              </button>
            </form>
          </div>
        )}

        {/* SCREEN 10: NOTIFICATION INBOX */}
        {user && activeScreen === 'NOTIFS' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button 
                  id="notifs-back-btn"
                  onClick={() => setActiveScreen('DASHBOARD')} 
                  className="bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 rounded-lg hover:text-black uppercase shadow-sm"
                >
                  Back
                </button>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">Inbox Alerts</h3>
              </div>
              
              {notifications.length > 0 && (
                <button
                  id="notifs-clear-btn"
                  onClick={onClearNotifications}
                  className="text-[9px] text-rose-600 font-bold uppercase hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                Inbox is empty. Excellent system state!
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((notif) => (
                  <div
                    id={`notification-row-${notif.id}`}
                    key={notif.id}
                    onClick={() => onReadNotification(notif.id)}
                    className={`border rounded-xl p-3.5 space-y-1 relative cursor-pointer transition-all ${
                      notif.read 
                        ? 'bg-slate-50 border-slate-200 opacity-70' 
                        : 'bg-white border-slate-300 shadow-sm'
                    }`}
                  >
                    {!notif.read && (
                      <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-black rounded-full" />
                    )}
                    <h4 className="text-xs font-black text-slate-800">{notif.title}</h4>
                    <p className="text-[10px] text-slate-500 leading-tight">{notif.message}</p>
                    <span className="text-[8px] text-slate-400 font-mono block pt-1">{new Date(notif.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BOTTOM NAV BAR (Shown when logged in) */}
        {user && activeScreen !== 'AUTH' && (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2.5 flex justify-between items-center z-40 shrink-0 shadow-lg">
            {[
              { id: 'DASHBOARD', label: 'Home', icon: WalletIcon },
              { id: 'TASKS', label: 'TASK', icon: Cpu },
              { id: 'VIP', label: 'VIP Tiers', icon: Trophy },
              { id: 'NFTS', label: 'Gallery', icon: ImageIcon },
              { id: 'REFERRALS', label: 'Account', icon: UsersIcon }
            ].map((nav) => {
              const Icon = nav.icon;
              const isSel = activeScreen === nav.id;
              return (
                <button
                  id={`bottom-nav-${nav.id.toLowerCase()}`}
                  key={nav.id}
                  onClick={() => setActiveScreen(nav.id)}
                  className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-all ${
                    isSel ? 'text-black font-bold' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">{nav.label}</span>
                </button>
              );
            })}
          </div>
        )}

      </div>

      {/* Device Home Button Mock */}
      <div className="h-6 bg-white flex items-center justify-center shrink-0 z-40 pb-2 border-t border-slate-100">
        <div className="w-24 h-1 bg-slate-200 rounded-full" />
      </div>

    </div>
  );
}
