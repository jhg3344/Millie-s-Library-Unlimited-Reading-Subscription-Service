import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BOOK_CHAPTERS } from '../data/bookData';
import { BookChapter } from '../types';
import { BookOpen, Eye, ArrowRight } from 'lucide-react';
import {
  FlexibleBookPage,
  FlexibleBookPageHandle,
  FlexibleHardcover,
  FlexibleHardcoverHandle,
} from './FlexibleBookPage';

gsap.registerPlugin(ScrollTrigger);

interface BookScroll3DProps {
  onSelectBook: (book: BookChapter) => void;
  onOpenTrial: () => void;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function remap(v: number, inMin: number, inMax: number) {
  return clamp01((v - inMin) / (inMax - inMin));
}

function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export const BookScroll3D: React.FC<BookScroll3DProps> = ({ onSelectBook, onOpenTrial }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const sceneAreaRef = useRef<HTMLDivElement>(null);
  const bookObjectRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const contactShadowRef = useRef<HTMLDivElement>(null);
  const baseCastShadowRef = useRef<HTMLDivElement>(null);
  const baseGutterShadowRef = useRef<HTMLDivElement>(null);

  const frontCoverRef = useRef<FlexibleHardcoverHandle>(null);
  const page1Ref = useRef<FlexibleBookPageHandle>(null);
  const page2Ref = useRef<FlexibleBookPageHandle>(null);

  const [activeStage, setActiveStage] = useState<number>(0); // 0: cover, 1: demian, 2: don quixote, 3: old man
  const [currentBg, setCurrentBg] = useState<string>('#FFFDF0');

  const bgColors = [
    '#FFFDF0', // 0: Cover (Pastel Cream Yellow)
    '#ECFDF5', // 1: Demian (Crisp Mint)
    '#FFF1F2', // 2: Don Quixote (Baby Pink / Peach)
    '#F0F9FF', // 3: The Old Man and the Sea (Sky Blue)
  ];

  // Shared animation physics refs (zero React re-renders during scroll/hover)
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const prevSmoothRef = useRef(0);
  const pointerTargetRef = useRef({ nx: 0, ny: 0, hoveringBook: 0 });
  const pointerSmoothRef = useRef({ nx: 0, ny: 0, hoveringBook: 0 });

  useEffect(() => {
    const activeStageRef = { current: 0 };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        pin: stickyRef.current,
        onUpdate: (self) => {
          const p = self.progress;
          targetProgressRef.current = p;

          let stage = 0;
          if (p < 0.22) stage = 0;
          else if (p < 0.52) stage = 1;
          else if (p < 0.82) stage = 2;
          else stage = 3;

          if (stage !== activeStageRef.current) {
            activeStageRef.current = stage;
            setActiveStage(stage);
            setCurrentBg(bgColors[stage]);
          }
        },
      });
    }, containerRef);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsedSec = now / 1000;

      // Smooth exponential damping for scroll progress -> silky page-turning momentum
      const prevP = smoothProgressRef.current;
      const p = damp(prevP, targetProgressRef.current, 10.5, dt);
      smoothProgressRef.current = p;
      const velocity = p - prevSmoothRef.current;
      prevSmoothRef.current = p;

      // Smooth pointer tilt & corner-peek
      const ps = pointerSmoothRef.current;
      const pt = pointerTargetRef.current;
      ps.nx = damp(ps.nx, pt.nx, 8, dt);
      ps.ny = damp(ps.ny, pt.ny, 8, dt);
      ps.hoveringBook = damp(ps.hoveringBook, pt.hoveringBook, 7, dt);

      // Sub-phase progress for cover & pages
      const coverT = remap(p, 0.0, 0.28);
      const page1T = remap(p, 0.30, 0.61);
      const page2T = remap(p, 0.64, 0.95);

      const bookOpenAmount = clamp01((coverT - 0.35) / 0.65);

      // Gentle camera pose across chapters + interactive pointer tilt
      let baseRotX = 18 - coverT * 8 + Math.sin(Math.PI * page1T) * 2.5 - page2T * 2;
      let baseRotY = -22 + coverT * 16 - Math.sin(Math.PI * page1T) * 4 + page2T * 2;
      const tiltX = baseRotX - ps.ny * 4.5;
      const tiltY = baseRotY + ps.nx * 5.5;

      // Viewport-aware scaling & centering so the open 2-page spread never clips off-screen or hits the right card
      let dynamicScale = 1;
      let spreadBalanceX = coverT * 18;
      if (sceneAreaRef.current && bookObjectRef.current) {
        const sceneW = sceneAreaRef.current.clientWidth;
        const sceneH = sceneAreaRef.current.clientHeight;
        const bookW = bookObjectRef.current.offsetWidth || 410;
        const bookH = bookObjectRef.current.offsetHeight || 540;
        const hasRightCard = window.innerWidth >= 1024;
        const availW = hasRightCard ? Math.max(320, sceneW - 368) : Math.max(260, sceneW - 24);
        const availH = Math.max(260, sceneH - 32);

        const fitOpenScale = Math.min(1, availW / (bookW * 2.12), availH / (bookH * 1.16));
        const fitClosedScale = Math.min(1, availW / (bookW * 1.15), availH / (bookH * 1.16));
        dynamicScale = fitClosedScale + (fitOpenScale - fitClosedScale) * coverT;

        const targetOpenSpineX = hasRightCard ? 16 + availW / 2 : sceneW / 2;
        const closedSpineOffset = targetOpenSpineX - sceneW / 2 + (bookW * 0.5) * dynamicScale;
        spreadBalanceX = coverT * closedSpineOffset;
      }

      if (bookObjectRef.current) {
        bookObjectRef.current.style.transform = `translateX(${spreadBalanceX.toFixed(1)}px) scale(${dynamicScale.toFixed(3)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      }

      // Flexible 50px spine gently flexes while remaining anchored to the binding
      if (spineRef.current) {
        const spineAngle = -90 - coverT * 24;
        spineRef.current.style.transform = `translateZ(-50px) rotateY(${spineAngle.toFixed(2)}deg)`;
      }

      // Soft contact shadow expands smoothly beneath the open spread
      if (contactShadowRef.current) {
        const shadowScaleX = 1 + coverT * 0.45;
        const shadowShiftX = -coverT * 72;
        contactShadowRef.current.style.transform = `translateZ(-56px) translateX(${shadowShiftX.toFixed(1)}px) scaleX(${shadowScaleX.toFixed(3)}) rotateX(90deg)`;
      }

      // Soft spine-side occlusion on Base Under-Page (Old Man) fading naturally as Page 2 opens
      if (baseCastShadowRef.current) {
        const fade = clamp01(1 - page2T * 1.35) * clamp01(bookOpenAmount);
        baseCastShadowRef.current.style.opacity = (fade * 0.75).toFixed(3);
      }

      if (baseGutterShadowRef.current) {
        baseGutterShadowRef.current.style.opacity = (bookOpenAmount * 0.75).toFixed(2);
      }

      // Determine which top right element responds to hover corner-peek
      const hoverFactor = ps.hoveringBook * (0.45 + 0.55 * clamp01((ps.nx + 0.4) / 1.4));
      const coverPeek = coverT < 0.06 ? hoverFactor * 0.6 : 0;
      const page1Peek = coverT > 0.88 && page1T < 0.06 ? hoverFactor : 0;
      const page2Peek = page1T > 0.88 && page2T < 0.06 ? hoverFactor : 0;

      // Update articulated 3D Hardcover & 8-strip Flexible Pages
      frontCoverRef.current?.updateFrame(coverT, velocity * 1.4, coverPeek);

      page1Ref.current?.updateFrame({
        turnProgress: page1T,
        bookOpenAmount,
        velocity: velocity * 1.35,
        cornerPeek: page1Peek,
        time: elapsedSec,
        aboveTurnProgress: coverT,
      });

      // Subtle sympathetic micro-flutter on Page 2 when Page 1 peels off it
      const sympatheticCorner =
        page1T > 0.12 && page1T < 0.55 ? Math.sin(((page1T - 0.12) / 0.43) * Math.PI) * 0.22 : 0;

      page2Ref.current?.updateFrame({
        turnProgress: page2T,
        bookOpenAmount,
        velocity: velocity * 1.35,
        cornerPeek: Math.max(page2Peek, sympatheticCorner),
        time: elapsedSec + 0.9,
        aboveTurnProgress: page1T,
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleScenePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTargetRef.current = {
      nx: Math.max(-1, Math.min(1, nx)),
      ny: Math.max(-1, Math.min(1, ny)),
      hoveringBook: 1,
    };
  };

  const handleScenePointerLeave = () => {
    pointerTargetRef.current = { nx: 0, ny: 0, hoveringBook: 0 };
  };

  const jumpToStage = (stageIndex: number) => {
    if (!containerRef.current) return;
    const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
    const targets = [0.02, 0.31, 0.63, 0.97];
    const targetScroll = containerRef.current.offsetTop + totalHeight * targets[stageIndex];
    window.scrollTo({
      top: targetScroll,
      behavior: 'smooth',
    });
  };

  const demian = BOOK_CHAPTERS[0];
  const donQuixote = BOOK_CHAPTERS[1];
  const oldMan = BOOK_CHAPTERS[2];

  return (
    <section
      ref={containerRef}
      id="book-scroll"
      className="relative w-full h-[400vh] transition-colors duration-700 ease-out"
      style={{ backgroundColor: currentBg }}
    >
      {/* Pinned Viewport Container */}
      <div
        ref={stickyRef}
        className="w-full h-screen sticky top-0 flex flex-col justify-between overflow-hidden px-4 sm:px-8 py-6 select-none"
      >
        {/* Top Control & Stage Bar */}
        <div className="max-w-6xl mx-auto w-full pt-16 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
          <div>
            <div className="flex items-center gap-2 text-xs font-black tracking-widest text-slate-800 uppercase mb-1">
              <span className="text-amber-600">SUBSCRIBER CLASSICS</span>
              <span aria-hidden="true">/</span>
              <span>구독으로 무제한 감상하는 세계 명작</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              구독 한 번으로 펼쳐보는 시대의 명작 소설
            </h2>
          </div>

          {/* Interactive Chapter Quick Jumper */}
          <div className="flex items-center gap-2 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <button
              onClick={() => jumpToStage(0)}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeStage === 0
                  ? 'bg-black text-[#FFE000]'
                  : 'text-slate-700 hover:text-black hover:bg-slate-100'
              }`}
            >
              표지
            </button>
            <button
              onClick={() => jumpToStage(1)}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeStage === 1
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 hover:text-black hover:bg-slate-100'
              }`}
            >
              01. 데미안
            </button>
            <button
              onClick={() => jumpToStage(2)}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeStage === 2
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-700 hover:text-black hover:bg-slate-100'
              }`}
            >
              02. 돈키호테
            </button>
            <button
              onClick={() => jumpToStage(3)}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeStage === 3
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-700 hover:text-black hover:bg-slate-100'
              }`}
            >
              03. 노인과 바다
            </button>
          </div>
        </div>

        {/* 3D Scene Area */}
        <div
          ref={sceneAreaRef}
          onPointerMove={handleScenePointerMove}
          onPointerLeave={handleScenePointerLeave}
          className="relative w-full flex-1 flex items-center justify-center perspective-1600 z-10 my-2"
        >
          {/* Main 3D Book Assembly */}
          <div
            ref={bookObjectRef}
            className="relative transform-style-3d w-[290px] sm:w-[350px] md:w-[390px] lg:w-[410px] h-[410px] sm:h-[490px] md:h-[540px] will-change-transform"
            style={{ transform: 'rotateX(18deg) rotateY(-22deg)' }}
          >
            {/* 3D Soft Contact Shadow on Desk */}
            <div
              ref={contactShadowRef}
              className="absolute -bottom-14 left-4 right-4 h-16 bg-black/22 rounded-full blur-2xl transform-style-3d pointer-events-none"
              style={{ transform: 'translateZ(-56px) rotateX(90deg)' }}
            />

            {/* Back Hardcover (Base) */}
            <div
              className="absolute inset-0 bg-[#1e293b] rounded-r-xl rounded-l-sm border-2 border-slate-950 shadow-2xl transform-style-3d flex items-center justify-center"
              style={{ transform: 'translateZ(-50px)' }}
            >
              <div className="text-slate-500 font-extrabold text-xs uppercase tracking-widest text-center px-4">
                MILLIE&apos;S LIBRARY · 150,000 ARCHIVE
              </div>
            </div>

            {/* Flexible Book Spine (Left 50px side, hinges gracefully open as cover unfolds) */}
            <div
              ref={spineRef}
              className="absolute top-0 bottom-0 left-0 w-[50px] bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a] border-y-2 border-l-2 border-black rounded-l-md transform-style-3d flex flex-col items-center justify-between py-6 px-1.5 text-amber-300 font-black text-[10px] tracking-wider shadow-inner will-change-transform"
              style={{
                transform: 'translateZ(-50px) rotateY(-90deg)',
                transformOrigin: 'left center',
              }}
            >
              <span className="[writing-mode:vertical-rl] rotate-180 uppercase tracking-widest text-white/90">
                MILLIE SUBSCRIPTION
              </span>
              <span className="w-2 h-2 rounded-full bg-[#FFE000]" />
              <span className="[writing-mode:vertical-rl] rotate-180 font-bold text-amber-200/80">
                150,000 VOLUMES
              </span>
            </div>

            {/* Right Paper Edges (50px page block depth connecting z=-50 to z=0) */}
            <div
              className="absolute top-2 bottom-2 right-0 w-[50px] book-edge-paper border-y border-r border-[#d4cebf] rounded-r-sm transform-style-3d"
              style={{
                transform: 'rotateY(-90deg)',
                transformOrigin: 'right center',
              }}
            />

            {/* Bottom Paper Edges (50px depth connecting z=-50 to z=0) */}
            <div
              className="absolute bottom-0 left-2 right-2 h-[50px] book-edge-bottom border-x border-b border-[#d4cebf] rounded-b-sm transform-style-3d"
              style={{
                transform: 'rotateX(90deg)',
                transformOrigin: 'center bottom',
              }}
            />

            {/* Top Paper Edges (50px depth connecting z=-50 to z=0) */}
            <div
              className="absolute top-0 left-2 right-2 h-[50px] book-edge-bottom border-x border-t border-[#d4cebf] rounded-t-sm transform-style-3d"
              style={{
                transform: 'rotateX(-90deg)',
                transformOrigin: 'center top',
              }}
            />

            {/* Center Binding Bridge (prevents background bleed-through down the spine crease) */}
            <div
              className="absolute top-0.5 bottom-0.5 left-0 w-[10px] -translate-x-1/2 bg-[#e8e2d5] border-x border-black/15 pointer-events-none transform-style-3d"
              style={{ transform: 'translateZ(-1px)' }}
            />

            {/* Fixed Base Under-Page (The Old Man & The Sea) */}
            <div
              className="absolute inset-0 bg-[#FFFDF7] rounded-r-xl rounded-l-sm border-2 border-black/10 overflow-hidden shadow-md flex flex-col transform-style-3d"
              style={{ transform: 'translateZ(0px)' }}
            >
              <div className="relative h-2/3 w-full overflow-hidden bg-slate-900">
                <img
                  src={oldMan.coverImage}
                  alt={oldMan.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-5">
                  <span className="text-sky-300 font-extrabold text-xs uppercase tracking-wider mb-1">
                    03. 문학의 감동 · {oldMan.author}
                  </span>
                  <h3 className="text-2xl font-black text-white leading-tight">
                    {oldMan.title}
                  </h3>
                </div>
              </div>
              <div className="flex-1 p-5 bg-[#FAF7EF] flex flex-col justify-between">
                <p className="text-xs sm:text-sm font-semibold text-slate-800 italic leading-relaxed line-clamp-3">
                  &quot;{oldMan.quote}&quot;
                </p>
                <div className="pt-2 border-t border-slate-300/60 flex items-center justify-between">
                  <button
                    onClick={() => onSelectBook(oldMan)}
                    className="flex items-center gap-1.5 text-xs font-extrabold text-sky-800 hover:text-black transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>발췌문 읽기</span>
                  </button>
                  <span className="text-[11px] font-bold text-slate-500">완독 94%</span>
                </div>
              </div>

              {/* Subtle left spine gutter AO shadow */}
              <div
                ref={baseGutterShadowRef}
                className="absolute top-0 bottom-0 left-0 w-10 pointer-events-none"
                style={{
                  opacity: 0,
                  background:
                    'linear-gradient(90deg, rgba(15,23,42,0.14) 0%, rgba(15,23,42,0.03) 60%, rgba(15,23,42,0) 100%)',
                }}
              />

              {/* Soft overhead occlusion fading naturally as Page 2 turns open */}
              <div
                ref={baseCastShadowRef}
                className="absolute inset-0 pointer-events-none"
                style={{
                  opacity: 0,
                  background:
                    'linear-gradient(90deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.06) 40%, rgba(15,23,42,0) 80%)',
                }}
              />
            </div>

            {/* Flexible 10-Segment Page 2 (Don Quixote) */}
            <FlexibleBookPage
              ref={page2Ref}
              zRight={4}
              zLeft={10}
              openAngle={-175}
              frontContent={
                <div className="w-full h-full bg-[#FFFDF7] rounded-r-xl rounded-l-sm border-2 border-black/10 overflow-hidden flex flex-col">
                  <div className="relative h-2/3 w-full overflow-hidden bg-amber-950">
                    <img
                      src={donQuixote.coverImage}
                      alt={donQuixote.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-5">
                      <span className="text-amber-300 font-extrabold text-xs uppercase tracking-wider mb-1">
                        02. 15만 권의 모험 · {donQuixote.author}
                      </span>
                      <h3 className="text-2xl font-black text-white leading-tight">
                        {donQuixote.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex-1 p-5 bg-[#FAF7EF] flex flex-col justify-between">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 italic leading-relaxed line-clamp-3">
                      &quot;{donQuixote.quote}&quot;
                    </p>
                    <div className="pt-2 border-t border-slate-300/60 flex items-center justify-between">
                      <button
                        onClick={() => onSelectBook(donQuixote)}
                        className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 hover:text-black transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>발췌문 읽기</span>
                      </button>
                      <span className="text-[11px] font-bold text-slate-500">1,280 페이지</span>
                    </div>
                  </div>
                </div>
              }
              backContent={
                <div className="w-full h-full bg-[#F6F2E9] rounded-l-xl rounded-r-sm border-2 border-black/10 p-6 flex flex-col justify-between text-slate-900 shadow-inner">
                  <div>
                    <div className="flex items-center justify-between text-xs font-black text-amber-700 uppercase tracking-widest pb-3 border-b border-black/10">
                      <span>MILLIE EDITORIAL</span>
                      <span>P. 128</span>
                    </div>
                    <h4 className="text-lg font-black mt-4 mb-2 text-slate-950">
                      불가능한 꿈을 향한 위대한 전진
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      세르반테스의 『돈키호테』는 인류 역사상 가장 사랑받는 소설이자 문학의 출발점입니다. 밀리의 서재에서는 완역본 전문과 전문가 해설, 챗북을 모두 무제한으로 감상할 수 있습니다.
                    </p>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                    <span className="text-xs font-black text-amber-900 block mb-0.5">밀리 완독 꿀팁</span>
                    <p className="text-[11px] font-medium text-amber-800">
                      출퇴근 30분씩 챗북으로 줄거리를 먼저 잡으면 3배 더 빠르게 완독할 수 있습니다.
                    </p>
                  </div>
                </div>
              }
            />

            {/* Flexible 10-Segment Page 1 (Demian) */}
            <FlexibleBookPage
              ref={page1Ref}
              zRight={8}
              zLeft={5}
              openAngle={-177}
              frontContent={
                <div className="w-full h-full bg-[#FFFDF7] rounded-r-xl rounded-l-sm border-2 border-black/10 overflow-hidden flex flex-col">
                  <div className="relative h-2/3 w-full overflow-hidden bg-emerald-950">
                    <img
                      src={demian.coverImage}
                      alt={demian.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-5">
                      <span className="text-emerald-300 font-extrabold text-xs uppercase tracking-wider mb-1">
                        01. 나를 찾는 여정 · {demian.author}
                      </span>
                      <h3 className="text-2xl font-black text-white leading-tight">
                        {demian.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex-1 p-5 bg-[#FAF7EF] flex flex-col justify-between">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 italic leading-relaxed line-clamp-3">
                      &quot;{demian.quote}&quot;
                    </p>
                    <div className="pt-2 border-t border-slate-300/60 flex items-center justify-between">
                      <button
                        onClick={() => onSelectBook(demian)}
                        className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 hover:text-black transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>발췌문 읽기</span>
                      </button>
                      <span className="text-[11px] font-bold text-slate-500">완독 3시간 40분</span>
                    </div>
                  </div>
                </div>
              }
              backContent={
                <div className="w-full h-full bg-[#F6F2E9] rounded-l-xl rounded-r-sm border-2 border-black/10 p-6 flex flex-col justify-between text-slate-900 shadow-inner">
                  <div>
                    <div className="flex items-center justify-between text-xs font-black text-emerald-700 uppercase tracking-widest pb-3 border-b border-black/10">
                      <span>MILLIE CLASSIC NOVELS</span>
                      <span>CHAPTER 01</span>
                    </div>
                    <h4 className="text-lg font-black mt-4 mb-2 text-slate-950">
                      알을 깨고 날아오르는 청춘의 필독서
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      싱클레어가 데미안을 만나 진정한 자아를 찾아가는 헤르만 헤세의 걸작. 밀리의 서재 구독 회원은 종이책 한 권 값보다 낮은 월 구독료로 언제든 완역본을 바로 꺼내 읽을 수 있습니다.
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <span className="text-xs font-black text-emerald-900 block mb-0.5">구독자 42만 명의 인생 소설</span>
                    <p className="text-[11px] font-medium text-emerald-800">
                      밀리 회원들이 가장 많이 형광펜을 남긴 고전 소설 1위 · 첫 달 0원 열람
                    </p>
                  </div>
                </div>
              }
            />

            {/* Articulated 2-Part French-Groove Hardcover Front Cover */}
            <FlexibleHardcover
              ref={frontCoverRef}
              zRight={12}
              zLeft={0}
              openAngle={-179}
              frontContent={
                <div className="w-full h-full bg-gradient-to-br from-[#111827] via-[#0f172a] to-[#1e1b4b] rounded-r-xl rounded-l-sm border-2 border-black p-6 sm:p-8 flex flex-col justify-between text-white relative">
                  {/* Gold Frame border */}
                  <div className="absolute inset-3 border border-amber-400/40 rounded-lg pointer-events-none" />

                  {/* Cover Top */}
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] sm:text-xs font-black tracking-widest text-[#FFE000] uppercase">
                        UNLIMITED READING PASS
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-amber-200/80">
                        150,000+ BOOKS
                      </span>
                    </div>
                    <div className="w-12 h-0.5 bg-[#FFE000] mt-2 mb-4" />
                  </div>

                  {/* Cover Center Title */}
                  <div className="relative z-10 text-center my-auto">
                    <h3 className="text-3xl sm:text-4xl font-black tracking-tighter text-amber-300 drop-shadow-md">
                      MILLIE&apos;S
                    </h3>
                    <h4 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                      LIBRARY
                    </h4>
                    <p className="text-xs sm:text-sm font-semibold text-amber-100/80 tracking-wide mt-1">
                      한 번의 구독으로 만나는 시대의 명작 소설 15만 권
                    </p>
                  </div>

                  {/* Cover Bottom */}
                  <div className="relative z-10 pt-4 border-t border-amber-400/30 flex items-center justify-between text-[11px] font-bold text-amber-300/90">
                    <span>UNLIMITED SUBSCRIPTION</span>
                    <span className="px-2 py-0.5 bg-[#FFE000] text-black font-extrabold rounded">
                      첫 달 0원 무제한
                    </span>
                  </div>
                </div>
              }
              backContent={
                <div className="w-full h-full bg-[#FAF7EF] rounded-l-xl rounded-r-sm border-2 border-black/10 p-6 flex flex-col justify-between text-slate-900 shadow-inner">
                  <div>
                    <div className="text-xs font-black text-amber-800 uppercase tracking-widest pb-3 border-b-2 border-black">
                      밀리 구독 대표 명작 소설
                    </div>
                    <ul className="mt-4 space-y-3 text-xs sm:text-sm font-bold">
                      <li className="flex items-center justify-between text-emerald-800">
                        <span>01. 데미안 (헤르만 헤세)</span>
                        <span className="font-mono text-slate-500">P. 017</span>
                      </li>
                      <li className="flex items-center justify-between text-amber-800">
                        <span>02. 돈키호테 (미겔 데 세르반테스)</span>
                        <span className="font-mono text-slate-500">P. 182</span>
                      </li>
                      <li className="flex items-center justify-between text-sky-800">
                        <span>03. 노인과 바다 (어니스트 헤밍웨이)</span>
                        <span className="font-mono text-slate-500">P. 340</span>
                      </li>
                    </ul>
                  </div>

                  <div className="p-3 bg-amber-100/70 rounded-xl border border-amber-300/60">
                    <span className="text-[11px] font-extrabold text-amber-950 block">밀리 구독자 전용 혜택</span>
                    <p className="text-[11px] text-amber-900 font-medium">
                      매달 책 한 권 값보다 가벼운 구독료로 세계 명작 소설과 최신 베스트셀러 15만 권을 제한 없이 감상하세요.
                    </p>
                  </div>
                </div>
              }
            />

          </div>

          {/* Floating Context Feature Cards (Dynamically highlights features for each chapter) */}
          <div className="hidden lg:block absolute right-4 xl:right-12 top-1/2 -translate-y-1/2 w-80 z-20 pointer-events-auto">
            {activeStage === 0 && (
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all animate-fadeIn">
                <span className="text-xs font-black text-amber-600 uppercase tracking-widest">
                  STAGE 00 / MILLIE SUBSCRIPTION
                </span>
                <h4 className="text-xl font-black text-slate-950 mt-1 mb-2">
                  시대의 명작 소설을 구독 하나로
                </h4>
                <p className="text-xs font-medium text-slate-700 leading-relaxed mb-4">
                  『데미안』, 『돈키호테』, 『노인과 바다』부터 최신 베스트셀러까지. 책마다 따로 살 필요 없이 월 구독 한 번으로 전자책과 오디오북을 무제한으로 읽으세요.
                </p>
                <button
                  onClick={() => jumpToStage(1)}
                  className="w-full py-2.5 bg-[#FFE000] text-black font-extrabold text-xs rounded-xl border border-black hover:bg-black hover:text-[#FFE000] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>수록 명작 소설 살펴보기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeStage === 1 && (
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl border-2 border-emerald-600 shadow-[6px_6px_0px_0px_#059669] transition-all animate-fadeIn">
                <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">
                  CHAPTER 01 / DEMIAN
                </span>
                <h4 className="text-xl font-black text-slate-950 mt-1 mb-2">
                  {demian.featureTitle}
                </h4>
                <p className="text-xs font-medium text-slate-700 leading-relaxed mb-4">
                  {demian.featureDesc}
                </p>
                <div className="space-y-2 mb-4">
                  {demian.stats.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">{s.label}</span>
                      <span className="font-black text-emerald-800">{s.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => onSelectBook(demian)}
                  className="w-full py-2.5 bg-emerald-600 text-white font-extrabold text-xs rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>『데미안』 명문장 맛보기</span>
                </button>
              </div>
            )}

            {activeStage === 2 && (
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl border-2 border-amber-600 shadow-[6px_6px_0px_0px_#d97706] transition-all animate-fadeIn">
                <span className="text-xs font-black text-amber-600 uppercase tracking-widest">
                  CHAPTER 02 / DON QUIXOTE
                </span>
                <h4 className="text-xl font-black text-slate-950 mt-1 mb-2">
                  {donQuixote.featureTitle}
                </h4>
                <p className="text-xs font-medium text-slate-700 leading-relaxed mb-4">
                  {donQuixote.featureDesc}
                </p>
                <div className="space-y-2 mb-4">
                  {donQuixote.stats.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">{s.label}</span>
                      <span className="font-black text-amber-800">{s.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => onSelectBook(donQuixote)}
                  className="w-full py-2.5 bg-amber-600 text-white font-extrabold text-xs rounded-xl hover:bg-amber-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>『돈키호테』 명문장 맛보기</span>
                </button>
              </div>
            )}

            {activeStage === 3 && (
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl border-2 border-sky-600 shadow-[6px_6px_0px_0px_#0284c7] transition-all animate-fadeIn">
                <span className="text-xs font-black text-sky-600 uppercase tracking-widest">
                  CHAPTER 03 / OLD MAN AND THE SEA
                </span>
                <h4 className="text-xl font-black text-slate-950 mt-1 mb-2">
                  {oldMan.featureTitle}
                </h4>
                <p className="text-xs font-medium text-slate-700 leading-relaxed mb-4">
                  {oldMan.featureDesc}
                </p>
                <div className="space-y-2 mb-4">
                  {oldMan.stats.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">{s.label}</span>
                      <span className="font-black text-sky-800">{s.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => onSelectBook(oldMan)}
                  className="w-full py-2.5 bg-sky-600 text-white font-extrabold text-xs rounded-xl hover:bg-sky-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>『노인과 바다』 명문장 맛보기</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Status Ticker */}
        <div className="max-w-6xl mx-auto w-full pb-6 flex items-center justify-between text-xs font-bold text-slate-600 z-20">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-black animate-pulse" />
            <span>스크롤 진행도: 단계 {activeStage + 1} / 4</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onOpenTrial}
              className="text-xs font-extrabold text-black underline underline-offset-4 decoration-[#FFE000] decoration-2 hover:text-amber-600 transition-colors cursor-pointer"
            >
              지금 첫 달 0원으로 읽기 →
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
