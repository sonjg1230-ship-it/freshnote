import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Leaf,
  Link as LinkIcon,
  MessageSquareText,
  Settings,
  ShoppingBasket,
  Smartphone,
  Store as StoreIcon,
} from 'lucide-react';
import { ClientLinkTab } from './components/ClientLinkTab';
import { AddStoreModal, SettleModal } from './components/Modals';
import { OrdersTab } from './components/OrdersTab';
import { SettingsTab } from './components/SettingsTab';
import { SmsGatewayTab } from './components/SmsGatewayTab';
import { StoresTab } from './components/StoresTab';
import {
  BASE_PRODUCTS,
  copyTextToClipboard,
  formatWon,
  INITIAL_MONTHLY_COLLECTED,
  INITIAL_ORDERS,
  INITIAL_SMS_LOGS,
  INITIAL_STORES,
} from './data/initialData';
import {
  FreshNoteBackupData,
  GatewayConfig,
  Order,
  PaymentType,
  PriceTier,
  Product,
  SmsLog,
  Store,
  TabName,
  ToastMessage,
} from './types/freshnote';
import { playOrderNotificationSound } from './utils/notificationSound';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveStoredJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function loadInitialGatewayConfig(): GatewayConfig {
  try {
    return {
      url: localStorage.getItem('fn_gw_url') || '',
      token: localStorage.getItem('fn_gw_token') || '',
    };
  } catch {
    return { url: '', token: '' };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabName>('orders');
  const [products, setProducts] = useState<Product[]>(() =>
    loadStoredJson('fn_products', BASE_PRODUCTS)
  );
  const [stores, setStores] = useState<Store[]>(() => loadStoredJson('fn_stores', INITIAL_STORES));
  const [orders, setOrders] = useState<Order[]>(() => loadStoredJson('fn_orders', INITIAL_ORDERS));
  const [smsLogs, setSmsLogs] = useState<SmsLog[]>(() =>
    loadStoredJson('fn_sms_logs', INITIAL_SMS_LOGS)
  );
  const [monthlyCollected, setMonthlyCollected] = useState<number>(() =>
    loadStoredJson('fn_monthly_collected', INITIAL_MONTHLY_COLLECTED)
  );
  const [monthlyCollectionCount, setMonthlyCollectionCount] = useState<number>(() =>
    loadStoredJson('fn_monthly_collection_count', 6)
  );
  const [smsTotalCount, setSmsTotalCount] = useState<number>(() =>
    loadStoredJson('fn_sms_total_count', 284)
  );
  const [gatewayTodaySent, setGatewayTodaySent] = useState<number>(() =>
    loadStoredJson('fn_gateway_today_sent', 12)
  );
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem('fn_last_backup_at');
    } catch {
      return null;
    }
  });
  const [gatewayConfig, setGatewayConfig] = useState<GatewayConfig>(loadInitialGatewayConfig);
  const [autoRemindEnabled, setAutoRemindEnabled] = useState<boolean>(true);
  const [autoInvoiceEnabled, setAutoInvoiceEnabled] = useState<boolean>(true);
  const [orderSoundEnabled, setOrderSoundEnabled] = useState<boolean>(() =>
    loadStoredJson('fn_order_sound_enabled', true)
  );
  const [isAddStoreOpen, setIsAddStoreOpen] = useState<boolean>(false);
  const [settleStoreId, setSettleStoreId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveStoredJson('fn_products', products);
  }, [products]);

  useEffect(() => {
    saveStoredJson('fn_stores', stores);
  }, [stores]);

  useEffect(() => {
    saveStoredJson('fn_orders', orders);
  }, [orders]);

  useEffect(() => {
    saveStoredJson('fn_sms_logs', smsLogs);
  }, [smsLogs]);

  useEffect(() => {
    saveStoredJson('fn_monthly_collected', monthlyCollected);
  }, [monthlyCollected]);

  useEffect(() => {
    saveStoredJson('fn_monthly_collection_count', monthlyCollectionCount);
  }, [monthlyCollectionCount]);

  useEffect(() => {
    saveStoredJson('fn_sms_total_count', smsTotalCount);
  }, [smsTotalCount]);

  useEffect(() => {
    saveStoredJson('fn_gateway_today_sent', gatewayTodaySent);
  }, [gatewayTodaySent]);

  useEffect(() => {
    saveStoredJson('fn_order_sound_enabled', orderSoundEnabled);
  }, [orderSoundEnabled]);

  const showToast = useCallback((message: string, type: 'success' | 'sms' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const triggerGatewaySms = useCallback(
    async (storeName: string, phone: string, type: string, msg: string) => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const cleanPhone = phone.replace(/[^0-9]/g, '');

      let statusLabel = '0원 발송성공 (시뮬레이션)';

      if (gatewayConfig.url && gatewayConfig.token) {
        try {
          const response = await fetch(gatewayConfig.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: gatewayConfig.token,
            },
            body: JSON.stringify({
              to: cleanPhone,
              message: msg,
            }),
          });

          if (response.ok) {
            statusLabel = '0원 실제폰 발송완료';
            showToast(
              `[실제 발송 성공] ${storeName}(${phone})님께 갤럭시 폰으로 문자를 보냈습니다!`,
              'sms'
            );
          } else {
            statusLabel = `발송오류 (${response.status})`;
            showToast(
              `게이트웨이 응답 오류(${response.status}): 토큰과 URL을 확인해주세요.`
            );
          }
        } catch (error) {
          statusLabel = '전송요청됨 (CORS/네트워크 확인)';
          showToast(
            'API 요청을 보냈습니다. 브라우저 CORS 차단 시 백엔드 프록시를 통해 연동하세요.'
          );
          console.error('SMS Gateway Fetch Error:', error);
        }
      }

      const newLog: SmsLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: timeStr,
        storeName,
        phone,
        type,
        msg,
        statusLabel,
      };

      setSmsLogs((prev) => [newLog, ...prev]);
      setSmsTotalCount((prev) => prev + 1);
      setGatewayTodaySent((prev) => prev + 1);
    },
    [gatewayConfig.token, gatewayConfig.url, showToast]
  );

  // 상단 대시보드 통계 계산
  const stats = useMemo(() => {
    const aggPids = new Set<string>();
    orders.forEach((order) => {
      Object.entries(order.items).forEach(([pid, qty]) => {
        if (qty > 0) aggPids.add(pid);
      });
    });

    const orderedStoreIds = new Set(orders.map((o) => o.storeId));
    const unorderedCount = stores.filter((s) => !orderedStoreIds.has(s.id)).length;
    const totalUnpaid = stores.reduce((sum, s) => sum + s.unpaid, 0);
    const unpaidStoresCount = stores.filter((s) => s.unpaid > 0).length;

    return {
      totalItemsCount: aggPids.size,
      orderedStoresCount: orders.length,
      unorderedCount,
      totalUnpaid,
      unpaidStoresCount,
    };
  }, [orders, stores]);

  const handleCopyMarketList = async () => {
    const aggMap: Record<string, number> = {};
    orders.forEach((order) => {
      Object.entries(order.items).forEach(([pid, qty]) => {
        if (qty > 0) aggMap[pid] = (aggMap[pid] || 0) + qty;
      });
    });

    const lines = ['[프레시노트 새벽 사입 리스트]'];
    Object.entries(aggMap).forEach(([pid, qty]) => {
      const product = products.find((p) => p.id === pid);
      if (product) lines.push(`- ${product.name}: 총 ${qty}${product.unit}`);
    });

    await copyTextToClipboard(lines.join('\n'));
    showToast('새벽 시장 사입 메모가 클립보드에 복사되었습니다!');
  };

  const handleCompleteDelivery = (orderId: string, orderTotal: number) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status === 'delivered') return;

    const store = stores.find((s) => s.id === targetOrder.storeId);
    let updatedUnpaid = store ? store.unpaid : 0;

    if (store && store.payment !== '선입금') {
      updatedUnpaid = store.unpaid + orderTotal;
      setStores((prev) =>
        prev.map((s) => (s.id === store.id ? { ...s, unpaid: updatedUnpaid } : s))
      );
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'delivered' } : o))
    );

    if (store) {
      if (autoInvoiceEnabled) {
        const msg = `[납품완료] ${store.name} 오늘 납품액 ${formatWon(
          orderTotal
        )} 배송 완료되었습니다. (누적 미수금: ${formatWon(updatedUnpaid)}) 항상 감사합니다!`;
        triggerGatewaySms(store.name, store.phone, '배송완료명세서', msg);
        showToast(`${store.name} 배송완료 처리 및 무료 명세서 문자를 발송했습니다!`, 'sms');
      } else {
        showToast(`${store.name} 배송완료 처리되었습니다.`);
      }
    }
  };

  const handleSendUnpaidRemind = (storeId: string) => {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return;
    const msg = `[프레시노트 정산안내] ${store.name} 사장님, 현재 누적 미수금 잔액은 ${formatWon(
      store.unpaid
    )}입니다. 확인 부탁드립니다!`;
    triggerGatewaySms(store.name, store.phone, '미수금정산안내', msg);
    showToast(`${store.name}에 무료 정산 안내 문자를 발송했습니다!`, 'sms');
  };

  const handleSaveNewStore = (storeData: {
    name: string;
    phone: string;
    payment: PaymentType;
    tier: PriceTier;
    note: string;
  }) => {
    const newStore: Store = {
      id: `s${Date.now()}`,
      name: storeData.name,
      phone: storeData.phone,
      payment: storeData.payment,
      tier: storeData.tier,
      unpaid: 0,
      note: storeData.note,
    };
    setStores((prev) => [...prev, newStore]);
    setIsAddStoreOpen(false);
    showToast(`새 거래처 [${storeData.name}] 등록이 완료되었습니다!`);
  };

  const handleConfirmSettle = (storeId: string, amount: number) => {
    const targetStore = stores.find((s) => s.id === storeId);
    if (!targetStore) return;
    const settledAmount = Math.min(amount, targetStore.unpaid);
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, unpaid: Math.max(0, s.unpaid - amount) } : s))
    );
    setMonthlyCollected((prev) => prev + settledAmount);
    setMonthlyCollectionCount((prev) => prev + 1);
    setSettleStoreId(null);
    showToast(`${targetStore.name} ${formatWon(settledAmount)} 입금 확인 처리되었습니다.`);
  };

  const handleCopyOrderLink = async (storeId: string) => {
    const url = `https://freshnote.kr/order/${storeId}`;
    await copyTextToClipboard(url);
    showToast('식당 전용 주문서 링크가 복사되었습니다! 카톡에 붙여넣기 하세요.');
  };

  const handleSubmitClientOrder = (
    storeId: string,
    validItems: Record<string, number>,
    memo: string
  ) => {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return;

    const totalCount = Object.values(validItems).reduce((sum, qty) => sum + qty, 0);
    const now = new Date();
    const hour12 = now.getHours() > 12 ? now.getHours() - 12 : now.getHours();
    const amPm = now.getHours() >= 12 ? '오후' : '오전';
    const timeStr = `${amPm} ${hour12 || 12}:${String(now.getMinutes()).padStart(2, '0')}`;

    setOrders((prev) => {
      const existingIdx = prev.findIndex(
        (o) => o.storeId === storeId && o.status === 'pending'
      );
      if (existingIdx !== -1) {
        const existing = prev[existingIdx];
        const mergedItems = { ...existing.items };
        Object.entries(validItems).forEach(([pid, qty]) => {
          mergedItems[pid] = (mergedItems[pid] || 0) + qty;
        });
        const updated = [...prev];
        updated[existingIdx] = {
          ...existing,
          items: mergedItems,
          memo: memo || existing.memo,
          orderedAt: timeStr,
        };
        return updated;
      }
      return [
        {
          id: `o${Date.now()}`,
          storeId,
          items: validItems,
          memo,
          status: 'pending',
          orderedAt: timeStr,
        },
        ...prev,
      ];
    });

    const msg = `[프레시노트] ${store.name} 내일 새벽 배송 주문(총 ${totalCount}개 품목)이 정상 접수되었습니다.`;
    triggerGatewaySms(store.name, store.phone, '주문접수자동확인', msg);
    if (orderSoundEnabled) {
      void playOrderNotificationSound();
    }
    setActiveTab('orders');
    showToast(`[${store.name}] 새 주문이 접수되어 사입 집계표에 합산되었습니다!`, 'sms');
  };

  const handleSaveGatewayConfig = (url: string, token: string) => {
    const trimmedUrl = url.trim();
    const trimmedToken = token.trim();
    if (!trimmedUrl || !trimmedToken) {
      showToast('Server URL과 인증 토큰을 모두 입력해주세요.');
      return;
    }
    setGatewayConfig({ url: trimmedUrl, token: trimmedToken });
    try {
      localStorage.setItem('fn_gw_url', trimmedUrl);
      localStorage.setItem('fn_gw_token', trimmedToken);
    } catch {
      // Ignore storage errors
    }
    showToast('갤럭시 SMS 게이트웨이 연동 정보가 저장되었습니다!');
  };

  const handleClearGatewayConfig = () => {
    setGatewayConfig({ url: '', token: '' });
    try {
      localStorage.removeItem('fn_gw_url');
      localStorage.removeItem('fn_gw_token');
    } catch {
      // Ignore storage errors
    }
    showToast('게이트웨이 설정이 초기화되었습니다. (시뮬레이션 모드 전환)');
  };

  const handleTestGatewayConnection = (testPhone: string) => {
    const trimmedPhone = testPhone.trim();
    if (!trimmedPhone) {
      showToast('테스트 문자를 받을 휴대폰 번호를 입력해주세요.');
      return;
    }
    triggerGatewaySms(
      '테스트수신처',
      trimmedPhone,
      '게이트웨이연동테스트',
      '[프레시노트] 사장님 갤럭시 스마트폰 게이트웨이 무료 문자 연동이 정상 작동합니다!'
    );
  };

  const handleSendBulkRemindNow = () => {
    const orderedStoreIds = new Set(orders.map((o) => o.storeId));
    const unorderedStores = stores.filter((s) => !orderedStoreIds.has(s.id));

    if (unorderedStores.length === 0) {
      showToast('모든 거래처가 이미 오늘 주문을 완료했습니다!');
      return;
    }

    unorderedStores.forEach((store) => {
      const msg = `[프레시노트] ${store.name} 사장님! 내일 새벽 배송 발주 마감 1시간 전입니다. 앱 설치 없이 링크로 편하게 주문해주세요 👉 freshnote.kr/o/${store.id}`;
      triggerGatewaySms(store.name, store.phone, '발주마감리마인드', msg);
    });

    showToast(
      `미발주 거래처 ${unorderedStores.length}곳에 갤럭시 폰으로 무료 리마인드 문자를 보냈습니다!`,
      'sms'
    );
  };

  const recordBackupTimestamp = () => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;
    setLastBackupAt(formatted);
    try {
      localStorage.setItem('fn_last_backup_at', formatted);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddProduct = (item: {
    name: string;
    basePrice: number;
    unit: string;
  }) => {
    const newProduct: Product = {
      id: `p-custom-${Date.now()}`,
      name: item.name,
      basePrice: item.basePrice,
      unit: item.unit,
    };
    setProducts((prev) => [...prev, newProduct]);
    showToast(`[${item.name}] 발주 품목이 자동 추가되었습니다.`);
  };

  const handleDeleteProduct = (productId: string) => {
    if (products.length <= 1) {
      showToast('최소 1개 이상의 발주 품목이 필요합니다.');
      return;
    }
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (target) {
      showToast(`[${target.name}] 발주 품목이 삭제되었습니다.`);
    }
  };

  const handleDownloadBackup = () => {
    const storedProducts = loadStoredJson<Product[]>('fn_products', products);
    const storedStores = loadStoredJson<Store[]>('fn_stores', stores);
    const storedOrders = loadStoredJson<Order[]>('fn_orders', orders);
    const storedSmsLogs = loadStoredJson<SmsLog[]>('fn_sms_logs', smsLogs);
    const storedCollected = loadStoredJson<number>('fn_monthly_collected', monthlyCollected);
    const storedCollectionCount = loadStoredJson<number>(
      'fn_monthly_collection_count',
      monthlyCollectionCount
    );

    const backup: FreshNoteBackupData = {
      app: 'freshnote',
      version: 1,
      exportedAt: new Date().toISOString(),
      products: storedProducts,
      stores: storedStores,
      orders: storedOrders,
      smsLogs: storedSmsLogs,
      monthlyCollected: storedCollected,
      monthlyCollectionCount: storedCollectionCount,
    };

    const jsonString = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `freshnote-backup-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    recordBackupTimestamp();
    showToast(
      `거래처 ${storedStores.length}곳 · 주문 ${storedOrders.length}건 백업 파일을 다운로드했습니다.`
    );
  };

  const handleRestoreBackup = (data: FreshNoteBackupData) => {
    if (data.products) {
      setProducts(data.products);
      saveStoredJson('fn_products', data.products);
    }
    setStores(data.stores);
    setOrders(data.orders);
    saveStoredJson('fn_stores', data.stores);
    saveStoredJson('fn_orders', data.orders);

    if (data.smsLogs) {
      setSmsLogs(data.smsLogs);
      saveStoredJson('fn_sms_logs', data.smsLogs);
    }
    if (typeof data.monthlyCollected === 'number') {
      setMonthlyCollected(data.monthlyCollected);
      saveStoredJson('fn_monthly_collected', data.monthlyCollected);
    }
    if (typeof data.monthlyCollectionCount === 'number') {
      setMonthlyCollectionCount(data.monthlyCollectionCount);
      saveStoredJson('fn_monthly_collection_count', data.monthlyCollectionCount);
    }

    recordBackupTimestamp();
    showToast(
      `백업 복구 완료: 거래처 ${data.stores.length}곳, 주문 ${data.orders.length}건이 복원되었습니다.`
    );
  };

  const handleResetToSampleData = () => {
    setProducts(BASE_PRODUCTS);
    setStores(INITIAL_STORES);
    setOrders(INITIAL_ORDERS);
    setSmsLogs(INITIAL_SMS_LOGS);
    setMonthlyCollected(INITIAL_MONTHLY_COLLECTED);
    setMonthlyCollectionCount(6);
    setSmsTotalCount(284);
    setGatewayTodaySent(12);

    saveStoredJson('fn_products', BASE_PRODUCTS);
    saveStoredJson('fn_stores', INITIAL_STORES);
    saveStoredJson('fn_orders', INITIAL_ORDERS);
    saveStoredJson('fn_sms_logs', INITIAL_SMS_LOGS);
    saveStoredJson('fn_monthly_collected', INITIAL_MONTHLY_COLLECTED);
    saveStoredJson('fn_monthly_collection_count', 6);
    saveStoredJson('fn_sms_total_count', 284);
    saveStoredJson('fn_gateway_today_sent', 12);

    showToast('초기 샘플 데이터로 복원되었습니다.');
  };

  const settleTargetStore = stores.find((s) => s.id === settleStoreId) || null;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      {/* 상단 앱 헤더 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* 로고 & 브랜드명 */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900 leading-none truncate">
                프레시노트
              </h1>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                1인 식자재 장부·발주·무료문자
              </p>
            </div>
          </div>

          {/* 갤럭시 SMS 게이트웨이 연결 상태 뱃지 */}
          <button
            type="button"
            onClick={() => setActiveTab('sms')}
            className="flex items-center gap-1.5 sm:gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 sm:px-3 py-1.5 rounded-full transition cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="gateway-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs font-semibold text-emerald-800 hidden sm:inline">
              갤럭시 게이트웨이 연결됨
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-white px-1.5 py-0.5 rounded-md shadow-xs">
              문자 0원
            </span>
          </button>
        </div>
      </header>

      {/* 메인 컨테이너 */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {/* 상단 요약 대시보드 카드 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs min-w-0">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1 gap-1">
              <span className="truncate">오늘 사입 품목</span>
              <ShoppingBasket className="w-4 h-4 text-brand-600 shrink-0" />
            </div>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 tabular-nums truncate">
              {stats.totalItemsCount}종
            </div>
            <div className="text-[11px] text-brand-600 font-medium mt-1 tabular-nums truncate">
              {stats.orderedStoresCount}개 거래처 주문 완료
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs min-w-0">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1 gap-1">
              <span className="truncate">미발주 거래처</span>
              <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            </div>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold text-amber-600 tabular-nums truncate">
              {stats.unorderedCount}곳
            </div>
            <div className="text-[11px] text-slate-500 mt-1 truncate">
              밤 10시 자동 리마인드 대기
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs min-w-0">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1 gap-1">
              <span className="truncate">총 미수금 (외상)</span>
              <span className="text-rose-500 font-bold text-sm leading-none shrink-0" aria-hidden="true">
                ₩
              </span>
            </div>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold text-rose-600 tabular-nums truncate">
              {formatWon(stats.totalUnpaid)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums truncate">
              미수금 보유 {stats.unpaidStoresCount}곳
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs min-w-0">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1 gap-1">
              <span className="truncate">이번 달 절약 문자비</span>
              <Smartphone className="w-4 h-4 text-indigo-500 shrink-0" />
            </div>
            <div className="text-lg sm:text-xl lg:text-2xl font-bold text-indigo-600 tabular-nums truncate">
              {formatWon(smsTotalCount * 50)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums truncate">
              내 폰 무료 발송 {smsTotalCount}건
            </div>
          </div>
        </div>

        {/* 데스크탑/태블릿 상단 네비게이션 탭 */}
        <nav className="hidden md:flex bg-slate-200/70 p-1.5 rounded-2xl mb-6 gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2.5 px-3 lg:px-4 rounded-xl text-xs lg:text-sm transition flex items-center justify-center gap-1.5 lg:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'orders'
                ? 'font-bold bg-white text-brand-700 shadow-xs'
                : 'font-semibold text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>오늘 사입·발주 집계</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stores')}
            className={`flex-1 py-2.5 px-3 lg:px-4 rounded-xl text-xs lg:text-sm transition flex items-center justify-center gap-1.5 lg:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'stores'
                ? 'font-bold bg-white text-brand-700 shadow-xs'
                : 'font-semibold text-slate-600 hover:text-slate-900'
            }`}
          >
            <StoreIcon className="w-4 h-4 shrink-0" />
            <span>거래처·단가·미수금 장부</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('client-link')}
            className={`flex-1 py-2.5 px-3 lg:px-4 rounded-xl text-xs lg:text-sm transition flex items-center justify-center gap-1.5 lg:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'client-link'
                ? 'font-bold bg-white text-brand-700 shadow-xs'
                : 'font-semibold text-slate-600 hover:text-slate-900'
            }`}
          >
            <LinkIcon className="w-4 h-4 shrink-0" />
            <span>
              식당용 10초 주문서<span className="hidden lg:inline"> (미리보기)</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sms')}
            className={`flex-1 py-2.5 px-3 lg:px-4 rounded-xl text-xs lg:text-sm transition flex items-center justify-center gap-1.5 lg:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'sms'
                ? 'font-bold bg-white text-brand-700 shadow-xs'
                : 'font-semibold text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquareText className="w-4 h-4 shrink-0" />
            <span>무료 문자 게이트웨이</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`py-2.5 px-3.5 lg:px-4 rounded-xl text-xs lg:text-sm transition flex items-center justify-center gap-1.5 lg:gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'settings'
                ? 'font-bold bg-white text-brand-700 shadow-xs'
                : 'font-semibold text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>설정</span>
          </button>
        </nav>

        {/* 탭 콘텐츠 */}
        {activeTab === 'orders' && (
          <OrdersTab
            orders={orders}
            stores={stores}
            products={products}
            onCopyMarketList={handleCopyMarketList}
            onOpenClientOrder={() => setActiveTab('client-link')}
            onCompleteDelivery={handleCompleteDelivery}
          />
        )}

        {activeTab === 'stores' && (
          <StoresTab
            stores={stores}
            monthlyCollected={monthlyCollected}
            monthlyCollectionCount={monthlyCollectionCount}
            onOpenAddStore={() => setIsAddStoreOpen(true)}
            onSendUnpaidRemind={handleSendUnpaidRemind}
            onOpenSettleModal={(id) => setSettleStoreId(id)}
          />
        )}

        {activeTab === 'client-link' && (
          <ClientLinkTab
            stores={stores}
            products={products}
            onCopyOrderLink={handleCopyOrderLink}
            onSubmitOrder={handleSubmitClientOrder}
            onShowValidationError={(msg) => showToast(msg)}
          />
        )}

        {activeTab === 'sms' && (
          <SmsGatewayTab
            gatewayTodaySent={gatewayTodaySent}
            gatewayConfig={gatewayConfig}
            smsLogs={smsLogs}
            autoRemindEnabled={autoRemindEnabled}
            autoInvoiceEnabled={autoInvoiceEnabled}
            onToggleAutoRemind={(checked) => {
              setAutoRemindEnabled(checked);
              showToast('발주 마감 리마인드 설정이 변경되었습니다.');
            }}
            onToggleAutoInvoice={(checked) => {
              setAutoInvoiceEnabled(checked);
              showToast('거래명세서 자동 발송 설정이 변경되었습니다.');
            }}
            onSaveGatewayConfig={handleSaveGatewayConfig}
            onClearGatewayConfig={handleClearGatewayConfig}
            onTestGatewayConnection={handleTestGatewayConnection}
            onSendBulkRemindNow={handleSendBulkRemindNow}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            products={products}
            stores={stores}
            orders={orders}
            monthlyCollected={monthlyCollected}
            lastBackupAt={lastBackupAt}
            orderSoundEnabled={orderSoundEnabled}
            onToggleOrderSound={(enabled) => {
              setOrderSoundEnabled(enabled);
              if (enabled) {
                void playOrderNotificationSound();
              }
              showToast(
                enabled
                  ? '새 주문 접수 알림 사운드가 활성화되었습니다.'
                  : '새 주문 접수 알림 사운드가 꺼졌습니다.'
              );
            }}
            onTestNotificationSound={() => {
              void playOrderNotificationSound();
              showToast('새 주문 접수 알림음 테스트가 재생되었습니다.');
            }}
            onAddProduct={handleAddProduct}
            onDeleteProduct={handleDeleteProduct}
            onDownloadBackup={handleDownloadBackup}
            onRestoreBackup={handleRestoreBackup}
            onResetToSampleData={handleResetToSampleData}
            onShowError={(msg) => showToast(msg)}
          />
        )}
      </main>

      {/* 모바일 하단 고정 탭 네비게이션 */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xs border-t border-slate-200 flex justify-around py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] px-1 shadow-lg">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex flex-col items-center justify-center w-full min-h-[44px] py-1 ${
            activeTab === 'orders' ? 'text-brand-600 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <ClipboardList className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">사입집계</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stores')}
          className={`flex flex-col items-center justify-center w-full min-h-[44px] py-1 ${
            activeTab === 'stores' ? 'text-brand-600 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <StoreIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">거래처장부</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('client-link')}
          className={`flex flex-col items-center justify-center w-full min-h-[44px] py-1 ${
            activeTab === 'client-link'
              ? 'text-brand-600 font-bold'
              : 'text-slate-500 font-medium'
          }`}
        >
          <LinkIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">10초주문서</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sms')}
          className={`flex flex-col items-center justify-center w-full min-h-[44px] py-1 ${
            activeTab === 'sms' ? 'text-brand-600 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <MessageSquareText className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">무료문자</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center w-full min-h-[44px] py-1 ${
            activeTab === 'settings' ? 'text-brand-600 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Settings className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] whitespace-nowrap">설정</span>
        </button>
      </nav>

      {/* 모달들 */}
      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onSave={handleSaveNewStore}
        onValidationError={(msg) => showToast(msg)}
      />

      <SettleModal
        store={settleTargetStore}
        onClose={() => setSettleStoreId(null)}
        onConfirm={handleConfirmSettle}
        onValidationError={(msg) => showToast(msg)}
      />

      {/* 커스텀 토스트 알림창 */}
      <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`${
              toast.type === 'sms'
                ? 'bg-slate-900 text-white border-emerald-500'
                : 'bg-slate-800 text-white border-slate-700'
            } border px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 pointer-events-auto max-w-sm`}
          >
            {toast.type === 'sms' ? (
              <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
