import React, { useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useThemeContext } from '@/lib/theme-provider';
import { THEME_NAMES, THEME_LABELS, THEMES } from '@/lib/themes';
import i18n from '@/lib/i18n';

export default function SettingsScreen() {
  const colors = useColors();
  const { currentTheme, setCurrentTheme } = useThemeContext();
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  const handleThemeChange = async (themeName: typeof THEME_NAMES[number]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setCurrentTheme(themeName);
    setShowThemeSelector(false);
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {i18n.tabs.settings}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 主题设置 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {i18n.settings.theme}
          </Text>

          <Pressable
            onPress={() => setShowThemeSelector(!showThemeSelector)}
            style={({ pressed }) => [
              styles.settingItem,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.settingLeft}>
              <IconSymbol name="paintbrush" size={20} color={colors.primary} />
              <View style={styles.settingTextWrap}>
                <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                  {i18n.settings.selectTheme}
                </Text>
                <Text style={[styles.settingValue, { color: colors.muted }]}>
                  {THEME_LABELS[currentTheme]}
                </Text>
              </View>
            </View>
            <IconSymbol
              name={showThemeSelector ? 'chevron.up' : 'chevron.down'}
              size={18}
              color={colors.muted}
            />
          </Pressable>

          {/* 主题选择网格 */}
          {showThemeSelector && (
            <View style={[styles.themeGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {THEME_NAMES.map((theme) => (
                <Pressable
                  key={theme}
                  onPress={() => handleThemeChange(theme)}
                  style={[
                    styles.themeOption,
                    { borderColor: currentTheme === theme ? THEMES[theme].primary : colors.border },
                    currentTheme === theme && { borderWidth: 2 },
                  ]}
                >
                  <View
                    style={[
                      styles.themePreview,
                      { backgroundColor: THEMES[theme].primary },
                    ]}
                  />
                  <Text style={[styles.themeName, { color: colors.foreground }]}>
                    {THEME_LABELS[theme]}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* 关于 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {i18n.settings.about}
          </Text>

          <View
            style={[
              styles.settingItem,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingLeft}>
              <IconSymbol name="info.circle" size={20} color={colors.primary} />
              <View style={styles.settingTextWrap}>
                <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                  {i18n.settings.version}
                </Text>
                <Text style={[styles.settingValue, { color: colors.muted }]}>
                  1.2.0
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.settingItem,
              { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 12 },
            ]}
          >
            <View style={styles.settingLeft}>
              <IconSymbol name="heart" size={20} color={colors.error} />
              <View style={styles.settingTextWrap}>
                <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                  感谢使用家庭记账
                </Text>
                <Text style={[styles.settingValue, { color: colors.muted }]}>
                  帮助您管理家庭财务
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingTextWrap: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 13,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  themeOption: {
    width: '30%',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  themePreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
