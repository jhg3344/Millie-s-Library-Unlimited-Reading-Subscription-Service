import React, { useState } from 'react';
import { BookChapter } from '../types';
import { X, Type, Sun, Moon, Bookmark, Share2, Sparkles, Volume2 } from 'lucide-react';

interface BookReaderModalProps {
  book: BookChapter | null;
  onClose: () => void;
  onOpenTrial: () => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({ book, onClose, onOpenTrial }) => {
  if (!book) return null;

  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const fontSizeClasses = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-loose',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div
        className={`relative w-full max-w-2xl max-h-[90vh] rounded-3xl border-2 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col transition-colors duration-200 ${
          isDarkTheme ? 'bg-[#18181B] text-[#E4E4E7]' : 'bg-[#FAF8F2] text-[#18181B]'
        }`}
      >
        {/* Reader Top Bar */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between transition-colors ${
            isDarkTheme ? 'border-zinc-800 bg-zinc-900/60' : 'border-black/10 bg-white/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-sm tracking-tight">{book.title}</span>
            <span className="text-xs font-semibold opacity-60">· {book.author}</span>
          </div>

          {/* Reader controls */}
          <div className="flex items-center gap-2">
            {/* Font size toggle */}
            <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-lg">
              <button
                onClick={() => setFontSize(fontSize === 'xl' ? 'lg' : fontSize === 'lg' ? 'base' : 'sm')}
                className="px-2 py-0.5 text-xs font-black rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                title="글자 크기 축소"
              >
                가-
              </button>
              <button
                onClick={() => setFontSize(fontSize === 'sm' ? 'base' : fontSize === 'base' ? 'lg' : 'xl')}
                className="px-2 py-0.5 text-xs font-black rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                title="글자 크기 확대"
              >
                가+
              </button>
            </div>

            {/* Dark/Light Paper toggle */}
            <button
              onClick={() => setIsDarkTheme(!isDarkTheme)}
              className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors"
              title="테마 전환"
            >
              {isDarkTheme ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Bookmark button */}
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors ${
                isBookmarked ? 'text-amber-500' : 'opacity-60'
              }`}
              title="책갈피"
            >
              <Bookmark className="w-4 h-4" />
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors ml-2"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reader Book Content Scroll Area */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-8 space-y-6">
          {/* Chapter header */}
          <div className="text-center pb-6 border-b border-black/10 dark:border-zinc-800">
            <span className="text-xs font-black tracking-widest uppercase opacity-60">
              SAMPLE CHAPTER READING
            </span>
            <h3 className="text-2xl font-black mt-1 mb-2">{book.sampleExcerpt.chapterTitle}</h3>
            <p className="text-xs font-bold italic opacity-75 max-w-md mx-auto">
              "{book.quote}"
            </p>
          </div>

          {/* Excerpt paragraphs */}
          <div className={`space-y-4 font-serif ${fontSizeClasses[fontSize]}`}>
            {book.sampleExcerpt.paragraphs.map((p, idx) => (
              <p key={idx} className="indent-4 text-justify">
                {p}
              </p>
            ))}
          </div>

          {/* Upsell end of sample notice */}
          <div
            className={`mt-10 p-6 rounded-2xl border-2 text-center transition-colors ${
              isDarkTheme
                ? 'bg-zinc-900 border-zinc-700'
                : 'bg-[#FEF9D9] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
            }`}
          >
            <Sparkles className="w-6 h-6 text-amber-500 mx-auto mb-2" />
            <h4 className="text-lg font-black mb-1">
              『{book.title}』 완역본 전체를 읽어보세요
            </h4>
            <p className="text-xs font-medium opacity-80 max-w-md mx-auto mb-4">
              밀리의 서재에서는 첫 달 0원으로 이 책을 포함한 15만 권의 모든 베스트셀러를 무제한으로 읽으실 수 있습니다.
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenTrial();
              }}
              className="px-6 py-3 bg-[#FFE000] text-black font-black text-sm rounded-xl border border-black hover:bg-black hover:text-[#FFE000] transition-colors cursor-pointer"
            >
              첫 달 무료로 전문 계속 읽기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
