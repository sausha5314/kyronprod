import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDIO_FAQS,
  toggleFaqItem,
  resolveFaqKeyboardNav,
} from '../src/data/faqAccordion';

test('STUDIO_FAQS includes required studio collaboration and shoot day questions', () => {
  assert.ok(STUDIO_FAQS.length >= 5);
  const questions = STUDIO_FAQS.map(f => f.question.toLowerCase());
  assert.ok(questions.some(q => q.includes('remote collaboration')));
  assert.ok(questions.some(q => q.includes('typical shoot day')));
  for (const item of STUDIO_FAQS) {
    assert.ok(item.id.length > 0);
    assert.ok(item.answer.length > 40);
  }
});

test('toggleFaqItem opens closed item, switches between items, and collapses active item', () => {
  assert.equal(toggleFaqItem(null, 'remote-collaboration'), 'remote-collaboration');
  assert.equal(toggleFaqItem('remote-collaboration', 'typical-shoot-day'), 'typical-shoot-day');
  assert.equal(toggleFaqItem('typical-shoot-day', 'typical-shoot-day'), null);
});

test('resolveFaqKeyboardNav wraps ArrowUp/ArrowDown and handles Home/End cleanly', () => {
  assert.equal(resolveFaqKeyboardNav(0, 'ArrowDown', 6), 1);
  assert.equal(resolveFaqKeyboardNav(5, 'ArrowDown', 6), 0);
  assert.equal(resolveFaqKeyboardNav(0, 'ArrowUp', 6), 5);
  assert.equal(resolveFaqKeyboardNav(3, 'Home', 6), 0);
  assert.equal(resolveFaqKeyboardNav(1, 'End', 6), 5);
  assert.equal(resolveFaqKeyboardNav(2, 'Tab', 6), null);
});
