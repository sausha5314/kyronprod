import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURED_REELS,
  CLIENT_INSTAGRAM_ACCOUNTS,
  splitClientsIntoMarqueeRows,
  extractInstagramHandle,
  filterClientInstagramAccounts,
  resolveSelectedClient,
} from './reelsAndClients.ts';

describe('reelsAndClients', () => {
  it('defines four 9:16 vertical featured reels with valid local previews and Instagram links', () => {
    assert.equal(FEATURED_REELS.length, 4);
    for (const reel of FEATURED_REELS) {
      assert.ok(reel.previewImg.startsWith('/src/assets/images/'));
      assert.ok(reel.instagramUrl.startsWith('https://instagram.com/'));
      assert.ok(reel.metric.length > 4);
      assert.ok(reel.duration.includes(':'));
    }
  });

  it('contains all 8 real Bhilai client Instagram profiles verbatim with initial avatars and zero image paths', () => {
    assert.equal(CLIENT_INSTAGRAM_ACCOUNTS.length, 8);

    const expectedUrls = new Map<string, string>([
      ['Lumo', 'https://www.instagram.com/lumo_thecafe?knvt=MXNoYXgyeWd0MTd6Nw=='],
      ['Cake Bosss', 'https://www.instagram.com/the_.cake_.bosss?knvt=MXBsaGIxeHUxcWtldA=='],
      ['Parakh Jewellers', 'https://www.instagram.com/parakhjewellers_pj?hvrq=MW10eWZtbjR4azhpaQ=='],
      ['Poojara', 'https://www.instagram.com/poojaratelecombhilai?lqvp=N3R5ZGsyb2xvenNw'],
      ['Kwality', 'https://www.instagram.com/kwalityvegrestaurant__icecream?cnvx=MmpwaTBncWg4bTM0'],
      ['Zoca', 'https://www.instagram.com/zoca_diner_bhilai?dmpr=MXV5NDdoYXowNW5pag=='],
      ['Hotel Ambition', 'https://www.instagram.com/hotel.ambition?gwpx=dDR4M3h4MnZ3NTN5'],
      ['Kake Di Hatti', 'https://www.instagram.com/kakedihattibhilai?lqvp=MXJreDY4emw1aWdjMg=='],
    ]);

    const seenInitials = new Set<string>();
    for (const client of CLIENT_INSTAGRAM_ACCOUNTS) {
      assert.equal(client.instagramUrl, expectedUrls.get(client.brand));
      assert.equal(client.handle, extractInstagramHandle(client.instagramUrl));
      assert.match(client.initials, /^[A-Z]{2}$/);
      assert.match(client.avatarBg, /^#[0-9A-Fa-f]{6}$/);
      assert.ok(client.quote.length >= 60);
      assert.ok(client.deliverables.length >= 10);
      seenInitials.add(client.initials);
    }
    assert.equal(seenInitials.size, 8);
  });

  it('splits the 8 real clients evenly into two 4-card opposite-scrolling marquee rows', () => {
    const [rowOne, rowTwo] = splitClientsIntoMarqueeRows(CLIENT_INSTAGRAM_ACCOUNTS);
    assert.equal(rowOne.length, 4);
    assert.equal(rowTwo.length, 4);
    assert.deepEqual(
      rowOne.map(c => c.brand),
      ['Lumo', 'Cake Bosss', 'Parakh Jewellers', 'Poojara'],
    );
    assert.deepEqual(
      rowTwo.map(c => c.brand),
      ['Kwality', 'Zoca', 'Hotel Ambition', 'Kake Di Hatti'],
    );
  });

  it('preserves category filtering and safe client selection fallback', () => {
    assert.equal(filterClientInstagramAccounts('all').length, 8);
    const brandingOnly = filterClientInstagramAccounts('branding');
    assert.ok(brandingOnly.length >= 3 && brandingOnly.every(c => c.categories.includes('branding')));
    assert.equal(resolveSelectedClient('zoca', brandingOnly).id, 'zoca');
    assert.equal(resolveSelectedClient('poojara', brandingOnly).id, brandingOnly[0].id);
  });
});
