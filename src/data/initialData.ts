import { MonthlyUnpaidPoint, Order, Product, SmsLog, Store } from '../types/freshnote';

export const BASE_PRODUCTS: Product[] = [
  { id: 'p1', name: '깐양파 (15kg/망)', basePrice: 14000, unit: '망' },
  { id: 'p2', name: '흙대파 (1단/특)', basePrice: 3500, unit: '단' },
  { id: 'p3', name: '국산 콩나물 (5kg/박스)', basePrice: 8500, unit: '박스' },
  { id: 'p4', name: '청양고추 (10kg/박스)', basePrice: 38000, unit: '박스' },
  { id: 'p5', name: '무 (20kg/박스)', basePrice: 16000, unit: '박스' },
  { id: 'p6', name: '식용유 (18L/말통)', basePrice: 42000, unit: '통' },
];

export const INITIAL_STORES: Store[] = [
  {
    id: 's1',
    name: '대박순대국 본점',
    phone: '010-2345-6789',
    payment: '월말결제',
    tier: 'vip',
    unpaid: 685000,
    note: '뒷문 비번 4820*, 오전 6시 반 전 주방 안쪽 적재',
  },
  {
    id: 's2',
    name: '홍콩반점 시청점',
    phone: '010-3456-7890',
    payment: '월말결제',
    tier: 'standard',
    unpaid: 520000,
    note: '주차장 입구 셔터 옆 보관함, 대파 상태 민감함',
  },
  {
    id: 's3',
    name: '김밥천국 중앙점',
    phone: '010-4567-8901',
    payment: '주간결제',
    tier: 'standard',
    unpaid: 280000,
    note: '매주 금요일 오후 정산, 현관 앞 비치',
  },
  {
    id: 's4',
    name: '청진동해장국',
    phone: '010-5678-9012',
    payment: '월말결제',
    tier: 'vip',
    unpaid: 0,
    note: '오전 7시 이후 문 열림, 사장님께 도착 문자 필수',
  },
  {
    id: 's5',
    name: '엄마손백반',
    phone: '010-6789-0123',
    payment: '선입금',
    tier: 'standard',
    unpaid: 0,
    note: '1층 계단 아래 파란 바구니에 넣어주세요',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'o1',
    storeId: 's1',
    items: { p1: 4, p2: 8, p3: 2 },
    memo: '양파는 중간 크기로 부탁해요',
    status: 'pending',
    orderedAt: '오후 8:15',
  },
  {
    id: 'o2',
    storeId: 's2',
    items: { p1: 3, p2: 7, p4: 1 },
    memo: '',
    status: 'pending',
    orderedAt: '오후 9:02',
  },
  {
    id: 'o3',
    storeId: 's3',
    items: { p1: 2, p3: 3, p6: 1 },
    memo: '식용유 1통 꼭 챙겨주세요',
    status: 'delivered',
    orderedAt: '오후 9:30',
  },
];

export const INITIAL_SMS_LOGS: SmsLog[] = [
  {
    id: 'log-1',
    time: '21:30',
    storeName: '김밥천국 중앙점',
    phone: '010-4567-8901',
    type: '주문접수확인',
    msg: '[프레시노트] 김밥천국 중앙점 내일 새벽 배송 주문(깐양파 2망 외 2건)이 정상 접수되었습니다.',
    statusLabel: '0원 발송성공',
  },
  {
    id: 'log-2',
    time: '21:02',
    storeName: '홍콩반점 시청점',
    phone: '010-3456-7890',
    type: '주문접수확인',
    msg: '[프레시노트] 홍콩반점 시청점 내일 새벽 배송 주문(깐양파 3망 외 2건)이 정상 접수되었습니다.',
    statusLabel: '0원 발송성공',
  },
];

export const INITIAL_MONTHLY_COLLECTED = 2140000;

export function buildThreeMonthReport(
  currentUnpaid: number,
  currentCollected: number
): MonthlyUnpaidPoint[] {
  const now = new Date();
  const getMonthLabel = (offset: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    return `${d.getMonth() + 1}월`;
  };

  return [
    {
      month: getMonthLabel(-2),
      unpaid: 2180000,
      collected: 1950000,
    },
    {
      month: getMonthLabel(-1),
      unpaid: 1820000,
      collected: 2360000,
    },
    {
      month: `${getMonthLabel(0)} (현재)`,
      unpaid: currentUnpaid,
      collected: currentCollected,
    },
  ];
}

export function formatWon(num: number): string {
  return num.toLocaleString('ko-KR') + '원';
}

export function getStoreProductPrice(store: Store | undefined, product: Product): number {
  if (store && store.tier === 'vip') {
    return Math.round((product.basePrice * 0.95) / 100) * 100;
  }
  return product.basePrice;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return ok;
  } catch {
    return false;
  }
}
