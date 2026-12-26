import type { Band, Gift } from './types';

/**
 * SwapWindow deadline engine. Pure functions, no runtime imports, so
 * Node can type-strip and test this file directly. The Python backend
 * and the serverless coach mirror the same rules.
 * Deadline = purchase/gift date + chosen window (30/60/90 days).
 * Urgency 0 to 100: days-left base (overdue 80, <=3 days 70, <=7 55,
 * <=14 40, <=30 25, else 10), plus no receipt 10, opened 5, tags
 * removed 5. Keep or done gifts score 0. Bands: urgent 75+, high
 * 50+, medium 30+, low below 30.
 */
const DAY_MS = 86400000;

export function parseISODate(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(t);
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return null;
  return t;
}
export function toISODate(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}
export function todayISO(now: number = Date.now()): string {
  const d = new Date(now);
  return toISODate(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}
export function deadlineISO(g: Pick<Gift, 'dateISO' | 'windowDays'>): string | null {
  const start = parseISODate(g.dateISO);
  if (start === null) return null;
  return toISODate(start + g.windowDays * DAY_MS);
}
export function daysLeft(g: Pick<Gift, 'dateISO' | 'windowDays'>, now: number = Date.now()): number | null {
  const dl = deadlineISO(g);
  if (dl === null) return null;
  const today = parseISODate(todayISO(now));
  if (today === null) return null;
  return Math.round(((parseISODate(dl) as number) - today) / DAY_MS);
}
export function urgencyScore(g: Gift, now: number = Date.now()): number {
  if (g.done || g.outcome === 'keep') return 0;
  const left = daysLeft(g, now);
  if (left === null) return 0;
  const base = left < 0 ? 80 : left <= 3 ? 70 : left <= 7 ? 55 : left <= 14 ? 40 : left <= 30 ? 25 : 10;
  const score = base + (g.receipt ? 0 : 10) + (g.opened ? 5 : 0) + (g.tagsOn ? 0 : 5);
  return Math.max(0, Math.min(100, score));
}
export function bandFor(score: number): Band {
  if (score >= 75) return 'urgent';
  if (score >= 50) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}
export interface Assessment {
  gift: Gift; score: number; band: Band; reasons: string[];
  deadline: string | null; left: number | null;
}
export function assess(g: Gift, now: number = Date.now()): Assessment {
  const score = urgencyScore(g, now);
  const left = daysLeft(g, now);
  const reasons: string[] = [];
  if (g.done) reasons.push('Already sorted');
  else if (g.outcome === 'keep') reasons.push('Keeping this one');
  else if (left !== null && left < 0) reasons.push('Window passed ' + Math.abs(left) + ' day' + (Math.abs(left) === 1 ? '' : 's') + ' ago, ask anyway');
  else if (left !== null) reasons.push(left + ' day' + (left === 1 ? '' : 's') + ' left in the ' + g.windowDays + ' day window');
  if (!g.receipt && !g.done && g.outcome !== 'keep') reasons.push('No receipt, bring ID and payment card');
  if (g.opened && !g.done && g.outcome !== 'keep') reasons.push('Opened, bring all packaging and parts');
  if (!g.tagsOn && !g.done && g.outcome !== 'keep') reasons.push('Tags removed, keep any tag pieces');
  return { gift: g, score, band: bandFor(score), reasons, deadline: deadlineISO(g), left };
}
/** Per-item bring list for the store trip. */
export function checklistFor(g: Gift): { id: string; label: string; detail: string }[] {
  const items = [
    { id: 'item', label: 'The item itself', detail: 'Bring ' + g.item + ' complete with every part, cable and accessory that came in the box.' },
  ];
  items.push(g.receipt
    ? { id: 'receipt', label: 'Receipt or gift receipt', detail: 'The paper or email receipt makes the ' + g.outcome + ' fastest and protects the full value.' }
    : { id: 'receipt', label: 'No receipt: bring ID', detail: 'Without a receipt many stores ask for photo ID and offer store credit at the lowest recent price.' });
  items.push(g.tagsOn
    ? { id: 'tags', label: 'Tags still on: keep them on', detail: 'Leave tags attached until the store finishes the ' + g.outcome + '.' }
    : { id: 'tags', label: 'Tags removed: bring tag pieces', detail: 'Bring any cut tags or stickers so staff can find the item code.' });
  items.push(g.opened
    ? { id: 'packaging', label: 'Opened: bring all packaging', detail: 'Box, inserts and manuals help the store resell or restock the item.' }
    : { id: 'packaging', label: 'Unopened: keep it sealed', detail: 'A sealed item is the easiest ' + g.outcome + ' there is. Do not open it now.' });
  items.push({ id: 'payment', label: 'Original payment card if you have it', detail: 'Refunds usually go back to the original payment method. For a gift, store credit is normal.' });
  return items;
}
export interface Summary { total: number; urgent: number; dueThisWeek: number; done: number; keeping: number; }
export function summarize(gifts: Gift[], now: number = Date.now()): Summary {
  const active = gifts.filter((g) => !g.done && g.outcome !== 'keep');
  return {
    total: gifts.length,
    urgent: active.filter((g) => bandFor(urgencyScore(g, now)) === 'urgent').length,
    dueThisWeek: active.filter((g) => { const l = daysLeft(g, now); return l !== null && l <= 7; }).length,
    done: gifts.filter((g) => g.done).length,
    keeping: gifts.filter((g) => g.outcome === 'keep' && !g.done).length,
  };
}
/** Action plan order: active by days left (then urgency), keeping, done last. */
export function planOrder(gifts: Gift[], now: number = Date.now()): Assessment[] {
  const rank = (g: Gift) => (g.done ? 2 : g.outcome === 'keep' ? 1 : 0);
  return gifts.map((g) => assess(g, now)).sort((a, b) =>
    rank(a.gift) - rank(b.gift)
    || (a.left ?? 9999) - (b.left ?? 9999)
    || b.score - a.score);
}
export function validateGift(input: { item: string; store: string; dateISO: string; windowDays: number }): string | null {
  if (!input.item.trim()) return 'Add the gift item first, for example "wool sweater".';
  if (!input.store.trim()) return 'Add the store so the plan can group your trip.';
  if (parseISODate(input.dateISO) === null) return 'Use a real date like 2026-12-25 for the purchase or gift date.';
  if (![30, 60, 90].includes(input.windowDays)) return 'Pick a 30, 60 or 90 day return window.';
  return null;
}
