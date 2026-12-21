import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PORTFOLIO_COPY, PROJECTS, type ProjectItem } from '../data/portfolio';
import { ABOUT_LABEL } from './AboutPage';
import { ProjectCover } from './ProjectCover';

interface WorkStackProps {
  onOpenProject: (project: ProjectItem) => void;
  onExploreNext: (target: 'skills' | 'mindset') => void;
  /** Hovering Work: pull the first project card up so its top shows under the hero */
  hint?: boolean;
  /** Pointer over the hinted card itself (keeps the hint up) */
  onHintHover?: (hovering: boolean) => void;
}

// A hinted card's top sits this far above the line where the bottom PEEK_FRACTION of the screen starts.
// The About and Mindset cards use the same spot, so all three hints line up.
export const PEEK_FRACTION = 0.27;
export const HINT_RISE_PX = 32;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// The stack follows a spring-smoothed copy of the scroll position, so wheel steps and trackpad flicks turn into
// one continuous glide. Slightly overdamped: it settles without overshooting. (Same feel as mclaneteitel.com.)
const SPRING = { stiffness: 165, damping: 20, mass: 0.5 };

// Card 01 rises immediately on view entry; Cards 02 and 03 stack on scroll
const STACK_RANGES: Array<[number, number]> = [
  [0, 0],        // Card 1: already rising into front view on mount
  [0.06, 0.46],  // Card 2: rises from below and stacks over Card 1
  [0.50, 0.90],  // Card 3: rises from below and stacks over Card 2
];

export function WorkStack({
  onOpenProject,
  onExploreNext,
  hint = false,
  onHintHover,
}: WorkStackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  // 0 = first card peeking under the hero, 1 = first card centred over it
  const [riseT, setRiseT] = useState(0);
  // Distance from the card's centred spot down to: fully below the screen / its hinted spot
  const [hiddenOffset, setHiddenOffset] = useState(1000);
  const [hintOffset, setHintOffset] = useState(600);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    if (mq.matches) {
      return;
    }

    let rafId = 0;
    let running = false;
    let pos: number | null = null; // smoothed scroll position through the section, in px
    let vel = 0;
    let last = 0;

    const target = () => {
      const el = sectionRef.current;
      return el ? -el.getBoundingClientRect().top : 0;
    };

    const apply = (scrolled: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const vh = window.innerHeight;
      // First screen of scroll: the peeking card rises over the hero. After that: the stack.
      const rise = clamp01(scrolled / vh);
      setRiseT(rise < 0.0005 ? 0 : rise);
      setProgress(clamp01((scrolled - vh) / Math.max(1, el.offsetHeight - 2 * vh)));
    };

    const measure = () => {
      const deck = deckRef.current;
      if (!deck) return;
      const vh = window.innerHeight;
      const el = sectionRef.current;
      const rect = el?.getBoundingClientRect();
      // only while the sticky box is pinned is the deck at its resting spot on screen
      if (!rect || rect.top > 1 || rect.bottom < vh - 1) return;
      const deckTop = deck.getBoundingClientRect().top;
      setHiddenOffset(Math.max(0, vh + 40 - deckTop));
      setHintOffset(Math.max(0, vh * (1 - PEEK_FRACTION) - HINT_RISE_PX - deckTop));
    };

    const step = (now: number) => {
      const goal = target();
      if (pos === null) pos = goal;
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      // semi-implicit Euler, in two half steps for stability on slow frames
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        const force = -SPRING.stiffness * (pos - goal) - SPRING.damping * vel;
        vel += (force / SPRING.mass) * h;
        pos += vel * h;
      }
      if (Math.abs(goal - pos) < 0.3 && Math.abs(vel) < 2) {
        pos = goal;
        vel = 0;
        running = false;
      }
      apply(pos);
      if (running) rafId = requestAnimationFrame(step);
    };

    const kick = () => {
      measure();
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const onResize = () => {
      measure();
      kick();
    };

    pos = target();
    apply(pos);
    measure();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const activeIndex = (() => {
    if (progress >= 0.66) return 2;
    if (progress >= 0.24) return 1;
    return 0;
  })();

  const scrollToCard = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const vh = window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - 2 * vh);
    const targetStops = [0, 0.48, 0.94];
    window.scrollTo({ top: top + vh + scrollable * targetStops[idx], behavior: 'smooth' });
  };

  // The spring already smooths the motion, so the rise and the stack follow it linearly, like the reference
  const riseE = riseT;
  // Where card 01 rises from: its hinted spot if Work was hovered when the rise began, else below the screen.
  // Latched for the whole rise, so the card slides up in one smooth move instead of easing between two spots.
  const riseFromHintRef = useRef(false);
  if (riseT === 0) riseFromHintRef.current = hint;
  const riseFrom = riseFromHintRef.current ? hintOffset : hiddenOffset;

  if (reducedMotion) {
    return (
      <section
        id="work"
        aria-label="Selected work"
        className="mx-auto max-w-[1040px] px-6 pt-28 pb-20 md:px-10"
      >
        <div className="mb-12 flex items-baseline justify-between gap-4 border-b border-black/[0.08] pb-5">
          <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-[#171717]">
            Selected work
          </h2>
          <span className="text-[13px] text-[#6b6b6b] tabular-nums">
            {PROJECTS.length} case studies
          </span>
        </div>

        <div className="flex flex-col gap-12">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project)}
              className="group relative block w-full overflow-hidden rounded-[12px] text-left transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
            >
              <div className="aspect-[870/565] w-full">
                <ProjectCover project={project} />
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        ref={sectionRef}
        id="work"
        aria-label="Selected work"
        className="pointer-events-none relative z-10 -mt-[100vh] w-full"
        style={{ height: '390vh' }}
      >
        <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-clip px-5 pt-16 pb-8 md:px-10">
          {/* Physical stacking card deck; it overlays the hero, and only the cards cover it */}
          <div
            ref={deckRef}
            data-stack-deck
            className="relative aspect-[870/565] max-w-full"
            style={{ width: 'min(1120px, 100%, calc(80vh * 870 / 565))' }}
          >
            {/* Waiting cards: while card 01 is in front, the cards still to come show as strips under it, so
                it reads as a deck with more to scroll to. Each strip sits where a card at that depth sits, and
                fades as its own card rises from below and the card in front sinks onto that spot. */}
            {PROJECTS.map((project, idx) => {
              if (idx === 0) return null;
              const [start, end] = STACK_RANGES[idx];
              const enterT = clamp01((progress - start) / (end - start));
              const fade = clamp01(1 - enterT * 1.25);
              if (fade <= 0) return null;
              const depth = idx;
              const riseOffsetPx = riseT === 0 ? hiddenOffset : (1 - riseE) * riseFrom;
              return (
                <div
                  key={`waiting-${project.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 will-change-transform origin-bottom"
                  style={{
                    // deeper strips sit further back, so each one shows below the one in front of it
                    zIndex: PROJECTS.length - depth,
                    transform: `translate3d(0, ${depth * 18 + riseOffsetPx}px, 0) scale(${1 - depth * 0.052})`,
                    opacity: fade,
                  }}
                >
                  <div
                    className="relative h-full w-full"
                    style={{
                      transform: hint && riseT === 0 ? `translate3d(0, ${-(hiddenOffset - hintOffset)}px, 0)` : undefined,
                      transition: riseT === 0 ? 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
                    }}
                  >
                    <div className="stack-card-shadow relative h-full w-full overflow-hidden rounded-[12px] bg-[var(--card-surface)]">
                      <ProjectCover project={project} />
                      <div className="absolute inset-0 bg-[#0f172a]" style={{ opacity: Math.min(0.22, depth * 0.085) }} />
                    </div>
                  </div>
                </div>
              );
            })}
            {PROJECTS.map((project, idx) => {
              const [start, end] = STACK_RANGES[idx];
              const enterT =
                idx === 0 ? 1 : clamp01((progress - start) / (end - start));

              let depthBehind = 0;
              for (let j = idx + 1; j < PROJECTS.length; j++) {
                const [ns, ne] = STACK_RANGES[j];
                depthBehind += clamp01((progress - ns) / (ne - ns));
              }

              const entryOffsetVh = idx === 0 ? 0 : (1 - enterT) * 108;
              // First card: waits below the screen, and rises over the hero as you scroll (or click Work)
              const riseOffsetPx = idx === 0 ? (riseT === 0 ? hiddenOffset : (1 - riseE) * riseFrom) : 0;
              // Cards further back in the stack shrink towards their bottom edge and drop a little,
              // so each one shows as a thin strip under the card in front
              const peekOffsetPx = depthBehind * 18 + riseOffsetPx;
              const scale = 1 - depthBehind * 0.052;
              const dimOpacity = Math.min(0.22, depthBehind * 0.085);
              const isTopCard = idx === activeIndex;

              return (
                <div
                  key={project.id}
                  className="absolute inset-0 will-change-transform origin-bottom"
                  style={{
                    zIndex: PROJECTS.length + idx + 1,
                    transform: `translate3d(0, calc(${entryOffsetVh}vh + ${peekOffsetPx}px), 0) scale(${scale})`,
                    opacity: idx === 0 ? 1 : enterT > 0.01 ? 1 : 0,
                    pointerEvents: enterT > 0.5 ? 'auto' : 'none',
                  }}
                >
                  <div
                    className="relative isolate h-full w-full"
                    onPointerEnter={idx === 0 ? () => onHintHover?.(true) : undefined}
                    onPointerLeave={idx === 0 ? () => onHintHover?.(false) : undefined}
                    style={{
                      // Hint (at the top only): slide up from below the screen to the hinted spot, the same move
                      // as the About card. Once the page scrolls, the rise above takes over with no transition.
                      transform:
                        idx === 0 && hint && riseT === 0
                          ? `translate3d(0, ${-(hiddenOffset - hintOffset)}px, 0)`
                          : undefined,
                      transition: riseT === 0 ? 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
                    }}
                  >
                  <button
                    type="button"
                    onClick={() => {
                      if (idx === 0 && riseT < 0.95) {
                        // Hinted card: bring it up over the text first
                        scrollToCard(0);
                      } else if (isTopCard) {
                        onOpenProject(project);
                      } else {
                        scrollToCard(idx);
                      }
                    }}
                    aria-label={`${isTopCard ? 'Open case study' : 'Focus project'}: ${project.company} — ${project.title}`}
                    className={`group relative block h-full w-full overflow-hidden rounded-[12px] bg-[var(--card-surface)] text-left transition-shadow duration-300 cursor-pointer ${
                      isTopCard ? 'stack-card-shadow-active' : 'stack-card-shadow'
                    }`}
                  >
                    <ProjectCover project={project} />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#0f172a] transition-opacity duration-150"
                      style={{ opacity: dimOpacity }}
                    />

                  </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet handoff to explore the other sections */}
      <div className="w-full border-t border-black/[0.08] bg-[#f3f3f3] py-16">
        <div className="mx-auto flex max-w-[920px] flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between md:px-0">
          <p className="text-[14px] text-[#6b6b6b]">Continue exploring</p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onExploreNext('skills')}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-black/[0.1] bg-white px-6 text-[14px] font-medium text-[#171717] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.24] cursor-pointer"
            >
              <span>{ABOUT_LABEL}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => onExploreNext('mindset')}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-black/[0.1] bg-white px-6 text-[14px] font-medium text-[#171717] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.24] cursor-pointer"
            >
              <span>{PORTFOLIO_COPY.approachLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
