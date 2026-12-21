import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function CaseStudyDrawer({
  project,
  onClose,
  onSelectProject,
}: CaseStudyDrawerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  const orderedSteps = [
    project.steps.problemSpace,
    project.steps.research,
    project.steps.exploringSolutions,
    project.steps.solution,
    project.steps.impact,
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 md:p-10"
    >
      {/* Dim backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#171717]/45 backdrop-blur-[3px] animate-backdrop-in"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex max-h-[94vh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-[26px] sm:rounded-[26px] bg-[#fafafa] text-[#171717] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.3)] animate-drawer-in">
        {/* Sticky modal header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-black/[0.08] bg-[#fafafa]/95 px-6 py-4 backdrop-blur-md md:px-10">
          <div className="flex items-center gap-2 text-[13px] text-[#525252] min-w-0">
            <span className="tabular-nums text-[#6b6b6b]">{project.index}</span>
            <span aria-hidden="true" className="text-black/25">
              ·
            </span>
            <span className="font-medium text-[#171717] truncate">{project.company}</span>
            <span aria-hidden="true" className="hidden sm:inline text-black/25">
              ·
            </span>
            <span className="hidden sm:inline truncate">{project.role}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.1] bg-white text-[#171717] transition-colors hover:bg-black/[0.05] shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable case study body */}
        <div className="overflow-y-auto px-6 py-8 md:px-10 md:py-10">
          {/* Intro headline */}
          <div className="max-w-2xl">
            <h2
              id="case-study-title"
              className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[#171717]"
            >
              {project.title}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-[#525252]">
              {project.cardNote}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#6b6b6b]">
              <span>{project.scope}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
            </div>
          </div>

          {/* Primary card preview */}
          <div className="mt-8 overflow-hidden rounded-[20px] border border-black/[0.06] bg-white">
            {imgFailed ? (
              <div
                className={`flex aspect-[1740/1130] w-full items-center justify-center bg-gradient-to-br ${project.accentBg} p-10 text-[18px] font-medium text-[#171717]`}
              >
                {project.company} — {project.title}
              </div>
            ) : (
              <img
                src={project.image}
                alt={project.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="aspect-[1740/1130] w-full object-cover"
              />
            )}
          </div>

          {/* 5 Structured Case Study Sections */}
          <div className="mt-12 divide-y divide-black/[0.08] border-t border-black/[0.08]">
            {orderedSteps.map((step, i) => (
              <article
                key={step.label}
                className="grid grid-cols-1 gap-4 py-9 md:grid-cols-[200px_1fr] md:gap-10"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[12px] text-[#6b6b6b] tabular-nums">
                    0{i + 1}
                  </span>
                  <h3 className="font-display text-[14px] font-semibold tracking-[-0.01em] text-[#171717]">
                    {step.label}
                  </h3>
                </div>

                <div>
                  <h4 className="font-display text-[20px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#171717]">
                    {step.heading}
                  </h4>
                  <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.65] text-[#525252]">
                    {step.summary}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {step.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-[#3a3a3a]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-[#171717]/40"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {/* Previous / Next Case Study Footer */}
          <div className="mt-6 flex flex-col gap-3 border-t border-black/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              className="group flex items-center gap-3 text-left text-[14px] text-[#525252] transition-colors hover:text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>
                <span className="block text-[12px] text-[#6b6b6b]">Previous</span>
                <span className="font-medium text-[#171717]">
                  {prevProject.company} — {prevProject.title}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="group flex items-center justify-end gap-3 text-right text-[14px] text-[#525252] transition-colors hover:text-[#171717] cursor-pointer"
            >
              <span>
                <span className="block text-[12px] text-[#6b6b6b]">Next project</span>
                <span className="font-medium text-[#171717]">
                  {nextProject.company} — {nextProject.title}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
