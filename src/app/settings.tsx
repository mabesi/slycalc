import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LanguageSheet } from '@/features/home/LanguageSheet';
import {
  buildBackup,
  MAX_BACKUP_BYTES,
  parseBackup,
  restorePreferences,
  type BackupFile,
} from '@/features/settings/backup';
import { useBackupPrefs } from '@/features/settings/backupPrefs';
import {
  HISTORY_LIMIT_OPTIONS,
  useHistoryPrefs,
} from '@/features/history/historyPrefs';
import { buildHistoryPdf, pdfToBase64 } from '@/features/settings/pdf';
import { Chips } from '@/features/tools/components';
import { useCurrencyStore } from '@/features/settings/currency';
import { useHistoryStore } from '@/features/home/historyStore';
import { Icon } from '@/features/home/icons';
import { formatDateTime } from '@/features/tools/datetime';
import { LOCALE_LABELS } from '@/i18n';
import { useTranslation } from '@/i18n/useTranslation';
import type { ThemeId } from '@/theme/active';
import {
  useTheme,
  useThemeStore,
  type ThemeModePreference,
} from '@/theme/themeStore';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { fonts } from '@/theme/fonts';
import { type } from '@/theme/typography';
import {
  listCalculations,
  mergeCalculations,
  replaceAllCalculations,
  trimCalculations,
} from '@/storage/history';

const PRIVACY_URL = 'https://apps.mabesi.dev/slycalc/privacy_policy.html';

export default function SettingsScreen() {
  const router = useRouter();
  const { t, locale, preference, system } = useTranslation();
  const clear = useHistoryStore((state) => state.clear);
  const reload = useHistoryStore((state) => state.reload);
  const historyLimit = useHistoryPrefs((state) => state.limit);
  const setHistoryLimit = useHistoryPrefs((state) => state.setLimit);
  const currency = useCurrencyStore((state) => state.currency);
  const setCurrency = useCurrencyStore((state) => state.setCurrency);
  const { theme } = useTheme();
  const mode = useThemeStore((state) => state.mode);
  const setTheme = useThemeStore((state) => state.setTheme);
  const setMode = useThemeStore((state) => state.setMode);
  const includeHistory = useBackupPrefs((state) => state.history);
  const includeFavorites = useBackupPrefs((state) => state.favorites);
  const includePreferences = useBackupPrefs((state) => state.preferences);
  const toggleBackupCategory = useBackupPrefs((state) => state.toggle);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [exporting, setExporting] = useState<'csv' | 'txt' | 'pdf' | null>(null);
  const [backupBusy, setBackupBusy] = useState<'export' | 'import' | null>(null);

  const languageLabel =
    preference === 'auto'
      ? `${t('language.auto')} · ${LOCALE_LABELS[system]}`
      : LOCALE_LABELS[preference];

  const exportHistory = async () => {
    if (exporting) return;
    setExporting('csv');
    try {
      const rows = await listCalculations(5000);
      if (rows.length === 0) {
        Alert.alert(t('settings.export'), t('settings.exportEmpty'));
        return;
      }

      const defuse = (value: string) => {
        const risky =
          /^[=+@\t\r]/.test(value) ||
          (value.startsWith('-') && !/^-\d+(?:[.,]\d+)?$/.test(value));
        return risky ? `'${value}` : value;
      };
      const escape = (value: string) => `"${defuse(value).replace(/"/g, '""')}"`;
      const lines = rows.map((row) =>
        [
          escape(formatDateTime(row.occurredAt ?? row.createdAt, locale)),
          escape(row.expression),
          escape(row.result),
          escape(row.place ?? ''),
        ].join(','),
      );
      const csv = `\uFEFFdata,expressao,resultado,local\n${lines.join('\n')}`;
      const directory = FileSystem.cacheDirectory;
      if (!directory) throw new Error('No cache directory');

      const uri = `${directory}slycalc-historico.csv`;
      await FileSystem.writeAsStringAsync(uri, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
      await Sharing.shareAsync(uri, {
        mimeType: 'text/csv',
        dialogTitle: t('settings.shareTitle'),
      });
    } catch {
      Alert.alert(t('settings.export'), t('settings.exportError'));
    } finally {
      setExporting(null);
    }
  };

  const exportBackup = async () => {
    if (backupBusy) return;
    if (!includeHistory && !includeFavorites && !includePreferences) {
      Alert.alert(t('settings.backup'), t('settings.backupEmpty'));
      return;
    }
    setBackupBusy('export');
    try {
      const backup = await buildBackup({
        history: includeHistory,
        favorites: includeFavorites,
        preferences: includePreferences,
      });
      const directory = FileSystem.cacheDirectory;
      if (!directory) throw new Error('No cache directory');
      const uri = `${directory}slycalc-backup.slycalc.json`;
      await FileSystem.writeAsStringAsync(uri, JSON.stringify(backup, null, 2), {
        encoding: FileSystem.EncodingType.UTF8,
      });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
      await Sharing.shareAsync(uri, {
        mimeType: 'application/json',
        dialogTitle: t('settings.backupExport'),
      });
    } catch {
      Alert.alert(t('settings.backup'), t('settings.backupError'));
    } finally {
      setBackupBusy(null);
    }
  };

  const applyBackup = async (backup: BackupFile, mode: 'merge' | 'replace') => {
    setBackupBusy('import');
    try {
      if (mode === 'replace') {
        await replaceAllCalculations(backup.data.calculations);
      } else {
        await mergeCalculations(backup.data.calculations);
      }
      restorePreferences(backup);
      await trimCalculations(useHistoryPrefs.getState().limit);
      await reload();
      Alert.alert(
        t('settings.backupImported'),
        `${backupCount(backup.data.calculations.length)}${
          backup.data.preferences ? ` · ${t('settings.backupPreferences')}` : ''
        }`,
      );
    } catch {
      Alert.alert(t('settings.backup'), t('settings.backupInvalid'));
    } finally {
      setBackupBusy(null);
    }
  };

  const importBackup = async () => {
    if (backupBusy) return;
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ['application/json'] });
      if (picked.canceled) return;
      if (picked.result.size > MAX_BACKUP_BYTES) {
        throw new Error('Backup too large');
      }
      const text = await picked.result.text();
      const backup = parseBackup(text);
      const count = backup.data.calculations.length;
      const hasPreferences = backup.data.preferences !== null;

      if (count === 0 && !hasPreferences) {
        Alert.alert(t('settings.backup'), t('settings.backupInvalid'));
        return;
      }

      if (count === 0) {
        Alert.alert(t('settings.backupMode'), t('settings.backupPrefsOnly'), [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('settings.backupImport'), onPress: () => void applyBackup(backup, 'merge') },
        ]);
        return;
      }

      const summary = hasPreferences
        ? `${backupCount(count)} · ${t('settings.backupPreferences')}`
        : backupCount(count);

      Alert.alert(t('settings.backupMode'), summary, [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('settings.backupMerge'), onPress: () => void applyBackup(backup, 'merge') },
          {
            text: t('settings.backupReplace'),
            style: 'destructive',
            onPress: () => void applyBackup(backup, 'replace'),
          },
        ],
      );
    } catch {
      Alert.alert(t('settings.backup'), t('settings.backupInvalid'));
    }
  };

  const backupCount = (count: number) =>
    count === 1
      ? t('settings.backupCountOne')
      : t('settings.backupCount', { count });

  const openPrivacy = async () => {
    try {
      await Linking.openURL(PRIVACY_URL);
    } catch {
      Alert.alert(t('settings.privacy'), t('settings.linkError'));
    }
  };

  const exportHistoryTxt = async () => {
    if (exporting) return;
    setExporting('txt');
    try {
      const rows = await listCalculations(5000);
      if (rows.length === 0) {
        Alert.alert(t('settings.export'), t('settings.exportEmpty'));
        return;
      }
      const lines = rows.map((row) => {
        const date = formatDateTime(row.occurredAt ?? row.createdAt, locale);
        const place = row.place ? ` · ${row.place}` : '';
        return `${date} · ${row.expression} = ${row.result}${place}`;
      });
      const header = 'Slycalc — histórico\n\n';
      const directory = FileSystem.cacheDirectory;
      if (!directory) throw new Error('No cache directory');
      const uri = `${directory}slycalc-historico.txt`;
      await FileSystem.writeAsStringAsync(uri, header + lines.join('\n'), {
        encoding: FileSystem.EncodingType.UTF8,
      });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
      await Sharing.shareAsync(uri, {
        mimeType: 'text/plain',
        dialogTitle: t('settings.shareTitle'),
      });
    } catch {
      Alert.alert(t('settings.export'), t('settings.exportError'));
    } finally {
      setExporting(null);
    }
  };

  const exportHistoryPdf = async () => {
    if (exporting) return;
    setExporting('pdf');
    try {
      const rows = await listCalculations(5000);
      if (rows.length === 0) {
        Alert.alert(t('settings.export'), t('settings.exportEmpty'));
        return;
      }
      const directory = FileSystem.cacheDirectory;
      if (!directory) throw new Error('No cache directory');
      const uri = `${directory}slycalc-historico.pdf`;
      await FileSystem.writeAsStringAsync(uri, pdfToBase64(buildHistoryPdf(rows, locale)), {
        encoding: FileSystem.EncodingType.Base64,
      });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: t('settings.exportPdf'),
      });
    } catch {
      Alert.alert(t('settings.export'), t('settings.exportError'));
    } finally {
      setExporting(null);
    }
  };

  const confirmClear = () => {
    Alert.alert(t('settings.clear'), t('settings.clearConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.clear'),
        style: 'destructive',
        onPress: () => void clear(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
        >
          <Icon name="back" size={18} color={colors.violetSoft} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title}>{t('settings.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>{t('settings.language')}</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{languageLabel}</Text>
          <Pressable
            onPress={() => setLanguageOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={t('settings.change')}
            style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.actionLabel}>{t('settings.change')}</Text>
          </Pressable>
        </View>

        <Text style={styles.section}>{t('settings.appearance')}</Text>
        <Chips
          neon
          wrap
          columns={2}
          options={[
            { value: 'xen', label: t('settings.themeXen') },
            { value: 'modern', label: t('settings.themeModern') },
            { value: 'ember', label: t('settings.themeEmber') },
            { value: 'orchid', label: t('settings.themeOrchid') },
          ]}
          selected={theme}
          onSelect={(value) => setTheme(value as ThemeId)}
        />
        <Text style={styles.note}>{t('settings.themeHint')}</Text>

        <Text style={styles.section}>{t('settings.mode')}</Text>
        <Chips
          neon
          wrap
          options={[
            { value: 'system', label: t('settings.modeSystem') },
            { value: 'dark', label: t('settings.modeDark') },
            { value: 'light', label: t('settings.modeLight') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as ThemeModePreference)}
        />
        <Pressable
          onPress={() => router.push('/home-customize')}
          accessibilityRole="button"
          accessibilityLabel={t('settings.customizeHome')}
          style={({ pressed }) => [styles.row, styles.rowAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.rowLabel}>{t('settings.customizeHome')}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Text style={styles.section}>{t('settings.currency')}</Text>
        <Chips
          neon
          wrap
          options={[
            { value: 'auto', label: t('settings.currencyAuto') },
            { value: 'BRL', label: 'BRL · R$' },
            { value: 'USD', label: 'USD · $' },
            { value: 'EUR', label: 'EUR · €' },
            { value: 'GBP', label: 'GBP · £' },
          ]}
          selected={currency}
          onSelect={(value) => setCurrency(value as typeof currency)}
        />
        <Text style={styles.note}>{t('settings.currencyHint')}</Text>

        <Text style={styles.section}>{t('settings.data')}</Text>
        <Pressable
          onPress={exportHistory}
          disabled={exporting !== null}
          accessibilityRole="button"
          accessibilityLabel={t('settings.export')}
          style={({ pressed }) => [
            styles.row,
            styles.rowAction,
            (pressed || exporting !== null) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.rowLabel}>
            {exporting === 'csv' ? t('settings.exporting') : t('settings.export')}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          onPress={exportHistoryTxt}
          disabled={exporting !== null}
          accessibilityRole="button"
          accessibilityLabel={t('settings.exportTxt')}
          style={({ pressed }) => [
            styles.row,
            styles.rowAction,
            (pressed || exporting !== null) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.rowLabel}>
            {exporting === 'txt' ? t('settings.exporting') : t('settings.exportTxt')}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          onPress={exportHistoryPdf}
          disabled={exporting !== null}
          accessibilityRole="button"
          accessibilityLabel={t('settings.exportPdf')}
          style={({ pressed }) => [
            styles.row,
            styles.rowAction,
            (pressed || exporting !== null) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.rowLabel}>
            {exporting === 'pdf' ? t('settings.exporting') : t('settings.exportPdf')}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          onPress={confirmClear}
          accessibilityRole="button"
          accessibilityLabel={t('settings.clear')}
          style={({ pressed }) => [styles.row, styles.rowAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.rowLabel, styles.danger]}>{t('settings.clear')}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Text style={styles.note}>{t('settings.historyLimit')}</Text>
        <Chips
          neon
          wrap
          options={HISTORY_LIMIT_OPTIONS.map((option) => ({
            value: String(option),
            label: option.toLocaleString(locale),
          }))}
          selected={String(historyLimit)}
          onSelect={(value) => {
            const next = Number(value);
            setHistoryLimit(next);
            void trimCalculations(next).then(reload);
          }}
        />
        <Text style={styles.note}>{t('settings.historyLimitHint')}</Text>

        <Text style={styles.section}>{t('settings.backup')}</Text>
        <Text style={styles.note}>{t('settings.backupCategories')}</Text>
        {(
          [
            ['history', t('settings.backupHistory'), includeHistory],
            ['favorites', t('settings.backupFavorites'), includeFavorites],
            ['preferences', t('settings.backupPreferences'), includePreferences],
          ] as const
        ).map(([category, label, selected]) => (
          <Pressable
            key={category}
            onPress={() => toggleBackupCategory(category)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.rowLabel}>{label}</Text>
            <View style={[styles.checkbox, selected && styles.checkboxOn]}>
              {selected ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
          </Pressable>
        ))}
        <Pressable
          onPress={exportBackup}
          disabled={backupBusy !== null}
          accessibilityRole="button"
          accessibilityLabel={t('settings.backupExport')}
          style={({ pressed }) => [
            styles.row,
            styles.rowAction,
            (pressed || backupBusy !== null) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.rowLabel}>
            {backupBusy === 'export' ? t('settings.backupExporting') : t('settings.backupExport')}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          onPress={importBackup}
          disabled={backupBusy !== null}
          accessibilityRole="button"
          accessibilityLabel={t('settings.backupImport')}
          style={({ pressed }) => [
            styles.row,
            styles.rowAction,
            (pressed || backupBusy !== null) && { opacity: 0.6 },
          ]}
        >
          <Text style={styles.rowLabel}>
            {backupBusy === 'import' ? t('settings.backupImporting') : t('settings.backupImport')}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Text style={styles.note}>{t('settings.backupNote')}</Text>

        <Pressable
          onPress={openPrivacy}
          accessibilityRole="link"
          accessibilityLabel={t('settings.privacy')}
          style={({ pressed }) => [styles.row, styles.rowAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.rowLabel}>{t('settings.privacy')}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Text style={styles.section}>{t('settings.about')}</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{t('settings.version')}</Text>
          <Text style={styles.rowValue}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
        <Text style={styles.note}>{t('settings.offline')}</Text>

        <Pressable
          onPress={() => router.push('/help')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, styles.rowAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.rowLabel}>{t('settings.help')}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/donate')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, styles.rowAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.rowLabel}>{t('settings.donate')}</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </ScrollView>

      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
    </SafeAreaView>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: {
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
    ...type.screenTitle,
    color: colors.text,
    textShadowColor: glow(colors.cyanDeep, 0.55),
    textShadowRadius: 10,
  },
  content: { paddingBottom: spacing.xl },
  section: {
    ...type.sectionLabel,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.22),
  },
  rowAction: { paddingHorizontal: 0 },
  rowPending: { opacity: 0.65 },
  rowLabel: { ...type.listTitle, fontSize: 16, color: colors.text, flexShrink: 1 },
  rowValue: { ...type.bodySmall, color: colors.violet, textAlign: 'right' },
  action: { minHeight: 44, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 4 },
  actionLabel: { ...type.controlLabel, color: colors.cyan },
  badge: {
    ...type.caption,
    color: colors.pink,
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.45),
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chevron: { color: colors.cyan, fontSize: 24 },
  danger: { color: colors.pink },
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
  note: { ...type.bodySmall, color: colors.violet, marginTop: spacing.md },
}));
