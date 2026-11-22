import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEAM_MEMBERS,
  filterTeamMembers,
  resolveActiveTeamMember,
  formatCrewSlateIndex,
  formatTeamCreditLine,
} from './teamCrew.ts';

describe('teamCrew', () => {
  it('defines four studio crew members with local headshots, playful bios, and valid enquiry scopes', () => {
    assert.equal(TEAM_MEMBERS.length, 4);
    const validScopes = new Set(['ADS', 'CONTENT', 'SEO', 'BRANDING']);

    for (const member of TEAM_MEMBERS) {
      assert.ok(member.name.length >= 4);
      assert.ok(member.role.length >= 6);
      assert.ok(member.playfulTitle.length >= 6);
      assert.ok(member.bio.length >= 40 && member.bio.length <= 180);
      assert.ok(member.photoUrl.startsWith('/src/assets/images/team_'));
      assert.ok(validScopes.has(member.enquiryScope));
      assert.ok(formatTeamCreditLine(member).includes(' · '));
    }
  });

  it('filters crew members cleanly by specialty group', () => {
    assert.equal(filterTeamMembers('all').length, 4);
    const filmCrew = filterTeamMembers('film');
    const growthCrew = filterTeamMembers('growth');

    assert.equal(filmCrew.length, 3);
    assert.equal(growthCrew.length, 1);
    assert.equal(growthCrew[0].firstName, 'Rohan');
    assert.ok(filmCrew.every(m => m.specialty === 'film'));
  });

  it('resolves the active spotlight member safely when filtering and formats film-slate indices', () => {
    const filmCrew = filterTeamMembers('film');
    const growthCrew = filterTeamMembers('growth');

    assert.equal(resolveActiveTeamMember('meera-nair', filmCrew).id, 'meera-nair');
    assert.equal(resolveActiveTeamMember('rohan-deshmukh', filmCrew).id, 'aarav-verma');
    assert.equal(resolveActiveTeamMember('aarav-verma', growthCrew).id, 'rohan-deshmukh');

    assert.equal(formatCrewSlateIndex(0, 4), '01 / 04');
    assert.equal(formatCrewSlateIndex(2, 4), '03 / 04');
    assert.equal(formatCrewSlateIndex(99, 3), '03 / 03');
  });
});
