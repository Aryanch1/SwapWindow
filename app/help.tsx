import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['How is the deadline worked out?', 'Deadline equals the purchase or gift date plus the window you pick: 30, 60 or 90 days. Common windows are 30 days for many clothing and general stores, 60 for some home and department stores, and 90 for a few generous ones. Holiday extensions are common, so check the store policy or receipt for the exact last day.'],
  ['How is urgency scored?', 'Every active gift scores 0 to 100 from days left: overdue starts at 80, three days or fewer 70, a week 55, two weeks 40, a month 25, longer 10. No receipt adds 10, opened adds 5, tags removed adds 5. Scores of 75 or more are urgent. Work the Plan tab top to bottom.'],
  ['What should I bring?', 'The item complete with every part, the receipt or gift receipt if you have it, photo ID, all packaging if opened, any cut tags, and the original payment card if it was your purchase. Each gift on the Plan tab has its own bring list.'],
  ['No receipt. Is it hopeless?', 'Usually not. Many stores offer an exchange or store credit at the lowest recent price with photo ID, especially with tags on. The coach has a kind no receipt message ready to use.'],
  ['The window already passed. Now what?', 'Ask anyway, politely and soon. Stores often make holiday exceptions, and an exchange for the same item in another size is the easiest yes. SwapWindow keeps overdue gifts at the top of the plan for exactly this reason.'],
  ['Are the demo gifts real?', 'No. Three clearly labelled DEMO gifts show the ribbon, timeline and plan on first open. Clear them from the Windows or Settings screen whenever you like.'],
];

export default function HelpScreen() {
  return (
    <Screen eyebrow="SWAPWINDOW · HELP" title="Help and return basics" sub={DEMO_NOTE}>
      {FAQS.map(([q, a], i) => (
        <Rise key={q} index={i}>
          <GlassCard>
            <SectionTitle>{q}</SectionTitle>
            <Text style={styles.body}>{a}</Text>
          </GlassCard>
        </Rise>
      ))}
      <GlassCard>
        <SectionTitle>Please note</SectionTitle>
        <Text style={styles.body}>{DISCLAIMER}</Text>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
