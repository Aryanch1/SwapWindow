import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GiftCard, GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { useApp } from '@/lib/store';
import { planOrder } from '@/lib/swap';
import { palette, type } from '@/lib/theme';
import { dateLabel, OUTCOME_LABEL, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { gifts, history, deleteGift, clearHistory } = useApp();
  const ordered = useMemo(() => planOrder(gifts), [gifts]);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reuse = (title: string, detail: string | null) => {
    const gift = gifts.find((g) => g.id === detail);
    if (gift) {
      setHighlight(gift.id);
      setNotice('Highlighted below: ' + gift.item + ' at ' + gift.store + '.');
    } else {
      setNotice(title + (detail ? ': ' + detail : ''));
    }
  };

  return (
    <Screen eyebrow="SWAPWINDOW · HISTORY" title="History" sub="Selections start fresh every visit. Your saved gifts and coach drafts stay here for one tap reuse.">
      {notice ? <GlassCard><Text style={styles.notice}>{notice}</Text></GlassCard> : null}
      <SectionTitle>All gifts</SectionTitle>
      {ordered.length === 0 ? (
        <Text style={styles.body}>No gifts yet. Add one from the Windows tab and it will appear here with its deadline.</Text>
      ) : ordered.map((a, i) => (
        <Rise key={a.gift.id} index={i}>
          <GiftCard style={highlight === a.gift.id ? styles.highlight : undefined}>
            <Text style={type.subtitle}>{a.gift.item}</Text>
            <Text style={styles.body}>{a.gift.store} · {OUTCOME_LABEL[a.gift.outcome]} · last day {a.deadline ?? 'check date'}{a.gift.done ? ' · sorted' : ''}</Text>
            <BandPill band={a.band} score={a.score} />
            <View style={styles.row}>
              <GhostButton label="Open plan" onPress={() => router.replace('/plan')} />
              <GhostButton label="Remove" onPress={() => deleteGift(a.gift.id)} />
            </View>
          </GiftCard>
        </Rise>
      ))}
      <SectionTitle>Past actions</SectionTitle>
      {history.length === 0 ? (
        <Text style={styles.body}>Nothing yet. Added gifts and coach drafts will appear here.</Text>
      ) : history.map((h) => (
        <Pressable key={h.id} accessibilityRole="button" onPress={() => reuse(h.title, h.detail)} style={styles.histRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.histTitle}>{h.title}</Text>
            <Text style={styles.body}>{dateLabel(h.at)} · {timeLabel(h.at)} · tap to reuse</Text>
          </View>
          <Text style={styles.reuse}>Reuse</Text>
        </Pressable>
      ))}
      {history.length > 0 ? <GhostButton label="Clear history" onPress={() => { clearHistory(); setNotice('History cleared.'); }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  notice: { ...type.bodyStrong, color: palette.ok },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  highlight: { borderColor: palette.coral, borderWidth: 3 },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, backgroundColor: palette.surface, borderRadius: 20, borderWidth: 1.5, borderColor: palette.line, paddingHorizontal: 16, paddingVertical: 10 },
  histTitle: { ...type.bodyStrong, color: palette.ink },
  reuse: { ...type.bodyStrong, color: palette.coralDeep },
});
