import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * SwapWindow mark: a deep plum rounded tile with a coral gift box,
 * cream ribbon cross and a lid that lifts with fill 0..1, which
 * doubles as the pull to refresh motif (gift box lid lifting).
 */
export function GiftMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const lift = fill * 5;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.plum} />
      <Circle cx={14} cy={13} r={2.2} fill={palette.ribbon} opacity={0.9} />
      <Circle cx={51} cy={11} r={1.8} fill={palette.cream} opacity={0.85} />
      <Path d={'M26 ' + (24 - lift) + ' q-7 -9 -11 -4 q-3 5 8 6 M38 ' + (24 - lift) + ' q7 -9 11 -4 q3 5 -8 6'} stroke={palette.ribbon} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Rect x={18} y={24 - lift} width={28} height={6} rx={2} fill={palette.coral} />
      <Rect x={29} y={24 - lift} width={6} height={6} fill={palette.cream} />
      <Rect x={20} y={32} width={24} height={20} rx={3} fill={palette.coral} />
      <Rect x={29} y={32} width={6} height={20} fill={palette.cream} />
    </Svg>
  );
}
