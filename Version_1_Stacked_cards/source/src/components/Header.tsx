import { useEffect, useState } from 'react';
import { PORTFOLIO_COPY } from '../data/portfolio';
import { BAR_INTRO } from './HeroStage';

// First load: each bar element eases in a beat after the one before it
const barIn = (i: number) => ({ animationDelay: `${BAR_INTRO.startMs + i * BAR_INTRO.staggerMs}ms` });

export type ActiveView = 'hero' | 'work' | 'about';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (target: ActiveView | 'contact') => void;
}

export function Header({ activeView, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  const linkClass = (isActive: boolean) =>
    `relative transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
      isActive ? 'text-[#171717] font-medium' : 'text-[#525252] hover:text-[#171717]'
    }`;

  return (
    <header
      // Once the page scrolls, the bar turns to frosted glass: see-through, with what passes under it blurred.
      // Over the projects it has no dividing line, so the cards pass under it cleanly; on About the line stays.
      className={`fixed top-0 left-0 right-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled ? 'bg-[#f3f3f3]/55 backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'
      } ${scrolled && activeView === 'about' ? 'border-black/[0.05]' : 'border-transparent'}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 md:px-10">
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          style={barIn(0)}
          className="animate-bar-in font-display text-[15px] font-medium tracking-[-0.015em] text-[#171717] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {PORTFOLIO_COPY.brand}
        </button>

        <nav
          aria-label="Primary"
          className="flex items-center gap-5 sm:gap-6 md:gap-8 text-[14px]"
        >
          <button
            type="button"
            onClick={() => onNavigate('work')}
            style={barIn(1)}
            className={`animate-bar-in ${linkClass(activeView === 'work')}`}
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            style={barIn(2)}
            className={`animate-bar-in ${linkClass(activeView === 'about')}`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            style={barIn(3)}
            className="animate-bar-in text-[#525252] transition-colors hover:text-[#171717] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
        </nav>
      </div>
    </header>
  );
}
