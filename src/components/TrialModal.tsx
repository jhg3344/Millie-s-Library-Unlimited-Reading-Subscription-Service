import React, { useState } from 'react';
import { X, Check, Sparkles, Shield, Gift, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TrialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrialModal: React.FC<TrialModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });
    setIsSuccess(true);
  };

  const handleReset = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl border-2 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5 text-slate-700" />
        </button>

        {!isSuccess ? (
          <div className="p-6 sm:p-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFE000] text-black text-xs font-black rounded-md border border-black mb-3">
              <Gift className="w-3.5 h-3.5" />
              <span>첫 달 100% 무료 체험</span>
            </div>

            <h3 className="text-2xl font-black text-slate-950 tracking-tight mb-2">
              밀리의 서재를 시작하세요
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mb-6">
              첫 달은 0원이며, 마음에 들지 않으시면 언제든 클릭 한 번으로 수수료 없이 해지하실 수 있습니다.
            </p>

            {/* Trial Offer Box */}
            <div className="bg-[#FFFDF0] p-4 rounded-2xl border-2 border-black mb-6">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 pb-2 border-b border-black/10">
                <span>구독 상품</span>
                <span className="text-slate-950">전자책 무제한 정기구독</span>
              </div>
              <div className="flex items-center justify-between pt-3">
                <span className="text-xs font-extrabold text-slate-700">오늘 결제 금액</span>
                <span className="text-2xl font-black text-emerald-600">0원</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium text-right mt-1">
                (체험 30일 후 정상가 월 9,900원 결제)
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  휴대폰 번호
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-1234-5678"
                  className="w-full bg-slate-50 border-2 border-black/20 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-black focus:bg-white"
                />
              </div>

              {/* Agreement */}
              <label className="flex items-start gap-2.5 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 rounded accent-black"
                />
                <span>
                  첫 달 무료 체험 후 정기 결제 및 서비스 이용약관, 개인정보 처리방침에 동의합니다.
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!agreed}
                className="w-full py-4 bg-[#FFE000] hover:bg-[#FFD000] text-black font-black text-base rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <span>첫 달 0원으로 시작하기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-500">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>30일 동안 언제든 무료 해지 보장</span>
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="p-8 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-[#FFE000] border-2 border-black mx-auto flex items-center justify-center mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Sparkles className="w-8 h-8 text-black" />
            </div>

            <h3 className="text-2xl font-black text-slate-950 mb-2">
              구독이 활성화되었습니다!
            </h3>
            <p className="text-sm font-medium text-slate-600 mb-6 leading-relaxed">
              지금부터 15만 권의 모든 책, 오디오북, 챗북을 자유롭게 열람하실 수 있습니다. 밀리의 서재와 함께 즐거운 독서 여정을 시작하세요!
            </p>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs font-bold text-emerald-900 mb-6">
              ✓ 첫 달 0원 체험이 즉시 적용되었습니다. (종료일 30일 후)
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3.5 bg-black text-white font-extrabold text-sm rounded-xl border border-black hover:bg-slate-800 transition-colors cursor-pointer"
            >
              15만 권 서재 둘러보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
