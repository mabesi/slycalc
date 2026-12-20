import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { toolType } from './typography';
import { CURRENCIES, unitLabel } from './conversor';

interface CurrencyPickerProps {
  visible: boolean;
  title: string;
  selected: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function CurrencyPicker({
  visible,
  title,
  selected,
  onSelect,
  onClose,
}: CurrencyPickerProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (visible) setQuery('');
  }, [visible]);

  const term = query.trim().toLowerCase();
  const currencies = CURRENCIES.filter((unit) => {
    if (!term) return true;
    return unit.id.toLowerCase().includes(term) || unitLabel(unit, t).toLowerCase().includes(term);
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modal}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.closeLabel}>{t('common.close')}</Text>
          </Pressable>
        </View>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('conversor.searchCurrency')}
          placeholderTextColor={colors.textMuted}
          style={styles.search}
          selectionColor={colors.accent}
          autoCapitalize="characters"
        />

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
        >
          {currencies.map((unit) => {
            const active = unit.id === selected;
            return (
              <Pressable
                key={unit.id}
                onPress={() => onSelect(unit.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
              >
                <View style={styles.rowBody}>
                  <Text style={styles.code}>{unit.id}</Text>
                  <Text style={styles.name}>{unitLabel(unit, t)}</Text>
                </View>
                {active ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  modal: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: withAlpha(colors.bg, 0.62) },
  sheet: {
    maxHeight: '75%',
    backgroundColor: colors.onAccent,
    borderTopWidth: 1,
    borderTopColor: withAlpha(colors.cyanDeep, 0.55),
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  title: {
    ...toolType.listTitle,
    fontSize: 18,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 9,
    flex: 1,
  },
  close: { minHeight: 44, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 8 },
  closeLabel: { ...toolType.label, color: colors.pink },
  search: {
    ...toolType.label,
    fontFamily: fonts.ui,
    color: colors.text,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.45),
    backgroundColor: withAlpha(colors.violetDeepest, 0.45),
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  list: { paddingBottom: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.2),
    gap: spacing.md,
  },
  rowBody: { flex: 1, minWidth: 0 },
  code: { ...toolType.label, color: colors.text },
  name: { ...toolType.body, fontSize: 14, lineHeight: 19, color: colors.violet, marginTop: 2 },
  check: { color: colors.cyan, fontSize: 20 },
}));
