import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FREE_BRAND_AUDIT_COPY,
  normalizeInstagramHandle,
  validateBrandAudit,
} from '../src/lib/utils/brandAudit';

describe('brandAudit', () => {
  it('preserves the exact client-requested Free Brand Audit copy and CTA label', () => {
    assert.equal(FREE_BRAND_AUDIT_COPY.title, 'Free Brand Audit');
    assert.equal(
      FREE_BRAND_AUDIT_COPY.description,
      'Send us your page. You get honest feedback on content, profile and competition — no pitch attached.',
    );
    assert.equal(FREE_BRAND_AUDIT_COPY.ctaLabel, 'Request audit');
  });

  it('normalizes bare handles, @handles, and full Instagram URLs cleanly', () => {
    assert.equal(normalizeInstagramHandle('kyron.productions'), '@kyron.productions');
    assert.equal(normalizeInstagramHandle('@veloce_motors'), '@veloce_motors');
    assert.equal(
      normalizeInstagramHandle('https://www.instagram.com/northstar.roasters/?hl=en'),
      '@northstar.roasters',
    );
  });

  it('rejects empty handles or invalid contacts and accepts valid handle + email/phone', () => {
    assert.equal(validateBrandAudit({ pageHandle: '', contact: 'a@b.com' }).valid, false);
    assert.equal(validateBrandAudit({ pageHandle: '@brand', contact: '12345' }).valid, false);

    const okEmail = validateBrandAudit({
      pageHandle: 'atelier.noir',
      contact: 'founder@ateliernoir.in',
    });
    assert.equal(okEmail.valid, true);
    assert.equal(okEmail.normalizedHandle, '@atelier.noir');

    const okPhone = validateBrandAudit({
      pageHandle: '@veloce.raipur',
      contact: '+91 98261 00412',
    });
    assert.equal(okPhone.valid, true);
    assert.equal(okPhone.normalizedHandle, '@veloce.raipur');
  });
});
