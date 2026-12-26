import { useWindowDimensions } from 'react-native';
/**
 * SwapWindow design tokens.
 * Identity: "the deadline ribbon after the holidays". Deep plum
 * #3B1032 with coral #FF6B57 on warm cream, Archivo display type,
 * a calendar ribbon hero with deadline pins, a timeline list
 * sorted by days left, and top segmented tabs. Deliberately
 * unlike ShovelShare (deep pine and orange, Bricolage Grotesque,
 * street map board, bottom dock with raised centre action).
 */
export const palette = {
  deep: '#3B1032', deepDark: '#270A21', creamSoft: '#F7E8DC',
  ember: '#FF6B57', emberDeep: '#C73E2C', emberSoft: '#FFE3DC',
  amber: '#E9A13B', amberDeep: '#8A5A10', amberSoft: '#FBEED3',
  clay: '#7A2E5F', claySoft: '#F3E2EE',
  ground: '#FFF8F0', groundDeep: '#F7E8DC',
  surface: '#FFFFFF', surfaceSoft: '#FFF1E6',
  ink: '#2B0D24', inkSoft: '#6B4A5E', inkLight: '#A07E90',
  body: '#4A2A3F', muted: '#E8D2DE', line: 'rgba(59, 16, 50, 0.18)',
  ok: '#1E7A4C', okSoft: '#DDF0E4', warn: '#8A5A10', warnSoft: '#FBEED3',
  error: '#B3261E', errorSoft: '#FBE3E0', success: '#1E7A4C', successSoft: '#DDF0E4',
  glass: 'rgba(255, 255, 255, 0.86)', glassStrong: 'rgba(255, 255, 255, 0.97)',
  plum: '#3B1032', plumDark: '#270A21', plumSoft: '#F3E2EE',
  coral: '#FF6B57', coralDeep: '#C73E2C', coralSoft: '#FFE3DC',
  cream: '#FFF8F0', ribbon: '#E8A2C0',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 30, sheet: 38, pill: 999, input: 16 } as const;
export const font = { display: 'Archivo_800ExtraBold', displayHeavy: 'Archivo_800ExtraBold', bold: 'Archivo_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 41, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 56, letterSpacing: -0.4 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#3B1032', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#FF6B57', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#3B1032', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded (two pane), 1024 and 1440 desktop. Top segmented tabs at every size. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 4, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 4, twoPane: true, rail: false, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 4, twoPane: true, rail: false, display: type.displayWide };
}
