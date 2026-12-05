import React, { useEffect, useState } from 'react';
import { BatteryFull, Send, Share2, Smartphone, Wifi } from 'lucide-react';
import { formatWon, getStoreProductPrice } from '../data/initialData';
import { Product, Store } from '../types/freshnote';

interface ClientLinkTabProps {
  stores: Store[];
  products: Product[];
  onCopyOrderLink: (storeId: string) => void;
  onSubmitOrder: (storeId: string, items: Record<string, number>, memo: string) => void;
  onShowValidationError: (msg: string) => void;
}

export const ClientLinkTab: React.FC<ClientLinkTabProps> = ({
  stores,
  products,
  onCopyOrderLink,
  onSubmitOrder,
  onShowValidationError,
}) => {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || '');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (!stores.some((s) => s.id === selectedStoreId) && stores[0]) {
      setSelectedStoreId(stores[0].id);
    }
  }, [stores, selectedStoreId]);

  const activeStore = stores.find((s) => s.id === selectedStoreId) || stores[0];

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) + delta),
    }));
  };

  let orderTotal = 0;
  let totalCount = 0;
  Object.entries(cart).forEach(([pid, qty]) => {
    if (qty > 0) {
      totalCount += qty;
      const product = products.find((p) => p.id === pid);
      if (product) {
        orderTotal += getStoreProductPrice(activeStore, product) * qty;
      }
    }
  });

  const handleSubmit = () => {
    const validItems: Record<string, number> = {};
    Object.entries(cart).forEach(([pid, qty]) => {
      if (qty > 0) validItems[pid] = qty;
    });

    if (totalCount === 0 || !activeStore) {
      onShowValidationError('최소 1개 이상의 품목 수량을 선택해주세요.');
      return;
    }

    onSubmitOrder(activeStore.id, validItems, memo.trim());
    setCart({});
    setMemo('');
  };

  return (
    <section>
      <div className="max-w-md lg:max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* 좌측: 사장님 안내 배너 & 선택 거래처 요약 (PC에서 5컬럼) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-indigo-950">
                식당 사장님 화면 미리보기 (앱 설치 X)
              </h3>
              <p className="text-xs text-indigo-800 mt-1 leading-relaxed">
                식당 사장님께 카톡으로 링크만 보내면 오른쪽 화면이 열립니다. 직접 수량을 넣고{' '}
                <strong>[주문 전송하기]</strong>를 눌러보세요! 첫 화면 사입 집계에 즉시 반영됩니다.
              </p>
            </div>
          </div>

          {activeStore && (
            <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <div className="text-xs text-slate-500">현재 미리보기 거래처</div>
                  <div className="font-bold text-base text-slate-900 mt-0.5">{activeStore.name}</div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    activeStore.tier === 'vip'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {activeStore.tier === 'vip' ? 'VIP 우대단가 (-5%)' : '일반 도매단가'}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">결제 방식</span>
                  <span className="font-semibold text-slate-800">{activeStore.payment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">현재 미수금</span>
                  <span className="font-bold text-rose-600 tabular-nums">
                    {formatWon(activeStore.unpaid)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-slate-500 mb-1">배송 참고 메모</div>
                  <div className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    {activeStore.note || '등록된 배송 메모가 없습니다.'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onCopyOrderLink(activeStore.id)}
                className="w-full min-h-[40px] py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                {activeStore.name} 전용 링크 복사
              </button>
            </div>
          )}
        </div>

        {/* 우측: 스마트폰 목업 프레임 (PC에서 7컬럼, 모바일에서 풀폭) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-slate-800 shadow-xl overflow-hidden max-w-md mx-auto">
            {/* 폰 상단 노치 바 */}
            <div className="bg-slate-800 text-white px-4 sm:px-5 py-2 text-[11px] flex justify-between items-center">
              <span className="tabular-nums">오후 9:42</span>
              <span className="font-semibold text-emerald-400">🔒 보안 주문 링크</span>
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="w-3 h-3" />
                <BatteryFull className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 식당 주문서 헤더 */}
            <div className="bg-brand-600 text-white p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs bg-brand-700 px-2.5 py-1 rounded-full font-medium">
                  내일 새벽 배송 발주서
                </span>
                <button
                  type="button"
                  onClick={() => activeStore && onCopyOrderLink(activeStore.id)}
                  className="text-xs bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-lg transition cursor-pointer inline-flex items-center gap-1"
                >
                  <Share2 className="w-3 h-3" />
                  링크 복사
                </button>
              </div>
              <label
                htmlFor="client-store-select"
                className="block text-xs text-brand-100 mb-1"
              >
                주문하실 식당 선택 (거래처별 단가 자동적용)
              </label>
              <select
                id="client-store-select"
                value={activeStore?.id || ''}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="w-full bg-white text-slate-900 font-bold text-sm sm:text-base rounded-xl px-3.5 py-2.5 focus:outline-none shadow-xs"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.tier === 'vip' ? 'VIP단가' : '일반단가'})
                  </option>
                ))}
              </select>
            </div>

            {/* 품목 수량 선택 리스트 */}
            <div className="p-3.5 sm:p-4 space-y-2.5 sm:space-y-3 bg-slate-50 max-h-[55vh] sm:max-h-[420px] overflow-y-auto">
              {products.map((product) => {
                const price = getStoreProductPrice(activeStore, product);
                const qty = cart[product.id] || 0;
                return (
                  <div
                    key={product.id}
                    className="bg-white p-3 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-2 shadow-2xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {product.name}
                      </div>
                      <div className="text-xs text-brand-700 font-semibold mt-0.5 tabular-nums">
                        {price > 0
                          ? `${formatWon(price)} / ${product.unit}`
                          : `시세 확인 / ${product.unit}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, -1)}
                        aria-label={`${product.name} 수량 감소`}
                        className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-sm text-slate-900 tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, 1)}
                        aria-label={`${product.name} 수량 증가`}
                        className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 요청사항 입력 & 주문 완료 버튼 */}
            <div className="p-4 bg-white border-t border-slate-200 space-y-3">
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="요청사항 (예: 콩나물은 제일 싱싱한 걸로 주세요)"
                className="w-full text-xs border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-500"
              />

              <div className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <span className="text-xs text-slate-500 block">예상 주문 합계</span>
                  <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {formatWon(orderTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="min-h-[44px] px-5 sm:px-6 py-3 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold text-sm rounded-xl shadow-md transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  주문 전송하기
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
