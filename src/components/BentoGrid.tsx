import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Bell,
  Bookmark,
  CheckCircle2,
  Cloud,
  FileText,
  Headphones,
  History,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  Timer,
  TrendingUp,
} from 'lucide-react';

interface BentoGridProps {
  onOpenTrial?: () => void;
}

const INITIAL_AI_REPLY =
  '『불편한 편의점』과 『어서 오세요, 휴남동 서점입니다』를 추천해요! 완독 소요시간 2시간 내외로 마음이 따뜻해지는 이야기예요.';

const AUDIO_WAVE_BASE = [26, 46, 78, 60, 92, 42, 70, 86, 34, 58, 96, 72, 44, 82, 62, 38, 76, 52, 88, 32];
const AUDIO_TOTAL_SECONDS = 42 * 60 + 10;

interface ChatbookLine {
  speaker: string;
  align: 'left' | 'right';
  role: 'hero' | 'companion' | 'narrator';
  text: string;
}

const CHATBOOK_SCRIPTS: Record<'don' | 'demian', ChatbookLine[]> = {
  don: [
    {
      speaker: '돈키호테',
      align: 'left',
      role: 'hero',
      text: '"산초! 저기 서른 명이 넘는 사악한 거인들이 보이지 않느냐!"',
    },
    {
      speaker: '산초 판사',
      align: 'right',
      role: 'companion',
      text: '"나리, 저건 거인이 아니라 바람에 돌아가는 풍차인데요..."',
    },
    {
      speaker: '돈키호테',
      align: 'left',
      role: 'hero',
      text: '"두려우면 물러서 있거라! 나는 기사도의 이름으로 당장 돌진할 테니!"',
    },
    {
      speaker: '해설',
      align: 'left',
      role: 'narrator',
      text: '현실보다 이상을 믿었던 한 기사의 유쾌하고도 깊은 여정이 시작됩니다.',
    },
  ],
  demian: [
    {
      speaker: '데미안',
      align: 'left',
      role: 'hero',
      text: '"싱클레어, 새는 알에서 나오려고 투쟁한다. 알은 세계다."',
    },
    {
      speaker: '싱클레어',
      align: 'right',
      role: 'companion',
      text: '"태어나려는 자는 하나의 세계를 깨뜨려야만 하는 걸까?"',
    },
    {
      speaker: '데미안',
      align: 'left',
      role: 'hero',
      text: '"그래. 누구든 자기 자신의 내면이 이끄는 길을 스스로 걸어가야 해."',
    },
    {
      speaker: '해설',
      align: 'left',
      role: 'narrator',
      text: '선과 악의 이분법을 넘어 진짜 자기 자신을 찾아가는 성장 서사입니다.',
    },
  ],
};

const formatAudioTime = (seconds: number) => {
  const clamped = Math.max(0, Math.min(AUDIO_TOTAL_SECONDS, Math.round(seconds)));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const formatDurationKr = (totalMinutes: number) => {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}분`;
  return `${h}시간 ${m}분`;
};

export const BentoGrid: React.FC<BentoGridProps> = () => {
  const stackRef = useRef<HTMLDivElement>(null);

  // 1. AI Millie Interactive State (character-by-character typewriter)
  const aiStageRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const hasTriggeredInitialAiRef = useRef(false);
  const typingIntervalRef = useRef<number | null>(null);
  const thinkingTimeoutRef = useRef<number | null>(null);
  const activeTypingTextRef = useRef<string | null>(null);

  const [aiChatInput, setAiChatInput] = useState('');
  const [aiChatMessages, setAiChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: '안녕하세요! 저는 밀리의 AI 독서 파트너 "AI 밀리"예요. 어떤 책을 찾으시나요?' },
    { sender: 'user', text: '퇴근하고 가볍게 읽을 수 있는 힐링 소설 추천해줘!' },
  ]);
  const [isThinkingAi, setIsThinkingAi] = useState(false);
  const [typingMessage, setTypingMessage] = useState<{ fullText: string; visibleCount: number } | null>(
    null
  );

  const clearAiTimers = () => {
    if (typingIntervalRef.current !== null) {
      window.clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    if (thinkingTimeoutRef.current !== null) {
      window.clearTimeout(thinkingTimeoutRef.current);
      thinkingTimeoutRef.current = null;
    }
  };

  const startTypingReply = (replyText: string, delayMs = 360) => {
    clearAiTimers();
    activeTypingTextRef.current = replyText;
    setIsThinkingAi(true);
    setTypingMessage(null);

    thinkingTimeoutRef.current = window.setTimeout(() => {
      thinkingTimeoutRef.current = null;
      setIsThinkingAi(false);
      let count = 1;
      setTypingMessage({ fullText: replyText, visibleCount: count });

      typingIntervalRef.current = window.setInterval(() => {
        count += 1;
        if (count >= replyText.length) {
          if (typingIntervalRef.current !== null) {
            window.clearInterval(typingIntervalRef.current);
            typingIntervalRef.current = null;
          }
          activeTypingTextRef.current = null;
          setTypingMessage(null);
          setAiChatMessages((prev) => [...prev, { sender: 'ai', text: replyText }]);
        } else {
          setTypingMessage({ fullText: replyText, visibleCount: count });
        }
      }, 48);
    }, delayMs);
  };

  useEffect(() => {
    const el = aiStageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasTriggeredInitialAiRef.current) {
          hasTriggeredInitialAiRef.current = true;
          startTypingReply(INITIAL_AI_REPLY, 280);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearAiTimers();
    };
  }, []);

  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [aiChatMessages.length, typingMessage?.visibleCount, isThinkingAi]);

  const handleSendAi = (textToSend?: string) => {
    const text = (textToSend || aiChatInput).trim();
    if (!text) return;

    hasTriggeredInitialAiRef.current = true;
    const interruptedText = activeTypingTextRef.current;
    clearAiTimers();
    activeTypingTextRef.current = null;
    setTypingMessage(null);
    setIsThinkingAi(false);

    setAiChatMessages((prev) => {
      const next = [...prev];
      if (interruptedText) {
        next.push({ sender: 'ai', text: interruptedText });
      }
      next.push({ sender: 'user', text });
      return next;
    });

    if (!textToSend) setAiChatInput('');

    let reply = '밀리의 15만 권 빅데이터에서 회원님의 취향에 꼭 맞는 책 3권을 찾아 서재에 담아드렸어요!';
    if (text.includes('요약') || text.includes('데미안')) {
      reply =
        '『데미안』의 핵심은 "알을 깨고 나만의 진정한 자아를 찾는 용기"예요. 챗북으로 10분 만에 핵심 줄거리를 먼저 파악해보세요!';
    } else if (text.includes('베스트') || text.includes('인기') || text.includes('완독')) {
      reply =
        '현재 밀리 실시간 1위는 『세이노의 가르침』과 신작 경제/인문서들이에요. 평균 완독률 86%로 몰입도가 뛰어납니다!';
    } else if (text.includes('오디오')) {
      reply =
        '배우 이제훈, 옥주현님이 직접 낭독한 스페셜 완독 오디오북을 추천드려요. 귀로 듣는 순간 바로 영화처럼 펼쳐집니다!';
    }

    startTypingReply(reply, 380);
  };

  // 2. Audiobook Player Interactive State (always running continuously on load)
  const audioBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [audioProgress, setAudioProgress] = useState(34.1);

  const toggleAudio = () => {
    setIsPlayingAudio((prev) => !prev);
  };

  const cycleSpeed = () => {
    if (playbackSpeed === 1.0) setPlaybackSpeed(1.25);
    else if (playbackSpeed === 1.25) setPlaybackSpeed(1.5);
    else if (playbackSpeed === 1.5) setPlaybackSpeed(2.0);
    else setPlaybackSpeed(1.0);
  };

  useEffect(() => {
    if (!isPlayingAudio) return;
    const timer = window.setInterval(() => {
      setAudioProgress((prev) => (prev >= 100 ? 8 : +(prev + 0.16 * playbackSpeed).toFixed(2)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlayingAudio, playbackSpeed]);

  useEffect(() => {
    if (!isPlayingAudio) {
      audioBarRefs.current.forEach((bar, i) => {
        if (bar) {
          bar.style.height = `${Math.max(16, AUDIO_WAVE_BASE[i] * 0.28)}%`;
        }
      });
      return;
    }

    let rafId = 0;
    const animateWave = (time: number) => {
      const t = time * 0.001 * (1.8 + playbackSpeed * 1.15);
      audioBarRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const wave1 = Math.sin(t * 2.8 + i * 0.58);
        const wave2 = Math.cos(t * 4.3 - i * 0.92);
        const speechPulse = 0.72 + 0.28 * Math.sin(t * 1.45 + i * 0.27);
        const factor = 0.42 + 0.58 * ((wave1 * 0.6 + wave2 * 0.4 + 1) * 0.5) * speechPulse;
        const pct = Math.min(98, Math.max(16, AUDIO_WAVE_BASE[i] * factor));
        bar.style.height = `${pct.toFixed(1)}%`;
      });
      rafId = requestAnimationFrame(animateWave);
    };

    rafId = requestAnimationFrame(animateWave);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAudio, playbackSpeed]);

  // 3. Chatbook Interactive Tab + Character-by-character sequential dialogue
  const chatbookStageRef = useRef<HTMLDivElement>(null);
  const chatbookScrollRef = useRef<HTMLDivElement>(null);
  const [chatbookPick, setChatbookPick] = useState<'don' | 'demian'>('don');
  const [hasEnteredChatbook, setHasEnteredChatbook] = useState(false);
  const [chatbookCycle, setChatbookCycle] = useState(0);
  const [chatbookLineIdx, setChatbookLineIdx] = useState(0);
  const [chatbookCharCount, setChatbookCharCount] = useState(0);
  const [isChatbookPreparing, setIsChatbookPreparing] = useState(false);

  useEffect(() => {
    const el = chatbookStageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEnteredChatbook(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredChatbook) return;

    const script = CHATBOOK_SCRIPTS[chatbookPick];
    let cancelled = false;
    let timeoutId = 0;

    setChatbookLineIdx(0);
    setChatbookCharCount(0);
    setIsChatbookPreparing(false);

    const runLine = (idx: number) => {
      if (cancelled) return;
      if (idx >= script.length) {
        // Pause smoothly after full conversation, then loop cleanly
        timeoutId = window.setTimeout(() => {
          if (!cancelled) {
            setChatbookCycle((c) => c + 1);
          }
        }, 3200);
        return;
      }

      setChatbookLineIdx(idx);
      setChatbookCharCount(0);
      setIsChatbookPreparing(true);

      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        setIsChatbookPreparing(false);
        const fullText = script[idx].text;
        let charIdx = 1;
        setChatbookCharCount(charIdx);

        const typeNext = () => {
          if (cancelled) return;
          if (charIdx >= fullText.length) {
            timeoutId = window.setTimeout(() => {
              runLine(idx + 1);
            }, 420);
          } else {
            charIdx += 1;
            setChatbookCharCount(charIdx);
            timeoutId = window.setTimeout(typeNext, 40);
          }
        };

        timeoutId = window.setTimeout(typeNext, 40);
      }, 320);
    };

    runLine(0);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [hasEnteredChatbook, chatbookPick, chatbookCycle]);

  useEffect(() => {
    const el = chatbookScrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [chatbookLineIdx, chatbookCharCount, isChatbookPreparing, chatbookPick]);

  const handleSelectChatbook = (pick: 'don' | 'demian') => {
    setHasEnteredChatbook(true);
    setChatbookPick(pick);
    setChatbookCycle((c) => c + 1);
  };

  // 4. Completion Index Interactive Calculator (scroll 1% count-up + 1-by-1 step changes)
  const completionCardRef = useRef<HTMLDivElement>(null);
  const [userSpeed, setUserSpeed] = useState<'slow' | 'avg' | 'fast'>('avg');
  const [hasEnteredCompletion, setHasEnteredCompletion] = useState(false);
  const [displayedCompletion, setDisplayedCompletion] = useState(1);
  const [displayedMinutes, setDisplayedMinutes] = useState(5);

  const targetCompletion = userSpeed === 'slow' ? 76 : userSpeed === 'avg' ? 82 : 91;
  const targetMinutes = userSpeed === 'slow' ? 270 : userSpeed === 'avg' ? 190 : 135;

  useEffect(() => {
    const el = completionCardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEnteredCompletion(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredCompletion || displayedCompletion === targetCompletion) return;

    const delta = Math.abs(targetCompletion - displayedCompletion);
    const step = displayedCompletion < targetCompletion ? 1 : -1;
    // Initial scroll reveal (large delta) rises smoothly; speed switching steps deliberately 1-by-1
    const delayMs = delta > 20 ? 18 : delta <= 4 ? 58 : 44;

    const timer = window.setTimeout(() => {
      setDisplayedCompletion((prev) => prev + step);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [hasEnteredCompletion, displayedCompletion, targetCompletion]);

  useEffect(() => {
    if (!hasEnteredCompletion || displayedMinutes === targetMinutes) return;

    const diff = targetMinutes - displayedMinutes;
    const step = Math.abs(diff) > 12 ? Math.sign(diff) * Math.ceil(Math.abs(diff) / 6) : Math.sign(diff);

    const timer = window.setTimeout(() => {
      setDisplayedMinutes((prev) => prev + step);
    }, 28);

    return () => window.clearTimeout(timer);
  }, [hasEnteredCompletion, displayedMinutes, targetMinutes]);

  const handleSelectSpeed = (speed: 'slow' | 'avg' | 'fast') => {
    setHasEnteredCompletion(true);
    setUserSpeed(speed);
  };

  // 5. Tiny Features Grid: per-card scroll reveal from bottom + hover wobble
  const tinyFeatureRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [revealedTinyFeatures, setRevealedTinyFeatures] = useState<boolean[]>(() =>
    Array(9).fill(false)
  );

  useEffect(() => {
    const elements = tinyFeatureRefs.current;
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idxAttr = entry.target.getAttribute('data-tiny-idx');
          const idx = idxAttr ? Number(idxAttr) : -1;
          if (idx >= 0) {
            setRevealedTinyFeatures((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Sticky stack depth scaling & warm paper dim overlay on desktop
  useEffect(() => {
    const stackEl = stackRef.current;
    if (!stackEl) return;

    let rafId = 0;
    const updateStack = () => {
      rafId = 0;
      const cards = Array.from(stackEl.querySelectorAll<HTMLElement>('[data-stack-card]'));
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        cards.forEach((card) => {
          card.style.transform = '';
          card.style.setProperty('--fs-dim', '0');
        });
        return;
      }

      const stickyTop = 96;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const nextCard = cards[i + 1];
        if (!nextCard) {
          card.style.transform = 'scale(1)';
          card.style.setProperty('--fs-dim', '0');
          continue;
        }
        const rect = card.getBoundingClientRect();
        const nextRect = nextCard.getBoundingClientRect();
        const overlapSpan = Math.max(1, rect.height * 0.9);
        const rawProgress = (stickyTop + rect.height - nextRect.top) / overlapSpan;
        const progress = Math.min(1, Math.max(0, rawProgress));
        const scale = 1 - progress * 0.045;
        const dim = progress * 0.24;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.setProperty('--fs-dim', dim.toFixed(3));
      }
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateStack);
      }
    };

    updateStack();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const scrollToFeature = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const anchorChips = [
    { label: 'AI 밀리 비서', target: 'feature-1', tilt: '-rotate-2' },
    { label: '성우 오디오북', target: 'feature-2', tilt: 'rotate-1' },
    { label: '10분 챗북', target: 'feature-3', tilt: '-rotate-1' },
    { label: '완독 지수 분석', target: 'feature-4', tilt: 'rotate-2' },
    { label: '5대 기기 동기화', target: 'feature-5', tilt: '-rotate-[1.5deg]' },
    { label: '더 많은 기능', target: 'tiny_features', tilt: 'rotate-[1.5deg]' },
  ];

  const miniFeatures = [
    {
      icon: Bell,
      bg: 'bg-[#ECFDF5]',
      iconBg: 'bg-emerald-600/15 text-emerald-700',
      title: '맞춤형 신간 & 연재 알림',
      desc: '구독 중인 작가의 신작과 관심 분야 베스트셀러 입고 소식만 선별해 알려드립니다.',
    },
    {
      icon: Cloud,
      bg: 'bg-[#F0F9FF]',
      iconBg: 'bg-sky-600/15 text-sky-700',
      title: '비행기 모드 오프라인 저장',
      desc: '전자책과 오디오북을 기기에 저장해 와이파이가 없는 비행기나 지하철에서도 끊김 없이 감상하세요.',
    },
    {
      icon: FileText,
      bg: 'bg-[#B5EAEA]/30',
      iconBg: 'bg-teal-600/15 text-teal-700',
      title: '형광펜 · 독서노트 내보내기',
      desc: '밑줄 친 명문장과 메모를 한눈에 모아보고 깔끔한 카드 이미지나 문서로 보관할 수 있습니다.',
    },
    {
      icon: Timer,
      bg: 'bg-[#F5F3FF]',
      iconBg: 'bg-violet-600/15 text-violet-700',
      title: '취침 예약 & 독서 타이머',
      desc: '잠들기 전 오디오북 수면 타이머를 설정해 설정한 시간 뒤 부드럽게 페이드아웃됩니다.',
    },
    {
      icon: History,
      bg: 'bg-[#FEF9D9]',
      iconBg: 'bg-amber-600/15 text-amber-800',
      title: '월간 독서 리포트 & 히스토리',
      desc: '내가 읽은 권수와 완독 시간, 선호 장르 변화를 매월 직관적인 아카이브로 기록합니다.',
    },
    {
      icon: Moon,
      bg: 'bg-[#FAF7EF]',
      iconBg: 'bg-slate-900/10 text-slate-900',
      title: '눈이 편안한 다크 & 세피아 뷰어',
      desc: '글꼴, 행간, 여백, 배경 톤까지 내 눈에 가장 편한 종이 질감으로 세밀하게 커스텀하세요.',
    },
    {
      icon: Headphones,
      bg: 'bg-[#FFFDF0]',
      iconBg: 'bg-[#FFE000]/75 text-black',
      title: '셀럽 스페셜 리딩 & 백그라운드',
      desc: '배우와 작가가 직접 들려주는 스페셜 낭독을 화면이 꺼진 상태에서도 백그라운드로 재생합니다.',
    },
    {
      icon: Tablet,
      bg: 'bg-[#FFF1F2]',
      iconBg: 'bg-rose-600/15 text-rose-700',
      title: 'E-ink 리더기 · 태블릿 최적화',
      desc: 'iOS, Android, Mac, Windows는 물론 전자잉크 단말기 전용 인터페이스를 완벽 지원합니다.',
    },
    {
      icon: Bookmark,
      bg: 'bg-[#FFD6E8]/35',
      iconBg: 'bg-pink-600/15 text-pink-700',
      title: '실시간 이어 읽기 & 책갈피',
      desc: '출근길 폰으로 보던 페이지를 퇴근 후 태블릿과 PC에서 0.1초 만에 그대로 이어 읽습니다.',
    },
  ];

  return (
    <section
      id="bento-features"
      className="relative isolate py-24 sm:py-32 px-4 sm:px-6 lg:px-10 bg-[#FFFDF0] border-t border-black/10"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #F0F9FF 0%, #FFFDF0 16%, #FAF7EF 78%, #FFFDF0 100%)',
      }}
    >
      <div className="max-w-[1280px] mx-auto">
        {/* ====================================================
            1. Features Heading & Playful Anchor Buttons
            ==================================================== */}
        <div className="text-center max-w-4xl mx-auto mb-14 sm:mb-20">
          <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-amber-700 mb-4">
            UNIQUE READING EXPERIENCE
          </div>

          <h2 className="text-[3.25rem] sm:text-[5.5rem] lg:text-[8.25rem] font-black tracking-[-0.04em] leading-[0.92] text-slate-950 mb-6 select-none">
            <span className="relative inline-block">
              <span className="relative z-10">millie</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 sm:bottom-2 lg:bottom-3 h-[0.3em] bg-[#FFE000] rounded-sm -z-0"
              />
            </span>{' '}
            <span>features</span>
          </h2>

          <p className="max-w-xl mx-auto text-sm sm:text-lg font-medium text-slate-600 leading-relaxed mb-10 text-balance">
            단순히 전자책을 넘기는 것을 넘어, AI 독서 비서부터 성우 오디오북, 10분 챗북과 완독 지수까지 밀리의 서재만의 핵심 경험을 만나보세요.
          </p>

          {/* Floating Rotated Anchor Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 max-w-3xl mx-auto">
            {anchorChips.map((chip) => (
              <button
                key={chip.target}
                type="button"
                onClick={() => scrollToFeature(chip.target)}
                className={`px-5 py-2.5 sm:px-7 sm:py-3.5 bg-white text-slate-950 border border-black/10 hover:bg-[#FFE000] hover:text-black hover:border-black rounded-full text-sm sm:text-base font-bold shadow-[0_4px_14px_rgba(2,6,23,0.06)] transition-all duration-300 hover:scale-105 cursor-pointer whitespace-nowrap shrink-0 ${chip.tilt}`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* ====================================================
            2. Sticky Stacking 2-Column Large Feature Cards
            ==================================================== */}
        <div id="interactive-preview" ref={stackRef} className="relative flex flex-col gap-6 sm:gap-8">
          {/* Feature 1: AI Millie */}
          <aside
            id="feature-1"
            data-stack-card
            className="relative lg:sticky lg:top-24 lg:h-[600px] bg-white border border-black/10 rounded-[24px] overflow-hidden origin-top will-change-transform shadow-[0_-1px_0_rgba(2,6,23,0.04),0_-20px_44px_-26px_rgba(2,6,23,0.16),0_12px_32px_-18px_rgba(2,6,23,0.08)]"
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#FAF7EF] transition-opacity duration-75"
              style={{ opacity: 'var(--fs-dim, 0)' }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              {/* Left Copy Column */}
              <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 order-2 lg:order-1">
                <div>
                  <div className="w-8 h-8 rounded-full bg-[#FFE000] text-black border border-black/15 flex items-center justify-center text-sm font-bold tabular-nums mb-6">
                    1
                  </div>
                  <h3 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-950 tracking-tight leading-[1.08] mb-5 text-balance">
                    24시간 나만의 독서 비서, AI 밀리
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16.5px] text-slate-600 leading-[1.6]">
                    <p>
                      책을 고르다 망설여질 때, <strong className="text-slate-950 font-semibold">AI 밀리에게 바로 물어보세요.</strong> 지금의 기분과 독서 취향에 꼭 맞는 도서를 15만 권 서재에서 즉시 찾아줍니다.
                    </p>
                    <p>
                      어려운 문장의 맥락 해석부터 3줄 핵심 요약까지, 실시간 대화를 통해 독서의 깊이와 속도를 함께 높여보세요.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToFeature('feature-2')}
                  className="mt-8 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer self-start"
                >
                  <span>Next feature</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Right Soft-Tinted Interactive Stage (Mint matching Section 4 Stage 1) */}
              <div
                ref={aiStageRef}
                className="relative m-2 rounded-[18px] bg-[#ECFDF5] border border-emerald-900/10 p-5 sm:p-7 flex flex-col justify-between overflow-hidden order-1 lg:order-2 min-h-[380px]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-black">
                      AI
                    </div>
                    <span className="text-xs font-bold text-slate-950">실시간 AI 밀리 체험</span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">AI Partner</span>
                </div>

                <div
                  ref={chatScrollRef}
                  className="bg-white/95 border border-black/5 rounded-2xl p-4 h-64 lg:h-[340px] overflow-y-auto space-y-2.5 shadow-[0_8px_24px_-12px_rgba(2,6,23,0.1)] mb-3"
                >
                  {aiChatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-medium leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-slate-950 text-white rounded-br-sm'
                            : 'bg-emerald-50 text-slate-950 rounded-bl-sm border border-emerald-900/10'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {isThinkingAi && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-emerald-50 border border-emerald-900/10 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.25s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.12s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce" />
                      </div>
                    </div>
                  )}

                  {typingMessage && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs sm:text-sm font-medium leading-relaxed bg-emerald-50 text-slate-950 border border-emerald-900/10">
                        {typingMessage.fullText.slice(0, typingMessage.visibleCount)}
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-3.5 bg-emerald-600 ml-0.5 align-middle animate-pulse"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    <button
                      type="button"
                      onClick={() => handleSendAi('데미안 3줄 요약해줘!')}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-black/10 hover:bg-[#FFE000] hover:border-black text-slate-950 rounded-full transition-colors cursor-pointer whitespace-nowrap"
                    >
                      "데미안 3줄 요약해줘!"
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendAi('완독률 가장 높은 베스트셀러는?')}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-black/10 hover:bg-[#FFE000] hover:border-black text-slate-950 rounded-full transition-colors cursor-pointer whitespace-nowrap"
                    >
                      "완독률 높은 책 추천"
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={aiChatInput}
                      onChange={(e) => setAiChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendAi()}
                      placeholder="AI 밀리에게 질문해 보세요"
                      className="flex-1 bg-white border border-black/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendAi()}
                      className="p-2.5 bg-slate-950 hover:bg-emerald-600 text-white rounded-xl cursor-pointer transition-colors"
                      title="전송"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Feature 2: Audiobook */}
          <aside
            id="feature-2"
            data-stack-card
            className="relative lg:sticky lg:top-24 lg:h-[600px] bg-white border border-black/10 rounded-[24px] overflow-hidden origin-top will-change-transform shadow-[0_-1px_0_rgba(2,6,23,0.04),0_-20px_44px_-26px_rgba(2,6,23,0.16),0_12px_32px_-18px_rgba(2,6,23,0.08)]"
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#FAF7EF] transition-opacity duration-75"
              style={{ opacity: 'var(--fs-dim, 0)' }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 order-2 lg:order-1">
                <div>
                  <div className="w-8 h-8 rounded-full bg-[#FFE000] text-black border border-black/15 flex items-center justify-center text-sm font-bold tabular-nums mb-6">
                    2
                  </div>
                  <h3 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-950 tracking-tight leading-[1.08] mb-5 text-balance">
                    눈이 편한 순간, 귀로 듣는 오디오북
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16.5px] text-slate-600 leading-[1.6]">
                    <p>
                      출퇴근 지하철, 운전 중, 운동하는 시간까지. <strong className="text-slate-950 font-semibold">전문 성우와 저자가 직접 낭독하는</strong> 고품격 오디오북이 일상을 서재로 바꿉니다.
                    </p>
                    <p>
                      최대 2.0배속 재생 조절과 취침 타이머, 오프라인 저장 기능으로 언제 어디서든 한 권의 여운을 온전히 느껴보세요.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToFeature('feature-3')}
                  className="mt-8 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer self-start"
                >
                  <span>Next feature</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Right Interactive Stage (Warm Millie Yellow Tint) */}
              <div className="relative m-2 rounded-[18px] bg-[#FEF9D9] border border-amber-900/10 p-5 sm:p-8 flex flex-col justify-center overflow-hidden order-1 lg:order-2 min-h-[360px]">
                <div className="absolute top-4 right-5 text-xs font-medium text-slate-500">
                  Audio Book
                </div>

                <div className="bg-white border border-black/10 rounded-2xl p-6 sm:p-7 shadow-[0_14px_34px_-16px_rgba(2,6,23,0.14)] max-w-md w-full mx-auto">
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div>
                      <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase block mb-1">
                        NOW PLAYING · 전문 성우 낭독
                      </span>
                      <h4 className="text-lg sm:text-xl font-extrabold text-slate-950">
                        『노인과 바다』 헤밍웨이 명작선
                      </h4>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        낭독: 성우 김승준 (KBS 공채)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={cycleSpeed}
                      className="px-3 py-1.5 text-xs font-bold tabular-nums bg-[#FAF7EF] border border-black/10 hover:bg-[#FFE000] hover:border-black text-slate-950 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      {playbackSpeed.toFixed(2)}x
                    </button>
                  </div>

                  {/* Soundwave Bars */}
                  <div className="flex items-end gap-1 h-14 py-1 mb-4">
                    {AUDIO_WAVE_BASE.map((h, i) => (
                      <div
                        key={i}
                        ref={(el) => {
                          audioBarRefs.current[i] = el;
                        }}
                        className={`flex-1 rounded-full ${
                          isPlayingAudio
                            ? 'bg-amber-500 transition-colors duration-200'
                            : 'bg-slate-950/15 transition-all duration-300'
                        }`}
                        style={{
                          height: `${Math.max(16, h * 0.28)}%`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-950/10 h-2 rounded-full overflow-hidden mb-4">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-200"
                      style={{ width: `${audioProgress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold tabular-nums text-slate-500">
                    <span>{formatAudioTime((audioProgress / 100) * AUDIO_TOTAL_SECONDS)}</span>
                    <div className="relative flex items-center justify-center">
                      {isPlayingAudio && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-amber-400/50 animate-ping"
                        />
                      )}
                      <button
                        type="button"
                        onClick={toggleAudio}
                        className="relative z-10 w-12 h-12 rounded-full bg-black hover:bg-[#FFE000] text-[#FFE000] hover:text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md border border-black/15"
                        aria-label={isPlayingAudio ? '일시정지' : '재생'}
                      >
                        {isPlayingAudio ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5 ml-0.5" />
                        )}
                      </button>
                    </div>
                    <span>42:10</span>
                  </div>
                </div>

                <div className="mt-5 text-center text-xs font-medium text-slate-600">
                  백그라운드 재생 · 수면 타이머 · 오프라인 저장 지원
                </div>
              </div>
            </div>
          </aside>

          {/* Feature 3: Chatbook */}
          <aside
            id="feature-3"
            data-stack-card
            className="relative lg:sticky lg:top-24 lg:h-[600px] bg-white border border-black/10 rounded-[24px] overflow-hidden origin-top will-change-transform shadow-[0_-1px_0_rgba(2,6,23,0.04),0_-20px_44px_-26px_rgba(2,6,23,0.16),0_12px_32px_-18px_rgba(2,6,23,0.08)]"
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#FAF7EF] transition-opacity duration-75"
              style={{ opacity: 'var(--fs-dim, 0)' }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 order-2 lg:order-1">
                <div>
                  <div className="w-8 h-8 rounded-full bg-[#FFE000] text-black border border-black/15 flex items-center justify-center text-sm font-bold tabular-nums mb-6">
                    3
                  </div>
                  <h3 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-950 tracking-tight leading-[1.08] mb-5 text-balance">
                    채팅으로 10분 만에 읽는 밀리 챗북
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16.5px] text-slate-600 leading-[1.6]">
                    <p>
                      두꺼운 고전이나 어려운 인문서도 <strong className="text-slate-950 font-semibold">등장인물 간의 생생한 대화</strong>로 재구성해 부담 없이 10분 만에 핵심 줄거리를 파악할 수 있습니다.
                    </p>
                    <p>
                      출퇴근 지하철에서 가볍게 챗북으로 입문한 뒤, 원작 완역본으로 자연스럽게 이어 읽어보세요.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToFeature('feature-4')}
                  className="mt-8 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer self-start"
                >
                  <span>Next feature</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Right Interactive Stage (Soft Pink matching Section 3 & Section 4 Stage 2) */}
              <div
                ref={chatbookStageRef}
                className="relative m-2 rounded-[18px] bg-[#FFF1F2] border border-rose-900/10 p-5 sm:p-8 flex flex-col justify-center overflow-hidden order-1 lg:order-2 min-h-[360px]"
              >
                <div className="absolute top-4 right-5 text-xs font-medium text-slate-500">
                  Chat Book
                </div>

                <div className="bg-white border border-black/10 rounded-2xl p-5 sm:p-6 shadow-[0_14px_34px_-16px_rgba(2,6,23,0.12)] max-w-md w-full mx-auto">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-black/10">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-rose-600" />
                      <span className="text-sm font-bold text-slate-950">10분 요약 챗북 미리보기</span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#FAF7EF] border border-black/5 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => handleSelectChatbook('don')}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          chatbookPick === 'don'
                            ? 'bg-slate-950 text-white'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        돈키호테
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectChatbook('demian')}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          chatbookPick === 'demian'
                            ? 'bg-slate-950 text-white'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        데미안
                      </button>
                    </div>
                  </div>

                  <div
                    ref={chatbookScrollRef}
                    className="h-64 sm:h-[268px] overflow-y-auto pr-1 space-y-2.5 text-xs sm:text-sm"
                  >
                    {CHATBOOK_SCRIPTS[chatbookPick].map((line, idx) => {
                      if (!hasEnteredChatbook || idx > chatbookLineIdx) return null;
                      const isCurrent = idx === chatbookLineIdx;

                      if (isCurrent && isChatbookPreparing) {
                        return (
                          <div
                            key={`${chatbookPick}-${idx}-prep`}
                            className={`flex ${line.align === 'right' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`px-3.5 py-2.5 rounded-2xl border flex items-center gap-1.5 ${
                                line.align === 'right'
                                  ? 'bg-[#FAF7EF] rounded-br-sm border-black/5'
                                  : 'bg-rose-50 rounded-bl-sm border-rose-900/10'
                              }`}
                            >
                              <span className="text-[11px] font-bold text-rose-700 mr-1">
                                {line.speaker}
                              </span>
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce [animation-delay:-0.25s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce [animation-delay:-0.12s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" />
                            </div>
                          </div>
                        );
                      }

                      const visibleText = isCurrent
                        ? line.text.slice(0, chatbookCharCount)
                        : line.text;
                      const isStillTyping = isCurrent && chatbookCharCount < line.text.length;

                      if (!visibleText && !isStillTyping) return null;

                      return (
                        <div
                          key={`${chatbookPick}-${idx}`}
                          className={`flex ${line.align === 'right' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`p-3.5 rounded-2xl font-medium max-w-[88%] border ${
                              line.align === 'right'
                                ? 'bg-[#FAF7EF] text-slate-800 rounded-br-sm border-black/5'
                                : line.role === 'narrator'
                                  ? 'bg-amber-50/75 text-slate-900 rounded-bl-sm border-amber-900/10'
                                  : 'bg-rose-50 text-slate-950 rounded-bl-sm border-rose-900/10'
                            }`}
                          >
                            <span
                              className={`text-[11px] font-bold block mb-0.5 ${
                                line.align === 'right'
                                  ? 'text-slate-500'
                                  : line.role === 'narrator'
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                              }`}
                            >
                              {line.speaker}
                            </span>
                            <span>{visibleText}</span>
                            {isStillTyping && (
                              <span
                                aria-hidden="true"
                                className="inline-block w-0.5 h-3.5 bg-rose-600 ml-0.5 align-middle animate-pulse"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Feature 4: Completion Index */}
          <aside
            id="feature-4"
            data-stack-card
            className="relative lg:sticky lg:top-24 lg:h-[600px] bg-white border border-black/10 rounded-[24px] overflow-hidden origin-top will-change-transform shadow-[0_-1px_0_rgba(2,6,23,0.04),0_-20px_44px_-26px_rgba(2,6,23,0.16),0_12px_32px_-18px_rgba(2,6,23,0.08)]"
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#FAF7EF] transition-opacity duration-75"
              style={{ opacity: 'var(--fs-dim, 0)' }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 order-2 lg:order-1">
                <div>
                  <div className="w-8 h-8 rounded-full bg-[#FFE000] text-black border border-black/15 flex items-center justify-center text-sm font-bold tabular-nums mb-6">
                    4
                  </div>
                  <h3 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-950 tracking-tight leading-[1.08] mb-5 text-balance">
                    실패 없는 도서 선택, 밀리 완독 지수
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16.5px] text-slate-600 leading-[1.6]">
                    <p>
                      밀리 회원 700만 명의 독서 빅데이터를 바탕으로 <strong className="text-slate-950 font-semibold">실제 완독할 확률과 내 독서 속도 기준 예상 시간</strong>을 미리 확인하세요.
                    </p>
                    <p>
                      첫 페이지를 열기 전에 나에게 맞는 호흡의 책인지 단번에 가늠할 수 있어, 책 선택의 실패를 줄여줍니다.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToFeature('feature-5')}
                  className="mt-8 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer self-start"
                >
                  <span>Next feature</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Right Interactive Stage (Soft Lavender Tint) */}
              <div className="relative m-2 rounded-[18px] bg-[#F5F3FF] border border-violet-900/10 p-5 sm:p-8 flex flex-col justify-center overflow-hidden order-1 lg:order-2 min-h-[360px]">
                <div className="absolute top-4 right-5 text-xs font-medium text-slate-500">
                  Completion Index
                </div>

                <div
                  ref={completionCardRef}
                  className="bg-white border border-black/10 rounded-2xl p-6 sm:p-8 shadow-[0_14px_34px_-16px_rgba(2,6,23,0.12)] max-w-sm w-full mx-auto text-center"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 mb-3">
                    <TrendingUp className="w-4 h-4" />
                    <span>700만 독자 데이터 분석</span>
                  </div>

                  <div className="text-5xl font-black text-slate-950 tabular-nums mb-1">
                    {displayedCompletion}%
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mb-5">
                    완독 확률 높음 · 상위 18% 몰입도
                  </div>

                  {/* Meter bar */}
                  <div className="w-full h-2.5 bg-slate-950/10 rounded-full overflow-hidden mb-5">
                    <div
                      className="h-full bg-violet-600 rounded-full transition-[width] duration-75 ease-linear"
                      style={{
                        width: `${displayedCompletion}%`,
                      }}
                    />
                  </div>

                  {/* Speed Segmented Control */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FAF7EF] border border-black/5 rounded-xl mb-4">
                    <button
                      type="button"
                      onClick={() => handleSelectSpeed('slow')}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        userSpeed === 'slow'
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      천천히
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSpeed('avg')}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        userSpeed === 'avg'
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      보통
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSpeed('fast')}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        userSpeed === 'fast'
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      빠름
                    </button>
                  </div>

                  <div className="text-xs sm:text-sm font-bold text-violet-700 tabular-nums">
                    예상 소요시간: {formatDurationKr(displayedMinutes)}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Feature 5: Multi-device Sync */}
          <aside
            id="feature-5"
            data-stack-card
            className="relative lg:sticky lg:top-24 lg:h-[600px] bg-white border border-black/10 rounded-[24px] overflow-hidden origin-top will-change-transform shadow-[0_-1px_0_rgba(2,6,23,0.04),0_-20px_44px_-26px_rgba(2,6,23,0.16),0_12px_32px_-18px_rgba(2,6,23,0.08)]"
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#FAF7EF] transition-opacity duration-75"
              style={{ opacity: 'var(--fs-dim, 0)' }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
              <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-14 order-2 lg:order-1">
                <div>
                  <div className="w-8 h-8 rounded-full bg-[#FFE000] text-black border border-black/15 flex items-center justify-center text-sm font-bold tabular-nums mb-6">
                    5
                  </div>
                  <h3 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-950 tracking-tight leading-[1.08] mb-5 text-balance">
                    최대 5대 기기, 실시간 완벽 동기화
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16.5px] text-slate-600 leading-[1.6]">
                    <p>
                      스마트폰으로 읽던 페이지, 태블릿에 남긴 형광펜, PC와 E-ink 전용 리더기까지 <strong className="text-slate-950 font-semibold">모든 독서 기록이 클라우드로 즉시 동기화</strong>됩니다.
                    </p>
                    <ul className="space-y-2 pt-1 text-sm font-semibold text-slate-950">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>형광펜, 메모, 책갈피 100% 실시간 동기화</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>iOS · Android · Mac · Windows · E-ink 지원</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToFeature('tiny_features')}
                  className="mt-8 inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer self-start"
                >
                  <span>Even more features</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Right Interactive Stage (Soft Sky Blue matching Section 4 Stage 3) */}
              <div className="relative m-2 rounded-[18px] bg-[#F0F9FF] border border-sky-900/10 p-5 sm:p-8 flex flex-col items-center justify-center overflow-hidden order-1 lg:order-2 min-h-[340px]">
                <div className="absolute top-4 right-5 text-xs font-medium text-slate-500">
                  Multi-Device Sync
                </div>

                <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-[0_20px_44px_-16px_rgba(2,6,23,0.22)] border border-black/10 group">
                  <img
                    src={`${import.meta.env.BASE_URL}src/assets/images/mockup_millie_device_1793685889889.jpg`}
                    alt="밀리의 서재 태블릿 리더기 목업"
                    referrerPolicy="no-referrer"
                    className="w-full h-64 sm:h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-x-3 bottom-3 bg-white/95 border border-black/10 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-950 shadow-sm">
                    <span className="flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-sky-600" />
                      <span>어디서나 눈이 편안한 뷰어</span>
                    </span>
                    <span className="text-sky-700 font-extrabold">5대 동시 등록</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* ====================================================
            3. Bottom 9-Tile Bento Grid (tiny_features)
            ==================================================== */}
        <div
          id="tiny_features"
          className="mt-10 sm:mt-14 bg-white border border-black/10 rounded-[25px] p-6 sm:p-10 lg:p-14 shadow-[0_12px_40px_-20px_rgba(2,6,23,0.08)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {miniFeatures.map((item, idx) => {
              const Icon = item.icon;
              const isRevealed = revealedTinyFeatures[idx];
              return (
                <div
                  key={idx}
                  ref={(el) => {
                    tinyFeatureRefs.current[idx] = el;
                  }}
                  data-tiny-idx={idx}
                  className={`${item.bg} tiny-feature-card border border-black/5 rounded-[20px] p-6 flex flex-col gap-3 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}
                  style={{
                    transitionDelay: isRevealed ? `${(idx % 3) * 90}ms` : '0ms',
                  }}
                >
                  <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-extrabold text-slate-950 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* "+ New features / Coming soon" bottom flourish */}
          <div className="mt-10 pt-8 border-t border-black/10 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
            <span className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
              + 새로운 기능
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-700">
              <Sparkles className="w-4 h-4" />
              <span>Coming soon</span>
            </span>
            <span className="text-sm sm:text-base font-medium italic text-slate-500">
              더 많은 독서 경험이 곧 추가됩니다...
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
