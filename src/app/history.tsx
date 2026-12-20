import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/themeStore';
import { Icon } from '@/features/home/icons';
import {
  categoryForTool,
  HISTORY_TOOLS,
  type HistoryCategory,
} from '@/features/history/categories';
import { useCalcBridge } from '@/features/home/bridge';
import { toolDef } from '@/features/home/tools';
import { restoreToolDraft } from '@/features/tools/draftStore';
import type { RecentCalculation } from '@/features/home/historyStore';
import { useHistoryStore } from '@/features/home/historyStore';
import { formatValue } from '@/features/home/formatValue';
import { Chips } from '@/features/tools/components';
import { formatDateTime } from '@/features/tools/datetime';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

export default function HistoryScreen() {
  useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ tool?: string }>();
  const { t, locale, decimalSeparator } = useTranslation();
  const items = useHistoryStore((state) => state.items);
  const load = useHistoryStore((state) => state.load);
  const remove = useHistoryStore((state) => state.remove);
  const toggleFavorite = useHistoryStore((state) => state.toggleFavorite);
  const removeMany = useHistoryStore((state) => state.removeMany);
  const clear = useHistoryStore((state) => state.clear);
  const setPending = useCalcBridge((state) => state.setPending);
  const [query, setQuery] = useState('');
  const initialTool = params.tool && toolDef(params.tool) ? params.tool : null;
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [favoriteFirst, setFavoriteFirst] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | HistoryCategory>(
    () => categoryForTool(initialTool) ?? 'all',
  );
  const [toolFilter, setToolFilter] = useState<string | null>(initialTool);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = items.filter((item) => {
      if (filter === 'favorites' && !item.isFavorite) return false;
      if (categoryFilter !== 'all' && categoryForTool(item.toolId) !== categoryFilter) {
        return false;
      }
      if (toolFilter && item.toolId !== toolFilter) return false;
      if (!term) return true;
      const tool = toolDef(item.toolId);
      return [item.label, item.value, item.place ?? '', tool ? t(tool.labelKey) : '']
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
    return favoriteFirst
      ? [...result].sort((first, second) => Number(second.isFavorite) - Number(first.isFavorite))
      : result;
  }, [items, query, filter, categoryFilter, toolFilter, favoriteFirst, t]);

  const restore = (item: RecentCalculation) => {
    if (item.toolId && item.payload && restoreToolDraft(item.toolId, item.payload)) {
      router.replace(`/tool/${item.toolId}` as never);
      return;
    }
    setPending(item.label);
    router.back();
  };

  const confirmClear = () => {
    Alert.alert(t('settings.clear'), t('settings.clearConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('settings.clear'), style: 'destructive', onPress: () => void clear() },
    ]);
  };

  const allSelected = filtered.length > 0 && filtered.every((item) => selected.has(item.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((item) => item.id)));
    }
  };

  const toggleSelection = (id: number) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const cancelSelection = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  const deleteSelected = () => {
    const ids = [...selected];
    if (ids.length === 0) return;
    Alert.alert(
      t('history.deleteSelected'),
      ids.length === 1
        ? t('history.deleteSelectedConfirmOne')
        : t('history.deleteSelectedConfirm', { count: ids.length }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('history.deleteSelected'),
          style: 'destructive',
          onPress: () => {
            void removeMany(ids);
            cancelSelection();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
        >
          <Icon name="back" size={18} color={colors.violetSoft} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title}>{t('history.title')}</Text>
        <View style={styles.spacer} />
        {items.length > 0 && !selecting && (
          <Pressable
            onPress={() => setSelecting(true)}
            accessibilityRole="button"
            accessibilityLabel={t('history.select')}
            style={({ pressed }) => [styles.selectButton, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.selectLabel}>{t('history.select')}</Text>
          </Pressable>
        )}
        {items.length > 0 && !selecting && (
          <Pressable
            onPress={confirmClear}
            accessibilityRole="button"
            accessibilityLabel="Apagar histórico"
            style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
          >
            <Icon name="trash" size={18} color={colors.pink} strokeWidth={1.7} />
          </Pressable>
        )}
      </View>

      {items.length > 0 ? (
        <View style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel={t('history.search')}
            placeholder={t('history.search')}
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            selectionColor={colors.accent}
            autoCapitalize="none"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel={t('history.clearSearch')}
              style={({ pressed }) => [styles.searchClearButton, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.searchClear}>×</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {selecting ? (
        <View style={styles.selectionBar}>
          <Text numberOfLines={1} style={styles.selectionCount}>
            {selected.size === 1
              ? t('history.selectedOne')
              : t('history.selectedMany', { count: selected.size })}
          </Text>
          <Pressable
            onPress={toggleSelectAll}
            accessibilityRole="button"
            accessibilityLabel={
              allSelected ? t('history.clearSelection') : t('history.selectAll')
            }
            style={({ pressed }) => [styles.selectionAction, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.selectionCancel}>
              {allSelected ? t('history.clearSelection') : t('history.selectAll')}
            </Text>
          </Pressable>
          <Pressable
            onPress={deleteSelected}
            disabled={selected.size === 0}
            accessibilityRole="button"
            accessibilityLabel={t('history.deleteSelected')}
            style={({ pressed }) => [
              styles.selectionAction,
              selected.size === 0 && { opacity: 0.4 },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text style={styles.selectionDelete}>{t('history.delete')}</Text>
          </Pressable>
          <Pressable
            onPress={cancelSelection}
            accessibilityRole="button"
            accessibilityLabel={t('history.cancelSelection')}
            style={({ pressed }) => [styles.selectionAction, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.selectionCancel}>{t('history.cancelSelection')}</Text>
          </Pressable>
        </View>
      ) : null}

      {items.length > 0 ? (
        <View style={styles.filterRow}>
          <Chips
            neon
            compact
            options={[
              { value: 'all', label: t('history.all') },
              { value: 'favorites', label: t('history.favorites') },
            ]}
            selected={filter}
            onSelect={(value) => setFilter(value as 'all' | 'favorites')}
          />
          {filter === 'all' ? (
            <Pressable
              onPress={() => setFavoriteFirst((value) => !value)}
              accessibilityRole="button"
              accessibilityLabel={t('history.sortToggle')}
              accessibilityState={{ selected: favoriteFirst }}
              style={({ pressed }) => [styles.sortButton, pressed && { opacity: 0.65 }]}
            >
              <Text style={styles.sortLabel}>
                {favoriteFirst ? t('history.sortFavorites') : t('history.sortRecent')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {items.length > 0 ? (
        <Chips
          neon
          compact
          scroll
          options={[
            { value: 'all', label: t('history.allCategories') },
            { value: 'math', label: t('history.catMath') },
            { value: 'finance', label: t('history.catFinance') },
            { value: 'shopping', label: t('history.catShopping') },
            { value: 'daily', label: t('history.catDaily') },
            { value: 'converters', label: t('history.catConverters') },
          ]}
          selected={categoryFilter}
          onSelect={(value) => {
            setCategoryFilter(value as 'all' | HistoryCategory);
            setToolFilter(null);
          }}
        />
      ) : null}

      {items.length > 0 &&
      categoryFilter !== 'all' &&
      HISTORY_TOOLS.filter((tool) => tool.category === categoryFilter).length > 1 ? (
        <Chips
          neon
          compact
          scroll
          options={[
            { value: 'all', label: t('history.all') },
            ...HISTORY_TOOLS.filter((tool) => tool.category === categoryFilter).map((tool) => ({
              value: tool.id,
              label: t(tool.labelKey),
            })),
          ]}
          selected={toolFilter ?? 'all'}
          onSelect={(value) => setToolFilter(value === 'all' ? null : value)}
        />
      ) : null}

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('home.noRecent')}</Text>
          <Text style={styles.emptyHint}>
            {toolFilter ? t('history.emptyToolHint') : t('history.emptySaveHint')}
          </Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>
            {filter === 'favorites' ? t('history.noFavorites') : t('history.noResults')}
          </Text>
          <Text style={styles.emptyHint}>
            {filter === 'favorites'
              ? ''
              : toolFilter && !query
                ? t('history.emptyToolHint')
                : query}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const tool = toolDef(item.toolId);
            const context = [
              tool ? t(tool.labelKey) : null,
              item.place,
              item.occurredAt ? formatDateTime(item.occurredAt, locale) : null,
            ]
              .filter(Boolean)
              .join(' · ');

            return (
            <View style={[styles.row, selecting && selected.has(item.id) && styles.rowSelected]}>
              <Pressable
                onPress={() =>
                  selecting ? toggleSelection(item.id) : restore(item)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  selecting ? `${t('history.select')} ${item.label}` : `Usar ${item.label}`
                }
                style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.rowIcon}>
                  <Icon name={tool?.icon ?? 'history'} size={18} color={colors.cyan} strokeWidth={1.6} />
                </View>
                <View style={styles.rowBody}>
                  {context ? (
                    <Text numberOfLines={2} style={styles.rowContext}>
                      {context}
                    </Text>
                  ) : null}
                  <Text numberOfLines={1} style={styles.rowExpression}>
                    {item.label}
                  </Text>
                  <Text style={styles.rowValue}>{formatValue(item.value, decimalSeparator)}</Text>
                </View>
                {!selecting ? <Text style={styles.rowChevron}>›</Text> : null}
              </Pressable>
              {selecting ? (
                <View style={[styles.checkbox, selected.has(item.id) && styles.checkboxOn]}>
                  {selected.has(item.id) ? <Text style={styles.checkmark}>✓</Text> : null}
                </View>
              ) : (
              <Pressable
                onPress={() => void toggleFavorite(item.id)}
                accessibilityRole="button"
                accessibilityLabel={
                  item.isFavorite ? t('history.unfavorite') : t('history.favorite')
                }
                hitSlop={4}
                style={({ pressed }) => [styles.starButton, pressed && { opacity: 0.5 }]}
              >
                <Icon
                  name={item.isFavorite ? 'starFilled' : 'star'}
                  size={19}
                  color={item.isFavorite ? colors.gold : colors.textSecondary}
                  strokeWidth={1.6}
                />
              </Pressable>
              )}
              {!selecting ? (
              <Pressable
                onPress={() => void remove(item.id)}
                accessibilityRole="button"
                accessibilityLabel="Excluir"
                hitSlop={4}
                style={({ pressed }) => [styles.rowDeleteButton, pressed && { opacity: 0.5 }]}
              >
                <Text style={styles.rowDelete}>×</Text>
              </Pressable>
              ) : null}
            </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  spacer: { flex: 1 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    letterSpacing: 1.5,
    color: colors.text,
    textShadowColor: glow(colors.cyanDeep, 0.55),
    textShadowRadius: 10,
  },
  list: { paddingTop: spacing.sm, paddingBottom: spacing.xl, gap: spacing.sm },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.45),
    backgroundColor: withAlpha(colors.violetDeepest, 0.45),
    borderRadius: radius.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.ui,
    fontSize: 15,
    color: colors.text,
    minHeight: 44,
    paddingVertical: spacing.sm,
  },
  searchClear: { color: colors.pink, fontSize: 24 },
  searchClearButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  filterRow: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sortButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyan, 0.5),
    borderRadius: radius.sm,
  },
  sortLabel: { ...type.caption, fontSize: 13, color: colors.cyan },
  selectButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  selectLabel: { ...type.controlLabel, color: colors.cyan },
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.cyanDeep, 0.45),
  },
  selectionCount: { ...type.controlLabel, color: colors.text, flex: 1 },
  selectionAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  selectionDelete: { ...type.controlLabel, color: colors.pink },
  selectionCancel: { ...type.controlLabel, color: colors.cyan },
  rowSelected: { borderColor: withAlpha(colors.cyanDeep, 0.8), backgroundColor: withAlpha(colors.cyanShadow, 0.14) },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.6),
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  checkboxOn: { backgroundColor: colors.cyan, borderColor: colors.cyan },
  checkmark: { color: colors.onAccent, fontFamily: fonts.uiSemiBold, fontSize: 16 },
  starButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rowDeleteButton: { width: 40, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: withAlpha(colors.violetDeepest, 0.55),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.4),
    borderRadius: radius.sm,
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minWidth: 0 },
  rowIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.55),
    backgroundColor: withAlpha(colors.cyanShadow, 0.14),
  },
  rowBody: { flex: 1, minWidth: 0 },
  rowContext: {
    fontFamily: fonts.syne,
    fontSize: 13,
    color: colors.cyan,
    marginBottom: 2,
  },
  rowExpression: { fontFamily: fonts.syne, fontSize: 14.5, color: colors.violet },
  rowValue: {
    fontFamily: fonts.monoMedium,
    fontSize: 17,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.75),
    textShadowRadius: 9,
    marginTop: 2,
  },
  rowChevron: { color: colors.cyan, fontSize: 18 },
  rowDelete: { color: colors.pink, fontSize: 24 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  emptyTitle: { fontFamily: fonts.syne, fontSize: 15, color: colors.textSecondary, textAlign: 'center' },
  emptyHint: { fontFamily: fonts.syne, fontSize: 13, lineHeight: 19, color: colors.textMuted, textAlign: 'center' },
}));
