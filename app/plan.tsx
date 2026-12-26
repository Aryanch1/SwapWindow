import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, BandPill, GiftCard, GhostButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { useApp } from '@/lib/store';
import { checklistFor, planOrder } from '@/lib/swap';
import { font, palette, type, useResponsive } from '@/lib/theme';
import { OUTCOME_LABEL } from '@/lib/types';

export default function PlanScreen() {
  const { gifts, completeGift, reopenGift } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const ordered = useMemo(() => planOrder(gifts), [gifts]);
  const active = ordered.filter((a) => !a.gift.done && a.gift.outcome !== 'keep');
  const stores = useMemo(() => {
    const map = new Map<string, number>();
    active.forEach((a) => map.set(a.gift.store, (map.get(a.gift.store) ?? 0) + 1));
    return [...map.entries()];
  }, [active]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 700); };
  const toggle = (key: string) => setChecked((prev) => ({ ...prev, [key]: !prev[key] }));

  const cards = ordered.map((a, i) => (
    <Rise key={a.gift.id} index={i} style={r.twoPane ? styles.paneCard : undefined}>
      <GiftCard>
        <View style={styles.cardHead}>
          <View style={styles.stepBubble}><Text style={styles.stepText}>{i + 1}</Text></View>
          <Text style={[type.subtitle, { flex: 1 }]}>{a.gift.item}</Text>
          {a.gift.demo ? <Badge label="DEMO" /> : null}
        </View>
        <Text style={styles.body}>
          {OUTCOME_LABEL[a.gift.outcome]} at {a.gift.store} · last day {a.deadline ?? 'check date'}
          {a.left !== null && !a.gift.done && a.gift.outcome !== 'keep' ? ' · ' + (a.left < 0 ? Math.abs(a.left) + ' days over, ask anyway' : a.left + ' days left') : ''}
        </Text>
        <BandPill band={a.band} score={a.score} />
        <Text style={styles.label}>BRING LIST</Text>
        {checklistFor(a.gift).map((step) => {
          const key = a.gift.id + ':' + step.id;
          const done = !!checked[key];
          return (
            <Pressable key={step.id} accessibilityRole="checkbox" accessibilityState={{ checked: done }}
              onPress={() => toggle(key)} style={styles.checkRow}>
              <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={done ? palette.ok : palette.coralDeep} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.checkLabel, done ? styles.checkDone : null]}>{step.label}</Text>
                <Text style={styles.body}>{step.detail}</Text>
              </View>
            </Pressable>
          );
        })}
        {a.gift.done
          ? <GhostButton label="Reopen this gift" onPress={() => reopenGift(a.gift.id)} />
          : <GhostButton label="Mark sorted" onPress={() => completeGift(a.gift.id)} />}
      </GiftCard>
    </Rise>
  ));

  return (
    <Screen eyebrow="SWAPWINDOW · PLAN" title="Action plan" sub="What to return first, grouped by store, with a bring list for every item. Fewest days left goes first."
      refreshing={refreshing} onRefresh={refresh}>
      <Rise index={0}>
        <View style={styles.tripCard}>
          <Text style={styles.tripTitle}>One trip, sorted</Text>
          {stores.length === 0
            ? <Text style={styles.tripBody}>Nothing waiting. Log a gift on Windows and the plan builds itself.</Text>
            : stores.map(([store, count]) => (
              <Text key={store} style={styles.tripBody}>· {store}: {count} item{count === 1 ? '' : 's'} to bring</Text>
            ))}
        </View>
      </Rise>
      <SectionTitle>Return in this order</SectionTitle>
      {ordered.length === 0
        ? <Text style={styles.body}>No gifts yet. Add one on the Windows tab.</Text>
        : r.twoPane ? <View style={styles.grid}>{cards}</View> : cards}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  label: { ...type.label, color: palette.inkSoft, marginTop: 6 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  stepBubble: { width: 34, height: 34, borderRadius: 17, backgroundColor: palette.coral, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.display, fontSize: 16, color: '#FFFFFF' },
  checkRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', minHeight: 44, paddingVertical: 6 },
  checkLabel: { ...type.bodyStrong, color: palette.ink },
  checkDone: { textDecorationLine: 'line-through', color: palette.inkSoft },
  tripCard: { backgroundColor: palette.plum, borderRadius: 30, padding: 20, gap: 6 },
  tripTitle: { fontFamily: font.display, fontSize: 22, color: palette.cream },
  tripBody: { ...type.body, color: palette.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  paneCard: { flexBasis: '48%', flexGrow: 1 },
});
