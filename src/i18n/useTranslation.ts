import { useCurrencyStore } from '@/features/settings/currency';
import { i18n, localeDecimalSeparator, resolveLocale, systemLocale, useLocaleStore } from './index';

export function useTranslation() {
  const preference = useLocaleStore((state) => state.preference);
  const currency = useCurrencyStore((state) => state.currency);
  const locale = resolveLocale(preference);
  i18n.locale = locale;

  return {
    t: (key: string, options?: Record<string, unknown>) => i18n.t(key, options),
    locale,
    decimalSeparator: localeDecimalSeparator(locale),
    system: systemLocale(),
    preference,
    currency,
  };
}
