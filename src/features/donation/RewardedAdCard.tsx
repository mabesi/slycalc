import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AdEventType,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

import {
  ensureConsent,
  isUmpTestMode,
  showPrivacyOptions,
} from '@/features/ads/consent';
import { adsEnabled, useAdsConfig } from '@/features/ads/config';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing } from '@/theme/tokens';
import { type } from '@/theme/typography';

const REAL_REWARDED_ID = process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID;

export function RewardedAdCard() {
  const { t } = useTranslation();
  const realAds = useAdsConfig((state) => state.realAds);
  const configLoading = useAdsConfig((state) => state.loading);
  const privacyOptionsRequired = useAdsConfig((state) => state.privacyOptionsRequired);
  const setPrivacyOptionsRequired = useAdsConfig(
    (state) => state.setPrivacyOptionsRequired,
  );

  const visible = !configLoading && adsEnabled(realAds);
  const useTestUnit = __DEV__ || !realAds || !REAL_REWARDED_ID;
  const umpTest = isUmpTestMode();
  const unitId = useTestUnit ? TestIds.REWARDED : (REAL_REWARDED_ID as string);

  const ad = useMemo(
    () =>
      RewardedAd.createForAdRequest(unitId, {
        requestNonPersonalizedAdsOnly: true,
      }),
    [unitId],
  );

  const rewardedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    let retry: ReturnType<typeof setTimeout> | null = null;

    const unsubscribeLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      if (cancelled) return;
      setReady(true);
      setFailed(false);
    });

    const unsubscribeEarned = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        rewardedRef.current = true;
      },
    );

    const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      setReady(false);
      if (rewardedRef.current) {
        rewardedRef.current = false;
        Alert.alert(t('donation.adThanks'));
      }
      ad.load();
    });

    const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, (error) => {
      console.warn('Rewarded ad failed', error);
      if (cancelled) return;
      setReady(false);
      setFailed(true);
      retry = setTimeout(() => {
        if (!cancelled) ad.load();
      }, 5000);
    });

    const start = async () => {
      if (!useTestUnit || umpTest) {
        const consent = await ensureConsent();
        if (cancelled) return;
        setPrivacyOptionsRequired(consent.privacyOptionsRequired);
        if (!consent.canRequestAds) {
          setFailed(true);
          return;
        }
      }
      ad.load();
    };

    void start();

    return () => {
      cancelled = true;
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
      if (retry) clearTimeout(retry);
    };
  }, [ad, visible, useTestUnit, umpTest, setPrivacyOptionsRequired, t]);

  if (!visible) return null;

  const show = () => {
    if (ready) ad.show();
  };

  const openPrivacyOptions = async () => {
    const consent = await showPrivacyOptions();
    if (!consent) return;
    setPrivacyOptionsRequired(consent.privacyOptionsRequired);
    if (!consent.canRequestAds) {
      setReady(false);
      setFailed(true);
      return;
    }
    if (!ready) {
      setFailed(false);
      ad.load();
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.note}>
        {useTestUnit ? t('donation.adNoteTest') : t('donation.adNote')}
      </Text>
      <Pressable
        onPress={show}
        disabled={!ready}
        accessibilityRole="button"
        accessibilityLabel={t('donation.watchAd')}
        style={({ pressed }) => [
          styles.button,
          !ready && { opacity: 0.55 },
          pressed && ready && { opacity: 0.75 },
        ]}
      >
        <Text style={styles.label}>
          {ready
            ? t('donation.watchAd')
            : failed
              ? t('donation.adError')
              : t('donation.adLoading')}
        </Text>
      </Pressable>

      {privacyOptionsRequired ? (
        <Pressable
          onPress={() => void openPrivacyOptions()}
          accessibilityRole="button"
          accessibilityLabel={t('donation.privacyOptions')}
          style={({ pressed }) => [styles.privacy, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.privacyLabel}>{t('donation.privacyOptions')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  card: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.4),
    backgroundColor: withAlpha(colors.violetShadow, 0.12),
    borderRadius: radius.sm,
  },
  note: { ...type.bodySmall, color: colors.violet, textAlign: 'center' },
  button: {
    marginTop: spacing.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.6),
    backgroundColor: withAlpha(colors.cyanShadow, 0.14),
  },
  label: { ...type.button, color: colors.cyanSoft },
  privacy: { minHeight: 44, marginTop: spacing.sm, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  privacyLabel: { ...type.bodySmall, color: colors.textMuted, textDecorationLine: 'underline' },
}));
