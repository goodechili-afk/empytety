export interface User {
  id: string;
  phone: string;
  fullName?: string;
  referralCode: string;
  referredBy: string | null;
  vipTier: number;
  registeredAt: string;
  deviceFingerprint: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface Wallet {
  userId: string;
  availableBalance: number;
  lockedBalance: number;
  commissionEarned: number;
  referralBonus: number;
  totalRecharged: number;
  totalWithdrawn: number;
}

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TASK_COMMISSION'
  | 'REFERRAL_L1_COMMISSION'
  | 'REFERRAL_L2_COMMISSION'
  | 'REFERRAL_L3_COMMISSION'
  | 'VIP_UPGRADE'
  | 'ADMIN_ADJUSTMENT';

export interface Transaction {
  id: string;
  userId: string;
  phone: string; // for easier display in tables
  type: TransactionType;
  amount: number;
  description: string;
  balanceAfter: number;
  timestamp: string;
}

export type PaymentMethod = 'TELEBIRR' | 'CBE' | 'AWASH' | 'DASHEN' | 'BOA';

export interface Deposit {
  id: string;
  userId: string;
  phone: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  timestamp: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  phone: string;
  amount: number;
  paymentMethod: PaymentMethod;
  bankAccountNumber: string;
  accountHolderName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  timestamp: string;
}

export interface VIPPlan {
  tier: number;
  name: string;
  cost: number;
  dailyLimit: number;
  commissionMultiplier: number;
  description: string;
}

export interface NFTItem {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  artist: string;
  blockchain: string;
  price: number;
  dailyReward: number;
  tapCountRequired: number;
}

export interface SystemNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
}

export interface TaskState {
  id: string;
  userId: string;
  nftId: string;
  name: string;
  reward: number;
  tapsRequired: number;
  tapsCompleted: number;
  status: 'AVAILABLE' | 'COMPLETED';
  timestamp: string;
}

export interface AuditLog {
  id: string;
  userId: string | 'SYSTEM' | 'ADMIN';
  action: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}
