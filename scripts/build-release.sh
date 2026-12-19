#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${SLYCALC_KEYSTORE_ENV:-$HOME/.config/slycalc/release/keystore.env}"
BUILD_ENV_FILE="${SLYCALC_BUILD_ENV:-$HOME/.config/slycalc/release/build.env}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Arquivo de credenciais não encontrado: $ENV_FILE" >&2
  echo "Defina SLYCALC_KEYSTORE_ENV ou crie o keystore seguindo o README." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
if [[ -f "$BUILD_ENV_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$BUILD_ENV_FILE"
fi
set +a

for var in SLYCALC_KEYSTORE_PATH SLYCALC_KEYSTORE_PASSWORD SLYCALC_KEY_ALIAS SLYCALC_KEY_PASSWORD; do
  if [[ -z "${!var:-}" ]]; then
    echo "Variável ausente em $ENV_FILE: $var" >&2
    exit 1
  fi
done

if [[ ! -f "$SLYCALC_KEYSTORE_PATH" ]]; then
  echo "Keystore não encontrado em $SLYCALC_KEYSTORE_PATH" >&2
  exit 1
fi

if [[ "${APP_VARIANT:-}" != "production" ]]; then
  echo "AVISO: APP_VARIANT não é 'production'. O build usará as unidades de teste do AdMob."
  echo "        Para publicar, defina APP_VARIANT=production e os IDs reais do AdMob."
fi

cd "$ROOT"

# Só regenera o projeto nativo quando o App ID do AdMob ou o plugin de assinatura
# ainda não estão aplicados; caso contrário preserva os caches de build.
NEEDS_PREBUILD=0
if ! grep -q "SLYCALC_KEYSTORE_PATH" android/app/build.gradle 2>/dev/null; then
  NEEDS_PREBUILD=1
fi
if [[ -n "${EXPO_PUBLIC_ADMOB_ANDROID_APP_ID:-}" ]] && \
   ! grep -q "android:value=\"${EXPO_PUBLIC_ADMOB_ANDROID_APP_ID}\"" android/app/src/main/AndroidManifest.xml 2>/dev/null; then
  NEEDS_PREBUILD=1
fi
if [[ "$NEEDS_PREBUILD" == "1" ]]; then
  echo "Atualizando projeto nativo (prebuild)..."
  npx expo prebuild --platform android --no-install >/dev/null
fi

# Mantém o projeto nativo alinhado à versão do app.json mesmo sem prebuild.
if [[ -f android/app/build.gradle ]]; then
  VERSION_CODE="$(node -p "require('./app.json').expo.android.versionCode")"
  VERSION_NAME="$(node -p "require('./app.json').expo.version")"
  sed -i -E \
    "s/^([[:space:]]*)versionCode [0-9]+/\1versionCode ${VERSION_CODE}/; s/^([[:space:]]*)versionName \"[^\"]*\"/\1versionName \"${VERSION_NAME}\"/" \
    android/app/build.gradle
fi

npm run android:prepare

cd android
if [[ "${1:-aab}" == "apk" ]]; then
  ./gradlew app:assembleRelease
  echo "APK: $ROOT/android/app/build/outputs/apk/release/app-release.apk"
else
  ./gradlew app:bundleRelease
  echo "AAB: $ROOT/android/app/build/outputs/bundle/release/app-release.aab"
fi
