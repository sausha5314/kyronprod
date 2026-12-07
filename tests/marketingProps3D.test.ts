import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MARKETING_3D_MODELS,
  resolveMarketingPropForStage,
} from '../src/lib/three/marketingProps3D';

test('marketingProps3D', async t => {
  await t.test('maps every studio stage cleanly to its contextual 3D marketing prop', () => {
    assert.equal(resolveMarketingPropForStage('hero'), 'cinema');
    assert.equal(resolveMarketingPropForStage('grid'), 'cinema');
    assert.equal(resolveMarketingPropForStage('projects'), 'cinema');

    assert.equal(resolveMarketingPropForStage('about'), 'growth');
    assert.equal(resolveMarketingPropForStage('services'), 'growth');
    assert.equal(resolveMarketingPropForStage('testimonials'), 'growth');

    assert.equal(resolveMarketingPropForStage('team'), 'signal');
    assert.equal(resolveMarketingPropForStage('enquiry'), 'signal');
    assert.equal(resolveMarketingPropForStage('faq'), 'signal');

    assert.equal(resolveMarketingPropForStage('unknown-stage'), 'seo');
  });

  await t.test('defines 4 unique digital marketing 3D models with non-empty metrics and copy', () => {
    assert.equal(MARKETING_3D_MODELS.length, 4);
    const keys = new Set(MARKETING_3D_MODELS.map(m => m.key));
    assert.equal(keys.size, 4);

    for (const model of MARKETING_3D_MODELS) {
      assert.ok(model.label.length > 0);
      assert.ok(model.tag.length > 0);
      assert.ok(model.metric.length > 0);
      assert.ok(model.description.length > 15);
    }
  });
});
