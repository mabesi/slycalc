# Slycalc — Análise de conflitos e consolidação das especificações

> **Assets:** as imagens Gemini e `Sem título.webp` citadas abaixo foram removidas do repositório em D55; as referências são históricas.


**Versão:** 1.0 (análise consolidada)
**Data:** 11/12/2026
**Função deste documento:** identificar contradições entre os documentos e as imagens, propor resolução e isolar o que realmente depende de decisão do produto. As decisões já foram tomadas e estão em `5_registro_de_decisoes.md`; a especificação vigente é `4_especificacao_final.md`.

---

## 1. Inventário das fontes

| Fonte | O que é | Estado | Autoridade |
| :--- | :--- | :--- | :--- |
| `1_slycalc_concept.md` | Evolução do conceito + pesquisa de mercado + revisões de premissa | 2.013 linhas, acumulativo | **Alta** para escopo e posicionamento (é o documento mais recente em conteúdo de produto) |
| `2_slycalc_questions.md` | Especificação v0.1 + entrevista de *product discovery* | 1.008 linhas, 9 de 10 perguntas respondidas | **Alta** para decisões fechadas (é onde o usuário respondeu) |
| `tela_slycalc.md` | Pacote de implementação do tema "Monólito Cristalino de Obsidiana" (assets, telas, código) | 721 linhas | **Média** — é concretização visual, mas foi escrita sob premissas antigas (100% offline, uma única identidade) |
| `img/slycalc.jpeg`, `img/Sem título.webp` | Mockups da Home Obsidiana (PT e EN) | Aprovados como direção visual | **Alta** para estética, **nula** para regra de negócio |
| `img/Gemini_Generated_Image_*` (3 imagens) | Assets gerados: fundo obsidiana, núcleo prismático, nó hexagonal, tecla facetada | Brutos | **Média** — precisam de recorte, otimização e fallback vetorial |
| `img/…64kykx64kykx64ky2.jpeg` | Núcleo prismático do visor (cristal horizontal com veios âmbar) | Asset | idem |

**Diagnóstico geral:** o projeto tem um conceito maduro e uma direção visual madura, mas nunca foram reconciliados. O `tela_slycalc.md` foi gerado a partir do conceito *anterior* às decisões 3, 6 e 7, e por isso trata o app como offline absoluto, com um único tema e sem abas. Se implementado como está, ele anula três requisitos marcados como obrigatórios.

---

## 2. Decisões já fechadas — não reabrir sem justificativa

Registradas em `2_slycalc_questions.md`. São a base da consolidação.

| ID | Decisão | Escolha | Evidência |
| :--- | :--- | :--- | :--- |
| D01 | Independência dos layouts | **B** — mesma estrutura funcional, composições visuais e organizacionais diferentes | `2:605`, `2:617` |
| D02 | Plataforma | **React Native + Expo**; Android primeiro, iOS depois, base única | `2:652` |
| D03 | Aparência | **Claro + escuro em todos os layouts** (5 × 2 = 10 combinações) | `2:696`, `2:702` |
| D04 | Home | **Híbrida** — personalização manual + sugestões locais que exigem aprovação | `2:736`, `2:746` |
| D05 | Calculadora | **Básica aprimorada** — 4 operações, %, parênteses, √, potência, inverso, memória, histórico | `2:778`, `2:786` |
| D06 | Conversor de moedas | **Manual + online com cache** — taxa automática, manual e última cotação local | `2:828`, `2:836` |
| D07 | Conectividade | **Offline-first expansível** — online opcional, por ferramenta, com cache e fallback | `2:872`, `2:878` |
| D08 | Idioma | **Multilíngue desde o início**, lançamento em PT-BR | `2:923`, `2:929` |
| D09 | Dados | **Local + backup do sistema + exportação/importação manual versionada** | `2:961`, `2:967` |

**Consequência direta:** qualquer trecho do `tela_slycalc.md` que afirme "100% offline", "sem nenhuma conexão de rede" ou "um único tema escuro" está **inválido** e deve ser corrigido, não reinterpretado.

---

## 3. Conflitos identificados

Cada conflito recebe uma resolução recomendada. As marcações **[BLOQUEANTE]** exigem decisão sua; as demais são resolvíveis por consequência lógica das decisões acima.

### 3.1 Produto e escopo

#### C01 — Quantos temas visuais existem no MVP? **[BLOQUEANTE]**
- **Evidência:** `2:54` (`REQ-004` — "Cinco layouts selecionáveis", prioridade *Obrigatório*), `2:262-341` (os cinco), `2:702` (5 × 2). Em oposição, `tela_slycalc.md:1` define **uma** identidade ("Monólito Cristalino de Obsidiana") e `:5` a chama de "mockup aprovado".
- **Por que importa:** 5 identidades × 2 modos = 10 superfícies visuais completas. Isso é, realisticamente, o maior custo do projeto — e o maior risco de atrasar a entrega de valor funcional.
- **Resolução recomendada:** manter o requisito de 5 temas **no produto**, mas não no MVP. A arquitetura nasce orientada a tokens + *slots* de composição (D01), o tema Obsidiana (que já está desenhado) vira o **tema 05 — Xen**, e o MVP entrega **Xen + Pure**. Classic, Playful e Neo entram como versões seguintes, sem refatoração.
- **Impacto se ignorado:** ou o app atrasa meses, ou o requisito obrigatório é descumprido silenciosamente.

#### C02 — Quantas ferramentas no escopo inicial?
- **Evidência:** `1:1941` ("10 a 12 ferramentas"), `1:2007` ("12 ferramentas selecionadas") × `2:76-128` (Grupos A/B/C: 6 P0 + 6 P1 + ocasionais) × `tela:57-65` (**8** telas, com Descontos e Parcelamentos **fundidos** em uma só).
- **Resolução recomendada:** o número canônico é **12 ferramentas = 6 P0 + 6 P1**. No MVP, implementar os 6 P0 + Calculadora + Histórico. Descontos e Parcelas são **ferramentas separadas** (públicos e fluxos diferentes), ainda que o tema possa apresentá-las no mesmo card.
- **Observação:** `tela` não prevê "Datas e períodos" nem "Áreas e medidas", ambas P1 aprovadas em `1:1997`/`1:2002`. É omissão, não veto.

#### C03 — Qual é a taxonomia de categorias?
- **Evidência:** `1:611-658` → 5 categorias (Matemática, Finanças, Compras, Cotidiano, Conversores); `1:1189-1221` → **8** categorias (inclui Mercado financeiro e Economia/indicadores); `2:76-128` → 3 grupos de prioridade; `tela:648-653` → 5 categorias.
- **Resolução recomendada:** **uma única taxonomia de navegação, com 5 categorias** (as de `1:611` e `tela:648`). "Mercado financeiro" e "Economia" **não são categorias** no MVP — viram *campos* dentro de Finanças (câmbio, inflação) quando/se forem aprovados. Grupos A/B/C são prioridade de desenvolvimento, não navegação.

#### C04 — A entrada em linguagem natural entra no MVP? **[BLOQUEANTE]**
- **Evidência:** `1:202-215` propõe parser semântico PT-BR ("15% de 230", "230 dividido em 8 vezes"); `2:8` e `1:1907` dizem explicitamente que **não** precisamos de linguagem natural sofisticada; `2:172-183` define a calculadora como entrada por teclado.
- **Resolução recomendada:** **não** no MVP. A "inteligência" local aprovada é a de `1:1899-1905` (entrada contextual, preenchimento, comparação, personalização, reutilização). Reconhecimento de padrões simples de % e parcelamento pode entrar como P1, com escopo fechado.

#### C05 — Monetização nunca foi decidida
- **Evidência:** `2:991-1008` — Pergunta 10 sem resposta; o documento termina aí.
- **Por que importa:** define se haverá paywall, quais temas/ferramentas são pagos, e se há SDK de anúncios (que conflita com o posicionamento "sem interrupções" de `1:1015-1023`).
- **Resolução recomendada:** sem anúncios, sem SDK de terceiros. Modelo freemium com compra única para desbloquear temas e ferramentas P1 — coerente com a privacidade e com a reclamação de mercado sobre ads.

### 3.2 Navegação e experiência

#### C06 — Abas inferiores ou pilha a partir da Home? **[BLOQUEANTE]**
- **Evidência:** `2:132-157` (4 áreas: Home, Calcular, Ferramentas, Histórico + Configurações no cabeçalho) × `tela:78` ("a Home **não** utiliza barra de abas inferior... navega via pilha"). O mockup reforça a segunda opção.
- **Por que importa:** muda o esqueleto de todas as telas e o componente de navegação.
- **Resolução recomendada (híbrida):** manter as **4 abas** (descoberta e previsibilidade, que a pesquisa de mercado aponta como diferencial) e usar a composição do mockup **dentro** da aba Home (prisma central + nós hexagonais). O prisma leva à Calculadora, os nós levam às ferramentas, e a aba Histórico deixa de ser um nó duplicado.
- **Impacto:** preserva a estética aprovada sem perder a navegação previsível exigida em `2:350`.

#### C07 — Hierarquia da Home
- **Evidência:** `2:158-171` (cálculo rápido → 4 ferramentas → demais → recentes → indicadores opcionais) × `tela:82` (prism + 8 nós + teclado 3×4 central).
- **Resolução recomendada:** a Home do tema Obsidiana é uma **variação de composição** permitida por D01, mas precisa conter os mesmos *slots*: `quickCalc`, `primaryTools` (4), `allTools`, `recent`, `indicators` (oculto por padrão). O teclado completo permanece na aba Calculadora; na Home, o prisma é o acesso ao cálculo rápido.

#### C08 — "Histórico" e "Matemática" como nós da Home
- **Evidência:** `tela:82` lista Histórico e Matemática entre os 8 nós; `2:150` define ambos como abas.
- **Resolução recomendada:** remover a duplicação. Os nós da Home apontam para **ferramentas** (Orçamento, Descontos, Parcelas, Comparador, Conversores, Combustível, Regra de três, Margem). Histórico e Calculadora ficam nas abas.

#### C09 — "Gráficos" como nó vs regra 80/20
- **Evidência:** `tela:82` inclui um nó "Gráficos"; `1:1055` coloca gráficos em **P2**; `1:1935` proíbe exibir gráfico quando um número resolve.
- **Resolução recomendada:** remover o nó no MVP. Gráficos existem **dentro** de ferramentas onde agregram valor (juros compostos, orçamento), nunca como destino próprio.

#### C10 — Capacidade da calculadora
- **Evidência:** D05 (`2:786`) fecha "básica aprimorada" (sem seno/cosseno/log) × `tela:83` mostra faixa científica com `√, xʸ, %, ( ), π, frações`.
- **Resolução recomendada:** `√`, `xʸ`, `%`, parênteses e frações **estão dentro** de D05. **Remover** `π`, funções trigonométricas e logaritmos do MVP. Frações entram como ferramenta, não como tecla.

### 3.3 Conectividade e dados externos

#### C11 — "100% offline" vs offline-first expansível
- **Evidência:** `tela:1`, `tela:16`, `tela:641` ("sem nenhuma conexão de rede") × D07 (`2:878`) e `1:1185` (Local-First + Open Data).
- **Resolução:** **prevalece D07**. O `tela_slycalc.md` está desatualizado neste ponto. A redação correta é: *"nenhuma funcionalidade essencial depende de internet; consultas externas são opcionais, explícitas e com cache"*.

#### C12 — Conversor de moedas
- **Evidência:** D06 (`2:836`) exige cotação automática + cache + taxa manual + origem + data × `tela:41` só prevê conversores offline.
- **Resolução:** implementar exatamente D06 (`FX-001` a `FX-009`, `2:838-848`). A tela do conversor precisa de um bloco de procedência: fonte, horário, "desatualizado" quando aplicável.

#### C13 — O `Data Sources Manager` não existe no pacote de implementação
- **Evidência:** `1:1362-1430` define o módulo (seleção, fallback, cache, validação, normalização) × `tela:29-66` não tem `data/`, `providers/` nem `sources/`.
- **Resolução:** módulo obrigatório na arquitetura, mesmo que o MVP só conecte **uma** fonte (PTAX/Frankfurter). Sem ele, C12 e C11 não se sustentam.

#### C14 — Indicadores de mercado na Home
- **Evidência:** `1:1519-1580` propõe dólar/Bitcoin/Selic/IPCA na Home; `1:1848` e `2:171` dizem que **não** devem aparecer por padrão.
- **Resolução:** seção `indicators` **oculta por padrão**, ativável em Configurações. Nunca no MVP como conteúdo inicial.

### 3.4 Persistência, precisão e histórico

#### C15 — Tecnologia de armazenamento
- **Evidência:** `tela:35` ("MMKV ou AsyncStorage") e `tela:646` (AsyncStorage, array JSON reescrito inteiro a cada gravação).
- **Problema real:** MMKV exige *dev client*/prebuild no Expo; AsyncStorage reescrevendo 500 registros por cálculo é O(n) e frágil para busca/filtro/paginação.
- **Resolução recomendada:** **`expo-sqlite`** para histórico/favoritos (consulta, busca, paginação, exclusão em lote) e **AsyncStorage** apenas para preferências simples. Ambos funcionam no Expo sem *dev client*.

#### C16 — Precisão numérica
- **Evidência:** `2:489` exige representação decimal adequada e proíbe erro de ponto flutuante binário × `tela:514-517` usa `parseFloat` + `replace(',', '.')`.
- **Resolução:** **proibido** `parseFloat` no motor. Usar `decimal.js` (puro JS, offline, sem native). O motor expõe `Decimal`, nunca `number`, para dinheiro. Formatação (pt-BR) separada do valor interno.

#### C17 — Histórico incompleto no pacote de implementação
- **Evidência:** `2:196-205` (busca, filtros, exclusão individual **e múltipla**, favoritos, reutilização, edição, agrupamento, exportação) × `tela:639-699` (append, favoritar, limpar; teto fixo de 500; sem busca, sem exclusão individual, sem exportação, sem versão de schema).
- **Resolução:** implementar o contrato de `2:196-205`. Teto de 500 vira **política configurável** (padrão 2.000), não constante. Exportação: CSV e TXT no MVP; PDF em P1 (`1:1013`).

#### C18 — Backup e migração
- **Evidência:** D09 (`2:967-989`) exige exportar/importar com validação de integridade e versão × `tela` não tem nada disso.
- **Resolução:** arquivo `.slycalc.json` versionado (`schemaVersion`), com `checksum`, importação **não destrutiva** (mesclar ou substituir, com confirmação) e migrações encadeadas.

### 3.5 Design system e imagens

#### C19 — Design system: 10 superfícies vs um arquivo de tokens escuros
- **Evidência:** D03 (`2:702`) exige claro/escuro em todos os temas × `tela:97-125` tem um único `tokens` escuro e componentes com cores literais (`'#070A12'`, `tela:626`).
- **Resolução:** tokens **semânticos** (papéis: `surface`, `surfaceElevated`, `border`, `accent`, `onSurface`…) e três camadas: `primitives` → `semantic` → `theme`. Nenhum componente pode referenciar cor literal. Os temas são *variantes*, não arquivos paralelos.

#### C20 — Marca vs tema
- **Evidência:** o mockup trata a identidade Obsidiana como a cara do produto (`tela:1`); D03/D01 exigem 5 identidades.
- **Resolução:** a **marca** (wordmark "Slycalc", ícone, tom de voz) é constante em todos os temas. O tema altera superfícies, tipografia, composição e movimento — nunca o logo nem a estrutura funcional.

#### C21 — Assets: o que serve e o que não serve
- **`slycalc.jpeg` / `Sem título.webp`:** servem como **referência de composição** (Home). Não servem como tela implementável: o teclado do mockup está **inválido** (repete `0`, não tem `3/6/8/9`), a expressão `1.250 + (350 × 4)` não resulta em `1.482.765.430,28`, e há 8 nós com rótulos que duplicam abas.
- **Assets Gemini:** úteis como textura. Precisam de recorte, `webp` comprimido, versão 9-patch/tile para telas grandes e **fallback vetorial** (`react-native-svg`) para dispositivos sem aceleração.
- **Contraste:** `#94A3B8` sobre `#060810` passa AA; porém rótulos de 11 px com brilho âmbar e overlay a 72% de opacidade (`tela:196`) tendem a falhar em AA para texto pequeno. Regra: texto funcional **nunca** sobre imagem; sempre sobre superfície opaca.

#### C22 — Tipografia
- **Evidência:** `tela:28` sugere Space Grotesk / JetBrains Mono, sem licença verificada nem arquivos no repositório.
- **Resolução:** confirmar licença (ambas são OFL, ok), versionar `.ttf` em `assets/fonts`, usar `fontVariant: ['tabular-nums']` apenas onde há alinhamento de dígitos, e garantir fallback do sistema.

### 3.6 Engenharia

#### C23 — Parser sem `eval`
- **Evidência:** `tela:37` ("sem eval") — correto e obrigatório. Mas `tela` não define gramática, precedência, unário, nem erros.
- **Resolução:** tokenizador + *shunting-yard* (ou *recursive descent*) com: precedência, associatividade à esquerda, parênteses balanceados, menos unário, `%` contextual, e códigos de erro tipados (`DIV_ZERO`, `MALFORMED`, `UNBALANCED_PAREN`, `OVERFLOW`). Testes de mesa obrigatórios.

#### C24 — i18n e strings
- **Evidência:** D08 exige arquitetura multilíngue × `tela` tem todos os textos em português no JSX, e o mockup em inglês (`Sem título.webp`).
- **Resolução:** nenhuma string de UI no componente. Catálogo `pt-BR` como fonte, chaves estáveis, fallback explícito, e três eixos separados: **idioma**, **região/formatação**, **moeda preferencial** (`2:942`).

#### C25 — Dependências ausentes no pacote
- **Evidência:** `tela:73` instala `react-native-svg, expo-haptics, async-storage, navigation, screens, safe-area`.
- **Faltam:** `decimal.js` (C16), `expo-sqlite` (C15), `bottom-tabs` (C06), `expo-clipboard`, `expo-file-system` + `expo-sharing` (exportação, C17), `expo-localization` (D08), biblioteca de i18n, e uma de estado (Zustand é suficiente e não exige provider pesado).

---

## 4. Lacunas (não são conflitos, mas faltam)

| Área | O que falta | Onde será resolvido |
| :--- | :--- | :--- |
| Critérios de aceite | Nenhum documento tem critérios verificáveis por ferramenta | Especificação final, seção por ferramenta |
| Estado global | Não há decisão de gerenciamento de estado | Zustand + repositórios |
| Testes | `2:535-547` lista tipos, sem metas nem ferramentas | Jest + RNTL; meta de 80% no motor |
| Acessibilidade | `REQ-012` cita, sem critério | WCAG 2.2 AA, alvos ≥ 44 pt, *labels* em todas as teclas |
| Performance | Sem orçamento | Abertura < 1,5 s; resultado < 16 ms por tecla |
| Fonte de ações | `2:505` deixa "A definir" | Fora do MVP (sem licença confirmada) |
| Conflito de licença | `2:74` exige validação por provedor | Checklist de integração obrigatório |
| Nome das abas | "Home" vs "Início" | PT-BR: Início, Calcular, Ferramentas, Histórico |

---

## 5. Regras de uso das imagens (para o agente de implementação)

1. Mockups são **direção de arte**, não especificação funcional.
2. Nenhum rótulo, número ou arranjo de teclado do mockup deve ser copiado literalmente.
3. O teclado padrão é sempre `7 8 9 ÷ / 4 5 6 × / 1 2 3 − / 0 , = +`, com `C` e `⌫` fora do grid.
4. O visor aceita até 16 dígitos e reduz a fonte (`minimumFontScale`), mas o valor **nunca** é truncado.
5. Expressão e resultado são dados distintos; a expressão é a fonte da verdade.
6. Os assets Gemini entram como textura decorativa com `opacity ≤ 0.5` e **sempre** sob superfície legível.

---

## 6. Decisões abertas — **fechadas em 11/12/2026**

| ID | Assunto | Decisão do produto | Efeito |
| :--- | :--- | :--- | :--- |
| **D10** | Temas no MVP (C01) | **Xen + Pure no MVP; 5 temas na arquitetura.** Obsidiana é formalmente o tema 05. | `REQ-004` reescrito; tokens em 3 camadas desde o início |
| **D11** | Navegação (C06) | **Sem abas inferiores.** Pilha a partir da Home, com botões adicionais na própria tela. | `NAV-001..012`; Histórico e Configurações no cabeçalho; nós duplicados removidos |
| **D12** | Escopo (C02) | **As 12 ferramentas**, com Descontos e Parcelamentos separados. | 6 P0 + 6 P1; Datas e Áreas passam a ser obrigatórias |
| **D13** | Monetização (C05) | **Gratuito com anúncios opcionais, não invasivos e não bloqueantes.** Detalhamento virá depois. | `ADS-001..010`; `AdProvider` agnóstico; `NoopProvider` por padrão |
| **D14** | Linguagem natural (C04) | **Fora do MVP**, mas o produto quer frases simples; profundidade será discutida depois. | `NL-001..006` como ponto de extensão, sem promessa de data |

**Consequência para o `tela_slycalc.md`:** as premissas de conectividade, tema único, 8 telas e ausência de exportação estão **definitivamente inválidas**. O documento foi substituído por `6_tema_xen.md` e mantido apenas como histórico.

---

## 7. Estrutura proposta dos artefatos de especificação

```
specs/
├── 1_slycalc_concept.md          (histórico — não editar)
├── 2_slycalc_questions.md        (histórico — decisões D01–D09 absorvidas)
├── 3_analise_e_conflitos.md      (este arquivo — análise)
├── 4_especificacao_final.md      (fonte única da verdade)
├── 5_registro_de_decisoes.md     (D01–D14 + decisões técnicas)
├── 6_tema_xen.md                 (tema 05 Xen + tema 02 Pure + errata)
└── tela_slycalc.md               (obsoleto — removido em D56)
```

O `tela_slycalc.md` foi **removido do repositório em D56**, após a extração das informações para os specs numerados; o conteúdo continua no histórico do Git. A errata obrigatória permanece na §6 de `6_tema_xen.md`.
