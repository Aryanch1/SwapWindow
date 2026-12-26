import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GiftCard, GlassCard, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { coachMessage } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { planOrder } from '@/lib/swap';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, type CoachKind, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const { gifts, recordHistory } = useApp();
  const ordered = useMemo(() => planOrder(gifts), [gifts]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [kind, setKind] = useState<CoachKind>('exchange');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const selected = ordered.find((a) => a.gift.id === selectedId)?.gift ?? ordered[0]?.gift ?? null;

  const draft = async () => {
    if (!selected || busy) return;
    setBusy(true); setResult(null);
    try {
      const out = await coachMessage(kind, selected, note);
      setResult(out);
      recordHistory('Coach draft for ' + selected.item, 'coach', out.message);
    } finally { setBusy(false); }
  };

  return (
    <Screen eyebrow="SWAPWINDOW · COACH" title="Exchange coach" sub="A polite, plain words message for the store counter or chat, drafted from the gift details and its deadline.">
      <GlassCard>
        <SectionTitle>For which gift?</SectionTitle>
        {ordered.length === 0 ? <Text style={styles.body}>Add a gift first, then come back for a draft.</Text> : (
          <View style={styles.chipRow}>
            {ordered.map((a) => (
              <Chip key={a.gift.id} label={a.gift.item.replace(/^Demo:\s*/i, '')} selected={selected?.id === a.gift.id}
                onPress={() => { setSelectedId(a.gift.id); setResult(null); }} />
            ))}
          </View>
        )}
        <SectionTitle>What kind of message?</SectionTitle>
        <View style={styles.chipRow}>
          {COACH_KINDS.map((k) => (
            <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
          ))}
        </View>
        <Field label="Anything to add? (optional)" placeholder="Hoping for the medium in navy" value={note} onChangeText={setNote} />
        {busy ? (
          <View style={styles.skeleton}>
            <BouncingDots />
            <Text style={styles.body}>Drafting your message…</Text>
            <View style={[styles.skelLine, { width: '92%' }]} />
            <View style={[styles.skelLine, { width: '78%' }]} />
            <View style={[styles.skelLine, { width: '60%' }]} />
          </View>
        ) : (
          <PrimaryButton label="Draft my message" onPress={() => void draft()} disabled={!selected} />
        )}
      </GlassCard>
      {result ? (
        <Rise index={1}>
          <GiftCard>
            <Badge label={result.source === 'live' ? 'LIVE COACH' : 'DEMO COACH'} tone={result.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.message}>{result.message}</Text>
            {result.tips.map((tip) => <Text key={tip} style={styles.body}>· {tip}</Text>)}
          </GiftCard>
        </Rise>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  message: { ...type.body, color: palette.ink, fontSize: 16, lineHeight: 24 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skeleton: { gap: 10, paddingVertical: 8 },
  skelLine: { height: 14, borderRadius: 7, backgroundColor: palette.plumSoft },
});
