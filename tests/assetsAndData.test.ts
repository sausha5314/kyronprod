import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HERO_WORK_ITEMS, CASE_STUDIES } from '../src/data/work';
import { TEAM_MEMBERS } from '../src/data/teamCrew';
import { FEATURED_REELS } from '../src/data/reelsAndClients';
import { SERVICE_MEDIA_MAP } from '../src/lib/animations/servicesStage';
import { PACKAGES } from '../src/data/packages';
import { SPHERE_POSTER_STILLS } from '../src/data/sphereGalleryData';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('migrated assets & data integrity', () => {
  it('ensures every referenced local image asset exists in public/images', () => {
    const paths: string[] = [
      ...HERO_WORK_ITEMS.map(w => w.preview).filter((p): p is string => Boolean(p)),
      ...TEAM_MEMBERS.map(m => m.photoUrl),
      ...FEATURED_REELS.map(r => r.previewImg),
      ...Object.values(SERVICE_MEDIA_MAP),
      ...SPHERE_POSTER_STILLS,
    ];

    for (const rel of paths) {
      assert.ok(rel.startsWith('/images/'), `expected /images/ path, got ${rel}`);
      const fullPath = path.join(PUBLIC_DIR, rel);
      assert.ok(fs.existsSync(fullPath), `missing image file: ${fullPath}`);
    }
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'favicon.ico')), 'public/favicon.ico exists');
  });

  it('preserves all 6 case studies and 3 growth package tiers', () => {
    assert.equal(CASE_STUDIES.length, 6);
    assert.deepEqual(Object.keys(PACKAGES), ['starter', 'growth', 'scale']);
  });
});
