import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Database,
  Download,
  FileJson,
  PackagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatWon } from '../data/initialData';
import { FreshNoteBackupData, Order, Product, Store } from '../types/freshnote';

interface SettingsTabProps {
  products: Product[];
  stores: Store[];
  orders: Order[];
  monthlyCollected: number;
  lastBackupAt: string | null;
  orderSoundEnabled: boolean;
  onToggleOrderSound: (enabled: boolean) => void;
  onTestNotificationSound: () => void;
  onAddProduct: (item: { name: string; basePrice: number; unit: string }) => void;
  onDeleteProduct: (productId: string) => void;
  onDownloadBackup: () => void;
  onRestoreBackup: (data: FreshNoteBackupData) => void;
  onResetToSampleData: () => void;
  onShowError: (msg: string) => void;
}

function isValidStore(item: unknown): item is Store {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.phone === 'string' &&
    typeof s.unpaid === 'number' &&
    (s.payment === '월말결제' || s.payment === '주간결제' || s.payment === '선입금') &&
    (s.tier === 'standard' || s.tier === 'vip')
  );
}

function isValidOrder(item: unknown): item is Order {
  if (!item || typeof item !== 'object') return false;
  const o = item as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.storeId === 'string' &&
    Boolean(o.items) &&
    typeof o.items === 'object' &&
    (o.status === 'pending' || o.status === 'delivered') &&
    typeof o.orderedAt === 'string'
  );
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  products,
  stores,
  orders,
  monthlyCollected,
  lastBackupAt,
  orderSoundEnabled,
  onToggleOrderSound,
  onTestNotificationSound,
  onAddProduct,
  onDeleteProduct,
  onDownloadBackup,
  onRestoreBackup,
  onResetToSampleData,
  onShowError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productUnit, setProductUnit] = useState('박스');

  const totalUnpaid = stores.reduce((sum, s) => sum + s.unpaid, 0);

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = productName.trim();
    const trimmedUnit = productUnit.trim() || '개';
    const parsedPrice = Math.max(0, parseInt(productPrice, 10) || 0);

    if (!trimmedName) {
      onShowError('추가할 발주 품목명을 입력해주세요.');
      return;
    }

    onAddProduct({
      name: trimmedName,
      basePrice: parsedPrice,
      unit: trimmedUnit,
    });

    setProductName('');
    setProductPrice('');
    setProductUnit('박스');
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        onShowError('올바른 JSON 백업 파일 형식이 아닙니다.');
        return;
      }

      const candidate = parsed as Record<string, unknown>;
      if (!Array.isArray(candidate.stores) || !Array.isArray(candidate.orders)) {
        onShowError('백업 파일에 거래처(stores) 또는 주문(orders) 데이터가 없습니다.');
        return;
      }

      if (!candidate.stores.every(isValidStore) || !candidate.orders.every(isValidOrder)) {
        onShowError('백업 파일 내부 데이터 구조가 올바르지 않습니다.');
        return;
      }

      const validatedBackup: FreshNoteBackupData = {
        app: 'freshnote',
        version: typeof candidate.version === 'number' ? candidate.version : 1,
        exportedAt:
          typeof candidate.exportedAt === 'string'
            ? candidate.exportedAt
            : new Date().toISOString(),
        products: Array.isArray(candidate.products) ? candidate.products : undefined,
        stores: candidate.stores,
        orders: candidate.orders,
        smsLogs: Array.isArray(candidate.smsLogs) ? candidate.smsLogs : undefined,
        monthlyCollected:
          typeof candidate.monthlyCollected === 'number'
            ? candidate.monthlyCollected
            : undefined,
        monthlyCollectionCount:
          typeof candidate.monthlyCollectionCount === 'number'
            ? candidate.monthlyCollectionCount
            : undefined,
      };

      onRestoreBackup(validatedBackup);
    } catch {
      onShowError('JSON 파일을 읽는 중 오류가 발생했습니다. 파일 형식을 확인해주세요.');
    }
  };

  return (
    <section className="space-y-5">
      {/* 설정 탭 헤더 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">환경설정 &amp; 데이터 관리</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          새 주문 접수 알림음, 식당 주문서 발주 품목 및 로컬 스토리지 백업을 관리합니다.
        </p>
      </div>

      {/* 알림 설정 섹션 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 border border-brand-100 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">알림 설정</h3>
              <p className="text-xs text-slate-500">
                새로운 주문이 접수될 때 토스트 알림과 함께 재생할 사운드를 설정합니다.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-slate-600">
              {orderSoundEnabled ? (
                <Volume2 className="w-4 h-4 text-brand-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900">새 주문 접수 알림 사운드</div>
              <p className="text-xs text-slate-500 mt-0.5">
                {orderSoundEnabled
                  ? '새 주문이 들어오면 토스트 알림과 함께 짧은 알림음이 재생됩니다.'
                  : '무음 모드입니다. 새 주문 접수 시 화면 토스트 알림만 표시됩니다.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={onTestNotificationSound}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              알림음 테스트
            </button>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={orderSoundEnabled}
                onChange={(e) => onToggleOrderSound(e.target.checked)}
                aria-label="새 주문 접수 알림 사운드 활성화"
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600" />
            </label>
          </div>
        </div>
      </div>

      {/* 발주 품목 관리 섹션 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 border border-brand-100 flex items-center justify-center shrink-0">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">발주 품목 관리</h3>
              <p className="text-xs text-slate-500">
                여기서 품목을 추가하면 식당용 10초 주문서 발주 품목에 자동으로 반영됩니다.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            총 {products.length}개 품목 운영 중
          </span>
        </div>

        {/* 새 발주 품목 추가 폼 */}
        <form
          onSubmit={handleAddProductSubmit}
          className="p-4 sm:p-5 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="col-span-2 sm:col-span-5">
            <label htmlFor="setting-product-name" className="block text-xs font-bold text-slate-700 mb-1">
              품목명 *
            </label>
            <input
              id="setting-product-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="예: 깐마늘 (5kg/봉)"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="col-span-1 sm:col-span-3">
            <label htmlFor="setting-product-price" className="block text-xs font-bold text-slate-700 mb-1">
              기준 도매단가 (원)
            </label>
            <input
              id="setting-product-price"
              type="number"
              min="0"
              value={productPrice}
              onChange={(e) => setProductPrice(e.target.value)}
              placeholder="예: 24000"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500 tabular-nums"
            />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <label htmlFor="setting-product-unit" className="block text-xs font-bold text-slate-700 mb-1">
              단위
            </label>
            <input
              id="setting-product-unit"
              type="text"
              value={productUnit}
              onChange={(e) => setProductUnit(e.target.value)}
              placeholder="박스"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="col-span-2 sm:col-span-2">
            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 px-3.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              품목 추가
            </button>
          </div>
        </form>

        {/* 현재 자동 발주 품목 목록 */}
        <div className="divide-y divide-slate-100">
          {products.map((product) => (
            <div
              key={product.id}
              className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70"
            >
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-900 truncate">{product.name}</div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {product.basePrice > 0
                    ? `${formatWon(product.basePrice)} / ${product.unit}`
                    : `시세 확인 / ${product.unit}`}
                  {' · '}
                  VIP 단골 5% 자동 할인 적용
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteProduct(product.id)}
                disabled={products.length <= 1}
                aria-label={`${product.name} 삭제`}
                className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition shrink-0 ${
                  products.length <= 1
                    ? 'text-slate-300 cursor-not-allowed'
                    : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                }`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 데이터 백업 관리 섹션 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 border border-brand-100 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">데이터 백업 관리</h3>
              <p className="text-xs text-slate-500">
                로컬 스토리지 데이터를 JSON 파일로 내보내거나 백업 파일로 즉시 복구합니다.
              </p>
            </div>
          </div>
          {lastBackupAt && (
            <span className="text-[11px] text-slate-500 tabular-nums">
              최근 백업/복구: {lastBackupAt}
            </span>
          )}
        </div>

        {/* 현재 로컬 스토리지 저장 요약 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100">
          <div className="p-4">
            <div className="text-[11px] font-medium text-slate-500">저장된 거래처</div>
            <div className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {stores.length}곳
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium text-slate-500">저장된 주문 내역</div>
            <div className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {orders.length}건
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium text-slate-500">누적 미수금 총액</div>
            <div className="text-lg font-extrabold text-rose-600 mt-0.5 tabular-nums">
              {formatWon(totalUnpaid)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium text-slate-500">이번 달 총 입금액</div>
            <div className="text-lg font-extrabold text-brand-700 mt-0.5 tabular-nums">
              {formatWon(monthlyCollected)}
            </div>
          </div>
        </div>

        {/* 백업 다운로드 / 업로드 복구 액션 */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* JSON 다운로드 */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                <FileJson className="w-4 h-4" />
                <span>백업 파일 내보내기 (JSON)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                현재 브라우저 로컬 스토리지에 저장된 모든 발주 품목, 거래처 단가·미수금 정보와
                주문 내역을 JSON 파일로 다운로드합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={onDownloadBackup}
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              JSON 백업 다운로드
            </button>
          </div>

          {/* JSON 업로드 복구 */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>백업 파일 업로드 복구</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                이전에 다운로드한 프레시노트 JSON 백업 파일을 선택하면 품목, 거래처 및 주문
                데이터가 로컬 스토리지에 즉시 복원됩니다.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelect}
                className="hidden"
                aria-label="JSON 백업 파일 업로드"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                JSON 파일 선택하여 복구
              </button>
            </div>
          </div>
        </div>

        {/* 초기 샘플 데이터 초기화 영역 */}
        <div className="px-4 sm:px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2 text-xs text-slate-500">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              테스트 후 초기 샘플 상태로 되돌리려면 로컬 스토리지를 초기화할 수 있습니다.
            </span>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetToSampleData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap"
              >
                정말 초기화
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              샘플 데이터로 초기화
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
