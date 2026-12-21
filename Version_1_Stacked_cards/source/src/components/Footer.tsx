import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PORTFOLIO_COPY } from '../data/portfolio';

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_COPY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: open mailto cleanly if clipboard permission is unavailable
      window.location.href = `mailto:${PORTFOLIO_COPY.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="w-full border-t border-black/[0.08] bg-[#f3f3f3] pt-24 pb-12"
    >
      <div className="mx-auto max-w-[1120px] px-6 md:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-[13px] font-medium text-[#6b6b6b]">Contact</p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[#171717]">
              Let’s build something clear and human together.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-black/[0.1] bg-white px-6 text-[14px] font-medium text-[#171717] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.22] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={2} />
                  <span>Copied email</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{PORTFOLIO_COPY.email}</span>
                </>
              )}
            </button>

            <a
              href={PORTFOLIO_COPY.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-1.5 rounded-full bg-[#171717] px-6 text-[14px] font-medium text-[#f3f3f3] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2a2a2a] whitespace-nowrap shrink-0"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </a>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-3 border-t border-black/[0.08] pt-6 text-[13px] text-[#6b6b6b] sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {PORTFOLIO_COPY.brand}</span>
          <span>Lead product designer, designing for humans [For now]</span>
        </div>
      </div>
    </footer>
  );
}
