# 14 — Publicação na Play Store

**Status:** assinatura de release configurada em D57; IDs reais do AdMob configurados em 16/12/2026; ficha da loja e envio pendentes.

---

## 1. Assinatura

| Item | Valor |
| :--- | :--- |
| Keystore | `~/.config/slycalc/release/slycalc-release.jks` (fora do repositório) |
| Credenciais | `~/.config/slycalc/release/keystore.env` (permissão 600) |
| Alias | `slycalc` |
| Validade | 10.000 dias |
| Plugin | `plugins/withReleaseSigning.js` |
| Variáveis | `SLYCALC_KEYSTORE_PATH`, `SLYCALC_KEYSTORE_PASSWORD`, `SLYCALC_KEY_ALIAS`, `SLYCALC_KEY_PASSWORD` |

**Faça backup do `.jks` e do `keystore.env` em local seguro.** Sem eles não é possível publicar atualizações.

```bash
npm run android:release       # AAB
npm run android:release:apk   # APK assinado
```

Saídas em `android/app/build/outputs/`.

---

## 2. Versionamento

**Regra (D67):** toda alteração gera nova versão, sempre incrementando o `versionCode`.

| Tipo de alteração | Comando | Exemplo |
| :--- | :--- | :--- |
| Correção de bug | `npm run version:patch` | `1.0.0` → `1.0.1` |
| Nova funcionalidade | `npm run version:minor` | `1.0.0` → `1.1.0` |
| Mudança incompatível | `npm run version:major` | `1.0.0` → `2.0.0` |
| Mesma versão, novo build | `npm run version:code` | mantém a versão e soma 1 no `versionCode` |

O script `scripts/bump-version.mjs` atualiza `app.json` (`expo.version` e `expo.android.versionCode`), `package.json` e `package-lock.json`. O build de release sincroniza `versionName`/`versionCode` no `android/app/build.gradle`. A versão atual é `1.0.0` (versionCode `2`).

---

## 3. Anúncios em produção

IDs reais do Slycalc:

| Item | Valor |
| :--- | :--- |
| App ID Android | `ca-app-pub-5835658762461800~9606452615` |
| Bloco Rewarded | `ca-app-pub-5835658762461800/6894685488` |
| App ID iOS | não configurado (build Android não exige) |

As credenciais de build ficam em `~/.config/slycalc/release/build.env` (permissão 600, fora do repositório):

```bash
APP_VARIANT=production
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=ca-app-pub-5835658762461800~9606452615
EXPO_PUBLIC_ADMOB_REWARDED_ID=ca-app-pub-5835658762461800/6894685488
# EXPO_PUBLIC_ADMOB_IOS_APP_ID=...  (somente se for publicar iOS)
```

O script `npm run android:release` carrega esse arquivo, aplica o App ID no `AndroidManifest` via prebuild quando necessário e gera o AAB de produção.

A configuração remota em `https://apps.mabesi.dev/appconfig.json` precisa ter `slycalc.realAds = true`; caso contrário o anúncio fica oculto em produção.

### UMP (consentimento)

No AdMob, criar e **publicar** a mensagem GDPR em **Privacy & messaging** para o app Slycalc, com a política de privacidade e os idiomas do app; configurar também US state regulations se houver distribuição nos EUA.

No app:

- `gatherConsent` roda ao abrir **Apoiar**, somente com unidade real (ou no modo de teste abaixo).
- Se o UMP exigir, aparece **Opções de privacidade** no cartão.
- Depois de fechar as opções de privacidade, o app reavalia o consentimento: bloqueia o anúncio se `canRequestAds` for falso ou carrega se voltar a ser permitido.

Teste em desenvolvimento (a mensagem precisa estar publicada e o `AndroidManifest` com o App ID real, gerado pelo `build.env`):

```bash
EXPO_PUBLIC_UMP_TEST_EEA=1 npx expo start --clear
```

- `EXPO_PUBLIC_UMP_TEST_EEA=1`: usa `debugGeography: EEA` e, no Android, `forceTesting` (somente em `__DEV__`).
- `EXPO_PUBLIC_UMP_TEST_DEVICE_IDS`: IDs de dispositivo de teste separados por vírgula (para aparelhos físicos/iOS).
- Sem a flag, o desenvolvimento continua pulando o UMP e usando o anúncio de teste.

Sem isso, o build usa as unidades de teste, o script avisa e o `app.config.ts` recusa IDs de teste quando `APP_VARIANT=production`.

---

## 4. Ficha da loja

| Item | Pendência |
| :--- | :--- |
| Nome | Slycalc |
| Descrição curta | Até 80 caracteres |
| Descrição completa | Até 4.000 caracteres |
| Ícone | 512 × 512 PNG |
| Feature graphic | 1024 × 500 PNG |
| Capturas | `specs/printscreen/09` a `16` (quatro temas × dois modos) |
| Categoria | Ferramentas |
| E-mail de contato | pliniomabesi@gmail.com |
| Política de privacidade | `https://apps.mabesi.dev/slycalc/privacy_policy.html` |
| Classificação de conteúdo | Questionário da Play |
| Declaração de anúncios | Sim, contém anúncios |
| Público-alvo | Adulto / não infantil |
| Acesso ao app | Sem login ou restrição |

### Data Safety

- Histórico e preferências ficam no aparelho; não há conta nem backend próprio.
- Exportações e backup são gerados localmente e compartilhados por ação do usuário.
- SDK de anúncios: Google Mobile Ads (AdMob), anúncios não personalizados, UMP quando exigido.
- Declarar coleta de identificadores de publicidade pelo SDK, conforme a política de privacidade.
- Exclusão de dados: apagar histórico no app ou desinstalar.

---

## 5. Checklist de envio

- [ ] Incrementar `versionCode`.
- [ ] Informar `APP_VARIANT=production` e os IDs reais do AdMob.
- [ ] Gerar o AAB assinado.
- [ ] Testar o AAB em faixa interna (instalação, cálculo, temas, histórico, backup, PDF, anúncio).
- [ ] Conferir a política de privacidade publicada.
- [ ] Preencher ficha, capturas e Data Safety.
- [ ] Revisar a declaração de anúncios e o consentimento UMP.
- [ ] Enviar para revisão.

---

## 6. Verificação do AAB

- Arquivo: `android/app/build/outputs/bundle/release/app-release.aab` (~80 MB, todos os ABIs e símbolos).
- Certificado: `CN=Slycalc, OU=Mobile, O=Mabesi, L=Sao Paulo, ST=SP, C=BR`.
- SHA-256 do certificado: `17:37:95:F2:15:DD:5D:A7:41:80:E4:DD:C4:5D:19:63:18:45:47:E3:55:EC:6A:EA:E8:70:C4:27:10:D1:06:FF`.
- Build de produção em 16/12/2026: `APP_VARIANT=production`, App ID `ca-app-pub-5835658762461800~9606452615` no manifesto e bloco `ca-app-pub-5835658762461800/6894685488` no bundle.
- Cópia fora do repositório: `../slycalc-release/slycalc-1.0.0-vc2.aab`.
- **16/12/2026 — correção R8:** o primeiro APK de release fechava ao abrir (WorkManager/`WorkDatabase_Impl` sem construtor após R8). Regra `-keep` adicionada em D60; APK e AAB regenerados; o APK foi instalado no aparelho físico (processo sobe sem crash) e aberto no emulador `Pixel_API_35` (Home e Apoiar funcionando).
