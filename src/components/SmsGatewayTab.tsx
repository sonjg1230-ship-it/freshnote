import React, { useEffect, useState } from 'react';
import { Link2, Send } from 'lucide-react';
import { GatewayConfig, SmsLog } from '../types/freshnote';

interface SmsGatewayTabProps {
  gatewayTodaySent: number;
  gatewayConfig: GatewayConfig;
  smsLogs: SmsLog[];
  autoRemindEnabled: boolean;
  autoInvoiceEnabled: boolean;
  onToggleAutoRemind: (checked: boolean) => void;
  onToggleAutoInvoice: (checked: boolean) => void;
  onSaveGatewayConfig: (url: string, token: string) => void;
  onClearGatewayConfig: () => void;
  onTestGatewayConnection: (phone: string) => void;
  onSendBulkRemindNow: () => void;
}

export const SmsGatewayTab: React.FC<SmsGatewayTabProps> = ({
  gatewayTodaySent,
  gatewayConfig,
  smsLogs,
  autoRemindEnabled,
  autoInvoiceEnabled,
  onToggleAutoRemind,
  onToggleAutoInvoice,
  onSaveGatewayConfig,
  onClearGatewayConfig,
  onTestGatewayConnection,
  onSendBulkRemindNow,
}) => {
  const [urlInput, setUrlInput] = useState(gatewayConfig.url);
  const [tokenInput, setTokenInput] = useState(gatewayConfig.token);
  const [testPhone, setTestPhone] = useState('');

  useEffect(() => {
    setUrlInput(gatewayConfig.url);
    setTokenInput(gatewayConfig.token);
  }, [gatewayConfig]);

  const isConnected = Boolean(gatewayConfig.url && gatewayConfig.token);

  return (
    <section className="space-y-5">
      {/* 게이트웨이 상태 & 발송비 절약 배너 */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Android SmsManager API 연동 활성
            </div>
            <h2 className="text-lg sm:text-xl font-bold">사장님 갤럭시 폰으로 문자비 0원 발송</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              별도 알림톡 충전이나 복잡한 발신번호 서류 등록 없이, 연결된 스마트폰 무제한 요금제로
              자동 발송됩니다.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3.5 border border-white/10 shrink-0 text-right">
            <div className="text-xs text-slate-300">오늘 통신사 일일 한도</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5 tabular-nums">
              {gatewayTodaySent} / 150건
            </div>
            <div className="text-[11px] text-slate-400">스팸 차단 안전 구간</div>
          </div>
        </div>
      </div>

      {/* 실제 Traccar / SMS Gateway API 연동 설정 카드 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-slate-900 text-base">
                갤럭시 SMS 게이트웨이 API 실전 연동 설정
              </h3>
              <span
                className={`px-2 py-0.5 text-[11px] font-bold rounded-md ${
                  isConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isConnected ? '실제 기기 API 연동됨' : '시뮬레이션 모드'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              갤럭시 폰에 <strong>Traccar SMS Gateway</strong> 앱 설치 후 표시되는 URL과 토큰을
              입력하면 실제 문자가 발송됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTestGatewayConnection(testPhone)}
            className="w-full sm:w-auto min-h-[40px] px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            내 폰으로 테스트 발송
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="gw-server-url" className="block text-xs font-bold text-slate-700 mb-1">
              게이트웨이 Server URL
            </label>
            <input
              id="gw-server-url"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="예: https://www.traccar.org/sms 또는 http://192.168.0.10:8082"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label htmlFor="gw-api-token" className="block text-xs font-bold text-slate-700 mb-1">
              기기 인증 토큰 (API Key / Token)
            </label>
            <input
              id="gw-api-token"
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="앱 화면에 표시된 긴 영문/숫자 토큰 붙여넣기"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="tel"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="테스트 수신 번호 (예: 010-1234-5678)"
              className="border border-slate-300 rounded-xl px-3.5 py-2 text-xs w-full sm:w-64 focus:outline-none focus:border-brand-500"
            />
            <span className="text-[11px] text-slate-400">브라우저 로컬에 안전하게 저장됨</span>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={onClearGatewayConfig}
              className="flex-1 md:flex-initial min-h-[40px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              초기화
            </button>
            <button
              type="button"
              onClick={() => onSaveGatewayConfig(urlInput, tokenInput)}
              className="flex-1 md:flex-initial min-h-[40px] px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5" />
              게이트웨이 연동 저장
            </button>
          </div>
        </div>
      </div>

      {/* 자동화 규칙 설정 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 규칙 1: 미발주 리마인드 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-bold">
                자동 스케줄 발송
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRemindEnabled}
                  onChange={(e) => onToggleAutoRemind(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600" />
              </label>
            </div>
            <h3 className="font-bold text-slate-900 text-base">밤 10:00 미발주 거래처 마감 안내</h3>
            <p className="text-xs text-slate-500 mt-1">
              오늘 아직 주문을 넣지 않은 식당에만 모바일 주문 링크를 자동으로 보냅니다.
            </p>
            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
              &quot;[프레시노트] {'{거래처명}'} 사장님! 내일 새벽 배송 발주 마감 1시간 전입니다.
              아래 링크로 필요한 품목 체크해주세요 👉 freshnote.kr/o/store&quot;
            </div>
          </div>
          <button
            type="button"
            onClick={onSendBulkRemindNow}
            className="mt-4 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            지금 미발주 거래처에 즉시 테스트 발송
          </button>
        </div>

        {/* 규칙 2: 배송 완료 & 미수금 안내 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 bg-brand-100 text-brand-800 rounded-lg text-xs font-bold">
                배송완료 트리거
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoInvoiceEnabled}
                  onChange={(e) => onToggleAutoInvoice(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600" />
              </label>
            </div>
            <h3 className="font-bold text-slate-900 text-base">
              배송 완료 시 거래명세서 &amp; 미수금 알림
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              새벽 배송 후 [배송완료] 버튼을 누르면 오늘 납품 내역과 누적 미수금이 자동
              발송됩니다.
            </p>
            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
              &quot;[납품완료] {'{거래처명}'} 오늘 납품액 {'{오늘금액}'}원 배송 완료되었습니다.
              (누적 미수금: {'{총미수금}'}원) 항상 감사합니다!&quot;
            </div>
          </div>
          <div className="mt-4 text-center text-xs text-slate-400 font-medium py-2">
            &apos;오늘 사입·발주 집계&apos; 탭에서 배송완료 시 자동 실행됨
          </div>
        </div>
      </div>

      {/* 실시간 게이트웨이 발송 로그 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">갤럭시 게이트웨이 실시간 발송 내역</h3>
          <span className="text-xs text-emerald-600 font-semibold">전송 성공률 100%</span>
        </div>
        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {smsLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 flex items-start justify-between gap-3 hover:bg-slate-50/80"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                    {log.statusLabel || '0원 발송성공'}
                  </span>
                  <span className="font-bold text-xs text-slate-900">{log.storeName}</span>
                  <span className="text-[11px] text-slate-400 tabular-nums">({log.phone})</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{log.msg}</p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
