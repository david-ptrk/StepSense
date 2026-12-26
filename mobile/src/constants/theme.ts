/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#202124',
    background: '#F8F9FA',
    backgroundElement: '#FFFFFF', // cards
    backgroundSelected: '#E8EAED', // borders, pressed states
    textSecondary: '#5F6368',
    primary: '#1A73E8',
    primarySoft: '#D3E3FD',
    onPrimary: '#FFFFFF',
    success: '#1E8E3E',
    danger: '#D93025',
    track: '#E8EAED', // empty part of the ring and chart bars
  },
  dark: {
    text: '#E8EAED',
    background: '#202124',
    backgroundElement: '#2D2E31',
    backgroundSelected: '#3C4043',
    textSecondary: '#9AA0A6',
    primary: '#8AB4F8',
    primarySoft: '#2B3A55',
    onPrimary: '#202124',
    success: '#81C995',
    danger: '#F28B82',
    track: '#3C4043',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
