import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { formatWon } from '../data/initialData';
import { PaymentType, PriceTier, Store } from '../types/freshnote';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (storeData: {
    name: string;
    phone: string;
    payment: PaymentType;
    tier: PriceTier;
    note: string;
  }) => void;
  onValidationError: (msg: string) => void;
}

export const AddStoreModal: React.FC<AddStoreModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onValidationError,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState<PaymentType>('월말결제');
  const [tier, setTier] = useState<PriceTier>('standard');
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedPhone) {
      onValidationError('거래처명과 연락처를 입력해주세요.');
      return;
    }
    onSave({
      name: trimmedName,
      phone: trimmedPhone,
      payment,
      tier,
      note: note.trim(),
    });
    setName('');
    setPhone('');
    setPayment('월말결제');
    setTier('standard');
    setNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">새 단골 거래처 등록</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="new-store-name" className="block text-xs font-bold text-slate-700 mb-1">
              거래처(식당)명 *
            </label>
            <input
              id="new-store-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 할매순대국 본점"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-store-phone"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                사장님 연락처 *
              </label>
              <input
                id="new-store-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010-1234-5678"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label
                htmlFor="new-store-payment"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                결제 방식
              </label>
              <select
                id="new-store-payment"
                value={payment}
                onChange={(e) => setPayment(e.target.value as PaymentType)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-500 bg-white"
              >
                <option value="월말결제">월말결제 (외상)</option>
                <option value="주간결제">매주 금요일 결제</option>
                <option value="선입금">선입금</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="new-store-tier" className="block text-xs font-bold text-slate-700 mb-1">
              단가 등급 설정
            </label>
            <select
              id="new-store-tier"
              value={tier}
              onChange={(e) => setTier(e.target.value as PriceTier)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500 bg-white"
            >
              <option value="standard">일반 도매 단가 (기본)</option>
              <option value="vip">대량/우수 단골 우대 단가 (-5% 할인)</option>
            </select>
          </div>
          <div>
            <label htmlFor="new-store-note" className="block text-xs font-bold text-slate-700 mb-1">
              배송 특이사항 (비밀번호, 위치 등)
            </label>
            <input
              id="new-store-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="예: 뒷문 비번 1234*, 오전 7시 전 냉장고 적재"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl transition cursor-pointer"
          >
            거래처 저장
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettleModalProps {
  store: Store | null;
  onClose: () => void;
  onConfirm: (storeId: string, amount: number) => void;
  onValidationError: (msg: string) => void;
}

export const SettleModal: React.FC<SettleModalProps> = ({
  store,
  onClose,
  onConfirm,
  onValidationError,
}) => {
  const [amountInput, setAmountInput] = useState<string>('');

  useEffect(() => {
    if (store) {
      setAmountInput(String(store.unpaid));
    }
  }, [store]);

  if (!store) return null;

  const handleConfirm = () => {
    const amount = parseInt(amountInput, 10) || 0;
    if (amount <= 0) {
      onValidationError('올바른 입금액을 입력해주세요.');
      return;
    }
    onConfirm(store.id, amount);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-slate-900 mb-1">{store.name} 입금 처리</h3>
        <p className="text-xs text-slate-500 mb-4">
          입금 확인된 금액만큼 외상 장부에서 차감됩니다.
        </p>
        <div className="bg-slate-50 p-3 rounded-xl mb-3 flex justify-between items-center">
          <span className="text-xs text-slate-600">현재 미수금 잔액</span>
          <span className="font-bold text-rose-600 tabular-nums">{formatWon(store.unpaid)}</span>
        </div>
        <div>
          <label
            htmlFor="settle-amount-input"
            className="block text-xs font-bold text-slate-700 mb-1"
          >
            입금액 입력 (원)
          </label>
          <input
            id="settle-amount-input"
            type="number"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-base font-bold focus:outline-none focus:border-brand-500 tabular-nums"
          />
        </div>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl cursor-pointer"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-2.5 bg-brand-600 text-white font-bold text-sm rounded-xl cursor-pointer"
          >
            입금 확인
          </button>
        </div>
      </div>
    </div>
  );
};
