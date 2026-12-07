import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry } from '../src/lib/utils/enquiry';

test('validateEnquiry rejects missing name/brand or invalid contact strings', () => {
  const missing = validateEnquiry({ name: '', contact: 'a@b.com', brand: 'Acme', plan: 'Growth', scopes: ['ADS'] });
  assert.equal(missing.ok, false);

  const badContact = validateEnquiry({ name: 'Aarav', contact: 'not-a-contact', brand: 'Acme', plan: 'Growth', scopes: [] });
  assert.equal(badContact.ok, false);
});

test('validateEnquiry accepts both valid email and 10+ digit phone contacts', () => {
  const emailRes = validateEnquiry({
    name: 'Aarav Patel',
    contact: 'aarav@northstar.in',
    brand: 'Northstar Roasters',
    plan: 'Growth (Most Booked)',
    scopes: ['ADS', 'CONTENT'],
  });
  assert.equal(emailRes.ok, true);
  if (emailRes.ok) {
    assert.ok(emailRes.message.includes('Northstar Roasters'));
    assert.ok(emailRes.message.includes('ADS, CONTENT'));
  }

  const phoneRes = validateEnquiry({
    name: 'Meera',
    contact: '+91 98261 44510',
    brand: 'Atelier Noir',
    plan: 'Scale',
    scopes: ['BRANDING'],
  });
  assert.equal(phoneRes.ok, true);
});
