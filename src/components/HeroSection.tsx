import React from 'react';
import { ChevronDown, BookOpen, Sparkles, Zap, Flame } from 'lucide-react';

interface HeroSectionProps {
  onScrollToBook: () => void;
  onOpenTrial: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onScrollToBook, onOpenTrial }) => {
  return (
    <section id="hero" className="relative min-h-[90vh] pt-28 pb-16 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF0] via-[#FEF9D9] to-[#FEF3C7]">
      {/* Background kinetic decorative circles */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-amber-200/40 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-32 w-80 h-80 rounded-full bg-emerald-200/30 blur-3xl pointer-events-none" />

      {/* Top Ticker Marquee */}
      <div className="w-full overflow-hidden py-2 bg-black text-white text-xs sm:text-sm font-extrabold tracking-widest uppercase border-y border-black">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8">
          <span>MILLIE'S LIBRARY 2026</span>
          <span>·</span>
          <span>150,000+ UNLIMITED TITLES</span>
          <span>·</span>
          <span>AI-POWERED CURATION</span>
          <span>·</span>
          <span>FIRST MONTH 100% FREE</span>
          <span>·</span>
          <span>AUDIOBOOKS & CHATBOOKS</span>
          <span>·</span>
          <span>READ ANYWHERE, ANYTIME</span>
          <span>·</span>
          <span>MILLIE'S LIBRARY 2026</span>
          <span>·</span>
          <span>150,000+ UNLIMITED TITLES</span>
          <span>·</span>
          <span>AI-POWERED CURATION</span>
          <span>·</span>
          <span>FIRST MONTH 100% FREE</span>
        </div>
      </div>

      {/* Main Bold Hero Content */}
      <div className="max-w-6xl mx-auto px-6 py-12 text-center flex flex-col items-center justify-center flex-1">
        {/* Anti-pill clean typographic badge */}
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-700 mb-6">
          <span className="text-amber-600">NEW EXPERIENCE</span>
          <span aria-hidden="true">/</span>
          <span>MANA AESTHETIC HOMAGE</span>
          <span aria-hidden="true">/</span>
          <span>3D SCROLL INTERACTION</span>
        </div>

        {/* Ultra-bold Headline in MANA style */}
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter text-slate-950 leading-[0.95] mb-6">
          READING IS <br className="hidden sm:inline" />
          <span className="relative inline-block text-black bg-[#FFE000] px-3 sm:px-6 py-1 rotate-[-1deg] shadow-md border-2 border-black rounded-lg">
            ALIVE.
          </span>
        </h1>

        <p className="max-w-2xl text-base sm:text-xl font-medium text-slate-800 leading-relaxed mb-8 text-balance">
          한 번의 구독으로 『데미안』, 『돈키호테』, 『노인과 바다』 같은 시대의 명작 소설부터
          밀리의 서재 15만 권을 언제든 무제한으로 만나보세요.
        </p>

        {/* Action button row */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onOpenTrial}
            className="w-full sm:w-auto px-8 py-4 bg-black text-[#FFE000] font-black text-lg rounded-2xl border-2 border-black shadow-[6px_6px_0px_0px_#FFE000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_#FFE000] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all duration-150 cursor-pointer flex items-center justify-center gap-3"
          >
            <span>첫 달 무료로 시작하기</span>
            <Sparkles className="w-5 h-5" />
          </button>

          <button
            onClick={onScrollToBook}
            className="w-full sm:w-auto px-7 py-4 bg-white text-slate-900 font-extrabold text-base rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <BookOpen className="w-5 h-5 text-amber-600" />
            <span>3D 책 열어보기</span>
          </button>
        </div>

        {/* Trust metadata */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-slate-600">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>누적 구독자 700만 돌파</span>
          </div>
          <span>·</span>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>국내 최다 15만 권 보유</span>
          </div>
          <span>·</span>
          <div className="flex items-center gap-1.5">
            <span>첫 달 무료 후 언제든 즉시 해지 가능</span>
          </div>
        </div>
      </div>

      {/* Kinetic Lower Marquee Strip */}
      <div className="w-full overflow-hidden py-3 bg-[#FFE000] text-black font-black text-sm tracking-wider uppercase border-y-2 border-black">
        <div className="animate-marquee-reverse whitespace-nowrap flex items-center gap-10">
          <span>『데미안』 헤르만 헤세</span>
          <span>★</span>
          <span>『돈키호테』 세르반테스</span>
          <span>★</span>
          <span>『노인과 바다』 어니스트 헤밍웨이</span>
          <span>★</span>
          <span>AI 밀리 실시간 독서 도우미</span>
          <span>★</span>
          <span>오디오북 & 챗북 무제한</span>
          <span>★</span>
          <span>월 9,900원으로 15만 권 무제한 탐독</span>
          <span>★</span>
          <span>『데미안』 헤르만 헤세</span>
          <span>★</span>
          <span>『돈키호테』 세르반테스</span>
          <span>★</span>
          <span>『노인과 바다』 어니스트 헤밍웨이</span>
        </div>
      </div>

      {/* Bouncing Scroll Cue */}
      <div className="text-center pt-4 pb-2">
        <button
          onClick={onScrollToBook}
          className="inline-flex flex-col items-center gap-1 text-xs font-bold text-slate-600 hover:text-black transition-colors cursor-pointer group"
        >
          <span>아래로 스크롤하여 3D 책장을 넘겨보세요</span>
          <ChevronDown className="w-5 h-5 animate-bounce group-hover:text-black" />
        </button>
      </div>
    </section>
  );
};
