export type TeamSpecialty = 'all' | 'film' | 'growth';

export type TeamEnquiryScope = 'ADS' | 'CONTENT' | 'SEO' | 'BRANDING';

export interface TeamMember {
  id: string;
  firstName: string;
  name: string;
  role: string;
  playfulTitle: string;
  bio: string;
  setHabit: string;
  specialty: Exclude<TeamSpecialty, 'all'>;
  enquiryScope: TeamEnquiryScope;
  photoUrl: string;
  initials: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'aarav-verma',
    firstName: 'Aarav',
    name: 'Aarav Verma',
    role: 'Founder & Creative Director',
    playfulTitle: 'Chief Hook Whisperer',
    bio: 'Obsesses over the first 1.5 seconds of every reel until nobody can scroll past. Powered by filter coffee and tight timelines.',
    setHabit: 'Usually pacing behind A-cam',
    specialty: 'film',
    enquiryScope: 'BRANDING',
    photoUrl: '/src/assets/images/team_aarav_director_1795329145295.jpg',
    initials: 'AV',
  },
  {
    id: 'meera-nair',
    firstName: 'Meera',
    name: 'Meera Nair',
    role: 'Lead Cinematographer',
    playfulTitle: 'Keeper of the Softbox',
    bio: 'Can make a tabletop coffee pour look like an IMAX trailer. Firmly believes there is no such thing as too much bounce light.',
    setHabit: '24fps purist · Always chasing golden hour',
    specialty: 'film',
    enquiryScope: 'CONTENT',
    photoUrl: '/src/assets/images/team_meera_cinematographer_1795329146040.jpg',
    initials: 'MN',
  },
  {
    id: 'rohan-deshmukh',
    firstName: 'Rohan',
    name: 'Rohan Deshmukh',
    role: 'Performance & Growth Lead',
    playfulTitle: 'Spreadsheet DJ & CPA Alchemist',
    bio: 'Speaks fluent ROAS, thumb-stop rate, and Meta Ads Manager. Celebrates cutting your cost-per-lead like a last-ball six.',
    setHabit: 'Refreshes dashboards before breakfast',
    specialty: 'growth',
    enquiryScope: 'ADS',
    photoUrl: '/src/assets/images/team_rohan_strategist_1795329144001.jpg',
    initials: 'RD',
  },
  {
    id: 'ananya-sharma',
    firstName: 'Ananya',
    name: 'Ananya Sharma',
    role: 'Lead Editor & Motion Designer',
    playfulTitle: 'Timeline Ninja & Keyframe Addict',
    bio: 'Cuts 40 gigabytes of shoot-day chaos into 22-second thumb-stoppers. Never misses a beat drop — literally.',
    setHabit: 'Headphones on · 140 BPM cutting pace',
    specialty: 'film',
    enquiryScope: 'CONTENT',
    photoUrl: '/src/assets/images/team_ananya_editor_1795329145417.jpg',
    initials: 'AS',
  },
];

export function filterTeamMembers(
  specialty: TeamSpecialty,
  members: TeamMember[] = TEAM_MEMBERS,
): TeamMember[] {
  if (specialty === 'all') return members;
  return members.filter(member => member.specialty === specialty);
}

export function resolveActiveTeamMember(
  selectedId: string | null | undefined,
  filteredMembers: TeamMember[] = TEAM_MEMBERS,
): TeamMember {
  if (selectedId) {
    const match = filteredMembers.find(member => member.id === selectedId);
    if (match) return match;
  }
  return filteredMembers[0] ?? TEAM_MEMBERS[0];
}

export function formatCrewSlateIndex(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const safeIndex = Math.min(Math.max(0, index), safeTotal - 1);
  return `${String(safeIndex + 1).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}

export function formatTeamCreditLine(member: TeamMember): string {
  return `${member.playfulTitle} · ${member.setHabit}`;
}
