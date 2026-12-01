/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ThreeHeroScroll } from './components/ThreeHeroScroll';
import { BookScroll3D } from './components/BookScroll3D';
import { BentoGrid } from './components/BentoGrid';
import { PricingSection } from './components/PricingSection';
import { BottomCTA } from './components/BottomCTA';
import { Footer } from './components/Footer';
import { BookReaderModal } from './components/BookReaderModal';
import { TrialModal } from './components/TrialModal';
import { BookChapter } from './types';

export default function App() {
  const [selectedBook, setSelectedBook] = useState<BookChapter | null>(null);
  const [isTrialOpen, setIsTrialOpen] = useState(false);
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-slate-950 flex flex-col selection:bg-[#FFE000] selection:text-black">
      {isMapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        onOpenTrial={() => setIsTrialOpen(true)}
        onNavigate={scrollToSection}
      />

      {/* Main Experience */}
      <main className="flex-1 w-full">
        {/* Three.js 3D Book Interactive Scroll connecting Screen 1 & Screen 2 */}
        <ThreeHeroScroll
          onOpenTrial={() => setIsTrialOpen(true)}
          onExploreLibrary={() => scrollToSection('book-scroll')}
        />

        {/* 3D Book Scroll Experience with GSAP ScrollTrigger */}
        <BookScroll3D
          onSelectBook={(book) => setSelectedBook(book)}
          onOpenTrial={() => setIsTrialOpen(true)}
        />

        {/* Bento Grid Core Features */}
        <BentoGrid
          onOpenTrial={() => setIsTrialOpen(true)}
        />

        {/* Pricing & Subscription Value */}
        <PricingSection
          onOpenTrial={() => setIsTrialOpen(true)}
        />

        {/* High-Contrast Bottom Mega CTA */}
        <BottomCTA
          onOpenTrial={() => setIsTrialOpen(true)}
        />
      </main>

      {/* Footer */}
      <Footer
        onNavigate={scrollToSection}
        onOpenTrial={() => setIsTrialOpen(true)}
      />

      {/* Interactive Book Reader Sampler Modal */}
      <BookReaderModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onOpenTrial={() => setIsTrialOpen(true)}
      />

      {/* Free Trial Modal */}
      <TrialModal
        isOpen={isTrialOpen}
        onClose={() => setIsTrialOpen(false)}
      />
    </div>
  );
}
