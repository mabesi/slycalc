import {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';

export interface ConsentResult {
  canRequestAds: boolean;
  privacyOptionsRequired: boolean;
}

export async function ensureConsent(): Promise<ConsentResult> {
  try {
    const info = await AdsConsent.gatherConsent();
    return {
      canRequestAds: info.canRequestAds,
      privacyOptionsRequired:
        info.privacyOptionsRequirementStatus ===
        AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
    };
  } catch (error) {
    console.warn('Ads consent failed', error);
    return { canRequestAds: false, privacyOptionsRequired: false };
  }
}

export async function showPrivacyOptions(): Promise<void> {
  try {
    await AdsConsent.showPrivacyOptionsForm();
  } catch (error) {
    console.warn('Ads privacy options failed', error);
  }
}
