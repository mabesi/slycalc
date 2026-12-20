import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/themeStore';
import { Icon } from '@/features/home/icons';
import { HELP_TOPICS, type HelpTopic } from '@/features/help/content';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function HelpScreen() {
  useTheme();
  const router = useRouter();
  const { t, locale } = useTranslation();
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((current) => (current === id ? null : id));
  };

  const tools = HELP_TOPICS.filter((topic) => topic.group === 'tools');
  const general = HELP_TOPICS.filter((topic) => topic.group === 'general');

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
        <Text style={styles.title}>{t('help.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{t('help.intro')}</Text>

        <Text style={styles.section}>{t('help.tools')}</Text>
        {tools.map((topic) => (
          <AccordionItem
            key={topic.id}
            topic={topic}
            open={openId === topic.id}
            onToggle={() => toggle(topic.id)}
            locale={locale}
            t={t}
          />
        ))}

        <Text style={styles.section}>{t('help.general')}</Text>
        {general.map((topic) => (
          <AccordionItem
            key={topic.id}
            topic={topic}
            open={openId === topic.id}
            onToggle={() => toggle(topic.id)}
            locale={locale}
            t={t}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

interface AccordionItemProps {
  topic: HelpTopic;
  open: boolean;
  onToggle: () => void;
  locale: 'pt' | 'en' | 'es';
  t: (key: string) => string;
}

function AccordionItem({ topic, open, onToggle, locale, t }: AccordionItemProps) {
  const content = topic.content[locale];

  return (
    <View style={styles.topic}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.topicHeader, pressed && { opacity: 0.65 }]}
      >
        <View style={styles.topicIcon}>
          <Icon name={topic.icon} size={22} color={colors.cyan} strokeWidth={1.6} />
        </View>
        <Text style={styles.topicTitle}>{t(topic.titleKey)}</Text>
        <Text style={[styles.chevron, open && styles.chevronOpen]}>›</Text>
      </Pressable>

      {open ? (
        <View style={styles.topicBody}>
          <Text style={styles.body}>{content.intro}</Text>

          {content.steps.length > 0 ? (
            <View style={styles.steps}>
              {content.steps.map((step, index) => (
                <View key={`${topic.id}-step-${index}`} style={styles.stepRow}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {topic.group === 'tools' ? (
            <View style={styles.saveNote}>
              <Text style={styles.saveLabel}>{t('help.saveLabel')}</Text>
              <Text style={styles.body}>{t('help.saveTool')}</Text>
            </View>
          ) : null}

          {content.example ? (
            <View style={styles.example}>
              <Text style={styles.label}>{t('help.example')}</Text>
              <Text style={styles.body}>{content.example}</Text>
            </View>
          ) : null}

          {content.formula ? (
            <View style={styles.formula}>
              <Text style={[styles.label, styles.formulaLabel]}>{t('result.formula')}</Text>
              <Text style={styles.formulaText}>{content.formula}</Text>
            </View>
          ) : null}

          {content.tip ? (
            <View style={styles.tip}>
              <Text style={styles.tipLabel}>{t('help.tip')}</Text>
              <Text style={styles.body}>{content.tip}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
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
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
  intro: {
    ...type.bodySmall,
    color: colors.violet,
    marginBottom: spacing.lg,
  },
  section: {
    ...type.sectionLabel,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  topic: {
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.22),
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
  },
  topicIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
  },
  topicTitle: { ...type.listTitle, fontSize: 16, color: colors.text, flex: 1 },
  chevron: {
    color: colors.cyan,
    fontSize: 24,
    lineHeight: 26,
    transform: [{ rotate: '0deg' }],
  },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  topicBody: { paddingLeft: 60, paddingBottom: spacing.lg },
  body: {
    ...type.body,
    color: colors.violet,
    textAlign: 'justify',
  },
  steps: { marginTop: spacing.md },
  stepRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  stepNumber: {
    ...type.formula,
    fontSize: 14,
    lineHeight: 22,
    color: colors.pink,
    width: 18,
  },
  stepText: {
    ...type.body,
    color: colors.violet,
    flex: 1,
    textAlign: 'justify',
  },
  example: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.cyan,
    backgroundColor: withAlpha(colors.cyanShadow, 0.12),
  },
  label: {
    ...type.sectionLabel,
    fontSize: 12,
    color: colors.cyan,
    marginBottom: 4,
  },
  saveNote: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.cyan,
    backgroundColor: withAlpha(colors.cyanShadow, 0.12),
  },
  saveLabel: {
    ...type.sectionLabel,
    fontSize: 12,
    color: colors.cyan,
    marginBottom: 4,
  },
  formula: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.pinkDeep,
    backgroundColor: withAlpha(colors.violetShadow, 0.16),
  },
  formulaLabel: { color: colors.pink },
  formulaText: {
    ...type.formula,
    fontSize: 15,
    lineHeight: 21,
    color: colors.violetSoft,
  },
  tip: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.4),
    backgroundColor: withAlpha(colors.violetShadow, 0.12),
  },
  tipLabel: {
    ...type.sectionLabel,
    fontSize: 12,
    color: colors.pink,
    marginBottom: 4,
  },
}));
