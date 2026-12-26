import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, BandPill, Chip, Field, GiftCard, GlassCard, GhostButton, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { useApp } from '@/lib/store';
import { planOrder, summarize, todayISO, validateGift } from '@/lib/swap';
import { font, palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, OUTCOME_LABEL, WINDOW_OPTIONS, type Outcome, type WindowDays } from '@/lib/types';

export default function WindowsScreen() {
  const { gifts, addGift, deleteGift, completeGift, reopenGift, clearDemo, demoActive, recordHistory } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [item, setItem] = useState('');
  const [store, setStore] = useState('');
  const [dateISO, setDateISO] = useState(todayISO());
  const [windowDays, setWindowDays] = useState<WindowDays>(30);
  const [receipt, setReceipt] = useState(true);
  const [tagsOn, setTagsOn] = useState(true);
  const [opened, setOpened] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>('exchange');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);

  const ordered = useMemo(() => planOrder(gifts), [gifts]);
  const summary = useMemo(() => summarize(gifts), [gifts]);
  const active = ordered.filter((a) => !a.gift.done && a.gift.outcome !== 'keep');

  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 700); };
  const submit = () => {
    const problem = validateGift({ item, store, dateISO, windowDays });
    if (problem) { setError(problem); setNotice(null); return; }
    const gift = addGift({ item: item.trim(), store: store.trim(), dateISO: dateISO.trim(), windowDays, receipt, tagsOn, opened, outcome });
    recordHistory('Added gift: ' + gift.item + ' at ' + gift.store, 'gift', gift.id);
    setItem(''); setError(null);
    setHighlight(gift.id);
    setNotice('Added. ' + gift.item + ' is highlighted in the timeline below with its deadline.');
  };

  const form = (
    <GlassCard>
      <Text style={type.subtitle}>Log a gift</Text>
      <Field label="Item" placeholder="Wool sweater, wrong size" value={item} onChangeText={setItem} />
      <Field label="Store" placeholder="Where it came from" value={store} onChangeText={setStore} />
      <Field label="Purchase or gift date (yyyy-mm-dd)" placeholder="2026-12-25" value={dateISO} onChangeText={setDateISO} autoCapitalize="none" />
      <Text style={styles.label}>RETURN WINDOW</Text>
      <View style={styles.chipRow}>
        {WINDOW_OPTIONS.map((w) => (
          <Chip key={w} label={w + ' days'} selected={windowDays === w} onPress={() => setWindowDays(w)} />
        ))}
      </View>
      <View style={styles.chipRow}>
        <Chip label={receipt ? 'Receipt: yes' : 'Receipt: no'} icon="receipt-outline" selected={receipt} onPress={() => setReceipt(!receipt)} />
        <Chip label={tagsOn ? 'Tags on' : 'Tags off'} icon="pricetag-outline" selected={tagsOn} onPress={() => setTagsOn(!tagsOn)} />
        <Chip label={opened ? 'Opened' : 'Unopened'} icon="cube-outline" selected={opened} onPress={() => setOpened(!opened)} />
      </View>
      <Text style={styles.label}>DESIRED OUTCOME</Text>
      <View style={styles.chipRow}>
        {(Object.keys(OUTCOME_LABEL) as Outcome[]).map((o) => (
          <Chip key={o} label={OUTCOME_LABEL[o]} selected={outcome === o} onPress={() => setOutcome(o)} />
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <PrimaryButton label="Add gift and see deadline" onPress={submit} />
    </GlassCard>
  );

  const timeline = (
    <View style={{ gap: 14 }}>
      <SectionTitle>Deadline timeline</SectionTitle>
      {ordered.length === 0 ? (
        <GlassCard><Text style={styles.body}>No gifts yet. Log the first one and its return deadline, urgency score and bring list appear here.</Text></GlassCard>
      ) : ordered.map((a, i) => (
        <Rise key={a.gift.id} index={i}>
          <GiftCard style={highlight === a.gift.id ? styles.highlight : undefined}>
            <View style={styles.cardHead}>
              <Text style={[type.subtitle, { flex: 1 }]}>{a.gift.item}</Text>
              {a.gift.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{a.gift.store} · {OUTCOME_LABEL[a.gift.outcome]} · {a.gift.windowDays} day window from {a.gift.dateISO}</Text>
            <View style={styles.cardHead}>
              <Text style={styles.daysBig}>{a.gift.done ? 'Sorted' : a.gift.outcome === 'keep' ? 'Keeping' : a.left === null ? '—' : a.left < 0 ? Math.abs(a.left) + 'd over' : a.left + 'd left'}</Text>
              <BandPill band={a.band} score={a.score} />
            </View>
            <Text style={styles.body}>Last day: {a.deadline ?? 'check the date'} · {a.reasons.join(' · ')}</Text>
            <Text style={styles.body}>{a.gift.receipt ? 'Receipt yes' : 'No receipt'} · {a.gift.tagsOn ? 'tags on' : 'tags off'} · {a.gift.opened ? 'opened' : 'unopened'}</Text>
            <View style={styles.chipRow}>
              {a.gift.done
                ? <GhostButton label="Reopen" onPress={() => reopenGift(a.gift.id)} />
                : <GhostButton label="Mark sorted" onPress={() => { completeGift(a.gift.id); setNotice(a.gift.item + ' marked sorted. Nice work.'); }} />}
              <GhostButton label="Remove" onPress={() => deleteGift(a.gift.id)} />
            </View>
          </GiftCard>
        </Rise>
      ))}
      {demoActive ? <GhostButton label="Clear demo gifts" onPress={clearDemo} /> : null}
      <Text style={styles.note}>{DEMO_NOTE}</Text>
    </View>
  );

  return (
    <Screen eyebrow="SWAPWINDOW · WINDOWS" title="Return windows" sub="Every gift deadline on one ribbon, sorted by days left, so the post holiday rush never eats a refund."
      refreshing={refreshing} onRefresh={refresh}>
      <Rise index={0}>
        <View style={styles.ribbonCard}>
          <View style={styles.cardHead}>
            <Text style={styles.ribbonTitle}>Next 90 days</Text>
            <Text style={styles.ribbonSub}>{summary.dueThisWeek} due this week · {summary.urgent} urgent · {summary.done} sorted</Text>
          </View>
          <View style={styles.ribbonTrack}>
            {[0, 30, 60, 90].map((d) => (
              <View key={d} style={[styles.ribbonTick, { left: (d / 90) * 100 + '%' }]}>
                <Text style={styles.tickLabel}>{d === 0 ? 'today' : '+' + d + 'd'}</Text>
              </View>
            ))}
            {active.map((a) => {
              const pct = Math.max(0, Math.min(100, ((a.left ?? 90) / 90) * 100));
              return (
                <Pressable key={a.gift.id} accessibilityRole="button" accessibilityLabel={'Deadline pin for ' + a.gift.item}
                  onPress={() => setHighlight(a.gift.id)}
                  style={[styles.pin, { left: pct + '%' }]}>
                  <Ionicons name="gift" size={15} color="#FFFFFF" />
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.ribbonSub}>Tap a pin to highlight that gift in the timeline. Pins sit by days left, coral means act soon.</Text>
        </View>
      </Rise>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={{ flex: 1 }}>{form}</View>
          <View style={{ flex: 1.2 }}>{timeline}</View>
        </View>
      ) : (<>{form}{timeline}</>)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  note: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
  label: { ...type.label, color: palette.inkSoft, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  error: { ...type.bodyStrong, color: palette.error },
  notice: { ...type.bodyStrong, color: palette.ok },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  daysBig: { fontFamily: font.display, fontSize: 34, lineHeight: 38, color: palette.deep },
  highlight: { borderColor: palette.coral, borderWidth: 3 },
  twoPane: { flexDirection: 'row', gap: 18, alignItems: 'flex-start' },
  ribbonCard: { backgroundColor: palette.plum, borderRadius: 30, padding: 20, gap: 12 },
  ribbonTitle: { fontFamily: font.display, fontSize: 22, color: palette.cream, flex: 1 },
  ribbonSub: { ...type.caption, color: palette.muted, lineHeight: 17 },
  ribbonTrack: { height: 64, borderRadius: 999, backgroundColor: 'rgba(255,248,240,0.14)', borderWidth: 1, borderColor: 'rgba(255,248,240,0.35)', marginTop: 8 },
  ribbonTick: { position: 'absolute', top: 40, marginLeft: -14, width: 34, alignItems: 'center' },
  tickLabel: { fontSize: 10, fontWeight: '700', color: palette.muted },
  pin: { position: 'absolute', top: 8, marginLeft: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: palette.coral, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: palette.cream },
});
