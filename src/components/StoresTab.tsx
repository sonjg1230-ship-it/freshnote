import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  KeyRound,
  Phone,
  Send,
  Store as StoreIcon,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { buildThreeMonthReport, formatWon } from '../data/initialData';
import { Store } from '../types/freshnote';

interface StoresTabProps {
  stores: Store[];
  monthlyCollected: number;
  monthlyCollectionCount: number;
  onOpenAddStore: () => void;
  onSendUnpaidRemind: (storeId: string) => void;
  onOpenSettleModal: (storeId: string) => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    payload?: {
      month: string;
      unpaid: number;
      collected: number;
    };
  }>;
  label?: string;
}

const ReportTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-xl shadow-lg text-xs space-y-1 border border-slate-800">
      <div className="font-bold text-slate-200">{label}</div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-rose-300">미수금 잔액</span>
        <span className="font-bold tabular-nums">{formatWon(point.unpaid)}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-emerald-300">월 총 입금액</span>
        <span className="font-bold tabular-nums">{formatWon(point.collected)}</span>
      </div>
    </div>
  );
};

export const StoresTab: React.FC<StoresTabProps> = ({
  stores,
  monthlyCollected,
  monthlyCollectionCount,
  onOpenAddStore,
  onSendUnpaidRemind,
  onOpenSettleModal,
}) => {
  const totalUnpaid = stores.reduce((sum, s) => sum + s.unpaid, 0);
  const reportData = buildThreeMonthReport(totalUnpaid, monthlyCollected);
  const prevMonthUnpaid = reportData[1]?.unpaid ?? totalUnpaid;
  const unpaidDelta = totalUnpaid - prevMonthUnpaid;
  const collectionRate =
    monthlyCollected + totalUnpaid > 0
      ? Math.round((monthlyCollected / (monthlyCollected + totalUnpaid)) * 100)
      : 100;

  return (
    <section className="space-y-5">
      {/* 상단 액션 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            단골 거래처 맞춤 단가 &amp; 미수금 장부
          </h2>
          <p className="text-xs text-slate-500">
            거래처마다 다른 공급 단가와 현장 특이사항(비밀번호 등)을 관리합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddStore}
          className="w-full sm:w-auto min-h-[42px] px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <StoreIcon className="w-4 h-4" />
          새 거래처 등록
        </button>
      </div>

      {/* 월간 입금 & 최근 3개월 미수금 추이 리포트 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">월간 정산 &amp; 미수금 추이 리포트</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              이번 달 입금 확인 내역과 최근 3개월 미수금 잔액 변화를 한눈에 확인합니다.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
              미수금 잔액
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
              월 입금액
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {/* 이번 달 요약 지표 (좌측) */}
          <div className="lg:col-span-4 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-0 lg:divide-y lg:divide-slate-100">
            <div className="lg:pb-4">
              <div className="text-xs font-medium text-slate-500">이번 달 총 입금액</div>
              <div className="text-xl sm:text-2xl font-extrabold text-brand-700 mt-1 tabular-nums">
                {formatWon(monthlyCollected)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                입금 확인 {monthlyCollectionCount}건 · 정산 회수율 {collectionRate}%
              </div>
            </div>

            <div className="sm:border-l sm:border-slate-100 sm:pl-4 lg:border-l-0 lg:pl-0 lg:pt-4">
              <div className="text-xs font-medium text-slate-500">현재 누적 미수금</div>
              <div className="text-xl font-extrabold text-rose-600 mt-1 tabular-nums">
                {formatWon(totalUnpaid)}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums">
                {unpaidDelta <= 0 ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    전월 대비 {formatWon(Math.abs(unpaidDelta))} 감소
                  </span>
                ) : (
                  <span className="text-rose-600 inline-flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    전월 대비 {formatWon(unpaidDelta)} 증가
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 최근 3개월 미수금 변화 그래프 (우측) */}
          <div className="lg:col-span-8 p-4 sm:p-5 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700">최근 3개월 미수금 변화 추이</span>
              <span className="text-[11px] text-slate-400">단위: 만원</span>
            </div>
            <div className="h-52 sm:h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={reportData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="unpaidFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e11d48" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#e11d48" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="collectedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                    dy={6}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={46}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickFormatter={(value: number) => `${Math.round(value / 10000)}만`}
                  />
                  <Tooltip content={<ReportTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="collected"
                    name="월 입금액"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fill="url(#collectedFill)"
                    dot={{ r: 3.5, fill: '#059669', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="unpaid"
                    name="미수금 잔액"
                    stroke="#e11d48"
                    strokeWidth={2.5}
                    fill="url(#unpaidFill)"
                    dot={{ r: 4.5, fill: '#e11d48', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 거래처 카드 리스트 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stores.map((store) => (
          <div
            key={store.id}
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between gap-4 min-w-0"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-slate-900">{store.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${
                        store.tier === 'vip'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {store.tier === 'vip' ? 'VIP 우대단가(-5%)' : '일반 도매단가'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Phone className="w-3 h-3" />
                      {store.phone}
                    </span>
                    <span>·</span>
                    <span className="font-medium text-slate-700">{store.payment}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-400">미수금 잔액</div>
                  <div
                    className={`text-base font-extrabold tabular-nums ${
                      store.unpaid > 0 ? 'text-rose-600' : 'text-slate-400'
                    }`}
                  >
                    {formatWon(store.unpaid)}
                  </div>
                </div>
              </div>

              <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 flex items-start gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span className="break-words">{store.note || '등록된 배송 메모가 없습니다.'}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onSendUnpaidRemind(store.id)}
                className="flex-1 min-h-[40px] py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                정산 안내문자
              </button>
              <button
                type="button"
                onClick={() => onOpenSettleModal(store.id)}
                disabled={store.unpaid <= 0}
                className={`flex-1 min-h-[40px] py-2 text-xs font-bold rounded-xl transition inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  store.unpaid > 0
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer'
                    : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                입금 확인
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
