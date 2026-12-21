import { useLayoutEffect, useRef, useState } from 'react';
import { AboutPage, ABOUT_LABEL, aboutSectionOffset, type AboutSection } from './AboutPage';
import { HINT_RISE_PX, PEEK_FRACTION } from './WorkStack';
import { PORTFOLIO_COPY } from '../data/portfolio';

/** The About page as a card on the project stack, opened at one of its two parts */
export type CardPage = AboutSection;

const CARD_LABEL: Record<CardPage, string> = {
  skills: ABOUT_LABEL,
  mindset: PORTFOLIO_COPY.approachLabel,
};

/**
 * About, opened at Skills & capabilities or at Mindset, as a card on the project stack.
 *  hidden   – tucked below the screen
 *  hint     – pulled up in front of the stack, its top showing above the peeking project card
 *  expanded – grown to the full page (the real page takes over from here, pixel for pixel)
 * Going back, the page shrinks to the hint spot and slides down out of view.
 * It is the real page at full size, scaled down to the stack's width, so expanding is only a scale.
 */
export type PageCardState = 'hidden' | 'hint' | 'expanded';

export const PAGE_CARD_MS = 700;
const CARD_RADIUS_PX = 12;

interface PageCardProps {
  page: CardPage;
  state: PageCardState;
  /** false for one frame when the card has to appear somewhere without travelling there */
  animate: boolean;
  onOpen: () => void;
  onHover: (hovering: boolean) => void;
}

function geometry(state: PageCardState) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (state === 'expanded') return { x: 0, y: 0, s: 1 };

  const deck = document.querySelector('[data-stack-deck]')?.getBoundingClientRect();
  const width = deck?.width ?? vw * 0.72;
  const x = deck?.left ?? (vw - width) / 2;
  const s = width / vw;
  const peekTop = vh * (1 - PEEK_FRACTION);

  if (state === 'hint') return { x, y: peekTop - HINT_RISE_PX, s };
  return { x, y: vh + 40, s };
}

export function PageCard({ page, state, animate, onOpen, onHover }: PageCardProps) {
  const { x, y, s } = geometry(state);
  // The card shows the About page scrolled to the part it opens at, so growing into the page is seamless
  const contentRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  useLayoutEffect(() => {
    setOffset(aboutSectionOffset(contentRef.current, page));
  }, [page]);
  const expanded = state === 'expanded';
  const ease = state === 'hint' || state === 'hidden' ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.65, 0, 0.35, 1)';
  const duration = state === 'hint' || state === 'hidden' ? 460 : PAGE_CARD_MS;

  return (
    <div
      role="button"
      tabIndex={state === 'hint' ? 0 : -1}
      aria-label={`Open ${CARD_LABEL[page]}`}
      aria-hidden={state === 'hint' ? undefined : true}
      onClick={state === 'hint' ? onOpen : undefined}
      onKeyDown={(e) => {
        if (state === 'hint' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpen();
        }
      }}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className="fixed left-0 top-0 z-30 h-screen w-screen origin-top-left overflow-clip"
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${s})`,
        borderRadius: expanded ? 0 : CARD_RADIUS_PX / s,
        // the card surface of the stack, turning into the page colour as it grows into the page
        backgroundColor: expanded ? '#f3f3f3' : 'var(--card-surface)',
        boxShadow:
          state === 'hidden' || expanded
            ? `0 0 0 0 rgba(15, 23, 42, 0)`
            : `0 ${-6 / s}px ${80 / s}px ${-20 / s}px rgba(15, 23, 42, 0.10)`,
        visibility: state === 'hidden' && !animate ? 'hidden' : 'visible',
        pointerEvents: state === 'hint' ? 'auto' : 'none',
        cursor: 'pointer',
        transition: animate
          ? `transform ${duration}ms ${ease}, border-radius ${duration}ms ${ease}, box-shadow ${duration}ms ${ease}, background-color ${duration}ms ${ease}`
          : 'none',
      }}
    >
      <div
        ref={contentRef}
        inert
        className="relative w-full"
        style={{ transform: `translate3d(0, ${-offset}px, 0)` }}
      >
        <AboutPage asCard transparent onExploreWork={() => undefined} />
      </div>
    </div>
  );
}
