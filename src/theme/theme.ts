import { useColorScheme } from 'react-native';

export const lightTheme = {
  isDark: false,
  background: '#ffffff',
  surface: '#f8fafc',
  card: '#ffffff',
  text: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  border: '#e5e7eb',
  inputBg: '#ffffff',
  primary: '#166534', // Vert foncé
  primaryActive: '#14532d',
  danger: '#991b1b', // Rouge foncé
  dangerActive: '#7f1d1d',
  bannerBg: '#fef3c7', // Jaune ambré
  bannerText: '#92400e',
  bannerBorder: '#fde68a',
  errorBg: '#fee2e2',
  errorText: '#b91c1c',
  tabBarBg: '#ffffff',
  tabBarBorder: '#e5e7eb',
  tabBarActive: '#166534',
  tabBarInactive: '#9ca3af',
};

export const darkTheme = {
  isDark: true,
  background: '#0f172a',
  surface: '#1e293b',
  card: '#1e293b',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  border: '#334155',
  inputBg: '#1e293b',
  primary: '#15803d',
  primaryActive: '#166534',
  danger: '#dc2626',
  dangerActive: '#b91c1c',
  bannerBg: '#451a03',
  bannerText: '#fde68a',
  bannerBorder: '#78350f',
  errorBg: '#450a0a',
  errorText: '#fca5a5',
  tabBarBg: '#0f172a',
  tabBarBorder: '#1e293b',
  tabBarActive: '#22c55e',
  tabBarInactive: '#64748b',
};

export type AppTheme = typeof lightTheme;

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkTheme : lightTheme;
}
