import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  User,
  Wallet,
  Transaction,
  Deposit,
  Withdrawal,
  SystemNotification,
  TaskState,
  AuditLog,
  VIPPlan,
  NFTItem
} from './src/types';
import { INITIAL_VIP_PLANS, INITIAL_NFTS } from './src/data/mockData';

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), 'src', 'data', 'db-state.json');

app.use(express.json());

// Initialize in-memory database state
interface DbState {
  users: User[];
  wallets: Record<string, Wallet>;
  transactions: Transaction[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  notifications: SystemNotification[];
  tasks: TaskState[];
  auditLogs: AuditLog[];
}

let state: DbState = {
  users: [],
  wallets: {},
  transactions: [],
  deposits: [],
  withdrawals: [],
  notifications: [],
  tasks: [],
  auditLogs: []
};

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Helper to save state to disk
function saveState() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database state:', err);
  }
}

// Helper to record audit logs
function logAudit(userId: string, action: string, details: string, ip: string = '127.0.0.1') {
  const audit: AuditLog = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    userId,
    action,
    details,
    ipAddress: ip,
    timestamp: new Date().toISOString()
  };
  state.auditLogs.unshift(audit);
  saveState();
}

// Helper to push system notifications
function pushNotification(userId: string, title: string, message: string) {
  const notification: SystemNotification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    userId,
    title,
    message,
    read: false,
    timestamp: new Date().toISOString()
  };
  state.notifications.unshift(notification);
  saveState();
}

// Helper to add double-entry ledger item
function addLedgerTransaction(
  userId: string,
  phone: string,
  type: Transaction['type'],
  amount: number,
  description: string,
  balanceAfter: number
) {
  const txn: Transaction = {
    id: `TXN-${Date.now()}-${Math.random().toString(10).substr(2, 6).toUpperCase()}`,
    userId,
    phone,
    type,
    amount,
    description,
    balanceAfter,
    timestamp: new Date().toISOString()
  };
  state.transactions.unshift(txn);
  saveState();
}

// Load state from file or seed with high-fidelity realistic accounts
function loadState() {
  if (fs.existsSync(DB_PATH)) {
    try {
      const fileData = fs.readFileSync(DB_PATH, 'utf-8');
      state = JSON.parse(fileData);
      console.log('Database state successfully loaded from file.');
      return;
    } catch (e) {
      console.warn('Could not parse db-state.json, seeding database afresh.');
    }
  }

  // Seeding initial high-fidelity users and histories
  console.log('Seeding initial ledger database state...');
  
  // Seed User 1: Abebe Kebede (+251911111111) - VIP 3 (Sponsor L3)
  const u1: User = {
    id: 'u-1',
    phone: '+251911111111',
    fullName: 'Abebe Kebede',
    referralCode: 'ABEBE111',
    referredBy: null,
    vipTier: 3,
    registeredAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    deviceFingerprint: 'mock-fp-abebe',
    status: 'ACTIVE'
  };

  // Seed User 2: Aster Alamu (+251922222222) - VIP 2 (Sponsor L2)
  const u2: User = {
    id: 'u-2',
    phone: '+251922222222',
    fullName: 'Aster Alamu',
    referralCode: 'ASTER222',
    referredBy: 'ABEBE111',
    vipTier: 2,
    registeredAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    deviceFingerprint: 'mock-fp-aster',
    status: 'ACTIVE'
  };

  // Seed User 3: Yonas Birru (+251933333333) - VIP 1 (Sponsor L1)
  const u3: User = {
    id: 'u-3',
    phone: '+251933333333',
    fullName: 'Yonas Birru',
    referralCode: 'YONAS333',
    referredBy: 'ASTER222',
    vipTier: 1,
    registeredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    deviceFingerprint: 'mock-fp-yonas',
    status: 'ACTIVE'
  };

  state.users = [u1, u2, u3];

  // Seed Wallets
  state.wallets[u1.id] = {
    userId: u1.id,
    availableBalance: 4250,
    lockedBalance: 0,
    commissionEarned: 1800,
    referralBonus: 1450,
    totalRecharged: 3000,
    totalWithdrawn: 1000
  };

  state.wallets[u2.id] = {
    userId: u2.id,
    availableBalance: 1150,
    lockedBalance: 500, // pending withdrawal simulated
    commissionEarned: 750,
    referralBonus: 400,
    totalRecharged: 1500,
    totalWithdrawn: 500
  };

  state.wallets[u3.id] = {
    userId: u3.id,
    availableBalance: 480,
    lockedBalance: 0,
    commissionEarned: 180,
    referralBonus: 0,
    totalRecharged: 300,
    totalWithdrawn: 0
  };

  // Seed some historic ledger entries
  state.transactions = [
    {
      id: 'TXN-H1',
      userId: u1.id,
      phone: u1.phone,
      type: 'DEPOSIT',
      amount: 3000,
      description: 'CBE Bank Transfer Approved deposit',
      balanceAfter: 3000,
      timestamp: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H2',
      userId: u1.id,
      phone: u1.phone,
      type: 'VIP_UPGRADE',
      amount: 3000,
      description: 'Purchased Standard VIP 3 Tier Package',
      balanceAfter: 0,
      timestamp: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H3',
      userId: u2.id,
      phone: u2.phone,
      type: 'DEPOSIT',
      amount: 1500,
      description: 'Telebirr Online Transfer Approved deposit',
      balanceAfter: 1500,
      timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H4',
      userId: u2.id,
      phone: u2.phone,
      type: 'VIP_UPGRADE',
      amount: 1000,
      description: 'Purchased Standard VIP 2 Tier Package',
      balanceAfter: 500,
      timestamp: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H5',
      userId: u1.id,
      phone: u1.phone,
      type: 'REFERRAL_L1_COMMISSION',
      amount: 120, // 12% of 1000
      description: 'Level 1 Referral VIP Upgrade Commission from Aster (+251922222222)',
      balanceAfter: 120,
      timestamp: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H6',
      userId: u3.id,
      phone: u3.phone,
      type: 'DEPOSIT',
      amount: 300,
      description: 'Awash Bank Deposit Approved',
      balanceAfter: 300,
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H7',
      userId: u3.id,
      phone: u3.phone,
      type: 'VIP_UPGRADE',
      amount: 300,
      description: 'Purchased Starter VIP 1 Tier Package',
      balanceAfter: 0,
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H8',
      userId: u2.id,
      phone: u2.phone,
      type: 'REFERRAL_L1_COMMISSION',
      amount: 36, // 12% of 300
      description: 'Level 1 Referral VIP Upgrade Commission from Yonas (+251933333333)',
      balanceAfter: 536,
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TXN-H9',
      userId: u1.id,
      phone: u1.phone,
      type: 'REFERRAL_L2_COMMISSION',
      amount: 18, // 6% of 300
      description: 'Level 2 Referral VIP Upgrade Commission from Yonas (+251933333333)',
      balanceAfter: 138,
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Seed Deposits (1 approved, 1 pending to let the user approve!)
  state.deposits = [
    {
      id: 'dep-1',
      userId: u2.id,
      phone: u2.phone,
      amount: 1500,
      paymentMethod: 'TELEBIRR',
      referenceNumber: 'TXN918273645',
      status: 'APPROVED',
      timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'dep-pending',
      userId: u3.id,
      phone: u3.phone,
      amount: 500,
      paymentMethod: 'CBE',
      referenceNumber: 'CBE88712635A',
      status: 'PENDING',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
    }
  ];

  // Seed pending withdrawal
  state.withdrawals = [
    {
      id: 'wth-pending',
      userId: u2.id,
      phone: u2.phone,
      amount: 500,
      paymentMethod: 'TELEBIRR',
      bankAccountNumber: '0922222222',
      accountHolderName: 'Aster Alamu',
      status: 'PENDING',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() // 1 hour ago
    }
  ];

  // Seed notifications
  state.notifications = [
    {
      id: 'notif-1',
      userId: u3.id,
      title: 'Welcome to EthioTask!',
      message: 'Explore our catalog of digital NFTs and upgrade your VIP level to earn continuous commissions.',
      read: false,
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Seed some task logs
  state.tasks = [];

  // Seed Audit Logs
  state.auditLogs = [
    {
      id: 'audit-1',
      userId: 'SYSTEM',
      action: 'SYSTEM_BOOT',
      details: 'EthioTask accounting ledger database seeded successfully.',
      ipAddress: '127.0.0.1',
      timestamp: new Date().toISOString()
    }
  ];

  saveState();
}

// Perform seed on setup
loadState();

/* =========================================
   API ENDPOINTS
   ========================================= */

// Health & System status
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Register User
app.post('/api/auth/register', (req, res) => {
  const { phone, fullName, deviceFingerprint } = req.body;

  if (!phone || phone.trim().length === 0) {
    return res.status(400).json({ error: 'Valid phone number is required.' });
  }

  if (!fullName || fullName.trim().length === 0) {
    return res.status(400).json({ error: 'Full name is required.' });
  }

  // Check unique user
  const exists = state.users.find(u => u.phone === phone);
  if (exists) {
    return res.status(400).json({ error: 'Phone number already registered.' });
  }

  // Generate unique referral code (e.g. 5544BH)
  let referralCode = '';
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < 6; i++) {
    referralCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const userId = `u-${Date.now()}`;
  const newUser: User = {
    id: userId,
    phone,
    fullName: fullName.trim(),
    referralCode,
    referredBy: null,
    vipTier: 0, // Free Trial
    registeredAt: new Date().toISOString(),
    deviceFingerprint: deviceFingerprint || 'unknown-browser',
    status: 'ACTIVE'
  };

  const newWallet: Wallet = {
    userId,
    availableBalance: 500, // 500 ETB Welcome Bonus
    lockedBalance: 0,
    commissionEarned: 0,
    referralBonus: 0,
    totalRecharged: 0,
    totalWithdrawn: 0
  };

  state.users.push(newUser);
  state.wallets[userId] = newWallet;

  addLedgerTransaction(
    userId,
    phone,
    'ADMIN_ADJUSTMENT',
    500,
    'Welcome Bonus (Trading Credit)',
    500
  );

  pushNotification(userId, 'Welcome Package', 'Your account has been verified! Get started with 500 ETB welcome trading credit and complete 4 tasks daily.');
  logAudit(userId, 'USER_REGISTERED', `Phone ${phone} verified under registration.`);
  saveState();

  res.json({ user: newUser, wallet: newWallet });
});

// Login User
app.post('/api/auth/login', (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required.' });
  }

  const user = state.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Account not found. Please register first.' });
  }

  if (user.status === 'SUSPENDED') {
    return res.status(403).json({ error: 'Your account has been locked due to security anomalies.' });
  }

  const wallet = state.wallets[user.id];
  logAudit(user.id, 'USER_LOGIN', `Successful login verification`);
  res.json({ user, wallet });
});

// Get user state context
app.get('/api/users/:userId/state', (req, res) => {
  const { userId } = req.params;
  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const wallet = state.wallets[userId] || {
    userId, availableBalance: 0, lockedBalance: 0, commissionEarned: 0, referralBonus: 0, totalRecharged: 0, totalWithdrawn: 0
  };

  const txns = state.transactions.filter(t => t.userId === userId);
  const deps = state.deposits.filter(d => d.userId === userId);
  const wths = state.withdrawals.filter(w => w.userId === userId);
  const notifs = state.notifications.filter(n => n.userId === userId);
  const userTasks = state.tasks.filter(t => t.userId === userId);

  // Referral counts (L1, L2, L3)
  // L1: users whose referredBy === user.referralCode
  const l1Users = state.users.filter(u => u.referredBy === user.referralCode);
  const l1Codes = l1Users.map(u => u.referralCode);

  // L2: users whose referredBy is in l1Codes
  const l2Users = state.users.filter(u => u.referredBy && l1Codes.includes(u.referredBy));
  const l2Codes = l2Users.map(u => u.referralCode);

  // L3: users whose referredBy is in l2Codes
  const l3Users = state.users.filter(u => u.referredBy && l2Codes.includes(u.referredBy));

  res.json({
    user,
    wallet,
    transactions: txns,
    deposits: deps,
    withdrawals: wths,
    notifications: notifs,
    tasks: userTasks,
    referrals: {
      l1: l1Users.map(u => ({ id: u.id, phone: u.phone, registeredAt: u.registeredAt, vipTier: u.vipTier })),
      l2: l2Users.map(u => ({ id: u.id, phone: u.phone, registeredAt: u.registeredAt, vipTier: u.vipTier })),
      l3: l3Users.map(u => ({ id: u.id, phone: u.phone, registeredAt: u.registeredAt, vipTier: u.vipTier }))
    }
  });
});

// Mark notification read
app.post('/api/notifications/:notifId/read', (req, res) => {
  const { notifId } = req.params;
  const notif = state.notifications.find(n => n.id === notifId);
  if (notif) {
    notif.read = true;
    saveState();
  }
  res.json({ success: true });
});

// Clear all notifications
app.post('/api/users/:userId/notifications/clear', (req, res) => {
  const { userId } = req.params;
  state.notifications = state.notifications.filter(n => n.userId !== userId);
  saveState();
  res.json({ success: true });
});

// Request Deposit (CBE/Telebirr/Awash)
app.post('/api/wallet/deposit', (req, res) => {
  const { userId, amount, paymentMethod, referenceNumber } = req.body;

  if (!userId || !amount || amount <= 0 || !paymentMethod || !referenceNumber) {
    return res.status(400).json({ error: 'Incomplete deposit payload.' });
  }

  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Check unique transaction reference to prevent double submission
  const dupRef = state.deposits.find(d => d.referenceNumber.trim().toUpperCase() === referenceNumber.trim().toUpperCase());
  if (dupRef) {
    return res.status(400).json({ error: 'This Transaction Reference Number has already been submitted.' });
  }

  const deposit: Deposit = {
    id: `dep-${Date.now()}`,
    userId,
    phone: user.phone,
    amount: parseFloat(amount),
    paymentMethod,
    referenceNumber: referenceNumber.trim().toUpperCase(),
    status: 'PENDING',
    timestamp: new Date().toISOString()
  };

  state.deposits.unshift(deposit);
  logAudit(userId, 'DEPOSIT_REQUEST', `Requested ${amount} Birr deposit via ${paymentMethod}. Ref: ${referenceNumber}`);
  pushNotification(userId, 'Deposit Request Submitted', `Your recharge request of ${amount} Birr (${paymentMethod}) is awaiting admin ledger audit.`);
  saveState();

  res.json({ deposit });
});

// Request Withdrawal
app.post('/api/wallet/withdraw', (req, res) => {
  const { userId, amount, paymentMethod, bankAccountNumber, accountHolderName } = req.body;

  if (!userId || !amount || amount <= 0 || !paymentMethod || !bankAccountNumber || !accountHolderName) {
    return res.status(400).json({ error: 'Incomplete withdrawal fields.' });
  }

  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (user.vipTier < 1) {
    return res.status(400).json({ error: 'Withdrawal is locked for VIP 0 (Free Trial). You must deposit 500 ETB to reach 1200 ETB and upgrade to VIP 1 to unlock withdrawals.' });
  }

  const wallet = state.wallets[userId];
  const wAmount = parseFloat(amount);

  if (wAmount < 2000) {
    return res.status(400).json({ error: 'Minimum withdrawal amount is 2000 ETB. Keep completing daily tasks and growing your deposits to earn more commissions!' });
  }

  // Check if they have completed tasks
  const completedTasks = state.tasks.filter(t => t.userId === userId && t.status === 'COMPLETED');
  if (completedTasks.length === 0) {
    return res.status(400).json({ error: 'You must complete your daily curation tasks before requesting a withdrawal.' });
  }

  if (wallet.availableBalance < wAmount) {
    return res.status(400).json({ error: 'Insufficient available History balance.' });
  }

  // Deduct available balance and place it into pending / lock it
  wallet.availableBalance -= wAmount;
  wallet.lockedBalance += wAmount;

  const withdrawal: Withdrawal = {
    id: `wth-${Date.now()}`,
    userId,
    phone: user.phone,
    amount: wAmount,
    paymentMethod,
    bankAccountNumber,
    accountHolderName,
    status: 'PENDING',
    timestamp: new Date().toISOString()
  };

  state.withdrawals.unshift(withdrawal);

  addLedgerTransaction(
    userId,
    user.phone,
    'WITHDRAWAL',
    -wAmount,
    `Withdrawal Request to ${paymentMethod} (${bankAccountNumber}) - Processing`,
    wallet.availableBalance
  );

  logAudit(userId, 'WITHDRAW_REQUEST', `Requested withdrawal of ${wAmount} Birr to ${paymentMethod}. Account: ${bankAccountNumber}`);
  pushNotification(userId, 'Withdrawal Submitted', `Your payout request of ${wAmount} Birr is pending verification. Account: ${bankAccountNumber}`);
  saveState();

  res.json({ withdrawal, wallet });
});

// Create/Generate Daily Tasks for User
app.get('/api/users/:userId/tasks', (req, res) => {
  const { userId } = req.params;
  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const plan = INITIAL_VIP_PLANS.find(p => p.tier === user.vipTier) || INITIAL_VIP_PLANS[0];

  // Get active tasks for today (UTC check)
  const todayStr = new Date().toISOString().split('T')[0];
  let activeTasks = state.tasks.filter(t => t.userId === userId && t.timestamp.startsWith(todayStr));

  // If no tasks exist for today, generate them based on VIP Plan and NFT list
  if (activeTasks.length === 0) {
    // Generate new tasks
    const limit = plan.dailyLimit;
    const generated: TaskState[] = [];
    
    for (let i = 0; i < limit; i++) {
      // Rotate among the mock NFTs
      const nft = INITIAL_NFTS[i % INITIAL_NFTS.length];
      
      let taskReward = nft.dailyReward * plan.commissionMultiplier;
      if (user.vipTier === 0) {
        taskReward = 50.00; // 50 ETB commission
      } else if (user.vipTier === 1) {
        taskReward = 60.00; // 60 ETB commission
      }

      const newTask: TaskState = {
        id: `task-${userId}-${i}-${Date.now()}`,
        userId,
        nftId: nft.id,
        name: `${nft.name} - Delivery Queue #${i + 100}`,
        reward: Math.round(taskReward * 100) / 100,
        tapsRequired: nft.tapCountRequired,
        tapsCompleted: 0,
        status: 'AVAILABLE',
        timestamp: new Date().toISOString()
      };
      generated.push(newTask);
      state.tasks.unshift(newTask);
    }
    activeTasks = generated;
    logAudit(userId, 'TASKS_GENERATED', `Generated ${limit} daily tasks for VIP ${user.vipTier}`);
    saveState();
  }

  res.json({ tasks: activeTasks });
});

// Tap/Iterate Task (micro progress)
app.post('/api/tasks/:taskId/tap', (req, res) => {
  const { taskId } = req.params;
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.status === 'COMPLETED') return res.status(400).json({ error: 'Task already completed' });

  task.tapsCompleted += 1;
  if (task.tapsCompleted >= task.tapsRequired) {
    task.status = 'COMPLETED';

    // Disburse funds to user wallet
    const wallet = state.wallets[task.userId];
    const user = state.users.find(u => u.id === task.userId)!;

    wallet.availableBalance = Math.round((wallet.availableBalance + task.reward) * 100) / 100;
    wallet.commissionEarned = Math.round((wallet.commissionEarned + task.reward) * 100) / 100;

    addLedgerTransaction(
      task.userId,
      user.phone,
      'TASK_COMMISSION',
      task.reward,
      `Completed micro-curation task for NFT ID: ${task.nftId}`,
      wallet.availableBalance
    );

    pushNotification(
      task.userId,
      'Task Commission Awarded',
      `You completed curation of "${task.name}" and earned ${task.reward} Birr.`
    );

    logAudit(task.userId, 'TASK_COMPLETED', `Earned ${task.reward} Birr completing task ${taskId}`);

    // ===== 3-LEVEL REFERRAL SYSTEM COMMISSION DISTRIBUTION =====
    // Level 1: Direct Referrer
    let level1Sponsor: User | null = null;
    if (user.referredBy) {
      level1Sponsor = state.users.find(u => u.referralCode === user.referredBy) || null;
      if (level1Sponsor) {
        const l1Commission = Math.round((task.reward * 0.10) * 100) / 100; // 10%
        const l1Wallet = state.wallets[level1Sponsor.id];
        l1Wallet.availableBalance = Math.round((l1Wallet.availableBalance + l1Commission) * 100) / 100;
        l1Wallet.referralBonus = Math.round((l1Wallet.referralBonus + l1Commission) * 100) / 100;

        addLedgerTransaction(
          level1Sponsor.id,
          level1Sponsor.phone,
          'REFERRAL_L1_COMMISSION',
          l1Commission,
          `Level 1 Task Commission from referred user ${user.phone}`,
          l1Wallet.availableBalance
        );

        pushNotification(
          level1Sponsor.id,
          'Level 1 Commission Received',
          `Earned ${l1Commission} Birr (10%) from active partner ${user.phone}.`
        );

        // Level 2: Sponsor of Sponsor
        let level2Sponsor: User | null = null;
        if (level1Sponsor.referredBy) {
          level2Sponsor = state.users.find(u => u.referralCode === level1Sponsor!.referredBy) || null;
          if (level2Sponsor) {
            const l2Commission = Math.round((task.reward * 0.05) * 100) / 100; // 5%
            const l2Wallet = state.wallets[level2Sponsor.id];
            l2Wallet.availableBalance = Math.round((l2Wallet.availableBalance + l2Commission) * 100) / 100;
            l2Wallet.referralBonus = Math.round((l2Wallet.referralBonus + l2Commission) * 100) / 100;

            addLedgerTransaction(
              level2Sponsor.id,
              level2Sponsor.phone,
              'REFERRAL_L2_COMMISSION',
              l2Commission,
              `Level 2 Task Commission from sub-partner ${user.phone}`,
              l2Wallet.availableBalance
            );

            pushNotification(
              level2Sponsor.id,
              'Level 2 Commission Received',
              `Earned ${l2Commission} Birr (5%) from sub-partner ${user.phone}.`
            );

            // Level 3: Sponsor of Level 2
            if (level2Sponsor.referredBy) {
              const level3Sponsor = state.users.find(u => u.referralCode === level2Sponsor!.referredBy) || null;
              if (level3Sponsor) {
                const l3Commission = Math.round((task.reward * 0.02) * 100) / 100; // 2%
                const l3Wallet = state.wallets[level3Sponsor.id];
                l3Wallet.availableBalance = Math.round((l3Wallet.availableBalance + l3Commission) * 100) / 100;
                l3Wallet.referralBonus = Math.round((l3Wallet.referralBonus + l3Commission) * 100) / 100;

                addLedgerTransaction(
                  level3Sponsor.id,
                  level3Sponsor.phone,
                  'REFERRAL_L3_COMMISSION',
                  l3Commission,
                  `Level 3 Task Commission from deep partner ${user.phone}`,
                  l3Wallet.availableBalance
                );

                pushNotification(
                  level3Sponsor.id,
                  'Level 3 Commission Received',
                  `Earned ${l3Commission} Birr (2%) from network partner ${user.phone}.`
                );
              }
            }
          }
        }
      }
    }
  }

  saveState();
  res.json({ task });
});

// VIP Upgrade Purchase
app.post('/api/vip/purchase', (req, res) => {
  const { userId, tier } = req.body;

  if (userId === undefined || tier === undefined) {
    return res.status(400).json({ error: 'Missing parameters.' });
  }

  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const targetPlan = INITIAL_VIP_PLANS.find(p => p.tier === tier);
  if (!targetPlan) return res.status(404).json({ error: 'VIP Tier Plan not found' });

  if (user.vipTier >= tier) {
    return res.status(400).json({ error: 'You are already at this VIP level or higher.' });
  }

  const wallet = state.wallets[userId];

  // VIP 1 specific rules: requires 500 ETB deposit to reach 1200 ETB balance, doesn't deduct from balance
  let actualCost = targetPlan.cost;
  if (tier === 1) {
    if (wallet.totalRecharged < 500) {
      return res.status(400).json({ 
        error: 'Upgrade to VIP 1 requires a verified deposit of at least 500 ETB. Please make a deposit of 500 ETB on the Recharge tab to reach 1200 ETB total balance (700 bonus/tasks + 500 deposit) and unlock VIP 1.' 
      });
    }
    actualCost = 0; // VIP 1 activation is free once deposit condition is met, keeping their 1200 ETB balance intact
  } else {
    if (wallet.availableBalance < targetPlan.cost) {
      return res.status(400).json({ error: `Insufficient wallet ledger funds. This tier upgrade requires ${targetPlan.cost} ETB.` });
    }
  }

  // Deduct available funds (0 for VIP 1)
  wallet.availableBalance = Math.round((wallet.availableBalance - actualCost) * 100) / 100;
  user.vipTier = tier;

  addLedgerTransaction(
    userId,
    user.phone,
    'VIP_UPGRADE',
    -actualCost,
    `Upgraded VIP Status to Tier ${tier} (${targetPlan.name})`,
    wallet.availableBalance
  );

  pushNotification(
    userId,
    'VIP Membership Active',
    `Congratulations! Your upgrade to ${targetPlan.name} is complete. Refreshing task pool.`
  );

  logAudit(userId, 'VIP_UPGRADE', `Successfully upgraded to VIP ${tier} for cost of ${actualCost} Birr`);

  // ===== VIP PURCHASE UPSTREAM 3-LEVEL COMMISSIONS =====
  // Level 1 Sponsor: 12%
  // Level 2 Sponsor: 6%
  // Level 3 Sponsor: 3%
  if (user.referredBy) {
    const l1Sponsor = state.users.find(u => u.referralCode === user.referredBy);
    if (l1Sponsor) {
      const l1Bonus = Math.round((targetPlan.cost * 0.12) * 100) / 100;
      const l1Wallet = state.wallets[l1Sponsor.id];
      l1Wallet.availableBalance = Math.round((l1Wallet.availableBalance + l1Bonus) * 100) / 100;
      l1Wallet.referralBonus = Math.round((l1Wallet.referralBonus + l1Bonus) * 100) / 100;

      addLedgerTransaction(
        l1Sponsor.id,
        l1Sponsor.phone,
        'REFERRAL_L1_COMMISSION',
        l1Bonus,
        `Level 1 VIP Purchase Bonus from referred user ${user.phone}`,
        l1Wallet.availableBalance
      );

      pushNotification(
        l1Sponsor.id,
        'VIP Referral Bonus',
        `Earned ${l1Bonus} Birr (12%) from active partner ${user.phone} upgrading to VIP ${tier}.`
      );

      if (l1Sponsor.referredBy) {
        const l2Sponsor = state.users.find(u => u.referralCode === l1Sponsor.referredBy);
        if (l2Sponsor) {
          const l2Bonus = Math.round((targetPlan.cost * 0.06) * 100) / 100;
          const l2Wallet = state.wallets[l2Sponsor.id];
          l2Wallet.availableBalance = Math.round((l2Wallet.availableBalance + l2Bonus) * 100) / 100;
          l2Wallet.referralBonus = Math.round((l2Wallet.referralBonus + l2Bonus) * 100) / 100;

          addLedgerTransaction(
            l2Sponsor.id,
            l2Sponsor.phone,
            'REFERRAL_L2_COMMISSION',
            l2Bonus,
            `Level 2 VIP Purchase Bonus from sub-partner ${user.phone}`,
            l2Wallet.availableBalance
          );

          pushNotification(
            l2Sponsor.id,
            'VIP Referral Bonus L2',
            `Earned ${l2Bonus} Birr (6%) from sub-partner ${user.phone} upgrading to VIP ${tier}.`
          );

          if (l2Sponsor.referredBy) {
            const l3Sponsor = state.users.find(u => u.referralCode === l2Sponsor.referredBy);
            if (l3Sponsor) {
              const l3Bonus = Math.round((targetPlan.cost * 0.03) * 100) / 100;
              const l3Wallet = state.wallets[l3Sponsor.id];
              l3Wallet.availableBalance = Math.round((l3Wallet.availableBalance + l3Bonus) * 100) / 100;
              l3Wallet.referralBonus = Math.round((l3Wallet.referralBonus + l3Bonus) * 100) / 100;

              addLedgerTransaction(
                l3Sponsor.id,
                l3Sponsor.phone,
                'REFERRAL_L3_COMMISSION',
                l3Bonus,
                `Level 3 VIP Purchase Bonus from network partner ${user.phone}`,
                l3Wallet.availableBalance
              );

              pushNotification(
                l3Sponsor.id,
                'VIP Referral Bonus L3',
                `Earned ${l3Bonus} Birr (3%) from deep partner ${user.phone} upgrading to VIP ${tier}.`
              );
            }
          }
        }
      }
    }
  }

  // Clear tasks of old tier and generate for new tier
  const todayStr = new Date().toISOString().split('T')[0];
  state.tasks = state.tasks.filter(t => !(t.userId === userId && t.timestamp.startsWith(todayStr)));
  saveState();

  res.json({ user, wallet });
});


/* =========================================
   ADMINISTRATIVE ENDPOINTS (ADMIN PANEL)
   ========================================= */

const verifyAdmin = (req: any, res: any, next: any) => {
  const adminPhone = (req.headers['x-admin-phone'] as string) || '';
  if (!adminPhone || !(adminPhone.includes('0924643520') || adminPhone.includes('+251924643520'))) {
    return res.status(403).json({ error: 'Access denied. Authorized Administrative Credentials required.' });
  }
  next();
};

// Get global administrative stats & list
app.get('/api/admin/all-state', verifyAdmin, (req, res) => {
  // Aggregate stats
  const totalUsers = state.users.length;
  
  let totalDeposited = 0;
  state.deposits.forEach(d => {
    if (d.status === 'APPROVED') totalDeposited += d.amount;
  });

  let totalWithdrawn = 0;
  state.withdrawals.forEach(w => {
    if (w.status === 'APPROVED') totalWithdrawn += w.amount;
  });

  let totalCommissionDistributed = 0;
  let totalReferralBonuses = 0;
  Object.values(state.wallets).forEach(w => {
    totalCommissionDistributed += w.commissionEarned;
    totalReferralBonuses += w.referralBonus;
  });

  res.json({
    stats: {
      totalUsers,
      totalDeposited,
      totalWithdrawn,
      totalCommissionDistributed,
      totalReferralBonuses,
      pendingDeposits: state.deposits.filter(d => d.status === 'PENDING').length,
      pendingWithdrawals: state.withdrawals.filter(w => w.status === 'PENDING').length
    },
    users: state.users,
    wallets: state.wallets,
    transactions: state.transactions,
    deposits: state.deposits,
    withdrawals: state.withdrawals,
    auditLogs: state.auditLogs
  });
});

// Approve Deposit Request
app.post('/api/admin/deposits/:depositId/approve', verifyAdmin, (req, res) => {
  const { depositId } = req.params;
  const deposit = state.deposits.find(d => d.id === depositId);

  if (!deposit) return res.status(404).json({ error: 'Deposit request not found.' });
  if (deposit.status !== 'PENDING') return res.status(400).json({ error: 'Deposit already processed.' });

  deposit.status = 'APPROVED';
  
  const wallet = state.wallets[deposit.userId];
  const user = state.users.find(u => u.id === deposit.userId)!;

  wallet.availableBalance = Math.round((wallet.availableBalance + deposit.amount) * 100) / 100;
  wallet.totalRecharged = Math.round((wallet.totalRecharged + deposit.amount) * 100) / 100;

  addLedgerTransaction(
    deposit.userId,
    user.phone,
    'DEPOSIT',
    deposit.amount,
    `Admin Ledger Approval of Deposit - ${deposit.paymentMethod} Ref: ${deposit.referenceNumber}`,
    wallet.availableBalance
  );

  pushNotification(
    deposit.userId,
    'Deposit Approved',
    `Your recharge of ${deposit.amount} Birr (${deposit.paymentMethod}) is credited! Ledger balance updated.`
  );

  logAudit('ADMIN', 'DEPOSIT_APPROVE', `Approved deposit of ${deposit.amount} Birr for user ID ${deposit.userId}. Ref: ${deposit.referenceNumber}`);
  saveState();

  res.json({ success: true, deposit, wallet });
});

// Reject Deposit Request
app.post('/api/admin/deposits/:depositId/reject', verifyAdmin, (req, res) => {
  const { depositId } = req.params;
  const deposit = state.deposits.find(d => d.id === depositId);

  if (!deposit) return res.status(404).json({ error: 'Deposit request not found.' });
  if (deposit.status !== 'PENDING') return res.status(400).json({ error: 'Deposit already processed.' });

  deposit.status = 'REJECTED';

  pushNotification(
    deposit.userId,
    'Deposit Rejected',
    `Your recharge request of ${deposit.amount} Birr has been rejected during ledger validation. Check transaction code.`
  );

  logAudit('ADMIN', 'DEPOSIT_REJECT', `Rejected deposit of ${deposit.amount} Birr for user ID ${deposit.userId}. Ref: ${deposit.referenceNumber}`);
  saveState();

  res.json({ success: true, deposit });
});

// Approve Withdrawal Request
app.post('/api/admin/withdrawals/:withdrawalId/approve', verifyAdmin, (req, res) => {
  const { withdrawalId } = req.params;
  const withdrawal = state.withdrawals.find(w => w.id === withdrawalId);

  if (!withdrawal) return res.status(404).json({ error: 'Withdrawal request not found.' });
  if (withdrawal.status !== 'PENDING') return res.status(400).json({ error: 'Withdrawal already processed.' });

  withdrawal.status = 'APPROVED';
  
  const wallet = state.wallets[withdrawal.userId];
  const user = state.users.find(u => u.id === withdrawal.userId)!;

  // Finalize payout (subtract locked, add to total withdrawn)
  wallet.lockedBalance = Math.round((wallet.lockedBalance - withdrawal.amount) * 100) / 100;
  wallet.totalWithdrawn = Math.round((wallet.totalWithdrawn + withdrawal.amount) * 100) / 100;

  pushNotification(
    withdrawal.userId,
    'Withdrawal Executed',
    `Your payout of ${withdrawal.amount} Birr has been processed and disbursed via ${withdrawal.paymentMethod}.`
  );

  logAudit('ADMIN', 'WITHDRAWAL_APPROVE', `Approved payout of ${withdrawal.amount} Birr for user ${withdrawal.phone} (${withdrawal.paymentMethod})`);
  saveState();

  res.json({ success: true, withdrawal, wallet });
});

// Reject Withdrawal Request
app.post('/api/admin/withdrawals/:withdrawalId/reject', verifyAdmin, (req, res) => {
  const { withdrawalId } = req.params;
  const withdrawal = state.withdrawals.find(w => w.id === withdrawalId);

  if (!withdrawal) return res.status(404).json({ error: 'Withdrawal request not found.' });
  if (withdrawal.status !== 'PENDING') return res.status(400).json({ error: 'Withdrawal already processed.' });

  withdrawal.status = 'REJECTED';
  
  const wallet = state.wallets[withdrawal.userId];
  const user = state.users.find(u => u.id === withdrawal.userId)!;

  // Release locked balance back to available balance
  wallet.lockedBalance = Math.round((wallet.lockedBalance - withdrawal.amount) * 100) / 100;
  wallet.availableBalance = Math.round((wallet.availableBalance + withdrawal.amount) * 100) / 100;

  addLedgerTransaction(
    withdrawal.userId,
    user.phone,
    'ADMIN_ADJUSTMENT',
    withdrawal.amount,
    `Withdrawal rejected and refunded by Admin: Ref ${withdrawal.id}`,
    wallet.availableBalance
  );

  pushNotification(
    withdrawal.userId,
    'Withdrawal Rejected',
    `Your payout of ${withdrawal.amount} Birr was rejected. Funds have been returned to your available ledger balance.`
  );

  logAudit('ADMIN', 'WITHDRAWAL_REJECT', `Rejected and refunded payout of ${withdrawal.amount} Birr for user ${withdrawal.phone}`);
  saveState();

  res.json({ success: true, withdrawal, wallet });
});

// Admin balance adjustment
app.post('/api/admin/users/:userId/adjust-balance', verifyAdmin, (req, res) => {
  const { userId } = req.params;
  const { amount, action, reason } = req.body; // action = 'CREDIT' | 'DEBIT'

  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const wallet = state.wallets[userId];
  const val = parseFloat(amount);
  if (isNaN(val) || val <= 0) return res.status(400).json({ error: 'Invalid amount' });

  if (action === 'DEBIT') {
    if (wallet.availableBalance < val) {
      return res.status(400).json({ error: 'Insufficient user balance for debit adjustment' });
    }
    wallet.availableBalance = Math.round((wallet.availableBalance - val) * 100) / 100;
    addLedgerTransaction(
      userId,
      user.phone,
      'ADMIN_ADJUSTMENT',
      -val,
      `Administrative Debit: ${reason || 'Manual adjustment'}`,
      wallet.availableBalance
    );
  } else {
    wallet.availableBalance = Math.round((wallet.availableBalance + val) * 100) / 100;
    addLedgerTransaction(
      userId,
      user.phone,
      'ADMIN_ADJUSTMENT',
      val,
      `Administrative Credit: ${reason || 'Manual adjustment'}`,
      wallet.availableBalance
    );
  }

  pushNotification(
    userId,
    'Balance Adjusted by Admin',
    `Your available ledger balance has been manually adjusted by ${action === 'CREDIT' ? '+' : '-'}${val} Birr. Reason: ${reason}`
  );

  logAudit('ADMIN', 'BALANCE_ADJUST', `Directly ${action}ED user ${user.phone} balance by ${val} Birr. Reason: ${reason}`);
  saveState();

  res.json({ success: true, wallet });
});

// Admin lock/unlock user
app.post('/api/admin/users/:userId/toggle-status', verifyAdmin, (req, res) => {
  const { userId } = req.params;
  const user = state.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.status = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
  logAudit('ADMIN', 'USER_STATUS_TOGGLE', `Toggled status of user ${user.phone} to ${user.status}`);
  saveState();

  res.json({ success: true, user });
});


/* =========================================
   VITE SETUP & STATIC SERVING
   ========================================= */

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[EthioTask Node Server] Running on http://localhost:${PORT}`);
    console.log(`Enforced sandbox routing on 0.0.0.0:3000 ingress channel.`);
  });
}

startServer();
