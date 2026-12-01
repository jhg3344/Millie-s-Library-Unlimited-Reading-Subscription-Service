import React, { useState } from 'react';
import { Check, Sparkles, Coffee, ShieldCheck, Zap } from 'lucide-react';

interface PricingSectionProps {
  onOpenTrial: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenTrial }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <section id="pricing" className="py-24 px-6 bg-[#FFFDF0] border-t border-black/10">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-black tracking-widest text-slate-700 uppercase mb-3">
            <Coffee className="w-4 h-4 text-amber-700" />
            <span>UNLIMITED READING VALUE</span>
            <span aria-hidden="true">/</span>
            <span className="text-amber-600">ZERO RISK TRIAL</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-4">
            커피 한 잔 가격으로 <br className="hidden sm:inline" />
            <span className="bg-[#FFE000] px-3 py-0.5 rounded-lg border-2 border-black inline-block mt-1">
              15만 권 무제한 독서
            </span>
          </h2>

          <p className="text-base sm:text-lg font-semibold text-slate-700 leading-relaxed">
            책 한 권 구매 비용보다 저렴한 가격으로, 15만 권의 베스트셀러와 오디오북, 챗북까지 전부 자유롭게 누리세요.
          </p>

          {/* Billing Cycle Switch */}
          <div className="mt-8 inline-flex items-center p-1.5 bg-white rounded-2xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                billingCycle === 'monthly'
                  ? 'bg-black text-[#FFE000]'
                  : 'text-slate-600 hover:text-black'
              }`}
            >
              월 정기구독
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                billingCycle === 'yearly'
                  ? 'bg-black text-[#FFE000]'
                  : 'text-slate-600 hover:text-black'
              }`}
            >
              <span>연간 정기구독</span>
              <span className="px-1.5 py-0.5 bg-[#FFE000] text-black text-[10px] font-black rounded">
                2개월 무료 (17% OFF)
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Card 1: Standard E-book Unlimited */}
          <div className="relative bg-white rounded-3xl p-8 border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
            <div className="absolute -top-3.5 left-8 bg-[#FFE000] text-black px-3 py-1 rounded-md border border-black text-xs font-black uppercase tracking-wider">
              가장 많은 독자의 선택
            </div>

            <div>
              <div className="flex items-center justify-between mb-4 mt-2">
                <div>
                  <h3 className="text-2xl font-black text-slate-950">전자책 무제한</h3>
                  <span className="text-xs font-bold text-slate-500">15만 권 전자책 + 오디오북 + 챗북</span>
                </div>
              </div>

              {/* Price display */}
              <div className="my-6 p-4 bg-[#FEF9D9] rounded-2xl border-2 border-black">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black text-slate-950">
                    {billingCycle === 'yearly' ? '99,000' : '9,900'}
                  </span>
                  <span className="text-base font-black text-slate-800">원</span>
                  <span className="text-xs font-bold text-slate-600">
                    / {billingCycle === 'yearly' ? '연 (월 8,250원 꼴)' : '월'}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>첫 달 0원 무료 체험 제공</span>
                </div>
              </div>

              {/* Features list */}
              <ul className="space-y-3 text-xs sm:text-sm font-semibold text-slate-700 mb-8">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>15만 권 모든 전자책 무제한 열람</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>AI 밀리 실시간 큐레이션 및 독서 도우미</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>전문 성우 및 셀럽 완독 오디오북 무제한</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>10분 요약 챗북 & 오리지널 독점 콘텐츠</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>최대 5대 기기 동시 등록 및 실시간 동기화</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onOpenTrial}
              className="w-full py-4 bg-[#FFE000] hover:bg-[#FFD000] text-black font-black text-base rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>첫 달 무료로 시작하기</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: Paper Book Club Subscription */}
          <div className="bg-[#FAF7EF] rounded-3xl p-8 border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-black text-slate-950">전자책 + 종이책 결합</h3>
                  <span className="text-xs font-bold text-slate-500">격월 한정판 밀리 오리지널 종이책 배송</span>
                </div>
              </div>

              {/* Price display */}
              <div className="my-6 p-4 bg-white rounded-2xl border-2 border-black">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black text-slate-950">
                    {billingCycle === 'yearly' ? '183,000' : '15,900'}
                  </span>
                  <span className="text-base font-black text-slate-800">원</span>
                  <span className="text-xs font-bold text-slate-600">
                    / {billingCycle === 'yearly' ? '연' : '월'}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold text-slate-700">
                  전자책 무제한 + 격월 1권 종이책 소장 패키지
                </div>
              </div>

              {/* Features list */}
              <ul className="space-y-3 text-xs sm:text-sm font-semibold text-slate-700 mb-8">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>전자책 무제한 요금제의 모든 혜택 포함</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>격월(연 6회) 밀리 오리지널 종이책 집 앞 배송</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>밀리 한정판 프리미엄 북굿즈 & 굿즈 패키지</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>작가 친필 사인본 우선 추첨 응모권</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>종이책 배송비 전액 무료</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onOpenTrial}
              className="w-full py-4 bg-black hover:bg-slate-800 text-white font-extrabold text-base rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>종이책 결합 시작하기</span>
            </button>
          </div>

        </div>

        {/* Reassurance Footer Strip */}
        <div className="mt-12 max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-slate-600 text-center">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>체험 기간 중 언제든 클릭 한 번으로 해지</span>
          </div>
          <span>·</span>
          <div>체험 종료 전 결제 예정 알림 문자 발송</div>
          <span>·</span>
          <div>위약금 및 최소 의무 계약 기간 없음</div>
        </div>
      </div>
    </section>
  );
};
