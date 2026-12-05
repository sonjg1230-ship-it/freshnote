import React from 'react';
import { Check, Copy, MessageSquare, Plus } from 'lucide-react';
import { formatWon, getStoreProductPrice } from '../data/initialData';
import { Order, Product, Store } from '../types/freshnote';

interface OrdersTabProps {
  orders: Order[];
  stores: Store[];
  products: Product[];
  onCopyMarketList: () => void;
  onOpenClientOrder: () => void;
  onCompleteDelivery: (orderId: string, orderTotal: number) => void;
}

export const OrdersTab: React.FC<OrdersTabProps> = ({
  orders,
  stores,
  products,
  onCopyMarketList,
  onOpenClientOrder,
  onCompleteDelivery,
}) => {
  const aggMap: Record<string, { totalQty: number; breakdown: string[] }> = {};

  orders.forEach((order) => {
    const store = stores.find((s) => s.id === order.storeId);
    Object.entries(order.items).forEach(([pid, qty]) => {
      if (qty > 0) {
        if (!aggMap[pid]) aggMap[pid] = { totalQty: 0, breakdown: [] };
        aggMap[pid].totalQty += qty;
        aggMap[pid].breakdown.push(`${store ? store.name : '거래처'}(${qty})`);
      }
    });
  });

  const aggEntries = Object.entries(aggMap);

  return (
    <section className="space-y-5">
      {/* 새벽 시장 사입 총괄 리스트 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-100 text-brand-800 mb-1">
              새벽 시장 사입용
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">품목별 총 발주 집계표</h2>
            <p className="text-xs text-slate-500">
              거래처들이 모바일 링크로 주문한 수량이 실시간 합산됩니다.
            </p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onCopyMarketList}
              className="flex-1 sm:flex-initial min-h-[40px] px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold shadow-2xs transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              사입 메모 복사
            </button>
            <button
              type="button"
              onClick={onOpenClientOrder}
              className="flex-1 sm:flex-initial min-h-[40px] px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              주문 직접/테스트 입력
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {aggEntries.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">
              아직 오늘 접수된 주문이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {aggEntries.map(([pid, data]) => {
                const product = products.find((p) => p.id === pid);
                if (!product) return null;
                return (
                  <div
                    key={pid}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">{product.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {data.breakdown.join(', ')}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-lg font-extrabold text-brand-700 tabular-nums whitespace-nowrap">
                        {data.totalQty}
                        {product.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 거래처별 상세 주문 및 배송 완료 처리 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">거래처별 주문 및 배송 현황</h2>
            <p className="text-xs text-slate-500">
              &apos;배송완료 &amp; 명세서 발송&apos;을 누르면 미수금 합산 후 문자가 무료 발송됩니다.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              접수된 거래처 주문이 없습니다.
            </div>
          ) : (
            orders.map((order) => {
              const store = stores.find((s) => s.id === order.storeId);
              if (!store) return null;

              let orderTotal = 0;
              const itemTexts: string[] = [];
              Object.entries(order.items).forEach(([pid, qty]) => {
                if (qty > 0) {
                  const product = products.find((p) => p.id === pid);
                  if (product) {
                    const price = getStoreProductPrice(store, product);
                    orderTotal += price * qty;
                    itemTexts.push(`${product.name.split(' ')[0]} ${qty}${product.unit}`);
                  }
                }
              });

              const isDelivered = order.status === 'delivered';

              return (
                <div
                  key={order.id}
                  className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                    isDelivered ? 'bg-slate-50/60' : 'bg-white'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        {store.name}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                          isDelivered
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isDelivered ? '배송완료' : '사입·배송대기'}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {order.orderedAt} 주문
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-slate-700 font-medium break-keep">
                      {itemTexts.join(' · ')}
                    </div>
                    {order.memo && (
                      <div className="text-xs text-indigo-600 bg-indigo-50 inline-flex items-center gap-1 px-2 py-0.5 rounded-md max-w-full">
                        <MessageSquare className="w-3 h-3 shrink-0" />
                        <span className="break-words">{order.memo}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-3 pt-2.5 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                    <div className="text-left md:text-right">
                      <div className="text-[11px] text-slate-400">납품 합계</div>
                      <div className="font-bold text-sm sm:text-base text-slate-900 tabular-nums">
                        {formatWon(orderTotal)}
                      </div>
                    </div>
                    {isDelivered ? (
                      <span className="min-h-[40px] px-3 py-2 bg-slate-100 text-slate-500 text-xs font-bold rounded-xl inline-flex items-center gap-1 whitespace-nowrap">
                        <Check className="w-3.5 h-3.5" />
                        명세서 발송됨
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteDelivery(order.id, orderTotal)}
                        className="min-h-[40px] px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        배송완료 &amp; 무료문자
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
