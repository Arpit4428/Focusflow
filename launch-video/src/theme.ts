import { interpolate } from 'remotion';
import { loadFont as loadInstrumentSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';

const serifNormal = loadInstrumentSerif('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const serifItalic = loadInstrumentSerif('italic', {
  weights: ['400'],
  subsets: ['latin'],
});

const sansLoaded = loadPlusJakarta('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const FONTS = {
  serif: serifNormal.fontFamily || serifItalic.fontFamily || "'Instrument Serif', Georgia, serif",
  sans: sansLoaded.fontFamily || "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
};

// Native 4K UHD canvas dimensions
export const CANVAS_W = 3840;
export const CANVAS_H = 2160;
export const FPS = 30;

// 2x pixel scale factor from 1080p baseline so hairlines, radii, and type are native 4K crisp
export const S = 2;
export const u = (px: number) => px * S;

export interface VeyroTheme {
  mode: 'dark' | 'light';
  bg: string;
  bgSubtle: string;
  surface: string;
  surfaceHover: string;
  surfaceRaised: string;
  surfaceOverlay: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDim: string;
  textInverse: string;
  accent: string;
  accentInverse: string;
  accentOlive: string;
  accentOliveSoft: string;
  accentOliveText: string;
  accentAmber: string;
  accentAmberSubtle: string;
  accentCoral: string;
  accentCoralSubtle: string;
  accentCoralText: string;
  dotColor: string;
  shadowCard: string;
}

export const DARK_THEME: VeyroTheme = {
  mode: 'dark',
  bg: '#09090B',
  bgSubtle: '#121215',
  surface: '#121216',
  surfaceHover: '#18181D',
  surfaceRaised: '#1C1C22',
  surfaceOverlay: 'rgba(18, 18, 22, 0.88)',
  border: 'rgba(255, 255, 255, 0.09)',
  borderSubtle: 'rgba(255, 255, 255, 0.05)',
  borderStrong: 'rgba(255, 255, 255, 0.18)',
  textPrimary: '#F4F4F6',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  textDim: '#52525B',
  textInverse: '#09090B',
  accent: '#FFFFFF',
  accentInverse: '#09090B',
  accentOlive: '#44593E',
  accentOliveSoft: 'rgba(68, 89, 62, 0.25)',
  accentOliveText: '#A3B899',
  accentAmber: '#D4A843',
  accentAmberSubtle: 'rgba(212, 168, 67, 0.14)',
  accentCoral: '#E06C58',
  accentCoralSubtle: 'rgba(224, 108, 88, 0.14)',
  accentCoralText: '#FCA5A5',
  dotColor: 'rgba(255, 255, 255, 0.065)',
  shadowCard: '0 40px 100px rgba(0, 0, 0, 0.55)',
};

export const LIGHT_THEME: VeyroTheme = {
  mode: 'light',
  bg: '#F7F5F0',
  bgSubtle: '#EFECE4',
  surface: '#FFFFFF',
  surfaceHover: '#F8F7F3',
  surfaceRaised: '#EDE9DF',
  surfaceOverlay: 'rgba(255, 255, 255, 0.90)',
  border: 'rgba(0, 0, 0, 0.08)',
  borderSubtle: 'rgba(0, 0, 0, 0.045)',
  borderStrong: 'rgba(0, 0, 0, 0.18)',
  textPrimary: '#141413',
  textSecondary: '#575653',
  textMuted: '#8C8A84',
  textDim: '#A8A59E',
  textInverse: '#FFFFFF',
  accent: '#141413',
  accentInverse: '#FFFFFF',
  accentOlive: '#394B34',
  accentOliveSoft: 'rgba(57, 75, 52, 0.14)',
  accentOliveText: '#394B34',
  accentAmber: '#B88E28',
  accentAmberSubtle: 'rgba(184, 142, 40, 0.14)',
  accentCoral: '#C74D3B',
  accentCoralSubtle: 'rgba(199, 77, 59, 0.14)',
  accentCoralText: '#9E3828',
  dotColor: 'rgba(0, 0, 0, 0.055)',
  shadowCard: '0 32px 90px rgba(20, 20, 19, 0.08)',
};

export const RADII = {
  panel: u(14),
  btn: u(10),
  input: u(9),
  badge: u(6),
};

export function clampProgress(
  frame: number,
  start: number,
  end: number
): number {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function easeOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 4);
}

export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}
