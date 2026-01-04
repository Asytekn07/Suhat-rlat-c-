import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Type for Theme Colors
type ThemeColors = typeof MD3LightTheme.colors & {
  customBackground: string; // Gradient Start
  customBackgroundEnd: string; // Gradient End
};

// Base Theme Definition
const createTheme = (colors: any, isDark: boolean = false) => ({
  ...(isDark ? MD3DarkTheme : MD3LightTheme),
  roundness: 12,
  colors: {
    ...(isDark ? MD3DarkTheme.colors : MD3LightTheme.colors),
    ...colors,
  },
});

// Palettes
const PALETTES = {
  Ocean: {
    light: {
      primary: '#006994', // Ocean Blue
      primaryContainer: '#D1EAFF',
      secondary: '#004E64',
      secondaryContainer: '#c4e7ff',
      tertiary: '#00A896', // Teal
      background: '#ffffff',
      surface: '#ffffff',
      surfaceVariant: '#e3f2fd',
      onSurface: '#051923',
      outline: '#79747E',
      elevation: { level1: '#f8fdff' },
      customBackground: '#ffffff',
      customBackgroundEnd: '#bbdefb',
    },
    dark: {
      primary: '#4fd8eb',
      primaryContainer: '#004e64',
      secondary: '#4fd8eb',
      secondaryContainer: '#003644',
      tertiary: '#00ceb6',
      background: '#121212',
      surface: '#1e282f',
      surfaceVariant: '#2a3a44',
      onSurface: '#e1e3e4',
      outline: '#8c9194',
      elevation: { level1: '#222d35' },
      customBackground: '#001f2a',
      customBackgroundEnd: '#00364b',
    }
  },
  Forest: {
    light: {
      primary: '#2E7D32', // Forest Green
      primaryContainer: '#a5d6a7',
      secondary: '#1B5E20',
      secondaryContainer: '#c8e6c9',
      tertiary: '#43A047',
      background: '#ffffff',
      surface: '#ffffff',
      surfaceVariant: '#e8f5e9',
      onSurface: '#1b1b1b',
      outline: '#81c784',
      elevation: { level1: '#f1f8e9' },
      customBackground: '#ffffff',
      customBackgroundEnd: '#c8e6c9',
    },
    dark: {
      primary: '#81c784',
      primaryContainer: '#1b5e20',
      secondary: '#a5d6a7',
      secondaryContainer: '#2e7d32',
      tertiary: '#66bb6a',
      background: '#121212',
      surface: '#1b2e1b',
      surfaceVariant: '#2e3d2e',
      onSurface: '#e1e3e4',
      outline: '#a5d6a7',
      elevation: { level1: '#1e2b1e' },
      customBackground: '#0d1f0d',
      customBackgroundEnd: '#1b3e1b',
    }
  },
  Space: {
    light: {
      primary: '#6200EA', // Deep Purple
      primaryContainer: '#d1c4e9',
      secondary: '#4527A0',
      secondaryContainer: '#b39ddb',
      tertiary: '#7C4DFF',
      background: '#ffffff',
      surface: '#ffffff',
      surfaceVariant: '#ede7f6',
      onSurface: '#12005e',
      outline: '#b39ddb',
      elevation: { level1: '#f3e5f5' },
      customBackground: '#ffffff',
      customBackgroundEnd: '#d1c4e9',
    },
    dark: {
      primary: '#b388ff',
      primaryContainer: '#4527a0',
      secondary: '#7c4dff',
      secondaryContainer: '#311b92',
      tertiary: '#ea80fc',
      background: '#121212',
      surface: '#221833',
      surfaceVariant: '#32264d',
      onSurface: '#ede7f6',
      outline: '#b39ddb',
      elevation: { level1: '#2a1f3d' },
      customBackground: '#12002b',
      customBackgroundEnd: '#311b92',
    }
  },
  Volcano: {
    light: {
      primary: '#D84315', // Burnt Orange
      primaryContainer: '#ffccbc',
      secondary: '#BF360C',
      secondaryContainer: '#ffab91',
      tertiary: '#FF5722',
      background: '#ffffff',
      surface: '#ffffff',
      surfaceVariant: '#fbe9e7',
      onSurface: '#3e1a14',
      outline: '#ffab91',
      elevation: { level1: '#fff3e0' },
      customBackground: '#ffffff',
      customBackgroundEnd: '#ffccbc',
    },
    dark: {
      primary: '#ff8a65',
      primaryContainer: '#bf360c',
      secondary: '#ffab91',
      secondaryContainer: '#d84315',
      tertiary: '#ff7043',
      background: '#121212',
      surface: '#331a15',
      surfaceVariant: '#4d2a23',
      onSurface: '#ffebe6',
      outline: '#ff8a65',
      elevation: { level1: '#3d221e' },
      customBackground: '#1f0a06',
      customBackgroundEnd: '#3e150f',
    }
  }
};

export const getTheme = (name: string, isDark: boolean) => {
  const palette = PALETTES[name as keyof typeof PALETTES] || PALETTES.Ocean;
  const colors = isDark ? palette.dark : palette.light;
  return createTheme(colors, isDark);
};

export const THEMES = Object.keys(PALETTES);

// Backward compatibility (export default themes for Ocean)
export const theme = getTheme('Ocean', false);
export const darkTheme = getTheme('Ocean', true);
