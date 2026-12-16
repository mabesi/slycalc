import type { ExpoConfig } from 'expo/config';

import base from './app.json';

const TEST_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const TEST_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';
const TEST_ID_PREFIX = /^ca-app-pub-3940256099942544[~/]/;
const APP_ID_PATTERN = /^ca-app-pub-\d{16}~\d{10}$/;
const REWARDED_ID_PATTERN = /^ca-app-pub-\d{16}\/\d{10}$/;

function isTestId(value: string): boolean {
  return TEST_ID_PREFIX.test(value);
}

const androidAppId =
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID?.trim() || TEST_ANDROID_APP_ID;
const configuredIosAppId = process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID?.trim();
const iosAppId = configuredIosAppId || TEST_IOS_APP_ID;
const rewardedId = process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID?.trim();

const isProduction =
  process.env.EAS_BUILD_PROFILE === 'production' ||
  process.env.APP_VARIANT === 'production';

if (isProduction) {
  const problems: string[] = [];
  if (isTestId(androidAppId) || androidAppId === TEST_ANDROID_APP_ID || !APP_ID_PATTERN.test(androidAppId)) {
    problems.push('EXPO_PUBLIC_ADMOB_ANDROID_APP_ID');
  }
  // O ID iOS só é obrigatório quando informado (build Android não exige app iOS no AdMob).
  if (
    configuredIosAppId &&
    (isTestId(iosAppId) || iosAppId === TEST_IOS_APP_ID || !APP_ID_PATTERN.test(iosAppId))
  ) {
    problems.push('EXPO_PUBLIC_ADMOB_IOS_APP_ID');
  }
  if (!rewardedId || isTestId(rewardedId) || !REWARDED_ID_PATTERN.test(rewardedId)) {
    problems.push('EXPO_PUBLIC_ADMOB_REWARDED_ID');
  }
  if (problems.length > 0) {
    throw new Error(
      `Production build needs valid AdMob IDs: ${problems.join(', ')}`,
    );
  }
}

const baseConfig = base.expo as ExpoConfig;

const plugins = (baseConfig.plugins ?? []).map((plugin) => {
  const name = Array.isArray(plugin) ? plugin[0] : plugin;
  if (name !== 'react-native-google-mobile-ads') return plugin;
  return [
    name,
    {
      androidAppId,
      iosAppId,
    },
  ] as [string, Record<string, string>];
}) as ExpoConfig['plugins'];

const config: ExpoConfig = {
  ...baseConfig,
  plugins,
};

export default config;
