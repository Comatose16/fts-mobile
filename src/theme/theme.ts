export type ThemeMode = 'dark' | 'light';

export interface ThemeTokens {
  mode: ThemeMode;
  // Surfaces
  bg: string;
  surface: string;
  surfaceRaised: string;
  surfaceTranslucent: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  urgentBorder: string;
  tabBarBg: string;
  tabBarBorder: string;
  segmentTrackBg: string;
  sheetBackdrop: string;
  handleBar: string;
  sliderTrack: string;
  sliderThumb: string;
  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textFaint: string;
  chipText: string;
  // Accents & status
  accent: string;
  accentFill: string;
  accentInk: string;
  urgent: string;
  urgentFill: string;
  liveDot: string;
  pulseDot: string;
  // Badges
  happyHourBg: string;
  happyHourText: string;
  endingSoonBg: string;
  endingSoonText: string;
  standardBg: string;
  standardText: string;
  // Glow / rings
  ambientGlow: string;
  ringOuter: string;
  ringMid: string;
  ringInner: string;
  radiusFill: string;
  selectedPinBg: string;
  selectedPinInk: string;
}

export const darkTheme: ThemeTokens = {
  mode: 'dark',
  bg: '#0D0B0A',
  surface: '#17130F',
  surfaceRaised: '#221C17',
  surfaceTranslucent: 'rgba(23, 19, 15, 0.94)',
  border: '#2A241E',
  borderSubtle: '#241E19',
  borderStrong: '#322C26',
  urgentBorder: '#4A2118',
  tabBarBg: '#100D0B',
  tabBarBorder: '#211B16',
  segmentTrackBg: '#17130F',
  sheetBackdrop: 'rgba(6, 5, 4, 0.68)',
  handleBar: '#3A3129',
  sliderTrack: '#2A241E',
  sliderThumb: '#FDF8F1',
  textPrimary: '#FDF8F1',
  textSecondary: '#CFC4B7',
  textMuted: '#9A9086',
  textFaint: '#7D736A',
  chipText: '#E8DCCD',
  accent: '#F2A541',
  accentFill: '#F2A541',
  accentInk: '#1A1410',
  urgent: '#FF6A58',
  urgentFill: '#FF6A58',
  liveDot: '#4ADE80',
  pulseDot: '#FF4D3D',
  happyHourBg: 'rgba(242, 165, 65, 0.14)',
  happyHourText: '#F2A541',
  endingSoonBg: 'rgba(255, 106, 88, 0.16)',
  endingSoonText: '#FF6A58',
  standardBg: 'rgba(207, 196, 183, 0.13)',
  standardText: '#CFC4B7',
  ambientGlow: 'rgba(242, 165, 65, 0.14)',
  ringOuter: '#241E19',
  ringMid: '#2E2721',
  ringInner: '#3A3129',
  radiusFill: 'rgba(242, 165, 65, 0.06)',
  selectedPinBg: '#FDF8F1',
  selectedPinInk: '#1A1410',
};

export const lightTheme: ThemeTokens = {
  mode: 'light',
  bg: '#FBF6EE',
  surface: '#FFFFFF',
  surfaceRaised: '#F4ECE0',
  surfaceTranslucent: 'rgba(255, 253, 249, 0.94)',
  border: '#ECE2D3',
  borderSubtle: '#F0E7DA',
  borderStrong: '#E9DECD',
  urgentBorder: '#F0CDC3',
  tabBarBg: '#FFFDF9',
  tabBarBorder: '#ECE2D3',
  segmentTrackBg: '#F2E9DB',
  sheetBackdrop: 'rgba(23, 18, 15, 0.45)',
  handleBar: '#D5C6B1',
  sliderTrack: '#ECE2D3',
  sliderThumb: '#17120F',
  textPrimary: '#17120F',
  textSecondary: '#4A4038',
  textMuted: '#7A6E62',
  textFaint: '#9C9084',
  chipText: '#4A4038',
  accent: '#A85F0A',
  accentFill: '#F2A541',
  accentInk: '#1A1410',
  urgent: '#C0341F',
  urgentFill: '#FF6A58',
  liveDot: '#1A7F45',
  pulseDot: '#D93A26',
  happyHourBg: '#F9EBD5',
  happyHourText: '#8A5307',
  endingSoonBg: '#FBE4DE',
  endingSoonText: '#C0341F',
  standardBg: '#ECE2D3',
  standardText: '#5C5148',
  ambientGlow: 'rgba(242, 165, 65, 0.18)',
  ringOuter: '#ECE2D3',
  ringMid: '#E3D5C1',
  ringInner: '#D5C6B1',
  radiusFill: 'rgba(242, 165, 65, 0.09)',
  selectedPinBg: '#17120F',
  selectedPinInk: '#FDF8F1',
};

export const THEMES: Record<ThemeMode, ThemeTokens> = {
  dark: darkTheme,
  light: lightTheme,
};

export const FONTS = {
  display: 'Anton_400Regular',
  regular: 'PublicSans_400Regular',
  medium: 'PublicSans_500Medium',
  semibold: 'PublicSans_600SemiBold',
  bold: 'PublicSans_700Bold',
} as const;

export const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#14110e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7d736a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0d0b0a' }] },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#241f1a' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#2e2721' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#383028' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#0c0a09' }],
  },
];

export const LIGHT_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f7f1e6' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7a6e62' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#fbf6ee' }] },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#ece2d3' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#e6dfd4' }],
  },
];
