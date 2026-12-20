import { Image, ImageBackground } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, createThemedStyles, withAlpha } from '@/theme/tokens';
import { CalcControls } from '@/features/home/CalcControls';
import { HexNodes } from '@/features/home/HexNodes';
import { HomeFooter } from '@/features/home/HomeFooter';
import { HomeHeader } from '@/features/home/HomeHeader';
import { HomeScaleContext } from '@/features/home/HomeScale';
import { Keypad } from '@/features/home/Keypad';
import { LanguageSheet } from '@/features/home/LanguageSheet';
import { ModernHome } from '@/features/home/ModernHome';
import { PrismDisplay } from '@/features/home/PrismDisplay';
import { useCalculator } from '@/features/home/useCalculator';
import { useTranslation } from '@/i18n/useTranslation';
import { useHistoryStore } from '@/features/home/historyStore';
import { suggestionFor, useHomePrefs } from '@/features/home/homePrefs';
import { toolDef } from '@/features/home/tools';
import { useTheme } from '@/theme/themeStore';

const fundo = require('../../assets/images/fundo.jpg');
const emblema = require('../../assets/images/emblema.webp');

const BASE_W = 390;
const STAGE_H = 650;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [, setFocusTick] = useState(0);
  const [focused, setFocused] = useState(true);
  const lastSuggestionRef = useRef<string | null>(null);
  const { t, decimalSeparator } = useTranslation();
  const calc = useCalculator(decimalSeparator);
  const loadHistory = useHistoryStore((state) => state.load);
  const { theme, mode } = useTheme();
  const modern = theme !== 'xen';
  const order = useHomePrefs((state) => state.order);
  const hiddenSections = useHomePrefs((state) => state.hiddenSections);
  const usage = useHomePrefs((state) => state.usage);
  const dismissedSuggestions = useHomePrefs((state) => state.dismissedSuggestions);
  const acceptSuggestion = useHomePrefs((state) => state.acceptSuggestion);
  const dismissSuggestion = useHomePrefs((state) => state.dismissSuggestion);
  const suggestionId = suggestionFor({ order, usage, dismissedSuggestions, hiddenSections });

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      setFocusTick((tick) => tick + 1);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    if (!focused || !suggestionId || lastSuggestionRef.current === suggestionId) return;
    const tool = toolDef(suggestionId);
    if (!tool) return;
    lastSuggestionRef.current = suggestionId;
    Alert.alert(
      t('home.suggestionTitle', { tool: t(tool.labelKey) }),
      t('home.suggestionBody'),
      [
        {
          text: t('home.suggestionDismiss'),
          style: 'cancel',
          onPress: () => dismissSuggestion(suggestionId),
        },
        {
          text: t('home.suggestionAdd'),
          onPress: () => acceptSuggestion(suggestionId),
        },
      ],
      { cancelable: false },
    );
  }, [focused, suggestionId, t, acceptSuggestion, dismissSuggestion]);

  const scale = width / BASE_W;
  const designW = BASE_W * scale;

  if (modern) {
    return (
      <View style={styles.root}>
        <ModernHome
          key={`${theme}-${mode}`}
          expression={calc.displayExpression}
          display={calc.display}
          error={calc.error}
          onKey={calc.press}
          separator={decimalSeparator}
          onLanguage={() => setLanguageOpen(true)}
          onAllTools={() => router.push('/tools')}
          onHistory={() => router.push('/history')}
          onCalculator={() =>
            router.push({ pathname: '/calculator', params: { expression: calc.expression } })
          }
          onHelp={() => router.push('/help')}
          onSettings={() => router.push('/settings')}
          onDonate={() => router.push('/donate')}
          onSelectTool={(route) => router.push(route as never)}
          onCustomize={() => router.push('/home-customize')}
          topInset={insets.top}
          bottomInset={insets.bottom}
        />
        <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ImageBackground source={fundo} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View
        style={[
          styles.scrim,
          mode === 'light' && { backgroundColor: withAlpha(colors.bg, 0.94) },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 20 * scale,
        }}
        showsVerticalScrollIndicator={false}
      >
        <HomeScaleContext.Provider key={`${theme}-${mode}`} value={scale}>
          <View style={{ width: designW, height: STAGE_H * scale, alignSelf: 'center' }}>
            <Image
              source={emblema}
              contentFit="contain"
              style={{
                position: 'absolute',
                top: 52 * scale,
                left: (designW - 412 * scale) / 2,
                width: 412 * scale,
                height: 618 * scale,
                opacity: mode === 'light' ? 0.16 : 1,
              }}
            />

            {hiddenSections.includes('primaryTools') ? null : <HexNodes />}
            {hiddenSections.includes('quickCalc') ? null : (
              <PrismDisplay
                expression={calc.displayExpression}
                value={calc.display}
                error={calc.error}
                onPress={() =>
                  router.push({ pathname: '/calculator', params: { expression: calc.expression } })
                }
              />
            )}
            <CalcControls onKey={calc.press} />
            <Keypad onKey={calc.press} separator={decimalSeparator} />

            <HomeHeader onLanguage={() => setLanguageOpen(true)} />
          </View>

          <View style={{ width: designW, alignSelf: 'center' }}>
            <HomeFooter
              onAllTools={() => router.push('/tools')}
              onHistory={() => router.push('/history')}
              onCustomize={() => router.push('/home-customize')}
            />
          </View>
        </HomeScaleContext.Provider>
      </ScrollView>

      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: withAlpha(colors.bg, 0.72),
  },
}));
