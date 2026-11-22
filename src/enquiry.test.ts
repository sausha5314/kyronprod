import test from 'node:test';
import assert from 'node:assert/strict';

interface EnquiryInput {
  name: string;
  contact: string;
  brand: string;
  plan: string;
  scopes: string[];
}

function isValidContact(val: string): boolean {
  const s = val.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const digits = s.replace(/\D/g, '');
  return isEmail || digits.length >= 10;
}

function validateEnquiry(input: EnquiryInput): {ok: true; message: string} | {ok: false; error: string} {
  const name = input.name.trim();
  const contact = input.contact.trim();
  const brand = input.brand.trim();
  if (!name || !brand) {
    return {ok: false, error: 'Please enter your name and brand or company name.'};
  }
  if (!isValidContact(contact)) {
    return {ok: false, error: 'Please enter a valid email address or 10-digit phone number.'};
  }
  const scopeText = input.scopes.length ? ` · ${input.scopes.join(', ')}` : '';
  return {
    ok: true,
    message: `Thank you, ${name}. Your enquiry for ${brand} (${input.plan}${scopeText}) has been logged — our Bhilai & Raipur team will reply to ${contact} within 24 hours.`,
  };
}

test('validateEnquiry rejects missing name/brand or invalid contact strings', () => {
  const missing = validateEnquiry({name: '', contact: 'a@b.com', brand: 'Acme', plan: 'Growth', scopes: ['ADS']});
  assert.equal(missing.ok, false);

  const badContact = validateEnquiry({name: 'Aarav', contact: 'not-a-contact', brand: 'Acme', plan: 'Growth', scopes: []});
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
