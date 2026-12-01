import React from 'react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenTrial: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenTrial }) => {
  return (
    <footer className="bg-black text-white py-16 px-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10 pb-12 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="font-black text-2xl tracking-tighter text-white">
                MILLIE
              </span>
              <span className="text-xs font-bold px-2 py-0.5 bg-[#FFE000] text-black rounded uppercase">
                밀리의 서재
              </span>
            </div>
            <p className="max-w-sm text-xs font-medium text-zinc-400 leading-relaxed">
              MANA Yerba Mate 오마주 디자인으로 새롭게 태어난 밀리의 서재.
              언제 어디서나 15만 권의 지적 여정을 경험하세요.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-xs font-semibold text-zinc-400">
            <div>
              <span className="text-white font-extrabold uppercase tracking-wider block mb-3">
                서비스
              </span>
              <ul className="space-y-2">
                <li>
                  <button onClick={() => onNavigate('book-scroll')} className="hover:text-white transition-colors cursor-pointer">
                    3D 고전 서재
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('bento-features')} className="hover:text-white transition-colors cursor-pointer">
                    AI 밀리 & 오디오북
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                    구독 요금제 안내
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <span className="text-white font-extrabold uppercase tracking-wider block mb-3">
                고객 지원
              </span>
              <ul className="space-y-2">
                <li><span className="hover:text-white transition-colors cursor-pointer">고객센터 (1600-0000)</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">자주 묻는 질문 (FAQ)</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">기업/단체 구독 문의</span></li>
              </ul>
            </div>

            <div>
              <span className="text-white font-extrabold uppercase tracking-wider block mb-3">
                약관 및 정책
              </span>
              <ul className="space-y-2">
                <li><span className="hover:text-white transition-colors cursor-pointer">이용약관</span></li>
                <li><span className="text-zinc-200 hover:text-white transition-colors cursor-pointer font-bold">개인정보 처리방침</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">환불 규정 및 결제 정책</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-zinc-500">
          <div>
            (주)밀리의 서재 · 서울특별시 마포구 양화로 45 · 대표이사 박현진 · 사업자등록번호 220-88-75780
          </div>
          <div>
            © 2026 Millie's Library Co., Ltd. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
