import React from 'react';
import { ArrowRight, Gift, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DirectionsMapSection } from './DirectionsMapSection';

interface BottomCTAProps {
  onOpenTrial: () => void;
}

export const BottomCTA: React.FC<BottomCTAProps> = ({ onOpenTrial }) => {
  const handleClick = () => {
    // Fire celebratory confetti on click
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.8 },
      colors: ['#FFE000', '#111827', '#059669', '#FF6B6B'],
    });
    onOpenTrial();
  };

  return (
    <section className="relative py-28 px-6 bg-[#111827] text-white overflow-hidden border-t-4 border-[#FFE000]">
      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 w-96 h-96 bg-[#FFE000]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto text-center relative z-10">
        
        {/* Anti-pill clean typographic badge */}
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black tracking-widest text-[#FFE000] uppercase mb-6">
          <Gift className="w-4 h-4" />
          <span>FIRST MONTH 100% FREE TRIAL</span>
          <span aria-hidden="true">/</span>
          <span>CANCEL ANYTIME</span>
        </div>

        {/* Huge MANA Homage Display Headline */}
        <h2 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter leading-[1.0] mb-6">
          오늘부터 시작하는 <br />
          <span className="text-[#FFE000] inline-block transform hover:scale-105 transition-transform duration-200">
            15만 권의 무제한 독서
          </span>
        </h2>

        <p className="max-w-2xl mx-auto text-base sm:text-xl font-medium text-slate-300 leading-relaxed mb-10 text-balance">
          출퇴근길 10분의 챗북부터 잠들기 전 꿀잠 오디오북까지.
          지금 가입하고 첫 달은 0원으로 밀리의 서재를 온전히 경험해 보세요.
        </p>

        {/* High-Contrast Bouncy Mega CTA Button */}
        <div className="flex flex-col items-center justify-center">
          <button
            onClick={handleClick}
            className="group relative px-10 sm:px-14 py-6 bg-[#FFE000] text-black font-black text-xl sm:text-2xl rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_#FFFFFF] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#FFFFFF] active:translate-x-[8px] active:translate-y-[8px] active:shadow-none transition-all duration-150 cursor-pointer flex items-center gap-4"
          >
            <span>첫 달 무료로 시작하기</span>
            <div className="w-10 h-10 rounded-full bg-black text-[#FFE000] flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
              <ArrowRight className="w-6 h-6" />
            </div>
          </button>

          <span className="mt-4 text-xs font-bold text-slate-400">
            가입 즉시 15만 권 열람 가능 · 1분 만에 간편 시작
          </span>
        </div>

        {/* Fun stat strip */}
        <div className="mt-16 pt-12 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-black text-[#FFE000]">150,000+</div>
            <div className="text-xs font-bold text-slate-400 mt-1">보유 도서 수</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">7,000,000+</div>
            <div className="text-xs font-bold text-slate-400 mt-1">누적 밀리 회원</div>
          </div>
          <div>
            <div className="text-3xl font-black text-[#FFE000]">88%</div>
            <div className="text-xs font-bold text-slate-400 mt-1">평균 완독 지수</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">0원</div>
            <div className="text-xs font-bold text-slate-400 mt-1">첫 달 체험 비용</div>
          </div>
        </div>
      </div>

      {/* Extended Directions & Map Subsection inside section:nth-of-type(4) */}
      <div id="location-directions" className="max-w-6xl mx-auto relative z-10 mt-20 pt-16 border-t border-slate-800">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black tracking-widest text-[#FFE000] uppercase mb-3">
            <MapPin className="w-4 h-4" />
            <span>LOCATION & DIRECTIONS</span>
          </div>
          <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-3">
            오시는 길 안내
          </h3>
          <p className="text-sm sm:text-base font-medium text-slate-300 leading-relaxed">
            지도와 현장 사진, 출발지별 맞춤 경로를 바로 확인해 보세요.
          </p>
        </div>

        <DirectionsMapSection />
      </div>
    </section>
  );
};
