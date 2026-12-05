export type TabName = 'orders' | 'stores' | 'client-link' | 'sms' | 'settings';

export type PaymentType = '월말결제' | '주간결제' | '선입금';

export type PriceTier = 'standard' | 'vip';

export interface Product {
  id: string;
  name: string;
  basePrice: number;
  unit: string;
}

export interface Store {
  id: string;
  name: string;
  phone: string;
  payment: PaymentType;
  tier: PriceTier;
  unpaid: number;
  note: string;
}

export interface Order {
  id: string;
  storeId: string;
  items: Record<string, number>;
  memo: string;
  status: 'pending' | 'delivered';
  orderedAt: string;
}

export interface SmsLog {
  id: string;
  time: string;
  storeName: string;
  phone: string;
  type: string;
  msg: string;
  statusLabel: string;
}

export interface GatewayConfig {
  url: string;
  token: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'sms';
}

export interface MonthlyUnpaidPoint {
  month: string;
  unpaid: number;
  collected: number;
}

export interface FreshNoteBackupData {
  app: 'freshnote';
  version: number;
  exportedAt: string;
  products?: Product[];
  stores: Store[];
  orders: Order[];
  smsLogs?: SmsLog[];
  monthlyCollected?: number;
  monthlyCollectionCount?: number;
}
