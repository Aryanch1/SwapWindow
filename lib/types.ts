import Constants from 'expo-constants';

export type Outcome = 'return' | 'exchange' | 'keep';
export type Band = 'urgent' | 'high' | 'medium' | 'low';
export type WindowDays = 30 | 60 | 90;

export interface Gift {
  id: string;
  item: string;
  store: string;
  /** Purchase or gift date, ISO yyyy-mm-dd. */
  dateISO: string;
  windowDays: WindowDays;
  receipt: boolean;
  tagsOn: boolean;
  opened: boolean;
  outcome: Outcome;
  done: boolean;
  demo?: boolean;
  savedAt: number;
  completedAt: number | null;
}
export type GiftInput = Omit<Gift, 'id' | 'savedAt' | 'demo' | 'completedAt' | 'done'>;

export const BAND_LABEL: Record<Band, string> = {
  urgent: 'Urgent', high: 'Soon', medium: 'Coming up', low: 'Relaxed',
};
export const OUTCOME_LABEL: Record<Outcome, string> = {
  return: 'Return', exchange: 'Exchange', keep: 'Keep',
};
export const WINDOW_OPTIONS: WindowDays[] = [30, 60, 90];
export type HistoryKind = 'coach' | 'gift';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'exchange' | 'return' | 'noreceipt';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'exchange', label: 'Polite exchange request' },
  { id: 'return', label: 'Polite return request' },
  { id: 'noreceipt', label: 'No receipt, still kind' },
];
export const DISCLAIMER = 'SwapWindow is a planning aid only. Return windows vary by store, item and season, and holiday extensions are common, so always check the store policy or your receipt for the exact last day. Deadlines here use the window length you pick (30, 60 or 90 days) counted from the purchase or gift date you enter.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. Deadlines, urgency scores, the action plan, saved gifts and history work fully on device either way. Demo gifts are labelled DEMO and are not real purchases.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
