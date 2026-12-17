const fs = require('fs');
const path = require('path');
const { withAppBuildGradle, withDangerousMod } = require('@expo/config-plugins');

const ROOM_KEEP_RULES = `
# WorkManager/Room: o Room instancia WorkDatabase_Impl por reflexão (newInstance()).
# Sem manter o construtor, o R8 remove <init>() e o app fecha ao abrir.
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
`;

function withRoomKeepRules(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (!current.includes('androidx.work.impl.WorkDatabase_Impl')) {
        fs.writeFileSync(file, `${current}${ROOM_KEEP_RULES}`);
      }
      return cfg;
    },
  ]);
}

const RELEASE_SIGNING = `
        release {
            if (System.getenv("SLYCALC_KEYSTORE_PATH") != null) {
                storeFile file(System.getenv("SLYCALC_KEYSTORE_PATH"))
                storePassword System.getenv("SLYCALC_KEYSTORE_PASSWORD")
                keyAlias System.getenv("SLYCALC_KEY_ALIAS")
                keyPassword System.getenv("SLYCALC_KEY_PASSWORD")
            }
        }`;

/**
 * Injeta a configuração de assinatura de release no build.gradle gerado.
 * As credenciais vêm de variáveis de ambiente e nunca ficam no repositório.
 */
module.exports = function withReleaseSigning(config) {
  config = withRoomKeepRules(config);
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withReleaseSigning: build.gradle precisa estar em Groovy');
    }

    let contents = cfg.modResults.contents;
    if (contents.includes('SLYCALC_KEYSTORE_PATH')) return cfg;

    if (!contents.includes('signingConfigs {')) {
      throw new Error('withReleaseSigning: bloco signingConfigs não encontrado');
    }

    contents = contents.replace(
      'signingConfigs {',
      `signingConfigs {${RELEASE_SIGNING}`,
    );

    contents = contents.replace(
      /(buildTypes[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      (match, prefix) =>
        `${prefix}signingConfig System.getenv("SLYCALC_KEYSTORE_PATH") != null ? signingConfigs.release : signingConfigs.debug`,
    );

    cfg.modResults.contents = contents;
    return cfg;
  });
};
