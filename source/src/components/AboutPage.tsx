import { ArrowRight } from 'lucide-react';
import { PORTFOLIO_COPY, PRINCIPLES, SKILLS } from '../data/portfolio';

/** The two parts of About that the hero links to directly */
export type AboutSection = 'skills' | 'mindset';

export const SKILLS_LABEL = 'Skills & capabilities';
/** Name of the button and card that open About at its top */
export const ABOUT_LABEL = 'About';

interface AboutPageProps {
  onExploreWork: () => void;
  /** true when drawn inside a stack card: no ids, so they don't clash with the real page */
  asCard?: boolean;
  /** let the card's own surface colour show through */
  transparent?: boolean;
}

/**
 * One About page in two parts: who Dana is with her skills & capabilities, then her mindset.
 * Each part carries data-section, so the page (and its card on the stack) can open at either one.
 */
export function AboutPage({ onExploreWork, asCard = false, transparent = false }: AboutPageProps) {
  const id = (value: string) => (asCard ? undefined : value);

  return (
    <div className={`w-full ${transparent ? '' : 'bg-[#f3f3f3]'}`}>
      <section
        id={id('about')}
        data-section="skills"
        aria-labelledby={id('about-heading')}
        className="w-full pt-32 pb-24 md:pt-40 md:pb-28"
      >
        <div className="mx-auto max-w-[1120px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[360px_1fr] lg:gap-20">
            {/* Left column: About Dana */}
            <div>
              <p className="text-[13px] font-medium text-[#6b6b6b]">About</p>
              <h2
                id={id('about-heading')}
                className="mt-3 font-display text-[clamp(1.75rem,2.8vw,2.25rem)] font-semibold leading-[1.2] tracking-[-0.025em] text-[#171717]"
              >
                {PORTFOLIO_COPY.brand}
              </h2>
              <p className="mt-5 text-[15px] leading-[1.7] text-[#525252]">
                I’m a product designer who likes untangling messy workflows and turning them
                into calm, intuitive tools. I bridge strategy, rapid exploration, and
                production craft—partnering closely with engineers so what gets shipped feels
                just as thoughtful as the concept.
              </p>
              <p className="mt-4 text-[13px] text-[#6b6b6b]">
                Full story and experience timeline coming soon.
              </p>
            </div>

            {/* Right column: skills & capabilities */}
            <div>
              <p className="text-[13px] font-medium text-[#6b6b6b]">{SKILLS_LABEL}</p>
              <div className="mt-6 divide-y divide-black/[0.08] border-t border-b border-black/[0.08]">
                {SKILLS.map((skill) => (
                  <div
                    key={skill.index}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[44px_220px_1fr] sm:items-baseline sm:gap-4"
                  >
                    <span className="text-[12px] text-[#6b6b6b] tabular-nums">{skill.index}</span>
                    <h3 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-[#171717]">
                      {skill.title}
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-[#525252]">{skill.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id={id('mindset')}
        data-section="mindset"
        aria-labelledby={id('mindset-heading')}
        className="w-full pt-32 pb-24 md:pt-40 md:pb-32"
      >
        <div className="mx-auto max-w-[1120px] px-6 md:px-10">
          <div className="max-w-xl">
            <p className="text-[13px] font-medium text-[#6b6b6b]">{PORTFOLIO_COPY.approachLabel}</p>
            <h2
              id={id('mindset-heading')}
              className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.18] tracking-[-0.025em] text-[#171717]"
            >
              How I approach product work, before and beyond the pixels.
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-12 border-t border-black/[0.08] pt-12 md:grid-cols-3 md:gap-10">
            {PRINCIPLES.map((item) => (
              <div key={item.index} className="flex flex-col">
                <span className="text-[12px] text-[#6b6b6b] tabular-nums">{item.index}</span>
                <h3 className="mt-3 font-display text-[20px] font-semibold tracking-[-0.015em] text-[#171717]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#525252]">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-20 flex flex-col gap-5 border-t border-black/[0.08] pt-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-[#6b6b6b]">Continue exploring</p>
            <button
              type="button"
              onClick={onExploreWork}
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-black/[0.1] bg-white px-6 text-[14px] font-medium text-[#171717] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.24] cursor-pointer"
            >
              <span>Work</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Where a part of the About page starts, in page pixels from the top of `root` */
export function aboutSectionOffset(root: ParentNode | null, section: AboutSection): number {
  if (section === 'skills' || !root) return 0;
  const el = root.querySelector<HTMLElement>('[data-section="mindset"]');
  const base = root instanceof HTMLElement ? root : document.documentElement;
  if (!el) return 0;
  // offsetTop chains ignore transforms, so this is the same whether drawn as a scaled card or as the page
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== base) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}
