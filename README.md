# MABESI SLYCALC APP

<p align="center">
  <img src="assets/images/icon.png" alt="Ícone do Slycalc" width="100" height="100" />
  &nbsp;&nbsp;
  <img src="logo.png" alt="Slycalc" width="280" />
</p>

**Slycalc** é uma calculadora inteligente para o cotidiano, feita com React Native e Expo. Reúne 11 ferramentas numéricas, histórico reutilizável, ajuda didática e consultas externas opcionais. Funciona offline-first, sem backend próprio, sem conta e sem IA externa.

## 📱 Funcionalidades

- **Calculadora** com expressão editável, `%`, parênteses, `√`, `xʸ`, `1/x`, `±`, memória e “Ver etapas”.
- **Descontos** com desconto, acréscimo, variação, X% de Y e descontos sucessivos.
- **Comparador** de preços por kg, L, unidade, m e m², com vencedor e economia.
- **Rachar Conta** com estabelecimento, data/hora, pessoas, entradas/couvert/outros, partes diferentes e gorjeta.
- **Parcelas** sem juros e pela Tabela Price, com tabela de amortização.
- **Conversor** de comprimento, massa, volume, área, temperatura, velocidade, tempo, culinária e moedas.
- **Gas** para gasolina, álcool, diesel e flex, com preço médio ponderado no flex.
- **Regra de 3** direta e inversa em grade 2×2 com setas cruzadas.
- **Orçamento** com várias receitas, despesas categorizadas, teto e comprometimento.
- **Margem** com custo/preço, custo/margem e preço/margem.
- **Datas** com diferença, soma/subtração de períodos e idade.
- **Áreas** para retângulo, círculo e triângulo, com vãos, tinta e piso.
- **Histórico** em SQLite, salvo com `=` na calculadora ou **Salvar** nas ferramentas, com busca, favoritos, filtros por categoria/ferramenta, seleção múltipla, reabertura preenchida na ferramenta de origem, ordenação por recentes/favoritos, exclusão, limite configurável (padrão 2.000, preservando favoritos) e exportação CSV/TXT/PDF.
- **Backup JSON** com escolha de categorias (histórico, favoritos, preferências), checksum SHA-256 e importação por mesclar ou substituir.
- **Catálogo de ferramentas** com busca, 5 categorias e a ordem personalizada.
- **Ajuda em accordion** com conteúdo didático em português, inglês e espanhol.
- **Preferência de moeda** (Automático, BRL, USD, EUR, GBP).
- **Câmbio online opcional** com cache de 12 h, origem/data e fallback de provedor.
- **Doação por link externo**, sem pagamento in-app; o coração da Home pulsa em intervalos aleatórios.
- **Quatro temas** (Neon Xen, Modern, Ember e Orchid), cada um com modo escuro, claro e a opção de seguir o sistema.
- **Home personalizável**: ordem única das 11 ferramentas reordenável por arrastar, sendo as 8 primeiras os botões da Home (com ícone e nome), seções ocultáveis, sugestões por uso (≥ 5 usos em 14 dias) e restauração do padrão.
- **Anúncio recompensado** opcional somente na tela de doação, sempre não personalizado.

## 🛠️ Tecnologias

- **React Native** 0.88.2
- **Expo** ~58.1.3
- **TypeScript** ~6.0.3
- **Expo Router** — navegação em pilha, sem abas
- **decimal.js** + parser próprio (sem `eval`)
- **Zustand** — estado local
- **expo-sqlite** — histórico
- **AsyncStorage** — preferências e cache
- **expo-localization** + **i18n-js** — pt, en e es
- **react-native-svg** — ícones vetoriais
- **expo-file-system** + **expo-sharing** — exportação CSV/TXT/PDF e backup
- **js-sha256** — checksum do backup
- **react-native-google-mobile-ads** — apenas rewarded, na tela de doação

## 📋 Pré-requisitos

- Node.js 20 ou superior
- npm
- Android Studio + Android SDK + JDK 17 ou superior
- Um aparelho Android com depuração USB, ou emulador
- Xcode (opcional, apenas para iOS)

## 🚀 Instalação

1. **Clone o repositório**

```bash
git clone https://github.com/mabesi/slycalc.git
cd slycalc
```

2. **Instale as dependências**

```bash
npm install
```

3. **Gere e instale o dev build Android**

O projeto usa módulo nativo de anúncios e **não roda no Expo Go**:

```bash
npx expo run:android
```

4. **Inicie o Metro e conecte o aparelho**

```bash
npx expo start --localhost
adb reverse tcp:8081 tcp:8081
```

Se o bundle estiver velho:

```bash
npx expo start --clear
```

### eCryptfs

Se o projeto estiver em um home criptografado (eCryptfs), o dexing falha com “Nome de arquivo muito longo” — o limite é de 143 bytes por nome. Depois do prebuild, rode:

```bash
npm run android:prepare
```

O script troca os diretórios `android/build` dos módulos por symlinks em `/tmp`, onde o limite não existe.

## 📜 Scripts

- `npm start` — inicia o Metro
- `npm run android` — gera/instala o dev build Android
- `npm run android:prepare` — corrige os caminhos do build para eCryptfs
- `npm run android:build` — monta o APK debug arm64-v8a
- `npm run android:release` — assina e gera o AAB de release
- `npm run android:release:apk` — assina e gera o APK de release
- `npm run typecheck` — roda `tsc --noEmit`
- `npm run lint` — roda o lint do Expo
- `npm run audit:contrast` — verifica contraste AA das 8 paletas de tema
- `npm run version:patch` — correção de bug: sobe o patch (1.0.0 → 1.0.1)
- `npm run version:minor` — nova funcionalidade: sobe o minor (1.0.0 → 1.1.0)
- `npm run version:major` — mudança incompatível: sobe o major (1.0.0 → 2.0.0)
- `npm run version:code` — mantém a versão e só incrementa o `versionCode` (ex.: rebuild da mesma versão)

## 📦 Build Android local

```bash
npm run android:build
```

O APK de desenvolvimento fica em `android/app/build/outputs/apk/debug/app-debug.apk`. O build local é o caminho suportado; não há pipeline EAS configurado.

### Versionamento

Cada alteração gera uma nova versão, sempre incrementando o `versionCode` Android:

- **Correção de bug (`patch`)**: `npm run version:patch` — ex.: `1.0.0` → `1.0.1`.
- **Nova funcionalidade (`minor`)**: `npm run version:minor` — ex.: `1.0.0` → `1.1.0`.
- **Mudança incompatível (`major`)**: `npm run version:major` — ex.: `1.0.0` → `2.0.0`.

O script atualiza `app.json` (`expo.version` e `expo.android.versionCode`), `package.json` e `package-lock.json`. O build de release também sincroniza `versionName`/`versionCode` no projeto nativo.

### Assinatura de release

O keystore **não fica no repositório**. A configuração lê as credenciais de um arquivo local:

- Keystore: `~/.config/slycalc/release/slycalc-release.jks`
- Credenciais: `~/.config/slycalc/release/keystore.env` (permissão 600)
- Build de produção: `~/.config/slycalc/release/build.env` (permissão 600), com `APP_VARIANT=production` e os IDs reais do AdMob
- O plugin `plugins/withReleaseSigning.js` injeta a assinatura no `build.gradle` gerado.

Faça backup dos dois arquivos: sem o keystore não é possível atualizar o app na Play Store.

```bash
# AAB para a Play Store
npm run android:release

# APK assinado para teste/sideload
npm run android:release:apk
```

Saídas:

- `android/app/build/outputs/bundle/release/app-release.aab`
- `android/app/build/outputs/apk/release/app-release.apk`

Para o build de publicação, defina `APP_VARIANT=production` e os IDs reais do AdMob em `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID`, `EXPO_PUBLIC_ADMOB_IOS_APP_ID` e `EXPO_PUBLIC_ADMOB_REWARDED_ID`. Sem isso, o build usa as unidades de teste e o script avisa. A publicação na Play Store ainda depende da ficha da loja, do Data Safety e da revisão final.

## 🗂️ Estrutura do app

```
slycalc/
├── src/
│   ├── app/                    rotas do Expo Router
│   │   ├── index.tsx           Home
│   │   ├── calculator.tsx      Calculadora
│   │   ├── history.tsx         Histórico
│   │   ├── help.tsx            Ajuda em accordion
│   │   ├── settings.tsx        Configurações
│   │   ├── donate.tsx          Apoiar
│   │   ├── tools.tsx           Catálogo de ferramentas
│   │   └── tool/[id].tsx       Roteamento das 11 ferramentas
│   ├── core/math/              tokenizer, parser, avaliador e formatação
│   ├── features/
│   │   ├── ads/                configuração remota, UMP e consentimento
│   │   ├── calculator/         passos do cálculo
│   │   ├── donation/           cartão do anúncio recompensado
│   │   ├── help/               conteúdo didático em pt/en/es
│   │   ├── history/            categorias do histórico
│   │   ├── home/               Home Xen, ModernHome, visor, teclado e coração
│   │   ├── settings/           moeda, backup, categorias e PDF
│   │   └── tools/              telas e componentes das ferramentas
│   ├── i18n/                   catálogos pt, en e es
│   ├── storage/                SQLite do histórico
│   └── theme/                  tokens, fontes, tipografia e temas
├── assets/images/              ícone, wordmark, emblema e fundo
├── specs/                      especificação, decisões e capturas
└── scripts/                    preparação do build e auditoria de contraste
```

## 🌍 Internacionalização

- Idiomas: **português, inglês e espanhol**.
- O padrão é seguir o idioma do sistema; a troca fica no globo do cabeçalho da Home.
- O idioma define a região e o formato dos números:
  - `pt` → `pt-BR` → `1.234,56`
  - `en` → `en-US` → `1,234.56`
  - `es` → `es-ES` → `1.234,56`
- A moeda pode ser automática (segue a região) ou escolhida em Configurações: BRL, USD, EUR ou GBP.
- Datas e valores do histórico são formatados na região ativa.

## 🔐 Privacidade e dados

- Cálculo, histórico e preferências ficam **no aparelho**.
- Não há conta, backend próprio, telemetria de histórico nem envio de resultados.
- O histórico usa SQLite local e pode ser exportado em CSV, TXT ou PDF, ou apagado.
- O câmbio online é opcional e só é consultado quando o usuário toca em **Buscar cotação**.
- As cotações ficam em cache local por 12 h, com origem e data visíveis.
- A doação abre uma página externa; o app não processa pagamentos.
- O anúncio recompensado usa o **Google AdMob** somente na tela de doação, com consentimento UMP e anúncios sempre não personalizados.
- Backup e exportações são gerados localmente; a importação limita tamanho/profundidade e o CSV neutraliza fórmulas.
- A política de privacidade está publicada em `https://apps.mabesi.dev/slycalc/privacy_policy.html`.

## 🎨 Design

- Tema **Neon Xen**: obsidiana, índigo, âmbar, hexágonos e realce neon em roxo/ciano/magenta; a Home usa a arte cristalina e nós hexagonais.
- Tema **Modern**: azul-marinho/teal, atalhos quadrados/retangulares, teclado ao lado dos atalhos, botões com relevo (aro, face e base iluminada), números em ciano, operadores em verde e contornos violeta (referência `specs/img/new_calc.jpeg`).
- Tema **Ember**: mesmo layout do Modern em grafite quente, com números coral, operadores coral-escuro e atalhos em cobre.
- Tema **Orchid**: mesmo layout do Modern em ameixa profunda, com números lavanda, operadores rosa e atalhos violeta.
- Os quatro temas têm modo **escuro**, modo **claro** e a opção **seguir o sistema**, com a preferência salva no aparelho. O padrão de fábrica é **Neon Xen no modo escuro**.
- Cores, raios e fontes vêm de tokens dinâmicos (`src/theme/`) e nenhuma tela usa cor literal.
- Tipografia por tema em `src/theme/typography.ts` e escala das ferramentas em `toolType`.
- Ícones vetoriais próprios em `react-native-svg`.

## 🛡️ Segurança

- Nenhum segredo no código; IDs de anúncio de produção vêm de variáveis de build e builds de produção recusam unidades de teste.
- SQL do histórico 100% parametrizado; sem `eval`, `new Function` ou HTML dinâmico.
- Importação de backup limitada a 5 MB, 10 mil cálculos, JSON raso e checksum SHA-256.
- O keystore de release fica fora do repositório; o build lê as credenciais de variáveis de ambiente.
- CSV neutraliza fórmulas; câmbio e configuração remota usam HTTPS.
- `npm run audit:contrast` valida o contraste AA das 8 paletas.
- `npm audit` mantém avisos moderados em dependências de build/SVG, monitorados e sem caminho de exploração no app.

## ⚠️ Limitações conhecidas

- A ficha da Play Store (ícone, capturas, descrição e Data Safety) e a publicação ainda estão pendentes.
- O anúncio recompensado existe só na tela de doação, usa a unidade de teste em desenvolvimento e fica oculto em produção enquanto `realAds` for falso; a doação externa funciona sem ele.
- A build local depende do script de eCryptfs neste ambiente.
- Sem pipeline de CI configurado.

## 📄 Licença

Distribuído sob a licença **MIT**. Uso, cópia, modificação, fusão, publicação, distribuição e venda são permitidos, desde que o aviso de copyright e esta licença sejam mantidos.

Veja o texto completo em [LICENSE](./LICENSE).

## ⚠️ Isenção de responsabilidade

Use por sua conta e risco. Os cálculos são auxiliares e não substituem orientação contábil, financeira, fiscal ou jurídica. Confira sempre os resultados antes de tomar decisões.

## 🔐 Política de Privacidade

A política de privacidade do Slycalc está publicada em:

**https://apps.mabesi.dev/slycalc/privacy_policy.html**

## 📌 Sobre

O Slycalc nasceu para resolver contas do dia a dia sem depender de internet, conta ou planilha. É offline-first, sem backend próprio, e as consultas externas são opcionais e explícitas.

## 👨‍💻 Autor

**Plinio Mabesi**
- GitHub: [@mabesi](https://github.com/mabesi)
- Email: pliniomabesi@gmail.com

## 🤝 Contribuição

Sugestões e correções são bem-vindas. Abra uma issue no repositório do projeto.

## ⭐ Apoie o projeto

Se o Slycalc ajuda no seu dia a dia, considere apoiar o desenvolvimento em [apps.mabesi.dev/donate](https://apps.mabesi.dev/donate).

---

Feito com ❤️ por Plinio Mabesi
