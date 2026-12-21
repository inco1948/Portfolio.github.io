import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { PORTFOLIO_COPY } from '../data/portfolio';
import { ABOUT_LABEL } from './AboutPage';

interface HeroStageProps {
  /** Show the finished screen straight away (coming back to the page after the intro already played) */
  skipIntro?: boolean;
  onSelect: (choice: 'work' | 'skills' | 'mindset') => void;
  /** Pointer or focus on an option button (null when it leaves) */
  onHoverChoice?: (choice: 'work' | 'skills' | 'mindset' | null) => void;
}

const LINE_1_WORDS = PORTFOLIO_COPY.heroStatementLine1.split(' ');
const isAsideWord = (w: string) => w.startsWith('[') || w.endsWith(']');
const LINE_2_WORDS = PORTFOLIO_COPY.heroStatementLine2.split(' ');
const STATEMENT_WORD_COUNT = LINE_1_WORDS.length + LINE_2_WORDS.length;
const QUESTION_WORDS = PORTFOLIO_COPY.heroQuestion.split(' ');

/*
 * Text → layout intro, played once and held. Each step waits for the one before it:
 *   0.15–1.52s  the top bar eases in: the logo, then each link (Header, .animate-bar-in)
 *   0.85–2.69s  the whole statement, "[For now]" included, surfaces word by word with soft, slow fades
 *   2.69–3.19s  hold: the full statement on its own for a short beat
 *   3.19–3.67s  the statement glides up to its place in the final layout, briskly
 *   3.67–4.07s  once there, it steps back: smaller and softer
 *   4.08–5.43s  only then the question surfaces word by word
 *   4.63–5.41s  the three buttons follow, a beat apart
 * Every animation fills "both", so the finished layout is the resting state.
 */
const WORD_MS = 1000; // .animate-hero-word
const GLIDE_MS = 480; // .animate-hero-glide
const STEP_BACK_MS = 400; // .animate-hero-step-back

// The top bar eases in first (.animate-bar-in): the logo, then each link a beat later
export const BAR_INTRO = { startMs: 150, staggerMs: 90 };
// The statement starts once the bar is well on its way in
const STATEMENT_START_MS = 850;

const statementStaggerMs = 120; // the statement reads at a calm but steady pace
const wordStaggerMs = 70; // the question, quicker
const statementEndMs = STATEMENT_START_MS + (STATEMENT_WORD_COUNT - 1) * statementStaggerMs + WORD_MS;
const HOLD_MS = 500; // the finished statement on its own before it moves
const glideDelayMs = statementEndMs + HOLD_MS;
const stepBackDelayMs = glideDelayMs + GLIDE_MS;
const questionDelayMs = stepBackDelayMs + STEP_BACK_MS + 10;

export const INTRO_TIMING = {
  statementStartMs: STATEMENT_START_MS,
  statementStaggerMs,
  wordStaggerMs,
  glideDelayMs,
  stepBackDelayMs,
  questionDelayMs,
  buttonsDelayMs: questionDelayMs + 550,
  buttonStaggerMs: 90,
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function HeroStage({ skipIntro = false, onSelect, onHoverChoice }: HeroStageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const [glideOffset, setGlideOffset] = useState<number | null>(skipIntro ? 0 : null);
  const [coverT, setCoverT] = useState(0);

  // How far the statement has to travel: from the centre of the screen to where it sits in the final layout
  useLayoutEffect(() => {
    if (skipIntro) return;
    const el = statementRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setGlideOffset(Math.round(window.innerHeight / 2 - (rect.top + rect.height / 2)));
  }, [skipIntro]);

  // As the first card rises over the hero, the hero text recedes underneath it
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const vh = window.innerHeight;
      // Measured from the project stack that follows the hero, so it also holds while the page is frozen mid-transition
      const next = heroRef.current?.nextElementSibling;
      const scrolled = next ? -next.getBoundingClientRect().top : window.scrollY;
      setCoverT(clamp01((scrolled - vh * 0.35) / (vh * 0.5)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const intro = !skipIntro && glideOffset !== null;
  const anim = (name: string): string => (intro ? name : '');
  const delay = (ms: number): CSSProperties | undefined =>
    intro ? { animationDelay: `${ms}ms` } : undefined;

  const optionButtons: Array<{ label: string; target: 'work' | 'skills' | 'mindset' }> = [
    { label: 'Work', target: 'work' },
    { label: ABOUT_LABEL, target: 'skills' },
    { label: PORTFOLIO_COPY.approachLabel, target: 'mindset' },
  ];

  const renderWord = (word: string, index: number, isLast: boolean) => {
    return (
      <span
        key={`${word}-${index}`}
        className={`inline-block align-baseline ${
          isAsideWord(word) ? 'text-[0.66em] font-normal tracking-[-0.01em] text-[#525252]' : ''
        } ${anim('animate-hero-word')}`}
        style={delay(INTRO_TIMING.statementStartMs + index * INTRO_TIMING.statementStaggerMs)}
      >
        {word}
        {!isLast ? '\u00A0' : ''}
      </span>
    );
  };

  const headingClass =
    'font-display text-[clamp(1.375rem,2.6vw,2.25rem)] font-medium leading-[1.28] tracking-[-0.025em] text-[#171717]';

  return (
    <section
      ref={heroRef}
      id="hero-stage"
      aria-label="Introduction"
      className="sticky top-0 z-0 h-screen w-full overflow-clip bg-[#f3f3f3] px-6"
      style={{ visibility: glideOffset === null ? 'hidden' : 'visible' }}
    >
      {/* Final layout: statement, question and buttons sit in the space above the peeking project card */}
      <div
        className="relative z-10 mx-auto flex h-[72vh] w-full max-w-[820px] flex-col items-center justify-center pt-16 text-center"
        style={{
          opacity: 1 - coverT,
          transform: `translate3d(0, ${-coverT * 40}px, 0) scale(${1 - coverT * 0.04})`,
        }}
      >
        <div
          ref={statementRef}
          className={anim('animate-hero-glide')}
          style={
            intro
              ? ({
                  '--hero-glide': `${glideOffset}px`,
                  animationDelay: `${INTRO_TIMING.glideDelayMs}ms`,
                } as CSSProperties)
              : undefined
          }
        >
          <h1
            aria-label={`${PORTFOLIO_COPY.heroStatementLine1} ${PORTFOLIO_COPY.heroStatementLine2}`}
            className={`${headingClass} origin-bottom ${intro ? 'animate-hero-step-back' : 'hero-statement-back'}`}
            style={delay(INTRO_TIMING.stepBackDelayMs)}
          >
            <span className="block sm:whitespace-nowrap">
              {LINE_1_WORDS.map((w, i) => renderWord(w, i, i === LINE_1_WORDS.length - 1))}
            </span>
            <span className="block sm:whitespace-nowrap">
              {LINE_2_WORDS.map((w, i) =>
                renderWord(w, LINE_1_WORDS.length + i, i === LINE_2_WORDS.length - 1),
              )}
            </span>
          </h1>
        </div>

        {/* The question comes into focus word by word, the same motion as the statement */}
        <div className="mt-10">
          <p className={headingClass}>
            {QUESTION_WORDS.map((word, i) => (
              <span
                key={`${word}-${i}`}
                className={`inline-block align-baseline ${anim('animate-hero-word')}`}
                style={delay(INTRO_TIMING.questionDelayMs + i * INTRO_TIMING.wordStaggerMs)}
              >
                {word}
                {i < QUESTION_WORDS.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {optionButtons.map((btn, i) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => onSelect(btn.target)}
              onPointerEnter={() => onHoverChoice?.(btn.target)}
              onPointerLeave={() => onHoverChoice?.(null)}
              onFocus={() => onHoverChoice?.(btn.target)}
              onBlur={() => onHoverChoice?.(null)}
              className={`h-11 min-w-[96px] rounded-full border border-black/[0.1] bg-white/92 px-6 text-[14px] font-medium text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur-sm transition-[border-color,box-shadow,background-color] duration-200 hover:border-black/[0.24] hover:bg-white hover:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.14)] whitespace-nowrap shrink-0 cursor-pointer ${anim('animate-hero-button')}`}
              style={delay(INTRO_TIMING.buttonsDelayMs + i * INTRO_TIMING.buttonStaggerMs)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
