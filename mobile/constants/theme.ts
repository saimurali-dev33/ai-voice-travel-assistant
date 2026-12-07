/** TripZen brand palette. */
export const palette = {
  navy950: '#050816',
  navy900: '#0B1020', // Midnight Navy
  navy800: '#131A33',
  navy700: '#1B2447',
  navy600: '#27325C',
  purple: '#8B5CF6', // Electric Purple
  lavender: '#C4B5FD', // Soft Lavender
  blue: '#38BDF8', // Neon Blue
  blueDeep: '#0284C7',
  white: '#F8FAFC', // Pure White
  slate: '#94A3B8', // Slate Grey
  ink: '#0B1020',
};

export interface Colors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textOnAccent: string;
  primary: string; // purple
  secondary: string; // blue
  danger: string;
  success: string;
  overlay: string;
  scheme: 'dark' | 'light';
}

export const darkColors: Colors = {
  background: palette.navy900,
  surface: palette.navy800,
  surfaceAlt: palette.navy700,
  border: 'rgba(255,255,255,0.09)',
  text: '#F8FAFC',
  textMuted: '#94A3B8', // 7.1:1 on navy900
  textOnAccent: '#FFFFFF',
  primary: palette.purple,
  secondary: palette.blue,
  danger: '#FF6B6B',
  success: '#4ADE80',
  overlay: 'rgba(7,14,28,0.72)',
  scheme: 'dark',
};

export const lightColors: Colors = {
  background: '#F6F5FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EDEAFB',
  border: 'rgba(11,16,32,0.10)',
  text: '#0B1020',
  textMuted: '#4F5B72', // 6.5:1 on background
  textOnAccent: '#FFFFFF',
  primary: '#6D28D9', // deep purple, 7:1 with white
  secondary: '#0369A1',
  danger: '#C62828',
  success: '#1B7F3B',
  overlay: 'rgba(11,20,38,0.5)',
  scheme: 'light',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
export const minTouch = 48;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
} as const;

export const type = {
  hero: { fontFamily: fonts.display, fontSize: 32, lineHeight: 40 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32 },
  heading: { fontFamily: fonts.bodySemi, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
} as const;
