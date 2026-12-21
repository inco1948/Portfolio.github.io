export interface CaseStudyStep {
  label: string;
  heading: string;
  summary: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  company: string;
  title: string;
  year: string;
  role: string;
  scope: string;
  image: string;
  imageAlt: string;
  /** Live project cover shown in the Work stack (matches the Figma "Project" frame) */
  cover: ProjectCover;
  accentBg: string;
  cardNote: string;
  impactHeadline: string;
  steps: {
    problemSpace: CaseStudyStep;
    research: CaseStudyStep;
    exploringSolutions: CaseStudyStep;
    solution: CaseStudyStep;
    impact: CaseStudyStep;
  };
}

export interface ProjectCover {
  logo: string;
  /** 'screen' = desktop screenshot filling the width; 'phone' = a phone screen centred in the card */
  kind: 'screen' | 'phone';
  image: string;
  /** Inner padding of the cover card, in px */
  padding: number;
  /** Soft radial tint painted over the #F3F3F3 card */
  tint: string;
  /** Optional CSS background painted on the card instead of the plain off-white surface */
  background?: string;
  /** Optional looping showreel that plays in place of the screenshot ('screen' covers only) */
  video?: string;
}

// Light sage mesh, from the Flare app's own green lightened almost to white
const SAGE_MESH = [
  'radial-gradient(at 18% 22%, #DCEFE6 0, transparent 55%)',
  'radial-gradient(at 82% 18%, #EEF6EE 0, transparent 50%)',
  'radial-gradient(at 75% 85%, #CFE6DB 0, transparent 55%)',
  'radial-gradient(at 15% 88%, #F2F7EF 0, transparent 50%)',
  '#F4F8F5',
].join(', ');

// Light periwinkle mesh in Bizzabo blue, same recipe as the sage one
const PERIWINKLE_MESH = [
  'radial-gradient(at 15% 20%, #DDE8FB 0, transparent 55%)',
  'radial-gradient(at 85% 15%, #EEF2FD 0, transparent 50%)',
  'radial-gradient(at 78% 88%, #D3E0FA 0, transparent 55%)',
  'radial-gradient(at 12% 90%, #F1F4FC 0, transparent 50%)',
  '#F4F6FB',
].join(', ');

// Soft blush mesh from the Flare Pro red, same recipe as the others
const BLUSH_MESH = [
  'radial-gradient(at 18% 20%, #FBE5E3 0, transparent 55%)',
  'radial-gradient(at 85% 15%, #F8EFEC 0, transparent 50%)',
  'radial-gradient(at 78% 88%, #F7DAD6 0, transparent 55%)',
  'radial-gradient(at 12% 90%, #F8F2F0 0, transparent 50%)',
  '#F9F5F4',
].join(', ');

const tint =(svg: string) => `url("data:image/svg+xml;utf8,${svg}")`;

// Tints copied from the Figma cover frames
const BLUE_TINT = tint(
  "<svg viewBox='0 0 870 564.96' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.20000000298023224'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(23.864 -22.473 37.634 36.619 370.71 320.79)'><stop stop-color='rgba(83,152,248,1)' offset='0.40707'/><stop stop-color='rgba(114,168,248,1)' offset='0.55531'/><stop stop-color='rgba(145,184,249,1)' offset='0.70354'/><stop stop-color='rgba(208,217,249,1)' offset='1'/></radialGradient></defs></svg>",
);
const WARM_TINT_STRONG = tint(
  "<svg viewBox='0 0 870 565' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.3400000035762787'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-30.583 -18.365 28.279 -49.262 482.5 282.5)'><stop stop-color='rgba(254,222,171,1)' offset='0.59615'/><stop stop-color='rgba(231,220,210,1)' offset='0.79808'/><stop stop-color='rgba(208,217,249,1)' offset='1'/></radialGradient></defs></svg>",
);
const WARM_TINT = tint(
  "<svg viewBox='0 0 870 559.54' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.20000000298023224'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-30.583 -18.188 28.279 -48.786 482.5 279.77)'><stop stop-color='rgba(254,222,171,1)' offset='0.59615'/><stop stop-color='rgba(231,220,210,1)' offset='0.79808'/><stop stop-color='rgba(208,217,249,1)' offset='1'/></radialGradient></defs></svg>",
);

export interface PrincipleItem {
  index: string;
  title: string;
  description: string;
}

export interface SkillItem {
  index: string;
  title: string;
  description: string;
}

export const PORTFOLIO_COPY = {
  brand: 'Dana M.',
  heroStatementLine1: 'Lead product designer,',
  heroStatementLine2: 'designing for humans [For now]',
  heroQuestion: 'What would you like to explore?',
  approachLabel: 'Mindset',
  email: 'hello@danam.design',
  linkedinUrl: 'https://www.linkedin.com',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'bizzabo-registration-builder',
    index: '01',
    company: 'Bizzabo',
    title: 'Registration builder',
    year: '2024',
    role: 'Lead Product Designer',
    scope: 'Flow Architecture · Component System · Shipped',
    image: 'assets/cards/bizzabo.png',
    imageAlt: 'Bizzabo Registration builder interface showing modular step picker and live preview',
    cover: { logo: 'assets/covers/bizzabo-logo.svg', kind: 'screen', image: 'assets/covers/bizzabo-screen.png', padding: 24, tint: BLUE_TINT, background: PERIWINKLE_MESH },
    accentBg: 'from-[#eef2fa] to-[#e6ecf8]',
    cardNote: 'Modular event registration flow designed to eliminate setup friction for organizers.',
    impactHeadline: 'Placeholder — Ready for final launch metrics',
    steps: {
      problemSpace: {
        label: 'Problem space',
        heading: 'Rigid registration setups slowed organizers down across multi-tier events',
        summary:
          'Event teams had to configure forms, ticket tiers, swag, meals, and legal terms across fragmented settings screens—often duplicating entire flows whenever a registration path changed.',
        highlights: [
          'Mapped the full organizer journey from blank event to published registration page.',
          'Identified where setup mistakes caused support escalations before ticket launch.',
        ],
      },
      research: {
        label: 'Research',
        heading: 'Shadowing event ops teams exposed mental-model mismatches',
        summary:
          'Partnered with product management and customer success to review recorded setup sessions, support tickets, and common branching workflows used by enterprise organizers.',
        highlights: [
          'Draft placeholder: add exact interview count and top 3 usability findings.',
          'Discovered organizers think in sequential steps rather than disconnected configuration tabs.',
        ],
      },
      exploringSolutions: {
        label: 'Exploring solutions',
        heading: 'Testing inline step insertion against modal builders',
        summary:
          'Used rapid interactive prototypes and AI-assisted layout iterations to evaluate drag-and-drop canvas editors, side-drawer pickers, and split-screen live previews.',
        highlights: [
          'Draft placeholder: compare early concepts and key trade-offs tested with customers.',
          'Validated that a contextual "Add step" drawer preserved spatial clarity alongside the live form.',
        ],
      },
      solution: {
        label: 'Solution',
        heading: 'A unified step-based builder with live preview',
        summary:
          'Consolidated content blocks—Form, Tickets, Swag, Meeting, Donation, Meal, and Poll—into a single side panel anchored directly to the real registrant experience.',
        highlights: [
          'Streamlined navigation rail showing Identification, Form, Terms & Conditions, and Confirmation.',
          'Built with shared design system tokens to close the gap between Figma prototypes and production.',
        ],
      },
      impact: {
        label: 'Impact',
        heading: 'Faster setup cycles with fewer pre-launch corrections',
        summary:
          'Draft placeholder for final post-launch telemetry once confirmed with product analytics and engineering.',
        highlights: [
          'Setup time reduction: [Add verified % and timeframe]',
          'Support tickets on registration config: [Add verified metric]',
        ],
      },
    },
  },
  {
    id: 'flare-consumer-documents',
    index: '02',
    company: 'Flare',
    title: 'Consumer app - Document collection redesign',
    year: '2024',
    role: 'Senior Product Designer',
    scope: 'Mobile Redesign · Funnel Optimization · Research',
    image: 'assets/cards/flare-consumer.png',
    imageAlt: 'Flare consumer mobile app showing prioritized Review and submit your documents flow',
    cover: { logo: 'assets/covers/flare-logo.svg', kind: 'phone', image: 'assets/covers/flare-consumer-phone.png', padding: 18, tint: WARM_TINT_STRONG, background: SAGE_MESH },
    accentBg: 'from-[#eaeef8] via-[#f7efe0] to-[#eaeef8]',
    cardNote: 'Turning an overwhelming legal upload checklist into a calm, prioritized mobile experience.',
    impactHeadline: 'Placeholder — Ready for final conversion metrics',
    steps: {
      problemSpace: {
        label: 'Problem space',
        heading: 'Applicants stalled mid-case when asked for sensitive documents',
        summary:
          'Legal cases depend on timely document collection, yet clients faced flat lists of jargon-heavy requirements with little clarity on what mattered first or whether uploads were accepted.',
        highlights: [
          'Pinpointed high drop-off between case kickoff and first verified file submission.',
          'Recognized emotional friction: applicants were often anxious and completing uploads on mobile.',
        ],
      },
      research: {
        label: 'Research',
        heading: 'Diagnosing abandonment across mobile sessions and team handoffs',
        summary:
          'Combined funnel drop-off review with feedback from legal ops coordinators who spent hours manually chasing missing IDs and proof-of-status records.',
        highlights: [
          'Draft placeholder: insert baseline completion rate and cohort timeframe.',
          'Found clear urgency cues ("High-priority") and file counts dramatically lowered hesitation.',
        ],
      },
      exploringSolutions: {
        label: 'Exploring solutions',
        heading: 'Prototyping progressive disclosure and calm visual hierarchy',
        summary:
          'Explored checklist cards, step-by-step wizards, and folder-grouped summaries—testing tone of voice so every screen explained why the team needed a file right now.',
        highlights: [
          'Draft placeholder: swap in tested variations and user preference takeaways.',
          'Simplified folder cards to show only the document label, current status, and next action.',
        ],
      },
      solution: {
        label: 'Solution',
        heading: 'A calm, priority-first document review flow',
        summary:
          'Grouped related uploads into scannable folder rows with unmistakable states (file count vs. "Upload now") and a clear high-priority cue directly below the headline.',
        highlights: [
          'Rewrote technical legal prompts into warm, human microcopy ("Your team needs them to move you forward.").',
          'Sized touch targets and visual rhythm for comfortable one-handed mobile use.',
        ],
      },
      impact: {
        label: 'Impact',
        heading: 'Higher on-time submissions and fewer manual follow-ups',
        summary:
          'Draft placeholder for final submission completion and turnaround time metrics.',
        highlights: [
          'First-week upload completion: [Add verified % change]',
          'Legal team follow-up messages per case: [Add verified metric]',
        ],
      },
    },
  },
  {
    id: 'flare-attorneys-platform',
    index: '03',
    company: 'Flare',
    title: 'Attorney’s platform',
    year: '2024',
    role: 'Lead Product Designer',
    scope: '0-to-1 Workspace · Design System · Production',
    image: 'assets/cards/flare-attorney.png',
    imageAlt: 'Flare Pro Attorney platform dashboard showing schedule, earnings, and new case opportunities',
    cover: { logo: 'assets/covers/flare-logo.svg', kind: 'screen', image: 'assets/covers/flare-attorney-screen.png', padding: 18, tint: WARM_TINT, background: BLUSH_MESH },
    accentBg: 'from-[#eef0f7] via-[#f7f0e2] to-[#edf0f8]',
    cardNote: 'Bringing daily schedule, incoming legal opportunities, and earnings clarity into one workspace.',
    impactHeadline: 'Placeholder — Ready for final adoption metrics',
    steps: {
      problemSpace: {
        label: 'Problem space',
        heading: 'Attorneys juggled fragmented tools to run daily cases and track revenue',
        summary:
          'Independent and small-firm attorneys had to switch constantly between calendars, email threads, referral trackers, and spreadsheets just to decide which new inquiries to accept.',
        highlights: [
          'Mapped daily attorney workflows across morning triage, consultations, and billing check-ins.',
          'Balanced two core business goals: faster opportunity response and predictable revenue visibility.',
        ],
      },
      research: {
        label: 'Research',
        heading: 'Understanding what attorneys need in the first 60 seconds of their day',
        summary:
          'Worked alongside operations leads and partner attorneys to prioritize real-time signals—missed calls, messages, today’s appearances, and expiring session invites.',
        highlights: [
          'Draft placeholder: add partner feedback quotes and key workflow findings.',
          'Validated that separating "Accept / Decline" opportunity triage from calendar schedule reduced missed leads.',
        ],
      },
      exploringSolutions: {
        label: 'Exploring solutions',
        heading: 'Balancing dense operational data with visual breathing room',
        summary:
          'Tested multiple dashboard structures—table-heavy inboxes, kanban boards, and a three-column day view—using quick prototypes to gather live feedback from stakeholders.',
        highlights: [
          'Draft placeholder: document layout iterations and navigation consolidation.',
          'Converged on a three-zone layout: agenda left, decisions center, business health right.',
        ],
      },
      solution: {
        label: 'Solution',
        heading: 'Flare Pro — a calm daily operating home for attorneys',
        summary:
          'Unified daily communication counters, weekly calendar navigation, expiring opportunity cards with quick Accept/Decline actions, and concise earnings, referral, and repeat metrics.',
        highlights: [
          'Established a clean, scalable component architecture ready for engineering handoff and future AI workflows.',
          'Designed clear hierarchy so urgent deadlines stand out without overwhelming the workspace.',
        ],
      },
      impact: {
        label: 'Impact',
        heading: 'Faster opportunity acceptance and clearer daily prioritization',
        summary:
          'Draft placeholder for final platform adoption and response-time metrics.',
        highlights: [
          'Average opportunity response time: [Add verified metric]',
          'Weekly active attorney retention: [Add verified metric]',
        ],
      },
    },
  },
];

export const PRINCIPLES: PrincipleItem[] = [
  {
    index: '01',
    title: 'Team work',
    description:
      'Good products rarely come from a solo handoff. I involve product managers, engineers, and domain experts early—sharing rough work openly so we solve the right problem together and move faster without friction.',
  },
  {
    index: '02',
    title: 'Understanding the business',
    description:
      'Design decisions live inside real company goals. Before drawing screens, I align on how the product grows, where bottlenecks hurt revenue or retention, and what trade-offs make sense right now.',
  },
  {
    index: '03',
    title: 'User-centric design',
    description:
      'Everything starts with how people actually think, feel, and work under real constraints. Grounding solutions in genuine user behavior creates clarity that serves both the human and the business.',
  },
];

export const SKILLS: SkillItem[] = [
  {
    index: '01',
    title: 'Strategic and holistic thinking',
    description:
      'Mapping the end-to-end user journey helps create a holistic solution that solves more than one problem at a time.',
  },
  {
    index: '02',
    title: 'AI tools',
    description:
      'Exploring and testing solutions quickly—turning ideas into interactive prototypes and validated directions in hours instead of weeks.',
  },
  {
    index: '03',
    title: 'Data-driven decisions',
    description:
      'Measuring the current state and defining clear success metrics so every shipped solution can be evaluated honestly.',
  },
  {
    index: '04',
    title: 'Shipping to production',
    description:
      'Creating and refining solutions close to code, minimizing any gap between design intent and what users actually experience.',
  },
  {
    index: '05',
    title: 'Design system',
    description:
      'Building and maintaining AI-ready design systems that keep interfaces coherent, accessible, and fast for teams to extend.',
  },
];
