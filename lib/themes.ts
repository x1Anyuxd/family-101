/**
 * 多主题配置系统
 * 支持多种颜色皮肤
 */

export type ThemeName = 'default' | 'blue' | 'purple' | 'orange' | 'pink' | 'teal';

export interface ThemeColors {
  primary: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export const THEMES: Record<ThemeName, ThemeColors> = {
  // 默认绿色主题
  default: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
  // 蓝色主题 - 使用绿色主色
  blue: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
  // 紫色主题 - 使用绿色主色
  purple: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
  // 橙色主题 - 使用绿色主色
  orange: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
  // 粉色主题 - 使用绿色主色
  pink: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
  // 青色主题 - 使用绿色主色
  teal: {
    primary: '#4CAF82',
    background: '#F7F9FC',
    surface: '#FFFFFF',
    foreground: '#1A1F36',
    muted: '#8A94A6',
    border: '#E4E9F2',
    success: '#4CAF82',
    warning: '#F5A623',
    error: '#F26B5B',
  },
};

export const THEME_NAMES: ThemeName[] = ['default', 'blue', 'purple', 'orange', 'pink', 'teal'];

export const THEME_LABELS: Record<ThemeName, string> = {
  default: '绿色',
  blue: '蓝色',
  purple: '紫色',
  orange: '橙色',
  pink: '粉色',
  teal: '青色',
};

export function getTheme(name: ThemeName): ThemeColors {
  return THEMES[name] || THEMES.default;
}
