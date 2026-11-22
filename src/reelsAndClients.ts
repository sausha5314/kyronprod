export interface FeaturedReelItem {
  id: string;
  index: string;
  title: string;
  clientHandle: string;
  category: string;
  metric: string;
  duration: string;
  previewImg: string;
  videoPath: string;
  instagramUrl: string;
  caseIdx: number;
}

export type ClientCategory = 'all' | 'reels' | 'ads' | 'branding';

export interface ClientInstagramItem {
  id: string;
  brand: string;
  handle: string;
  instagramUrl: string;
  initials: string;
  avatarBg: string;
  industry: string;
  city: string;
  deliverables: string;
  highlight: string;
  quote: string;
  categories: Exclude<ClientCategory, 'all'>[];
}

export const FEATURED_REELS: FeaturedReelItem[] = [
  {
    id: 'reel-roadster',
    index: '01',
    title: 'Roadster Showroom Launch',
    clientHandle: '@kyron.productions',
    category: 'Launch Reel',
    metric: '184K plays · +3.4× leads',
    duration: '0:24',
    previewImg: '/src/assets/images/preview_roadster_3d_1795206033781.jpg',
    videoPath: 'designs/roadster-3d-car-landing.mp4',
    instagramUrl: 'https://instagram.com/kyron.productions',
    caseIdx: 0,
  },
  {
    id: 'reel-particle',
    index: '02',
    title: 'Particle Identity Motion',
    clientHandle: '@kyron.productions',
    category: 'Brand Film',
    metric: '112K plays · 51% hold',
    duration: '0:19',
    previewImg: '/src/assets/images/preview_particle_self_1795206003720.jpg',
    videoPath: 'aaaf/oraciteslArea.mp4',
    instagramUrl: 'https://instagram.com/kyron.productions',
    caseIdx: 2,
  },
  {
    id: 'reel-jellyfish',
    index: '03',
    title: 'Kinetic Ad Hook Sprint',
    clientHandle: '@kyron.productions',
    category: 'Paid Social',
    metric: '240K plays · -41% CPL',
    duration: '0:21',
    previewImg: '/src/assets/images/preview_robot_jellyfish_1795206002881.jpg',
    videoPath: 'aaaf/medusa-jellyfish-hero.mp4',
    instagramUrl: 'https://instagram.com/kyron.productions',
    caseIdx: 3,
  },
  {
    id: 'reel-space',
    index: '04',
    title: 'Flagship Hardware Drop',
    clientHandle: '@kyron.productions',
    category: 'Product Reel',
    metric: '156K plays · 4.1× ROAS',
    duration: '0:28',
    previewImg: '/src/assets/images/preview_space_voyage_1795206066174.jpg',
    videoPath: 'designs/space-voyage-video.mp4',
    instagramUrl: 'https://instagram.com/kyron.productions',
    caseIdx: 5,
  },
];

export const CLIENT_INSTAGRAM_ACCOUNTS: ClientInstagramItem[] = [
  {
    id: 'lumo',
    brand: 'Lumo',
    handle: '@lumo_thecafe',
    instagramUrl: 'https://www.instagram.com/lumo_thecafe?knvt=MXNoYXgyeWd0MTd6Nw==',
    initials: 'LU',
    avatarBg: '#4F46E5',
    industry: 'Specialty Cafe',
    city: 'Bhilai',
    deliverables: 'Reels & Tabletop Film · Local Reach',
    highlight: 'Weekly cafe reels',
    quote: 'Tabletop pour reels and evening ambience cuts gave our feed a crisp aesthetic that keeps Bhilai cafe lovers walking in all weekend.',
    categories: ['reels', 'branding'],
  },
  {
    id: 'cake-bosss',
    brand: 'Cake Bosss',
    handle: '@the_.cake_.bosss',
    instagramUrl: 'https://www.instagram.com/the_.cake_.bosss?knvt=MXBsaGIxeHUxcWtldA==',
    initials: 'CB',
    avatarBg: '#BE123C',
    industry: 'Artisan Bakery',
    city: 'Bhilai',
    deliverables: 'Custom Cake Reels · Festive Campaigns',
    highlight: 'Direct DM cake orders',
    quote: 'Close-up frosting transitions and birthday reveal edits turned passive Instagram views into daily custom cake orders on WhatsApp and DM.',
    categories: ['reels', 'ads'],
  },
  {
    id: 'parakh-jewellers',
    brand: 'Parakh Jewellers',
    handle: '@parakhjewellers_pj',
    instagramUrl: 'https://www.instagram.com/parakhjewellers_pj?hvrq=MW10eWZtbjR4azhpaQ==',
    initials: 'PJ',
    avatarBg: '#B45309',
    industry: 'Fine Jewellery',
    city: 'Bhilai',
    deliverables: 'Bridal Lookbook Films · Grid Identity',
    highlight: 'Bridal & festive drops',
    quote: 'Macro lighting and composed editorial pacing gave every bridal gold and diamond collection the polish our showroom customers expect.',
    categories: ['reels', 'branding'],
  },
  {
    id: 'poojara',
    brand: 'Poojara',
    handle: '@poojaratelecombhilai',
    instagramUrl: 'https://www.instagram.com/poojaratelecombhilai?lqvp=N3R5ZGsyb2xvenNw',
    initials: 'PT',
    avatarBg: '#0369A1',
    industry: 'Telecom & Electronics',
    city: 'Bhilai',
    deliverables: 'Launch Hooks · Hyperlocal Meta Ads',
    highlight: 'Store launch offers',
    quote: 'Fast-turnaround phone launch reels and geo-targeted store offers brought steady showroom enquiries every time a flagship handset dropped.',
    categories: ['ads', 'reels'],
  },
  {
    id: 'kwality',
    brand: 'Kwality',
    handle: '@kwalityvegrestaurant__icecream',
    instagramUrl: 'https://www.instagram.com/kwalityvegrestaurant__icecream?cnvx=MmpwaTBncWg4bTM0',
    initials: 'KW',
    avatarBg: '#047857',
    industry: 'Veg Restaurant & Ice Cream',
    city: 'Bhilai',
    deliverables: 'Menu Reels · Family Dining Stories',
    highlight: 'Full-menu storytelling',
    quote: 'From sizzling platters to late-night ice cream scoops, the weekly shoot calendar kept both our dining floor and dessert counter buzzing.',
    categories: ['reels', 'ads'],
  },
  {
    id: 'zoca',
    brand: 'Zoca',
    handle: '@zoca_diner_bhilai',
    instagramUrl: 'https://www.instagram.com/zoca_diner_bhilai?dmpr=MXV5NDdoYXowNW5pag==',
    initials: 'ZO',
    avatarBg: '#6D28D9',
    industry: 'Diner & Kitchen',
    city: 'Bhilai',
    deliverables: 'Kinetic Food Cuts · Social Management',
    highlight: 'High-retention diner reels',
    quote: 'Sharp sound design, quick kitchen rhythms, and consistent grid art direction made our diner instantly recognizable across local feeds.',
    categories: ['reels', 'branding'],
  },
  {
    id: 'hotel-ambition',
    brand: 'Hotel Ambition',
    handle: '@hotel.ambition',
    instagramUrl: 'https://www.instagram.com/hotel.ambition?gwpx=dDR4M3h4MnZ3NTN5',
    initials: 'HA',
    avatarBg: '#18181B',
    industry: 'Hospitality & Banquets',
    city: 'Bhilai',
    deliverables: 'Property Walkthroughs · Event Leads',
    highlight: 'Stay & banquet enquiries',
    quote: 'Architectural walkthrough reels and warm hospitality storytelling elevated how guests discover our rooms, dining, and banquet spaces.',
    categories: ['branding', 'ads'],
  },
  {
    id: 'kake-di-hatti',
    brand: 'Kake Di Hatti',
    handle: '@kakedihattibhilai',
    instagramUrl: 'https://www.instagram.com/kakedihattibhilai?lqvp=MXJreDY4emw1aWdjMg==',
    initials: 'KH',
    avatarBg: '#0F766E',
    industry: 'North Indian Dining',
    city: 'Bhilai',
    deliverables: 'Signature Dish Reels · Local Reach Ads',
    highlight: 'Signature naan & feast reels',
    quote: 'Appetite-first tandoor shots and punchy hooks showcased our signature dishes cleanly and drove packed tables through the festive season.',
    categories: ['reels', 'ads'],
  },
];

export function splitClientsIntoMarqueeRows(
  items: ClientInstagramItem[] = CLIENT_INSTAGRAM_ACCOUNTS,
): [ClientInstagramItem[], ClientInstagramItem[]] {
  const midpoint = Math.ceil(items.length / 2);
  return [items.slice(0, midpoint), items.slice(midpoint)];
}

export function extractInstagramHandle(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return segment ? `@${segment}` : '';
  } catch {
    return '';
  }
}

export function filterClientInstagramAccounts(
  category: ClientCategory,
  items: ClientInstagramItem[] = CLIENT_INSTAGRAM_ACCOUNTS,
): ClientInstagramItem[] {
  if (category === 'all') return items;
  return items.filter(item => item.categories.includes(category));
}

export function resolveSelectedClient(
  selectedId: string | null | undefined,
  items: ClientInstagramItem[] = CLIENT_INSTAGRAM_ACCOUNTS,
): ClientInstagramItem {
  if (selectedId) {
    const found = items.find(item => item.id === selectedId);
    if (found) return found;
  }
  return items[0] ?? CLIENT_INSTAGRAM_ACCOUNTS[0];
}

export function buildInstagramProfileUrl(handle: string): string {
  const clean = handle.trim().replace(/^@+/, '');
  return `https://www.instagram.com/${clean}`;
}
