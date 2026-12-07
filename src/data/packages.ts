import type { GrowthPackage, PackageTierKey, StudioStat } from '@/types';

export const PACKAGES: Record<PackageTierKey, GrowthPackage> = {
  starter: {
    tag: 'FOUNDATION · MONTHLY RETAINER',
    name: 'Starter Plan',
    desc: 'Consistent brand presence with monthly studio reels, crisp design posts, and reliable publishing cadence.',
    reels: '4 / month',
    posts: '6 / month',
    stories: '3× / week',
    shoots: '1 / bi-monthly',
    report: 'Monthly PDF',
    select: 'Starter',
  },
  growth: {
    tag: 'MOST BOOKED · MONTHLY RETAINER',
    name: 'Growth Retainer',
    desc: 'Built for ambitious brands scaling weekly Reels, paid hooks, and consistent feed authority.',
    reels: '8 / month',
    posts: '8 / month',
    stories: 'Included',
    shoots: '1 / month',
    report: 'Monthly PDF',
    select: 'Growth (Most Booked)',
  },
  scale: {
    tag: 'FULL IN-HOUSE · PERFORMANCE PARTNER',
    name: 'Scale Partner',
    desc: 'Dedicated high-volume shoot days, daily community handling, and weekly Meta/Google ad creative testing.',
    reels: '14 / month',
    posts: '12 / month',
    stories: 'Daily + DMs',
    shoots: '2 / month',
    report: 'Weekly + PDF',
    select: 'Scale',
  },
};

export const STUDIO_PROOF_STATS: StudioStat[] = [
  { count: 12, suffix: '+', label: 'BRANDS HANDLED', display: '12+' },
  { count: 60, suffix: '+', label: 'POSTS PUBLISHED', display: '60+' },
  { count: 7, suffix: '', label: 'INDUSTRIES SERVED', display: '7' },
  { count: 100, suffix: '%', label: 'IN-HOUSE PRODUCTION', display: '100%' },
];
