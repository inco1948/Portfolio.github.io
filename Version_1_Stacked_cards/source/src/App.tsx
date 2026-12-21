import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Header, type ActiveView } from './components/Header';
import { HeroStage } from './components/HeroStage';
import { WorkStack } from './components/WorkStack';
import { AboutPage, aboutSectionOffset } from './components/AboutPage';
import { Footer } from './components/Footer';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { PageCard, PAGE_CARD_MS, type CardPage, type PageCardState } from './components/PageCard';
import type { ProjectItem } from './data/portfolio';

/** home = hero with the project stack under it; About (skills & capabilities, then mindset) is its own page */
type Page = 'home' | 'about';
type ScrollTarget = 'top' | 'work' | 'contact' | 'mindset';

// One canvas: About slides up like a sheet over the page below, and back down to reveal it
const SHEET_MS = 760;
const WHEEL_THRESHOLD = 4;
const WHEEL_GESTURE_GAP_MS = 200; // a pause this long between wheel events starts a new gesture
const SWIPE_THRESHOLD = 48;

interface LeavingLayer {
  page: Page;
  /** scroll position when it was frozen, so it stays exactly where it was */
  offset: number;
  /** 'under' = stays put while the next page covers it; 'down' = slides away to reveal home */
  mode: 'under' | 'down';
}

function scrollToTarget(target: ScrollTarget) {
  if (target === 'contact') {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  } else if (target === 'mindset') {
    window.scrollTo({ top: aboutSectionOffset(document.querySelector('main'), 'mindset'), behavior: 'smooth' });
  } else {
    // On home, one screen of scroll brings the first project card up over the hero
    window.scrollTo({ top: target === 'work' ? window.innerHeight : 0, behavior: 'smooth' });
  }
}

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [leaving, setLeaving] = useState<LeavingLayer | null>(null);
  const [entering, setEntering] = useState(false);
  const [homeIntro, setHomeIntro] = useState(true); // the hero intro plays on the first visit only
  const [pastHero, setPastHero] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  // About as a card on the project stack, at Skills or at Mindset: hint on hover, grow into the page on click
  const [cardPage, setCardPage] = useState<CardPage>('skills');
  const [pageCard, setPageCard] = useState<PageCardState>('hidden');
  const [cardAnimate, setCardAnimate] = useState(true);
  const [hoverChoice, setHoverChoice] = useState<CardPage | null>(null);
  const [hoverCard, setHoverCard] = useState(false);
  // Work: hovering pulls the first project card up the same way
  const [hoverWork, setHoverWork] = useState(false);
  const [hoverWorkCard, setHoverWorkCard] = useState(false);
  const [workHint, setWorkHint] = useState(false);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const resetScrollRef = useRef<false | 'top' | CardPage>(false);
  // after a scroll follows a hover hint, the rest of that gesture is held back until this time
  const wheelLockUntilRef = useRef(0);

  // Jump the page (to the top, or to the part of About a card opened at) in the same frame the new layers are
  // committed, so nothing flashes
  useLayoutEffect(() => {
    const at = resetScrollRef.current;
    if (at) {
      resetScrollRef.current = false;
      const top = at === 'top' ? 0 : aboutSectionOffset(document.querySelector('main'), at);
      window.scrollTo({ top, behavior: 'instant' });
    }
  });

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // Header highlights Work once the project stack has come up over the hero
  useEffect(() => {
    if (page !== 'home') return;
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.5);
      setAtTop(window.scrollY < 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [page]);

  // Home (at the top) → About: the hinted card goes up and grows into the full page, at the part it shows
  const openPageCard = (target: CardPage) => {
    busyRef.current = true;
    setCardPage(target);
    setCardAnimate(true);
    setPageCard('expanded');
    timerRef.current = window.setTimeout(() => {
      setHomeIntro(false);
      resetScrollRef.current = target;
      setPage('about'); // the real page sits exactly where the grown card was
      setCardAnimate(false);
      setPageCard('hidden');
      setHoverChoice(null);
      setHoverCard(false);
      busyRef.current = false;
      timerRef.current = null;
    }, PAGE_CARD_MS);
  };

  // About → home: the page shrinks back into its card at the hint spot, then slides down out of view
  const closePageCard = () => {
    busyRef.current = true;
    setCardPage('skills'); // leaving from the top of About
    setCardAnimate(false);
    setPageCard('expanded');
    resetScrollRef.current = 'top';
    setPage('home');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setCardAnimate(true);
        setPageCard('hint');
        timerRef.current = window.setTimeout(() => {
          setPageCard('hidden');
          timerRef.current = window.setTimeout(() => {
            busyRef.current = false;
            timerRef.current = null;
          }, 460);
        }, PAGE_CARD_MS);
      }),
    );
  };

  const goTo = useCallback(
    (next: Page, target?: ScrollTarget) => {
      if (busyRef.current) return;

      if (page === 'home' && next === 'about' && window.scrollY < 20) {
        openPageCard(target === 'mindset' ? 'mindset' : 'skills');
        return;
      }
      if (page === 'about' && next === 'home' && (!target || target === 'top')) {
        closePageCard();
        return;
      }

      if (next === page) {
        scrollToTarget(target ?? 'top');
        return;
      }

      busyRef.current = true;
      const mode = next === 'home' ? 'down' : 'under';
      setLeaving({ page, offset: window.scrollY, mode });
      if (page === 'home') setHomeIntro(false);
      resetScrollRef.current = 'top';
      setPage(next);
      setEntering(mode === 'under');

      timerRef.current = window.setTimeout(() => {
        setLeaving(null);
        setEntering(false);
        busyRef.current = false;
        timerRef.current = null;
        if (target && target !== 'top') requestAnimationFrame(() => scrollToTarget(target));
      }, SHEET_MS);
    },
    [page],
  );

  // Hovering Skills or Mindset (or the hinted card itself) pulls About's card up in front of the stack
  useEffect(() => {
    if (busyRef.current || (pageCard !== 'hidden' && pageCard !== 'hint')) return;
    const wanted = hoverChoice ?? (hoverCard ? cardPage : null);
    const want = page === 'home' && !busyRef.current && window.scrollY < 20 && wanted !== null;
    if (want && wanted !== cardPage) {
      setCardPage(wanted); // moving from Skills to Mindset swaps the hinted card
    }
    if (want && pageCard === 'hidden') {
      setCardAnimate(true);
      setPageCard('hint');
    } else if (!want && pageCard === 'hint') {
      // a short grace period lets the pointer travel from the button to the card
      const t = window.setTimeout(() => setPageCard('hidden'), 120);
      return () => window.clearTimeout(t);
    }
  }, [page, pageCard, cardPage, hoverChoice, hoverCard]);

  // Hovering Work (or the hinted project card) pulls the first project card up under the hero
  useEffect(() => {
    const want = page === 'home' && atTop && pageCard === 'hidden' && (hoverWork || hoverWorkCard);
    if (want) {
      setWorkHint(true);
      return;
    }
    // same grace period as the About card
    const t = window.setTimeout(() => setWorkHint(false), 120);
    return () => window.clearTimeout(t);
  }, [page, atTop, pageCard, hoverWork, hoverWorkCard]);

  // On About, scrolling up past the top brings home (the question) back
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  // At the top of home, scrolling down while a hint is showing follows that hint: About or Mindset grows its
  // card into the page, Work brings the first project card all the way up. The rest of that scroll gesture is
  // held back so it doesn't fight the move.
  useEffect(() => {
    if (page !== 'home' || selectedProject) return;
    const LOCK_MS = 900;

    const follow = (): boolean => {
      if (busyRef.current || window.scrollY >= 20) return false;
      if (pageCard === 'hint') {
        goToRef.current('about', cardPage === 'mindset' ? 'mindset' : 'top');
      } else if (workHint) {
        scrollToTarget('work');
      } else {
        return false;
      }
      wheelLockUntilRef.current = performance.now() + LOCK_MS;
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (performance.now() < wheelLockUntilRef.current || pageCard === 'expanded') {
        e.preventDefault();
        return;
      }
      if (e.deltaY > WHEEL_THRESHOLD && follow()) e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && follow()) e.preventDefault();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [page, selectedProject, pageCard, cardPage, workHint]);

  useEffect(() => {
    if (page === 'home' || selectedProject) return;

    let lastWheel = 0;
    let gestureStartedAtTop = false;
    let touchStartY: number | null = null;
    const atTop = () => window.scrollY <= 0;
    const back = () => goToRef.current('home');

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      // Only a fresh gesture that starts at the top counts, so momentum from scrolling up through the page doesn't
      if (now - lastWheel > WHEEL_GESTURE_GAP_MS) gestureStartedAtTop = atTop();
      lastWheel = now;
      if (gestureStartedAtTop && atTop() && e.deltaY < -WHEEL_THRESHOLD) back();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = atTop() ? e.touches[0]?.clientY ?? null : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY === null || !atTop()) return;
      if ((e.touches[0]?.clientY ?? touchStartY) - touchStartY > SWIPE_THRESHOLD) {
        touchStartY = null;
        back();
      }
    };
    const onTouchEnd = () => {
      touchStartY = null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if ((e.key === 'ArrowUp' || e.key === 'PageUp') && atTop()) {
        e.preventDefault();
        back();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [page, selectedProject]);

  const handleNavigate = useCallback(
    (target: ActiveView | 'contact') => {
      if (target === 'contact') {
        scrollToTarget('contact');
      } else if (target === 'hero') {
        goTo('home', 'top');
      } else if (target === 'work') {
        goTo('home', 'work');
      } else {
        goTo('about');
      }
    },
    [goTo],
  );

  const renderPage = (p: Page) => {
    if (p === 'home') {
      return (
        <>
          <HeroStage
            skipIntro={!homeIntro}
            onSelect={(choice) =>
              choice === 'work' ? scrollToTarget('work') : goTo('about', choice === 'mindset' ? 'mindset' : 'top')
            }
            onHoverChoice={(choice) => {
              setHoverWork(choice === 'work');
              setHoverChoice(choice === 'work' ? null : choice);
            }}
          />
          <WorkStack
            hint={workHint}
            onHintHover={setHoverWorkCard}
            onOpenProject={(project) => setSelectedProject(project)}
            onExploreNext={(next) => goTo('about', next === 'mindset' ? 'mindset' : 'top')}
          />
          <Footer />
        </>
      );
    }
    return (
      <>
        <AboutPage onExploreWork={() => goTo('home', 'work')} />
        <Footer />
      </>
    );
  };

  // Page layers keep stable keys, so a page isn't remounted when it is frozen for a transition
  const layers: Array<{ page: Page; role: 'current' | 'leaving' }> = [];
  if (leaving) layers.push({ page: leaving.page, role: 'leaving' });
  layers.push({ page, role: 'current' });

  const headerView: ActiveView = page === 'home' ? (pastHero ? 'work' : 'hero') : page;

  return (
    <div className="min-h-screen bg-[#f3f3f3] text-[#171717]">
      <Header activeView={headerView} onNavigate={handleNavigate} />

      <main>
        {layers.map((layer) =>
          layer.role === 'leaving' && leaving ? (
            <div
              key={layer.page}
              ref={(el) => {
                if (el) el.scrollTop = leaving.offset;
              }}
              inert
              className={`fixed inset-0 overflow-hidden bg-[#f3f3f3] ${
                leaving.mode === 'down' ? 'z-20 animate-sheet-down' : 'z-[5] animate-canvas-recede'
              }`}
            >
              {renderPage(layer.page)}
            </div>
          ) : (
            <div
              key={layer.page}
              className={`relative z-10 min-h-screen bg-[#f3f3f3] ${
                entering ? 'animate-sheet-up' : leaving?.mode === 'down' ? 'animate-canvas-return' : ''
              }`}
            >
              {renderPage(layer.page)}
            </div>
          ),
        )}
      </main>

      {page === 'home' && !leaving && (
        <PageCard
          page={cardPage}
          state={pageCard}
          animate={cardAnimate}
          onOpen={() => goTo('about', cardPage === 'mindset' ? 'mindset' : 'top')}
          onHover={setHoverCard}
        />
      )}

      <CaseStudyDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(project) => setSelectedProject(project)}
      />
    </div>
  );
}
