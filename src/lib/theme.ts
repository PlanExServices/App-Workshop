import { Platform, ViewStyle } from 'react-native';

/** Playful palette — bold "sticker" style with chunky ink outlines.
 *  Gradient is deliberately dark so ALL white-on-background text passes
 *  WCAG AA (≥ 4.5:1); pinkDeep is for small text on white (≥ 5:1). */
export const C = {
  ink: '#241E4E',
  bgTop: '#4C3ED9',
  bgMid: '#6A2FC7',
  bgBot: '#8A28B0',
  yellow: '#FFD166',
  yellowSoft: '#FFF3D6',
  pink: '#FF5D8F',
  pinkDeep: '#C2255C',
  green: '#06D6A0',
  greenDark: '#065F46',
  orange: '#FF9E4F',
  blue: '#4CC9F0',
  purple: '#9B5DE5',
  card: '#FFFFFF',
  cream: '#FFF8EC',
  muted: '#5E5A7A',
  danger: '#EF476F',
  white: '#FFFFFF',
} as const;

export const chunky: ViewStyle = { borderWidth: 3, borderColor: C.ink };

export const chunkyShadow: ViewStyle = Platform.select<ViewStyle>({
  web: { boxShadow: '4px 4px 0px #241E4E' },
  default: {
    elevation: 6,
    shadowColor: '#241E4E',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
});

export const chunkyShadowSmall: ViewStyle = Platform.select<ViewStyle>({
  web: { boxShadow: '2px 2px 0px #241E4E' },
  default: {
    elevation: 3,
    shadowColor: '#241E4E',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
});

export const radius = { card: 24, btn: 20, pill: 999 } as const;
