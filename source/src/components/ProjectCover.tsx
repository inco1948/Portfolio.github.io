import type { ProjectItem } from '../data/portfolio';

// Logo + company + title row above the work. Hidden for now; set to true to bring it back.
const SHOW_TITLE_ROW = false;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface ProjectCoverProps {
  project: ProjectItem;
}

// Project cover, built to the Figma "Project" frame: a solid card, logo + name + title, then the work itself
export function ProjectCover({ project }: ProjectCoverProps) {
  const { cover } = project;

  return (
    <div
      className="flex h-full w-full flex-col gap-6 rounded-[12px] bg-[var(--card-surface)] text-left"
      style={{ padding: cover.padding, ...(cover.background ? { background: cover.background } : null) }}
    >
      {/* Name + title */}
      {SHOW_TITLE_ROW && (
      <div className="flex w-full shrink-0 items-start gap-4">
        <div className="relative size-[24.86px] shrink-0">
          <div className="absolute inset-[-2.48%_-313.76%_-671.76%_-313.76%]">
            <img alt="" className="block size-full max-w-none" src={cover.logo} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 font-medium">
          <p className="font-display text-[16px] leading-normal text-[#1e201f]">{project.company}</p>
          <p className="font-['Manrope',_'DM_Sans',_sans-serif] text-[14px] leading-normal text-[#1e201f]/70">
            {project.title}
          </p>
        </div>
      </div>
      )}

      {cover.kind === 'screen' ? (
        // Desktop screenshot in its 2880×1580 frame, centred in the card, top-aligned crop
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <div className="relative aspect-[2880/1580] max-h-full w-full max-w-full overflow-hidden rounded-[8px] shadow-[0px_8px_30px_0px_#00000012]">
          {cover.video ? (
            // Showreel of the real screens: silent, looping, and paused on its first frame for reduced motion
            <video
              src={cover.video}
              aria-label={project.imageAlt}
              muted
              loop
              playsInline
              autoPlay={!prefersReducedMotion()}
              preload="auto"
              className="pointer-events-none absolute inset-0 size-full max-w-none rounded-[8px] object-cover object-top"
            />
          ) : (
            <img
              src={cover.image}
              alt={project.imageAlt}
              draggable={false}
              className="pointer-events-none absolute inset-0 size-full max-w-none rounded-[8px] object-cover object-top"
            />
          )}
        </div>
        </div>
      ) : (
        // Phone screen centred in the remaining space (186×382 in a 471px-tall area at full size)
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <div className="relative aspect-[186/382] h-[81%] overflow-hidden rounded-[16px] shadow-[0px_4px_36px_6px_#0000001a]">
            <img
              src={cover.image}
              alt={project.imageAlt}
              draggable={false}
              className="pointer-events-none absolute left-[-44.71%] top-[-8.38%] h-[116.49%] w-[188.88%] max-w-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
