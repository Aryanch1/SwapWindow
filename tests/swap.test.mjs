// Node test for the SwapWindow deadline engine (lib/swap.ts).
// Run: node tests/swap.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import { bandFor, checklistFor, daysLeft, deadlineISO, planOrder, summarize, urgencyScore, validateGift } from '../lib/swap.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }

const NOW = new Date(2026, 11, 26, 12).getTime(); // 2026-12-26 local
const mk = (id, extra) => ({
  id, item: id, store: 'Store', dateISO: '2026-12-02', windowDays: 30,
  receipt: true, tagsOn: true, opened: false, outcome: 'exchange',
  done: false, savedAt: 0, completedAt: null, ...extra,
});

check('deadline is date plus window', () => {
  assert.equal(deadlineISO(mk('a')), '2027-01-01');
  assert.equal(deadlineISO(mk('a', { dateISO: '2026-12-25', windowDays: 90 })), '2027-03-25');
  assert.equal(deadlineISO(mk('a', { dateISO: 'not-a-date' })), null);
});
check('days left counts down to deadline', () => {
  assert.equal(daysLeft(mk('a'), NOW), 6);
  assert.equal(daysLeft(mk('a', { dateISO: '2026-11-01' }), NOW), -25);
});
check('urgency score bands and adders', () => {
  assert.equal(urgencyScore(mk('a'), NOW), 55);
  assert.equal(bandFor(55), 'high');
  assert.equal(urgencyScore(mk('a', { dateISO: '2026-11-01', receipt: false, opened: true, tagsOn: false }), NOW), 100);
  assert.equal(bandFor(100), 'urgent');
  assert.equal(urgencyScore(mk('a', { outcome: 'keep' }), NOW), 0);
  assert.equal(urgencyScore(mk('a', { done: true }), NOW), 0);
  assert.equal(bandFor(75), 'urgent'); assert.equal(bandFor(74), 'high');
  assert.equal(bandFor(50), 'high'); assert.equal(bandFor(30), 'medium'); assert.equal(bandFor(29), 'low');
});
check('plan order soonest first, keeping then done last', () => {
  const ordered = planOrder([
    mk('done1', { done: true }),
    mk('keep1', { outcome: 'keep' }),
    mk('later', { dateISO: '2026-12-24', windowDays: 90 }),
    mk('soon', {}),
  ], NOW);
  assert.deepEqual(ordered.map((a) => a.gift.id), ['soon', 'later', 'keep1', 'done1']);
});
check('checklist adapts to receipt, tags, opened', () => {
  const ids = checklistFor(mk('a', { receipt: false, tagsOn: false, opened: true })).map((s) => s.id);
  assert.deepEqual(ids, ['item', 'receipt', 'tags', 'packaging', 'payment']);
  assert.ok(checklistFor(mk('a', { receipt: false }))[1].label.includes('No receipt'));
  assert.ok(checklistFor(mk('a'))[1].label.includes('Receipt'));
});
check('summary counts', () => {
  const s = summarize([
    mk('a', { dateISO: '2026-11-01', receipt: false }),
    mk('b', { done: true }),
    mk('c', { outcome: 'keep' }),
    mk('d', { dateISO: '2026-12-24', windowDays: 90 }),
  ], NOW);
  assert.equal(s.total, 4); assert.equal(s.urgent, 1); assert.equal(s.dueThisWeek, 1);
  assert.equal(s.done, 1); assert.equal(s.keeping, 1);
});
check('validation', () => {
  assert.ok(validateGift({ item: '', store: 'S', dateISO: '2026-12-25', windowDays: 30 }));
  assert.ok(validateGift({ item: 'x', store: '', dateISO: '2026-12-25', windowDays: 30 }));
  assert.ok(validateGift({ item: 'x', store: 'S', dateISO: '2026-13-40', windowDays: 30 }));
  assert.ok(validateGift({ item: 'x', store: 'S', dateISO: '2026-12-25', windowDays: 45 }));
  assert.equal(validateGift({ item: 'x', store: 'S', dateISO: '2026-12-25', windowDays: 60 }), null);
});
console.log(passed + ' tests passed');
