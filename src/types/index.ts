export type EnquiryScope = 'ADS' | 'CONTENT' | 'SEO' | 'BRANDING';

export type DrawerTab = 'case' | 'growth' | 'studio' | 'brief';

export type PackageTierKey = 'starter' | 'growth' | 'scale';

export interface WorkItem {
  title: string;
  video: string;
  preview: string | null;
}

export interface CaseStudy {
  kicker: string;
  title: string;
  client: string;
  outcome: string;
  summary: string;
  deliverables: string[];
  scope: EnquiryScope[];
}

export interface GrowthPackage {
  tag: string;
  name: string;
  desc: string;
  reels: string;
  posts: string;
  stories: string;
  shoots: string;
  report: string;
  select: string;
}

export interface StudioStat {
  count: number;
  suffix: string;
  label: string;
  display: string;
}
