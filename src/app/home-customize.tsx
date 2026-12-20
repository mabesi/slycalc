import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/features/home/icons';
import {
  HOME_SECTIONS,
  MAX_SLOTS,
  suggestionFor,
  useHomePrefs,
  type HomeSection,
} from '@/features/home/homePrefs';
import { TOOL_DEFS, toolDef } from '@/features/home/tools';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/themeStore';
import { colors, createThemedStyles, radius, spacing, withAlpha } from '@/theme/tokens';
import { type } from '@/theme/typography';
import { ToolHeader, ToolScreen, ToolScroll } from '@/features/tools/components';

const ROW_STEP = 66;

interface SlotRowProps {
  id: string;
  index: number;
  total: number;
  onMove: (id: string, index: number) => void;
  onRemove: (id: string) => void;
}

function SlotRow({ id, index, total, onMove, onRemove }: SlotRowProps) {
  const { t } = useTranslation();
  const tool = toolDef(id);
  const [dragging, setDragging] = useState(false);
  const indexRef = useRef(index);
  const totalRef = useRef(total);
  const startIndexRef = useRef(index);
  const currentIndexRef = useRef(index);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    totalRef.current = total;
  }, [total]);

  const pan = useMemo(
    () =>
      // refs são lidas apenas dentro dos callbacks de gesto, nunca no render
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 3,
        onPanResponderGrant: () => {
          startIndexRef.current = indexRef.current;
          currentIndexRef.current = indexRef.current;
          setDragging(true);
        },
        onPanResponderMove: (_event, gesture) => {
          const offset = Math.round(gesture.dy / ROW_STEP);
          const next = Math.max(
            0,
            Math.min(totalRef.current - 1, startIndexRef.current + offset),
          );
          if (next !== currentIndexRef.current) {
            currentIndexRef.current = next;
            onMove(id, next);
          }
        },
        onPanResponderRelease: () => setDragging(false),
        onPanResponderTerminate: () => setDragging(false),
      }),
    [id, onMove],
  );

  if (!tool) return null;

  return (
    <View style={[styles.slotRow, dragging && styles.slotRowDragging]}>
      <View {...pan.panHandlers} style={styles.handle} accessible={false}>
        <Text style={styles.handleGlyph}>☰</Text>
      </View>
      <Icon name={tool.icon} size={20} color={colors.cyan} strokeWidth={1.6} />
      <Text numberOfLines={1} style={styles.slotLabel}>
        {t(tool.labelKey)}
      </Text>
      <Pressable
        onPress={() => onMove(id, index - 1)}
        disabled={index === 0}
        accessibilityRole="button"
        accessibilityLabel={t('custom.moveUp')}
        hitSlop={6}
        style={({ pressed }) => [styles.iconButton, (index === 0 || pressed) && { opacity: 0.35 }]}
      >
        <Text style={styles.iconGlyph}>↑</Text>
      </Pressable>
      <Pressable
        onPress={() => onMove(id, index + 1)}
        disabled={index === total - 1}
        accessibilityRole="button"
        accessibilityLabel={t('custom.moveDown')}
        hitSlop={6}
        style={({ pressed }) => [
          styles.iconButton,
          (index === total - 1 || pressed) && { opacity: 0.35 },
        ]}
      >
        <Text style={styles.iconGlyph}>↓</Text>
      </Pressable>
      <Pressable
        onPress={() => onRemove(id)}
        accessibilityRole="button"
        accessibilityLabel={t('custom.remove')}
        hitSlop={6}
        style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.5 }]}
      >
        <Icon name="trash" size={18} color={colors.pink} strokeWidth={1.7} />
      </Pressable>
    </View>
  );
}

export default function HomeCustomizeScreen() {
  useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const slots = useHomePrefs((state) => state.slots);
  const favorites = useHomePrefs((state) => state.favorites);
  const hiddenSections = useHomePrefs((state) => state.hiddenSections);
  const usage = useHomePrefs((state) => state.usage);
  const dismissedSuggestions = useHomePrefs((state) => state.dismissedSuggestions);
  const addShortcut = useHomePrefs((state) => state.addShortcut);
  const removeShortcut = useHomePrefs((state) => state.removeShortcut);
  const moveShortcut = useHomePrefs((state) => state.moveShortcut);
  const toggleFavorite = useHomePrefs((state) => state.toggleFavorite);
  const toggleSection = useHomePrefs((state) => state.toggleSection);
  const dismissSuggestion = useHomePrefs((state) => state.dismissSuggestion);
  const acceptSuggestion = useHomePrefs((state) => state.acceptSuggestion);
  const resetHome = useHomePrefs((state) => state.resetHome);

  const suggestionId = suggestionFor({
    slots,
    usage,
    dismissedSuggestions,
    hiddenSections,
  });
  const suggestionTool = toolDef(suggestionId);
  const available = TOOL_DEFS.filter((tool) => !slots.includes(tool.id));
  const full = slots.length >= MAX_SLOTS;

  const confirmReset = () => {
    Alert.alert(t('custom.reset'), t('custom.resetConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('custom.reset'), style: 'destructive', onPress: resetHome },
    ]);
  };

  const sectionLabel = (section: HomeSection) => {
    const keys: Record<HomeSection, string> = {
      quickCalc: 'custom.sectionQuickCalc',
      primaryTools: 'custom.sectionPrimaryTools',
      allTools: 'custom.sectionAllTools',
      recent: 'custom.sectionRecent',
      suggestion: 'custom.sectionSuggestion',
    };
    return t(keys[section]);
  };

  return (
    <ToolScreen>
      <ToolHeader title={t('home.customizeTitle')} />
      <ToolScroll>
        {suggestionTool ? (
          <View style={styles.suggestionCard}>
            <Text style={styles.suggestionTitle}>
              {t('home.suggestionTitle', { tool: t(suggestionTool.labelKey) })}
            </Text>
            <Text style={styles.hint}>{t('home.suggestionBody')}</Text>
            <View style={styles.suggestionActions}>
              <Pressable
                onPress={() => dismissSuggestion(suggestionTool.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.secondaryLabel}>{t('home.suggestionDismiss')}</Text>
              </Pressable>
              <Pressable
                onPress={() => acceptSuggestion(suggestionTool.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.75 }]}
              >
                <Text style={styles.primaryLabel}>{t('home.suggestionAdd')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('custom.slotsSection')}</Text>
          <Text style={styles.count}>{slots.length}/{MAX_SLOTS}</Text>
        </View>
        <Text style={styles.hint}>{t('custom.slotsHint')}</Text>

        {slots.length === 0 ? (
          <Text style={styles.empty}>{t('custom.emptySlots')}</Text>
        ) : (
          <View style={styles.slotList}>
            {slots.map((id, index) => (
              <SlotRow
                key={id}
                id={id}
                index={index}
                total={slots.length}
                onMove={moveShortcut}
                onRemove={removeShortcut}
              />
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>{t('custom.availableSection')}</Text>
        {full ? <Text style={styles.hint}>{t('custom.slotsFull')}</Text> : null}
        <View style={styles.availableList}>
          {available.map((tool) => (
            <View key={tool.id} style={styles.availableRow}>
              <Icon name={tool.icon} size={18} color={colors.cyan} strokeWidth={1.6} />
              <Text style={styles.availableLabel}>{t(tool.labelKey)}</Text>
              <Pressable
                onPress={() => addShortcut(tool.id)}
                disabled={full}
                accessibilityRole="button"
                accessibilityLabel={`${t('custom.add')} ${t(tool.labelKey)}`}
                style={({ pressed }) => [
                  styles.addButton,
                  full && { opacity: 0.35 },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.addLabel}>{t('custom.add')}</Text>
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>{t('custom.favoritesSection')}</Text>
        <Text style={styles.hint}>{t('custom.favoritesHint')}</Text>
        <View style={styles.favoriteList}>
          {TOOL_DEFS.map((tool) => {
            const favorite = favorites.includes(tool.id);
            return (
              <Pressable
                key={tool.id}
                onPress={() => toggleFavorite(tool.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: favorite }}
                accessibilityLabel={t(tool.labelKey)}
                style={({ pressed }) => [styles.favoriteRow, pressed && { opacity: 0.65 }]}
              >
                <Icon name={tool.icon} size={18} color={colors.cyan} strokeWidth={1.6} />
                <Text style={styles.availableLabel}>{t(tool.labelKey)}</Text>
                <Icon
                  name={favorite ? 'starFilled' : 'star'}
                  size={20}
                  color={favorite ? colors.gold : colors.violet}
                  strokeWidth={1.6}
                />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>{t('custom.sectionsSection')}</Text>
        {HOME_SECTIONS.map((section) => {
          const visible = !hiddenSections.includes(section);
          return (
            <Pressable
              key={section}
              onPress={() => toggleSection(section)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: visible }}
              accessibilityLabel={sectionLabel(section)}
              style={({ pressed }) => [styles.sectionRow, pressed && { opacity: 0.65 }]}
            >
              <Text style={styles.sectionRowLabel}>{sectionLabel(section)}</Text>
              <View style={[styles.checkbox, visible && styles.checkboxOn]}>
                {visible ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
            </Pressable>
          );
        })}

        <Pressable
          onPress={confirmReset}
          accessibilityRole="button"
          accessibilityLabel={t('custom.reset')}
          style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.resetLabel}>{t('custom.reset')}</Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => [styles.doneButton, pressed && { opacity: 0.75 }]}
        >
          <Text style={styles.doneLabel}>{t('custom.done')}</Text>
        </Pressable>
      </ToolScroll>
    </ToolScreen>
  );
}

const styles = createThemedStyles(() =>
  StyleSheet.create({
    suggestionCard: {
      marginBottom: spacing.lg,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: withAlpha(colors.goldDeep, 0.55),
      borderRadius: radius.sm,
      backgroundColor: withAlpha(colors.goldDeep, 0.1),
      gap: spacing.xs,
    },
    suggestionTitle: { ...type.listTitle, color: colors.text },
    suggestionActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    secondaryButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1,
      borderColor: withAlpha(colors.violetDeep, 0.6),
      borderRadius: radius.sm,
    },
    secondaryLabel: { ...type.controlLabel, color: colors.violetSoft },
    primaryButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.accent,
    },
    primaryLabel: { ...type.controlLabel, color: colors.onAccent },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
    },
    sectionTitle: {
      ...type.sectionLabel,
      color: colors.cyan,
      marginTop: spacing.lg,
      marginBottom: spacing.xs,
    },
    count: { ...type.value, color: colors.textSecondary },
    hint: { ...type.bodySmall, color: colors.textSecondary },
    empty: { ...type.bodySmall, color: colors.textMuted, marginVertical: spacing.sm },
    slotList: { marginTop: spacing.sm, gap: 8 },
    slotRow: {
      height: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.sm,
      borderWidth: 1,
      borderColor: withAlpha(colors.violetDeep, 0.55),
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
    },
    slotRowDragging: {
      borderColor: colors.cyan,
      backgroundColor: withAlpha(colors.cyanShadow, 0.18),
    },
    handle: {
      width: 36,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    handleGlyph: { fontSize: 20, color: colors.textSecondary },
    slotLabel: { ...type.listTitle, color: colors.text, flex: 1 },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconGlyph: { fontSize: 20, color: colors.cyan },
    availableList: { marginTop: spacing.xs },
    availableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 52,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: withAlpha(colors.violetDeep, 0.18),
    },
    availableLabel: { ...type.body, color: colors.text, flex: 1 },
    addButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: withAlpha(colors.cyan, 0.6),
      borderRadius: radius.sm,
    },
    addLabel: { ...type.caption, fontSize: 13, color: colors.cyan },
    favoriteList: { marginTop: spacing.xs },
    favoriteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 48,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: withAlpha(colors.violetDeep, 0.18),
    },
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: withAlpha(colors.violetDeep, 0.18),
    },
    sectionRowLabel: { ...type.body, color: colors.text },
    checkbox: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: withAlpha(colors.cyan, 0.6),
      borderRadius: 6,
    },
    checkboxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    checkmark: { color: colors.onAccent, fontFamily: fonts.uiSemiBold, fontSize: 15 },
    resetButton: {
      marginTop: spacing.xl,
      minHeight: 48,
      justifyContent: 'center',
      paddingVertical: spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: withAlpha(colors.pinkDeep, 0.55),
      borderRadius: radius.sm,
    },
    resetLabel: { ...type.controlLabel, color: colors.pink },
    doneButton: {
      marginTop: spacing.md,
      marginBottom: spacing.xl,
      minHeight: 48,
      justifyContent: 'center',
      paddingVertical: spacing.md,
      alignItems: 'center',
      borderRadius: radius.sm,
      backgroundColor: colors.accent,
    },
    doneLabel: { ...type.controlLabel, color: colors.onAccent },
  }),
);
