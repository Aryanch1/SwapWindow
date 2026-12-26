import { assess } from './swap';
import { BAND_LABEL, OUTCOME_LABEL, type CoachKind, type CoachResult, type Gift } from './types';

/** Labelled DEMO coach: plain-words templates over the deadline assessment. */
export function demoCoach(kind: CoachKind, gift: Gift, note: string): CoachResult {
  const a = assess(gift);
  const item = gift.item.replace(/^Demo:\s*/i, '').trim() || 'this gift';
  const left = a.left === null ? '' : a.left < 0
    ? ' I know the usual window may have just passed, so I wanted to ask while it is still close.'
    : ' I believe I am within the return window, with about ' + a.left + ' day' + (a.left === 1 ? '' : 's') + ' to spare.';
  let message: string;
  if (kind === 'return') {
    message = 'Hello, I hope you are having a good day. I received this ' + item + ' as a gift from ' + gift.store
      + ' and it is not quite right for me, so I would like to return it if that is possible.' + left
      + (gift.receipt ? ' I have the gift receipt with me. ' : ' I do not have the receipt, but I have photo ID with me. ')
      + 'Store credit would be perfectly fine. Thank you so much for your help.';
  } else if (kind === 'noreceipt') {
    message = 'Hello, I hope you are having a good day. This ' + item + ' was a gift from ' + gift.store
      + ' and I would love to exchange it for a different size or colour. I do not have the receipt, '
      + 'but the tags are ' + (gift.tagsOn ? 'still on' : 'with me') + ' and I have photo ID.' + left
      + ' I completely understand if store credit at the current price is the option. Thank you for checking.';
  } else {
    message = 'Hello, I hope you are having a good day. I received this ' + item + ' as a gift from ' + gift.store
      + ' and I would love to exchange it for a different size or colour if one is available.' + left
      + (gift.receipt ? ' I have the gift receipt with me. ' : ' I do not have the receipt, but I have photo ID with me. ')
      + 'Thank you so much for your help.';
  }
  if (note.trim()) message += ' ' + note.trim();
  return {
    message,
    tips: [
      'This ' + OUTCOME_LABEL[gift.outcome].toLowerCase() + ' scores ' + a.score + ' of 100 (' + BAND_LABEL[a.band] + '): ' + a.reasons.join(', ').toLowerCase() + '.',
      'Bring the item complete, the receipt if you have it, photo ID, and the original payment card if it was your purchase.',
      'Windows vary by store and holiday extensions are common. Check the store policy for the exact last day.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, gift: Gift): string {
  const q = question.toLowerCase();
  const a = assess(gift);
  if (q.includes('receipt')) {
    return gift.receipt
      ? 'You have the receipt, so this should be straightforward. Bring it plus the item complete with tags and packaging.'
      : 'Without a receipt, bring photo ID and expect store credit at the lowest recent price. Tags on the item help staff find the item code.';
  }
  if (q.includes('first') || q.includes('order') || q.includes('plan')) {
    return 'Work the Plan tab in order: fewest days left first, grouped by store so one trip clears several gifts.';
  }
  if (q.includes('deadline') || q.includes('when') || q.includes('urgent') || q.includes('score')) {
    return 'The ' + gift.item + ' window closes ' + (a.deadline ?? 'on the date shown') + ', urgency ' + a.score + ' of 100 (' + BAND_LABEL[a.band] + ').';
  }
  return 'For ' + gift.item + ' at ' + gift.store + ', urgency is ' + a.score + ' of 100 (' + BAND_LABEL[a.band] + '). '
    + 'Follow the per item checklist on the Plan tab and mark it sorted when done.';
}
