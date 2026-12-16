import { Platform } from 'react-native';
import {
  AdsConsent,
  AdsConsentDebugGeography,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';

export interface ConsentResult {
  canRequestAds: boolean;
  privacyOptionsRequired: boolean;
}

type ConsentInfo = Awaited<ReturnType<typeof AdsConsent.gatherConsent>>;

function mapConsent(info: ConsentInfo): ConsentResult {
  return {
    canRequestAds: info.canRequestAds,
    privacyOptionsRequired:
      info.privacyOptionsRequirementStatus ===
      AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
  };
}

/** Modo de teste do UMP: só existe em desenvolvimento e com a flag ligada. */
export function isUmpTestMode(): boolean {
  return __DEV__ && process.env.EXPO_PUBLIC_UMP_TEST_EEA === '1';
}

function consentOptions() {
  if (!isUmpTestMode()) return undefined;
  const rawTestDevices: string = process.env.EXPO_PUBLIC_UMP_TEST_DEVICE_IDS ?? '';
  const testDeviceIdentifiers = rawTestDevices
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  return {
    debugGeography: AdsConsentDebugGeography.EEA,
    testDeviceIdentifiers: testDeviceIdentifiers.length > 0 ? testDeviceIdentifiers : undefined,
    forceTesting: Platform.OS === 'android' ? true : undefined,
  };
}

export async function ensureConsent(): Promise<ConsentResult> {
  try {
    const info = await AdsConsent.gatherConsent(consentOptions());
    return mapConsent(info);
  } catch (error) {
    console.warn('Ads consent failed', error);
    return { canRequestAds: false, privacyOptionsRequired: false };
  }
}

export async function refreshConsent(): Promise<ConsentResult | null> {
  try {
    return mapConsent(await AdsConsent.getConsentInfo());
  } catch (error) {
    console.warn('Ads consent refresh failed', error);
    return null;
  }
}

export async function showPrivacyOptions(): Promise<ConsentResult | null> {
  try {
    await AdsConsent.showPrivacyOptionsForm();
    return await refreshConsent();
  } catch (error) {
    console.warn('Ads privacy options failed', error);
    return null;
  }
}
