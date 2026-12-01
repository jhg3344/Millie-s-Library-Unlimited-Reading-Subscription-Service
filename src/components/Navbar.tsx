import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface NavbarProps {
  onOpenTrial: () => void;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenTrial, onNavigate }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white/80 backdrop-blur-md border-b border-black/5">
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => onNavigate('hero')}
          className="text-left group flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-extrabold text-2xl tracking-tighter text-slate-900 group-hover:text-amber-500 transition-colors">
            MILLIE
          </span>
          <span className="text-xs font-bold px-2 py-0.5 bg-[#FFE000] text-black rounded uppercase tracking-wider">
            밀리의 서재
          </span>
        </button>

        {/* Zone 2: 4-5 Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
          <button
            onClick={() => onNavigate('book-scroll')}
            className="hover:text-black transition-colors relative py-1 cursor-pointer whitespace-nowrap shrink-0 hover:underline underline-offset-4 decoration-2 decoration-[#FFE000]"
          >
            3D 서재 체험
          </button>
          <button
            onClick={() => onNavigate('bento-features')}
            className="hover:text-black transition-colors relative py-1 cursor-pointer whitespace-nowrap shrink-0 hover:underline underline-offset-4 decoration-2 decoration-[#FFE000]"
          >
            핵심 기능 (Bento)
          </button>
          <button
            onClick={() => onNavigate('interactive-preview')}
            className="hover:text-black transition-colors relative py-1 cursor-pointer whitespace-nowrap shrink-0 hover:underline underline-offset-4 decoration-2 decoration-[#FFE000]"
          >
            AI 밀리 & 오디오
          </button>
          <button
            onClick={() => onNavigate('pricing')}
            className="hover:text-black transition-colors relative py-1 cursor-pointer whitespace-nowrap shrink-0 hover:underline underline-offset-4 decoration-2 decoration-[#FFE000]"
          >
            구독 요금제
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenTrial}
            className="flex items-center gap-2 bg-[#FFE000] hover:bg-[#FFD000] active:scale-95 text-black font-extrabold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>첫 달 무료 시작</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
