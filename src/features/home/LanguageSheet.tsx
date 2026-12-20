import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  LOCALE_CODES,
  LOCALE_FLAGS,
  LOCALE_LABELS,
  useLocaleStore,
  type Locale,
  type LocalePreference,
} from '@/i18n';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, withAlpha } from '@/theme/tokens';

interface LanguageSheetProps {
  visible: boolean;
  onClose: () => void;
}

const LOCALES: Locale[] = ['pt', 'en', 'es'];

export function LanguageSheet({ visible, onClose }: LanguageSheetProps) {
  const insets = useSafeAreaInsets();
  const { t, system } = useTranslation();
  const preference = useLocaleStore((state) => state.preference);
  const setPreference = useLocaleStore((state) => state.setPreference);

  const select = (value: LocalePreference) => {
    setPreference(value);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')} />
      <View style={[styles.sheet, { paddingBottom: 18 + insets.bottom }]}>
        <Text style={styles.title}>{t('language.title')}</Text>

        <Row
          flag={LOCALE_FLAGS[system]}
          label={t('language.auto')}
          detail={`${t('language.system')} · ${LOCALE_LABELS[system]}`}
          active={preference === 'auto'}
          onPress={() => select('auto')}
        />

        {LOCALES.map((locale) => (
          <Row
            key={locale}
            flag={LOCALE_FLAGS[locale]}
            label={LOCALE_LABELS[locale]}
            detail={LOCALE_CODES[locale]}
            active={preference === locale}
            onPress={() => select(locale)}
          />
        ))}
      </View>
    </Modal>
  );
}

interface RowProps {
  flag: string;
  label: string;
  detail: string;
  active: boolean;
  onPress: () => void;
}

function Row({ flag, label, detail, active, onPress }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.flag}>{flag}</Text>
      <Text style={[styles.rowLabel, active && styles.rowLabelActive]}>{label}</Text>
      <Text style={styles.rowDetail}>{detail}</Text>
      <Text style={styles.check}>{active ? '✓' : ''}</Text>
    </Pressable>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: withAlpha(colors.bg, 0.62),
  },
  sheet: {
    backgroundColor: colors.onAccent,
    borderTopWidth: 1,
    borderTopColor: withAlpha(colors.accent, 0.35),
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.text,
    marginBottom: 6,
  },
  row: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.steel, 0.09),
  },
  flag: { fontSize: 18, lineHeight: 22 },
  rowLabel: { fontFamily: fonts.syne, fontSize: 14, color: colors.text, flex: 1 },
  rowLabelActive: { color: colors.accentBright },
  rowDetail: { fontFamily: fonts.mono, fontSize: 11.5, color: colors.textMuted },
  check: { fontFamily: fonts.mono, fontSize: 15, color: colors.accent, width: 18, textAlign: 'right' },
}));
