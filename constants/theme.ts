import { Platform } from 'react-native';
import { MD3LightTheme, MD3DarkTheme, configureFonts, type MD3Theme } from 'react-native-paper';

/**
 * SpendFlow Design System
 * Paleta vibrante: Indigo (foco/acción), Emerald (éxito/dinero), Rose (alertas/gastos)
 * Bordes redondeados generosos y sombras suaves para sensación moderna y amigable.
 */

export const Palette = {
  indigo: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    200: '#C7D2FE',
    400: '#818CF8',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
  },
  emerald: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    400: '#34D399',
    500: '#10B981',
    600: '#059669',
    700: '#047857',
  },
  rose: {
    50: '#FFF1F2',
    100: '#FFE4E6',
    400: '#FB7185',
    500: '#F43F5E',
    600: '#E11D48',
    700: '#BE123C',
  },
  amber: {
    400: '#FBBF24',
    500: '#F59E0B',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#FAFAFB',
    100: '#F4F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#0F172A',
  },
};

export const Radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const Shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 18,
    },
    android: { elevation: 4 },
    default: {},
  }) as object,
  soft: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
    },
    android: { elevation: 2 },
    default: {},
  }) as object,
};

const fontConfig = configureFonts({
  config: {
    fontFamily: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }),
  },
});

export const SpendFlowLightTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 5, // 4 * 5 = 20 ← border radius default
  fonts: fontConfig,
  colors: {
    ...MD3LightTheme.colors,
    primary: Palette.indigo[600],
    onPrimary: Palette.neutral[0],
    primaryContainer: Palette.indigo[100],
    onPrimaryContainer: Palette.indigo[700],
    secondary: Palette.emerald[600],
    onSecondary: Palette.neutral[0],
    secondaryContainer: Palette.emerald[100],
    onSecondaryContainer: Palette.emerald[700],
    tertiary: Palette.rose[500],
    onTertiary: Palette.neutral[0],
    tertiaryContainer: Palette.rose[100],
    onTertiaryContainer: Palette.rose[700],
    error: Palette.rose[600],
    background: Palette.neutral[50],
    onBackground: Palette.neutral[900],
    surface: Palette.neutral[0],
    onSurface: Palette.neutral[800],
    surfaceVariant: Palette.neutral[100],
    onSurfaceVariant: Palette.neutral[600],
    outline: Palette.neutral[300],
    outlineVariant: Palette.neutral[200],
  },
};

export const SpendFlowDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: 5,
  fonts: fontConfig,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Palette.indigo[400],
    onPrimary: Palette.neutral[900],
    primaryContainer: Palette.indigo[700],
    onPrimaryContainer: Palette.indigo[100],
    secondary: Palette.emerald[400],
    secondaryContainer: Palette.emerald[700],
    onSecondaryContainer: Palette.emerald[100],
    tertiary: Palette.rose[400],
    tertiaryContainer: Palette.rose[700],
    onTertiaryContainer: Palette.rose[100],
    error: Palette.rose[400],
    background: '#0B1020',
    onBackground: Palette.neutral[50],
    surface: '#111733',
    onSurface: Palette.neutral[50],
    surfaceVariant: '#1B2347',
    onSurfaceVariant: Palette.neutral[300],
    outline: Palette.neutral[600],
    outlineVariant: Palette.neutral[700],
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Colors = {
  light: {
    text: SpendFlowLightTheme.colors.onBackground,
    background: SpendFlowLightTheme.colors.background,
    tint: SpendFlowLightTheme.colors.primary,
    icon: SpendFlowLightTheme.colors.onSurfaceVariant,
    tabIconDefault: SpendFlowLightTheme.colors.onSurfaceVariant,
    tabIconSelected: SpendFlowLightTheme.colors.primary,
  },
  dark: {
    text: SpendFlowDarkTheme.colors.onBackground,
    background: SpendFlowDarkTheme.colors.background,
    tint: SpendFlowDarkTheme.colors.primary,
    icon: SpendFlowDarkTheme.colors.onSurfaceVariant,
    tabIconDefault: SpendFlowDarkTheme.colors.onSurfaceVariant,
    tabIconSelected: SpendFlowDarkTheme.colors.primary,
  },
};
