export interface FaqItem {
  id: string;
  num: string;
  question: string;
  answer: string;
  meta: string;
}

export const STUDIO_FAQS: readonly FaqItem[] = [
  {
    id: 'remote-collaboration',
    num: '01',
    question: 'How do you handle remote collaboration?',
    answer:
      'Brands outside Bhilai and Raipur ship products directly to our studio or share raw footage via a dedicated cloud workspace. We run weekly async review links with frame-accurate comments, live pre-shoot storyboarding calls, and shared Notion production calendars so you see every reel, ad hook, and static post before it goes live.',
    meta: 'WORKFLOW · ASYNC FRAME REVIEWS & SHARED CALENDARS',
  },
  {
    id: 'typical-shoot-day',
    num: '02',
    question: 'What does a typical shoot day involve?',
    answer:
      'Every shoot day starts from a locked shot list and script deck approved 72 hours prior. Our director, cinematographer, lighting tech, and producer arrive with cinema cameras, lighting, and audio gear to capture a full month of reels, founder talking-heads, product B-roll, and paid ad hook variations in a single focused 6-to-8-hour session.',
    meta: 'PRODUCTION · 1 LOCKED DAY = 4 WEEKS OF CAMPAIGN ASSETS',
  },
  {
    id: 'turnaround-cadence',
    num: '03',
    question: 'How fast do edits and campaign creatives go live?',
    answer:
      'First-cut reels and static designs land in your review queue within 4 business days of shoot wrap. Once approved, we schedule publishing across Instagram, YouTube Shorts, and LinkedIn and push winning vertical cutdowns straight into Meta and Google ad sets every week.',
    meta: 'TURNAROUND · FIRST CUTS IN 4 BUSINESS DAYS',
  },
  {
    id: 'raw-footage-ownership',
    num: '04',
    question: 'Do we own the finished edits and ad creatives?',
    answer:
      'Yes — 100% of final exported reels, static carousels, ad creatives, and brand assets belong to your company upon delivery, with full commercial usage rights across organic channels and paid media. Raw camera masters can also be archived or handed over on request.',
    meta: 'RIGHTS · FULL COMMERCIAL & PAID MEDIA OWNERSHIP',
  },
  {
    id: 'revisions-reporting',
    num: '05',
    question: 'How do revisions and monthly performance reporting work?',
    answer:
      'Every deliverable includes two structured revision rounds covering pacing, captions, color, and hooks. At the close of each month, you receive a concise PDF performance breakdown tracking watch-through rate, lead velocity, cost per lead, and next month’s creative priorities.',
    meta: 'TRANSPARENCY · 2 REVISION ROUNDS + MONTHLY PDF AUDIT',
  },
  {
    id: 'on-location-travel',
    num: '06',
    question: 'Can your crew travel on-location outside Bhilai & Raipur?',
    answer:
      'Our core production days cover Bhilai, Durg, and Raipur with zero travel surcharges. For launches, showrooms, or hospitality shoots across Chhattisgarh and pan-India, our crew travels with a compact cinema kit billed transparently at actuals.',
    meta: 'COVERAGE · CHHATTISGARH & PAN-INDIA ON-LOCATION CREW',
  },
];

/**
 * Single-open accordion state transition: clicking an open item collapses it;
 * clicking any closed item expands it and collapses the previously open item.
 */
export function toggleFaqItem(openId: string | null, targetId: string): string | null {
  if (!targetId) return openId;
  return openId === targetId ? null : targetId;
}

/**
 * Resolves WAI-ARIA accordion keyboard focus movement across trigger buttons.
 */
export function resolveFaqKeyboardNav(
  currentIndex: number,
  key: string,
  total: number,
): number | null {
  if (total <= 0 || currentIndex < 0 || currentIndex >= total) return null;
  switch (key) {
    case 'ArrowDown':
      return (currentIndex + 1) % total;
    case 'ArrowUp':
      return (currentIndex - 1 + total) % total;
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    default:
      return null;
  }
}
