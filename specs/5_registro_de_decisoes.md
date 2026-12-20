# Slycalc — Registro de decisões

**Versão:** 1.0 · **Data:** 11/12/2026
**Formato:** ADR resumido. Cada decisão tem contexto, escolha, consequências e o que ela invalida.

---

## D01 — Independência dos layouts

- **Contexto:** definir se os 5 layouts seriam skins ou experiências distintas.
- **Decisão:** **B** — mesma estrutura funcional, composições visuais e organizacionais diferentes.
- **Consequências:** lógica de ferramentas separada da apresentação; tema pode recompor Home, cards, teclado e hierarquia; funcionalidade e fluxo permanecem equivalentes.
- **Invalida:** a leitura de "5 paletas de cor".
- **Fonte:** `2:605`, `2:617`.

## D02 — Plataforma

- **Decisão:** React Native + Expo; Android primeiro, iOS depois, base única.
- **Consequências:** abstrações de storage, arquivo, navegação e háptica; sem código nativo específico no MVP; testes em Android são a barreira de saída.
- **Fonte:** `2:652`.

## D03 — Aparência

- **Decisão:** claro e escuro em todos os temas (5 × 2 = 10 superfícies).
- **Consequências:** tokens semânticos obrigatórios; contraste verificado por tema × modo; preferência persistida.
- **Fonte:** `2:696`, `2:702`.

## D04 — Home híbrida

- **Decisão:** personalização manual + sugestões locais que exigem aprovação.
- **Consequências:** `HOME-001..010`; registro de uso local; nenhuma reorganização automática sem confirmação.
- **Fonte:** `2:736`.

## D05 — Capacidade da calculadora

- **Decisão:** básica aprimorada (4 operações, %, parênteses, √, potência, inverso, memória, histórico).
- **Consequências:** sem trigonometria, logaritmo ou notação científica avançada no MVP; `π` e `frações` não ocupam teclas.
- **Fonte:** `2:778`, `2:786`.

## D06 — Conversor de moedas

- **Decisão:** manual + online com cache.
- **Consequências:** `FX-001..009`; toda taxa exibe origem e data; nunca apresentar cache como cotação atual.
- **Fonte:** `2:828`, `2:836`.

## D07 — Conectividade

- **Decisão:** offline-first expansível.
- **Consequências:** `Data Sources Manager` obrigatório; consultas opcionais por ferramenta; falha de rede é estado normal, não erro.
- **Invalida:** "100% offline / sem nenhuma conexão de rede" em `tela_slycalc.md:1`, `:16`, `:641`.
- **Fonte:** `2:872`, `2:878`.

## D08 — Idioma

- **Decisão original:** multilíngue desde o início, PT-BR no lançamento. **Revisada por D19:** pt, en e es desde o lançamento.
- **Consequências:** `I18N-001..007`; idioma, região e moeda independentes; catálogo-fonte em `pt-BR`.
- **Invalida:** strings em português no JSX em `tela_slycalc.md`.
- **Fonte:** `2:923`.

## D09 — Dados

- **Decisão:** local + backup do sistema + exportação/importação manual versionada.
- **Consequências:** `DATA-001..010`; arquivo com `schemaVersion` e `checksum`; importação não destrutiva.
- **Invalida:** pacote de storage sem exportação nem migração em `tela_slycalc.md:639`.
- **Fonte:** `2:961`.

---

## D10 — Temas no MVP

- **Contexto:** `REQ-004` exigia 5 layouts obrigatórios; o pacote de implementação entregava 1 identidade e a chamava de aprovada.
- **Decisão (usuário, 11/12/2026):** **Xen + Pure no MVP; os 5 temas permanecem na arquitetura.**
- **Consequências:**
  - Obsidiana é formalmente o **tema 05 — Xen**, não "o app".
  - Tokens em três camadas desde o primeiro commit; temas são variantes.
  - `REQ-004` reescrito: arquitetura para 5, entrega de 2.
  - Classic, Playful e Neo entram em F9, sem refatoração de lógica.
- **Alternativas rejeitadas:** 5 no MVP (custo e atraso); só Xen (perda de diferencial declarado).
- **Risco aceito:** o diferencial de personalização chega parcialmente no lançamento.

## D11 — Navegação sem abas

- **Contexto:** a especificação previa 4 abas; o pacote de implementação dizia explicitamente que não há abas.
- **Decisão (usuário, 11/12/2026):** **sem abas inferiores**, com a Home como central e botões adicionais na tela para as funções necessárias.
- **Consequências:**
  - `NAV-001..012`; pilha a partir da Home.
  - Histórico e Configurações viram **ações permanentes no cabeçalho**.
  - O catálogo completo precisa de botão visível ("Todas as ferramentas") para não violar "≤ 2 toques".
  - Nós "Histórico" e "Matemática" do mockup **saem** (duplicavam destinos).
  - A regra de "descoberta" passa a depender de hierarquia visual na Home, não de uma barra fixa — exige teste de usabilidade.
- **Alternativas rejeitadas:** 4 abas (contraria a decisão); pilha sem catálogo explícito (esconderia funções).
- **Risco aceito:** descoberta de ferramentas menos óbvia; mitigada por catálogo, busca e 8 nós configuráveis.

## D12 — Escopo do MVP

- **Decisão (usuário, 11/12/2026):** **as 12 ferramentas** (6 P0 + 6 P1), com Descontos e Parcelamentos **separados**.
- **Consequências:**
  - `tela_slycalc.md` que funde Descontos e Parcelamentos fica desatualizado.
  - Datas e Áreas, ausentes do pacote, passam a ser obrigatórias.
  - F4 e F5 do roadmap entregam 6 + 6.
  - A Home exibe 8 slots; as outras 3 ferramentas ficam no catálogo (≤ 2 toques).
- **Risco aceito:** diluição de qualidade; mitigado por critérios de aceite por ferramenta e possibilidade de atrasar P1 sem travar P0.

## D13 — Monetização

- **Decisão (usuário, 11/12/2026):** **gratuito, com anúncios opcionais, não invasivos e que não bloqueiam tarefas.** Especificação detalhada virá depois.
- **Consequências:**
  - `ADS-001..010`; `AdProvider` agnóstico de fornecedor; `NoopProvider` como padrão até a spec.
  - Zonas proibidas: calculadora, ferramentas, configurações, busca, onboarding.
  - Slots permitidos: Home (após recentes) e fim do Histórico.
  - Sem SDK no primeiro frame; sem personalização sem consentimento.
- **Invalida:** qualquer modelo freemium/paywall ou anúncio intersticial.
- **Risco aceito:** receita depende de um formato ainda não definido.

## D14 — Linguagem natural

- **Contexto:** o conceito propõe parser PT-BR; a v0.1 diz que não é necessário.
- **Decisão (usuário, 11/12/2026):** o usuário **quer** digitar perguntas simples e receber o resultado, mas o tema será discutido depois. **Fora do MVP.**
- **Consequências:**
  - `NL-001..006` garantem o ponto de extensão sem prometer funcionalidade.
  - Nenhum cálculo paralelo: intenção reconhecida reutiliza as ferramentas existentes.
  - Toda intenção é exibida antes de aplicar.
- **Risco aceito:** a arquitetura reserva espaço para algo que pode não ser aprovado.

---

## D15 — Home do tema Xen aprovada

- **Data:** 11/12/2026
- **Decisão:** layout da Home fechado, pronto para implementação.
- **Composição aprovada:**
  - Emblema `diamantes-escuro.png` a 412 px, topo em 52 px, sobre `fundo.jpeg` com scrim.
  - Visor único: placa 310 × 54 px com moldura facetada, número em Syne Mono 30 px (dinâmico até 14 px), sem linha de expressão.
  - Controles `C`, `%` e apagar como botões de 36 × 28 px acima do teclado.
  - Teclado 4 × 4, teclas de 50 px, grade de 218 px, topo em 352 px. Dígitos Syne Mono 23 px, operadores Audiowide 23 px.
  - Oito nós de 36 px de ícone, posições medidas por máscara de alfa.
  - Rótulos dos nós em Syne Mono 12 px.
  - Rodapé em 660 px: botão facetado em Bahianita 23 px e chips de resultado.
  - Chips: valor 15,5 px + contexto 9,5 px + ícone da ferramenta; sem separadores e sem valor alinhado à direita.
- **Tipografia:** Syne Mono (visor, teclado, rótulos), Audiowide (operadores), Bahianita (título do rodapé), Megrim (subtítulo). Wordmark permanece asset.
- **Consequências:** serve de referência vinculante para os demais temas (D01) e para a implementação em React Native. Qualquer desvio precisa de registro.
- **Revisão (D17):** o cabeçalho ganhou o coração de doação. **Revisão (D19):** ganhou também o botão de idioma, entre o coração e a engrenagem. O restante da Home permanece como aprovado.
- **Protótipo:** `prototype/home_xen_v3.html` · `prototype/home_xen_v3.png`.

## D16 — Anúncios somente recompensados na doação

- **Data:** 11/12/2026
- **Contexto:** a spec previa banners opcionais na Home e no Histórico; as referências MySplit e Cadrimil usam apenas rewarded na tela de doação.
- **Decisão:** **um único formato (rewarded), um único local (tela de doação)**, sem banners, sem interstitial, sem toggle global.
- **Base técnica:** MySplit para o ciclo de vida do rewarded; Cadrimil para UMP, cache de configuração e validação de build de produção.
- **Consequências:**
  - `ADS-002..006` reescritos: não há slots, frequência nem altura reservada.
  - `ADS-001` e `ADS-008` (toggle) removidos.
  - Config remota `appconfig.json` com chave `slycalc`, timeout de 5 s, cache e falha segura (`realAds = false`).
  - Nenhum anúncio carrega na inicialização; só ao montar a doação.
- **Inválida:** qualquer leitura da seção 9 anterior (banners na Home/Histórico).

## D17 — Doação por link externo e coração na Home

- **Decisão:** a doação é um **link externo** (`Linking.openURL`) para `https://apps.mabesi.dev/donate`, sem Play Billing no MVP. A página externa oferece **Pix, cripto EVM, Wise e Bitcoin Lightning**. O acesso fica em um **coração no cabeçalho da Home**, ao lado da engrenagem.
- **Consequências:**
  - Nova tela `Donation`, com dois caminhos: **Doar** (sempre) e **Ver anúncio** (só com `realAds`).
  - O coração é sempre visível e não depende de anúncios.
  - `NAV-003` revisado: o cabeçalho passa a expor Apoiar e Configurações; o Histórico vai para o link "ver histórico".
  - `REQ-018` criado.
- **Pendência:** confirmar a política de doações do Google Play antes da publicação; sem benefício digital, o link externo é o caminho mais simples.

## D18 — Tema Modern (comum, profissional)

- **Data:** 11/12/2026
- **Contexto:** D10 previa Xen + Pure no MVP, mas o Pure nunca foi desenhado. O produto pediu um tema "comum, sem os enfeites do Xen", com cores profissionais.
- **Decisão:** o segundo tema do MVP passa a ser o **Modern**, com **âmbar como acento** (confirmado). O **Xen continua sendo o padrão do sistema**.
- **Consequências:**
  - Sem cristais, sem malha, sem cantos cortados: superfícies arredondadas e composição em cartões.
  - Tipografia: Space Grotesk na interface, JetBrains Mono nos números.
  - Modo escuro e claro obrigatórios (D03).
  - O nome "Pure" deixa de ser usado no MVP; a arquitetura de 5 temas (D01) permanece.
- **Protótipo:** `prototype/home_modern.html` · `home_modern.png`.

## D19 — Idiomas no lançamento

- **Data:** 11/12/2026
- **Contexto:** D08 previa arquitetura multilíngue com lançamento apenas em PT-BR. O produto definiu os três idiomas já na primeira versão.
- **Decisão:** o app lança em **português (pt-BR), inglês (en) e espanhol (es)**. O idioma padrão é o **do sistema**; se não for um dos três, usa **inglês**. O seletor fica no cabeçalho da Home, **entre o coração e a engrenagem**.
- **Consequências:**
  - `pt-BR` continua sendo o catálogo-fonte; en e es são traduções completas.
  - Preferência manual vence o sistema; "Automático" volta a segui-lo.
  - Trocar idioma re-renderiza sem reiniciar e sem perder estado.
  - Histórico guarda a expressão original; só os rótulos mudam.
  - `expo-localization` + `i18n-js` com catálogos JSON.
  - Entram `I18N-010..012`, `NAV-014` e `REQ-019`.
- **Pendência:** revisão das traduções por falante nativo antes da publicação.

## D20 — Região e formato acompanham o idioma

- **Data:** 12/12/2026
- **Contexto:** D19/I18N-006 tratavam idioma, região e moeda como independentes. Na prática, ao trocar para inglês os números continuavam em `14,00`.
- **Decisão:** o idioma escolhido define a **região e o formato**: pt → pt-BR, en → en-US, es → es-ES. O separador decimal do teclado e do visor muda junto (`,` ↔ `.`). A **moeda** continua sendo uma preferência separada, em Configurações.
- **Consequências:**
  - O parser recebe o separador do idioma ativo.
  - A tecla decimal do teclado mostra `,` ou `.` conforme o idioma.
  - O histórico guarda o valor canônico e formata na exibição; registros antigos permanecem como estavam.
  - `I18N-006` reescrito.

## D21 — Ferramentas usam a moeda da região e preservam o rascunho

- **Data:** 12/12/2026
- **Contexto:** as ferramentas de Descontos e Comparador entram no MVP e precisam exibir dinheiro antes de Configurações ter uma preferência de moeda.
- **Decisão:** por ora o símbolo monetário acompanha a região do idioma (pt → `R$`, en → `$`, es → `€`), com o mesmo separador decimal do app. A preferência de moeda de D20 continua prevista, mas não bloqueia o MVP; quando existir, substitui o símbolo automático. O texto digitado aceita vírgula ou ponto: o separador do idioma é decimal e o outro é agrupamento, decidido pelo tamanho do grupo (`12.90` → 12,90; `1.234` → 1234).
- **Rascunhos:** cada ferramenta guarda os campos em memória (`useToolDraft`). Sair e voltar durante a sessão preserva os valores; fechar o app limpa. Nada é gravado em disco sem o usuário tocar em **Salvar**. O cabeçalho tem **Limpar** para esvaziar os campos sem sair da tela; no comparador ele também remove o terceiro produto e volta às unidades padrão.
- **Comparador:** dois produtos por padrão e um terceiro opcional. A unidade de exibição é normalizada por família (kg, L, un, m, m²); famílias diferentes bloqueiam a comparação. Cada quantidade tem botões **−** e **+** que somam ou subtraem uma unidade do tipo escolhido (1 kg, 1 g, 1 L…), com piso em zero; o campo vazio começa em 1 ao tocar em **+**.
- **Descontos:** cinco modos — desconto, sucessivos, acréscimo, variação e X% de Y. Sucessivos aplica `(1 − p1) × (1 − p2)`; 10% + 20% resulta em 28%, não 30%.

## D22 — Correção do aceite da Tabela Price (T05)

- **Data:** 12/12/2026
- **Contexto:** o aceite de T05 pedia parcela de `214,30` para `1200` a `2% a.m.` em `6x`. Ao implementar a fórmula `PMT = PV·i / (1 − (1+i)^−n)`, o resultado é `214,2309…`.
- **Verificação:** `1200 × 0,02 ÷ (1 − 1,02^−6) = 214,23`; total `1.285,39`; juros `85,39`. O valor `214,30` não fecha com a tabela de amortização.
- **Decisão:** o aceite passa a ser **`214,23`**. A fórmula não foi ajustada para forçar o número antigo.
- **Consequências:**
  - T05 corrigido em `4_especificacao_final.md`.
  - A tela Parcelas mostra a tabela mês a mês e o saldo final zerado.

## D23 — Rachar Conta com extras e partes diferentes

- **Data:** 12/12/2026
- **Contexto:** a divisão igual não cobre contas reais: uma pessoa pode consumir mais, e entradas/couvert/outros valores não pagam gorjeta.
- **Decisão:**
  - A tela é organizada em três seções: **dados da conta** (estabelecimento, data/hora e pessoas), **entradas/couvert/outros** e **consumo** (total do consumo, gorjeta e partes).
  - A gorjeta incide apenas sobre o **total do consumo**; entradas, couvert e outros são somados ao total sem gorjeta.
  - Cada **parte** é um valor final do total (já com a gorjeta) pago por uma pessoa; **não se calcula gorjeta sobre a parte**. O restante do total é dividido igualmente entre as pessoas sem parte.
  - O restante é calculado em centavos, com o resto distribuído um centavo por pessoa.
  - **Estabelecimento** (opcional) e **data/hora** (preenchida com o momento atual, editável) acompanham o cálculo e são gravados no histórico.
- **Consequências:**
  - SQLite ganhou `place` e `occurred_at` com migração automática; registros antigos ficam com os campos nulos.
  - O Histórico mostra estabelecimento e data/hora acima da expressão.
  - O campo de pessoas tem botões **−** e **+**; o mínimo é 1.
  - T04 atualizado com o novo fluxo e os novos casos de borda.


## D24 — Conversor e Regra de 3 no MVP

- **Data:** 12/12/2026
- **Contexto:** depois de Rachar Conta e Parcelas, entram as duas próximas ferramentas de cálculo do catálogo.
- **Decisão:**
  - **Conversor:** comprimento, massa, volume, área, temperatura, velocidade, tempo e culinária. Tabela interna determinística, base SI por categoria; temperatura usa conversão própria. Moedas ficam para a etapa de câmbio (taxa manual + cache + origem), porque exigem um fluxo e um estado de rede que não cabem neste incremento.
  - **Regra de 3:** modos direta (`X = B × C ÷ A`) e inversa (`X = A × B ÷ C`); A e C não podem ser zero. A entrada é uma grade 2×2 (A, B / C, X), com duas setas bidirecionais cruzando as diagonais; X é o resultado.
  - As duas telas preservam rascunho na sessão, usam o padrão tipográfico das ferramentas e o realce neon.
  - O chip de categoria do conversor reorganiza as unidades e mantém o valor digitado.
- **Consequências:**
  - T06 passa a ter as 8 categorias offline; a categoria Moedas entra em D29 com taxa manual.
  - T08 implementado conforme os aceites `2→5, 4→10` e inversa `2,5`.
  - Conversor e Regra de 3 disponíveis nas rotas `/tool/conversores` e `/tool/regra3`.

## D25 — Gas por tipo de combustível e orçamento com múltiplas receitas

- **Data:** 12/12/2026
- **Contexto:** o custo de abastecimento depende do combustível e carros flex podem misturar gasolina e álcool; o orçamento doméstico tem mais de uma fonte de renda e várias despesas miúdas.
- **Decisão:**
  - **Gas:** tipos Gasolina, Álcool, Diesel e Flex. Gasolina, álcool e diesel usam um preço; flex usa os dois preços e uma proporção de gasolina (0–100%), com o restante em álcool. O preço médio ponderado entra em `custo = litros × preço médio + pedágio`. A comparação etanol × gasolina aparece apenas no **flex**; gasolina, álcool e diesel têm um único preço e nenhuma comparação.
  - **Orçamento:** receitas e despesas são listas de uma linha (`descrição → valor`), com botão de adicionar e remover. Receitas não têm categoria; despesas usam categorias compactas em uma faixa horizontal (Moradia, Contas, Alimentação, Transporte, Saúde, Lazer, Outros).
  - O teto mensal é opcional; sem ele, o comprometimento usa o total de receitas.
- **Consequências:**
  - `GasDraft` ganhou `fuel` e `gasShare`; o rascunho anterior continua válido com os padrões.
  - O total de receitas passou a ser a soma das receitas; a validação exige valor em cada linha adicionada.
  - T07 e T09 atualizados com os novos fluxos e aceites.

## D26 — Lista de ferramentas e Margem

- **Data:** 12/12/2026
- **Contexto:** os 8 slots da Home não cobrem o catálogo de 12 ferramentas e o botão “Todas as ferramentas” ainda era um placeholder.
- **Decisão:**
  - A tela `/tools` lista as ferramentas com ícone, descrição e navegação; todas as 11 abrem a rota correspondente.
  - **Margem** entra com três modos: custo + preço → lucro/margem/markup; custo + margem desejada → preço; preço + margem desejada → custo máximo.
  - Preço zero deixa a margem indefinida; custo zero deixa o markup indefinido, com aviso em vez de zero.
  - A Ajuda ganhou os três tópicos novos.
- **Consequências:**
  - Margem disponível em `/tool/margem`.
  - T10 implementado com os aceites `100/150 → lucro 50, margem 33,33%, markup 50%`.
  - Áreas entra em D28.

## D27 — Datas e períodos

- **Data:** 12/12/2026
- **Contexto:** T11 completa o conjunto de ferramentas cotidianas, com diferença entre datas, soma/subtração e idade.
- **Decisão:**
  - Modos **Diferença**, **Somar** e **Idade**.
  - Datas digitadas como `DD/MM/AAAA` (ou `MM/DD/AAAA` em inglês), com máscara automática.
  - Somar/subtrair aceita dias, semanas ou meses; meses usam ajuste de fim de mês (`31/01 + 1 mês = 28/02/2026`).
  - Idade calcula anos, meses e dias entre o nascimento e a data de referência; sem referência, usa hoje.
  - Diferença usa o valor absoluto em dias e mostra semanas e meses aproximados.
- **Consequências:**
  - `/tool/datas` habilitado na lista.
  - T11 implementado com o aceite `01/01/2026 → 31/01/2026 = 30 dias` e o ajuste de fim de mês.
  - Helpers de data (`parseDate`, `maskDate`, `formatDate`) ficam em `src/features/tools/datetime.ts`.

## D28 — Áreas e medidas

- **Data:** 12/12/2026
- **Contexto:** T12 fecha o catálogo de ferramentas e cobre reforma/pintura, com vãos descontados.
- **Decisão:**
  - Modos **Retângulo**, **Círculo** e **Triângulo**.
  - Retângulo: largura, altura e vãos opcionais (largura × altura), descontados da área.
  - Círculo: diâmetro; área e perímetro com π.
  - Triângulo: base e altura; área.
  - Folga configurável (padrão 10%); tinta com rendimento fixo de 10 m²/L e 2 demãos; piso em caixas de 2,2 m².
  - Resultados: área, perímetro quando aplicável, vãos descontados, tinta (L e latas de 1 L), piso com folga e caixas.
- **Consequências:**
  - `/tool/areas` habilitado; todas as ferramentas da lista estão acessíveis.
  - T12 implementado com o aceite `3,00 × 2,70 − 0,80 × 2,10 = 6,42 m²`; tinta `1,41 L` → 2 latas.
  - A categoria **Moedas** do Conversor entra em D29.

## D29 — Câmbio manual no Conversor

- **Data:** 12/12/2026
- **Contexto:** o catálogo já cobre as 11 ferramentas; faltava a categoria Moedas do Conversor.
- **Decisão:**
  - Moedas iniciais: **BRL, USD, EUR e GBP**; D30 amplia a lista.
  - O MVP usa **taxa manual**: `1 [origem] = taxa [destino]`; a tela mostra a taxa e avisa “sem cotação online”.
  - Ao inverter as moedas, a taxa é invertida automaticamente (0,2 → 5).
  - O resultado usa o código da moeda (`20 USD`), não o símbolo da região.
  - Cotação online, cache, origem e selo de desatualização entram em D30.
- **Consequências:**
  - A categoria Moedas deixa de ser pendente; o catálogo fica completo.
  - `/tool/conversores` cobre as 9 categorias, com uma delas em modo manual + online e fallback.
  - T06 atualizado com o aceite de câmbio manual e online.

## D30 — Cotação online, fallback e seletor de moedas

- **Data:** 12/12/2026
- **Contexto:** D06 previa manual + online com cache; D29 entregou só a taxa manual. A API `open.er-api.com` foi validada para BRL, USD, EUR e GBP.
- **Decisão:**
  - Botão **Buscar cotação** na categoria Moedas. A resposta preenche a taxa e mostra **origem** (`open.er-api.com`) e **data/hora** da cotação.
  - Cache em `AsyncStorage` por moeda de origem, TTL de **12 horas**. Ao voltar à tela ou trocar para um par com cache, a última taxa é carregada; se o cache passou do TTL, recebe o selo **"desatualizada"**.
  - Falha de rede é estado normal: a tela tenta o cache; se não houver, mantém a taxa manual e mostra um aviso discreto, sem bloquear o cálculo.
  - Editar a taxa manualmente esconde a origem online; inverter as moedas inverte a taxa e a marca como manual.
  - A cotação usa `quotedAt` da API para exibição e `fetchedAt` para o TTL.
  - **Fallback:** se o provedor principal falhar ou não tiver o par, tenta `currency-api` (fawazahmed0) via jsDelivr — gratuito, sem chave e com mais de 300 moedas. A origem exibida muda para o provedor que respondeu.
  - **Lista suspensa:** 20 moedas comuns (BRL, USD, EUR, GBP, ARS, CLP, COP, MXN, PEN, UYU, CAD, AUD, JPY, CNY, CHF, INR, ZAR, TRY, AED, ILS), com busca por código ou nome. Os chips fixos de moeda foram substituídos por campos que abrem a lista.
  - **Atalhos:** abaixo de cada campo (De/Para), quatro botões rápidos com bandeira e **sigla** da moeda: 🇧🇷 BRL, 🇺🇸 USD, 🇪🇺 EUR e 🇬🇧 GBP. O atalho selecionado fica em âmbar; trocar a moeda limpa taxa e cotação antigas.
- **Consequências:**
  - `src/features/tools/rates.ts` centraliza provedores, fallback, cache e TTL; `CurrencyPicker.tsx` é a lista suspensa e os atalhos ficam na própria tela.
  - A tela continua funcionando offline: manual e cache são suficientes.
  - O app passa a fazer uma chamada HTTPS opcional apenas quando o usuário toca em **Buscar cotação**; nenhuma consulta automática de rede é feita.

## D31 — Configurações e Apoiar

- **Data:** 12/12/2026
- **Contexto:** as duas telas acessadas pelo cabeçalho da Home ainda eram placeholders.
- **Decisão:**
  - **Configurações:** idioma (reaproveita a folha inferior), tema Xen ativo com Modern marcado como “Em breve”, moeda selecionável (Automático, BRL, USD, EUR, GBP), exportação do histórico em **CSV** (com data, expressão, resultado e local), apagar histórico com confirmação, **link para a política de privacidade antes de Sobre**, versão e atalhos para Ajuda e Apoiar.
  - **Apoiar:** tela real com coração, explicação, link externo `https://apps.mabesi.dev/donate` (Pix, cripto EVM, Wise e Bitcoin Lightning) e aviso de que o app não processa pagamentos. O botão de anúncio recompensado fica oculto enquanto `realAds` for falso.
  - O CSV usa BOM UTF-8, aspas escapadas e compartilhamento nativo; não há upload nem servidor.
- **Consequências:**
  - `settings.tsx` e `donate.tsx` substituem os placeholders.
  - Exportação usa `expo-file-system/legacy` + `expo-sharing`; o arquivo é temporário no cache.
  - Tema Modern, preferência manual de moeda e backup JSON completo continuam pendentes.

## D32 — Ajuda em accordion com conteúdo didático

- **Data:** 12/12/2026
- **Contexto:** a Ajuda era uma lista de tópicos com uma frase; D13 havia registrado o accordion e o conteúdo completo para o momento adequado.
- **Decisão:**
  - Accordion com **um tópico aberto por vez**, chevron girado e animação curta; começa todo recolhido.
  - **15 tópicos**: as 12 ferramentas, Calculadora, Histórico, Idiomas e Apoiar.
  - Cada tópico tem introdução, **passos numerados**, exemplo com números reais, fórmula em bloco monoespaçado e dica.
  - Textos **justificados**, com piso de 14 px e altura de linha 21.
  - Conteúdo completo em **pt, en e es** em `src/features/help/content.ts`.
  - O estado de expansão não é persistido.
- **Consequências:**
  - `specs/13_ajuda.md` passa de “a implementar” para implementado.
  - O conteúdo longo não depende de rede.
  - Tópicos novos exigem apenas uma entrada em `HELP_TOPICS`.

## D33 — Preferência de moeda

- **Data:** 12/12/2026
- **Contexto:** D20 previa uma preferência de moeda separada do idioma; as ferramentas ainda usavam apenas o símbolo da região.
- **Decisão:**
  - `useCurrencyStore` persistido em `AsyncStorage`: **Automático, BRL, USD, EUR ou GBP**.
  - Automático usa a região do idioma: pt → BRL, en → USD, es → EUR.
  - `formatMoney` e `currencySymbol` passam a resolver a preferência; todos os valores monetários e unidades de campo das ferramentas seguem a escolha.
  - `useTranslation` assina a preferência para re-renderizar as telas quando ela muda.
  - A seleção fica em Configurações, em chips com código e símbolo.
- **Consequências:**
  - Valores já salvos no histórico mantêm o texto original; novos cálculos usam a moeda ativa.
  - O separador decimal continua seguindo o idioma (D20).
  - Configurações deixa de mostrar “Segue o idioma” como única opção.

## D34 — Busca no histórico

- **Data:** 12/12/2026
- **Contexto:** o histórico já listava e reutilizava cálculos, mas não tinha busca, apesar de HIST-002.
- **Decisão:**
  - Campo de busca no topo do Histórico, filtrando por expressão, resultado e local.
  - Botão × limpa a busca; estado vazio mostra “Nenhum cálculo encontrado”.
  - O filtro é local, sobre os itens carregados, sem consulta nova ao SQLite.
- **Consequências:**
  - HIST-002 atendido para expressão, resultado e local.
  - Filtro por ferramenta/categoria, favoritos e seleção múltipla continuam pendentes.
  - A confirmação de limpar tudo passou a usar as chaves de Configurações.

## D35 — Favoritos e filtro no histórico

- **Data:** 12/12/2026
- **Contexto:** HIST-004 e HIST-010 pediam favoritos e limpeza preservando favoritos.
- **Decisão:**
  - A tabela `calculations` ganhou `is_favorite` com migração automática (padrão 0).
  - Cada linha tem uma estrela para favoritar/desfavoritar.
  - Filtro **Todos / Favoritos** acima da lista; a busca continua combinando com o filtro.
  - **Apagar histórico** remove apenas os não favoritados e mantém os favoritos; a confirmação deixa isso explícito.
- **Consequências:**
  - HIST-004 e HIST-010 atendidos; HIST-011 coberto pelo filtro de favoritos.
  - Filtro por ferramenta/categoria e seleção múltipla continuam pendentes.
  - Ajuda do Histórico atualizada com a estrela e a preservação.

## D36 — Backup JSON

- **Data:** 12/12/2026
- **Contexto:** DATA-002/003/009 pediam exportar e importar dados sem servidor; o app só tinha CSV do histórico.
- **Decisão:**
  - **Exportar backup (JSON)** grava histórico completo e preferências (idioma e moeda) em `slycalc-backup.json` e abre o compartilhamento nativo.
  - **Importar backup (JSON)** usa o seletor de arquivos do sistema; valida `app`, `schemaVersion` e o formato das linhas.
  - A importação pergunta **Mesclar** ou **Substituir**, nunca sobrescreve em silêncio. Mesclar ignora duplicatas por expressão + resultado + data.
  - O backup inclui favoritos e local/data; o cache de câmbio não entra.
- **Consequências:**
  - DATA-002, DATA-003 e DATA-009 atendidos.
  - `schemaVersion` é validado; o checksum entra em D41.
  - Seleção de categorias no backup (DATA-007) e teto de histórico (DATA-010) continuam pendentes.

## D37 — Seleção múltipla no histórico

- **Data:** 12/12/2026
- **Contexto:** HIST-006 pedia selecionar vários cálculos e excluir em lote.
- **Decisão:**
  - Botão **Selecionar** no cabeçalho entra no modo de seleção.
  - Cada linha ganha um checkbox; tocar na linha marca/desmarca.
  - Barra de seleção mostra a contagem, **Excluir** e **Cancelar**.
  - Excluir pede confirmação com a contagem; a seleção é encerrada depois.
  - Favoritos, busca e filtro continuam funcionando no modo de seleção.
- **Consequências:**
  - HIST-006 atendido.
  - Exclusão em lote usa uma transação SQLite.
  - Selecionar todos foi adicionado em D38; filtros por ferramenta/categoria continuam pendentes.

## D38 — Exportação TXT e selecionar todos

- **Data:** 12/12/2026
- **Contexto:** HIST-009 pedia CSV e TXT; a seleção múltipla ainda não tinha “selecionar todos”.
- **Decisão:**
  - Configurações ganhou **Exportar histórico (TXT)** ao lado do CSV, com data, expressão, resultado e local.
  - O TXT usa o compartilhamento nativo e o mesmo estado de exportação do CSV, com rótulos separados.
  - No modo de seleção do Histórico, o botão **Todos** marca todos os itens filtrados; quando todos estão marcados, vira **Limpar**.
- **Consequências:**
  - HIST-009 coberto para CSV e TXT; PDF segue em P2.
  - Seleção em lote pode ser feita sobre o resultado da busca/filtro.

## D39 — Filtro por categoria no histórico

- **Data:** 12/12/2026
- **Contexto:** HIST-003 pedia filtro por categoria/ferramenta; o histórico só tinha busca, favoritos e seleção.
- **Decisão:**
  - A tabela ganhou `tool_id` com migração; cada ferramenta passa seu ID ao salvar.
  - Um mapa fixo associa ferramenta → categoria: Matemática (Descontos, Regra de 3), Finanças (Parcelas, Orçamento, Margem), Compras (Comparador), Cotidiano (Rachar Conta, Gas, Datas, Áreas) e Conversores (Conversor).
  - O Histórico ganhou uma faixa horizontal de categorias: Todas, Matemática, Finanças, Compras, Cotidiano e Conversores.
  - O filtro combina com busca, favoritos e seleção múltipla. Registros antigos sem `tool_id` aparecem apenas em **Todas**.
- **Consequências:**
  - HIST-003 coberto por categoria; o filtro por ferramenta individual ainda não existe.
  - Backups novos carregam `toolId`; backups antigos importam com `toolId` nulo.

## D40 — Filtro por ferramenta no histórico

- **Data:** 12/12/2026
- **Contexto:** D39 entregou categorias; HIST-003 também pedia filtro por ferramenta.
- **Decisão:**
  - Ao escolher uma categoria com mais de uma ferramenta, aparece uma segunda faixa horizontal com **Todas** e as ferramentas daquela categoria.
  - Trocar de categoria limpa o filtro de ferramenta.
  - Categorias com uma só ferramenta não mostram a faixa extra.
  - O filtro combina com busca, favoritos, categoria e seleção múltipla.
- **Consequências:**
  - HIST-003 atendido para categoria e ferramenta.
  - Só aparecem ferramentas que possuem registros quando usadas com dados antigos? Não: a lista é fixa; resultados vazios mostram o estado sem cálculos.

## D41 — Checksum do backup

- **Data:** 12/12/2026
- **Contexto:** DATA-004 pedia validação de `schemaVersion` e `checksum`; o backup do D36 ainda não tinha integridade.
- **Decisão:**
  - O backup inclui `checksum: "sha256:..."` calculado sobre o JSON canônico de `data` (chaves ordenadas).
  - A importação recalcula o checksum e recusa arquivos alterados.
  - Foi usado o pacote puro JS `js-sha256`, sem módulo nativo nem rebuild.
- **Consequências:**
  - DATA-004 atendido para schema e integridade.
  - Backups antigos, sem `checksum`, passam a ser recusados.
  - O checksum detecta corrupção/alteração acidental; não autentica a origem.

## D42 — Anúncio recompensado

- **Data:** 12/12/2026
- **Contexto:** REQ-017 e a seção 9 previam um único rewarded na tela de doação, com configuração remota e UMP.
- **Decisão:**
  - `src/features/ads/config.ts` busca `appconfig.json` com timeout de 5 s, guarda o último valor válido em cache e cai para `realAds = false` sem cache. Nunca bloqueia a abertura.
  - `app.config.ts` lê `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID`, `EXPO_PUBLIC_ADMOB_IOS_APP_ID` e `EXPO_PUBLIC_ADMOB_REWARDED_ID`, com os IDs de teste como fallback.
  - Build de produção (`EAS_BUILD_PROFILE=production` ou `APP_VARIANT=production`) recusa App IDs ou unidade de teste/ausentes/inválidos (ADS-010).
  - O cartão de anúncio só existe na tela de doação, aparece depois da configuração, e em desenvolvimento usa sempre a unidade de teste.
  - UMP (`AdsConsent.gatherConsent`) roda apenas com unidade real; se `privacyOptionsRequirementStatus` for `REQUIRED`, aparece **Opções de privacidade** no cartão.
  - O anúncio só carrega ao montar a tela de doação; erro é registrado em log, o botão mostra “Anúncio indisponível” e há retry a cada 5 s.
  - A recompensa é apenas local: `EARNED_REWARD` marca e o fechamento mostra o alerta de agradecimento.
- **Consequências:**
  - REQ-017 e ADS-001 a ADS-013 cobertos.
  - Em desenvolvimento o cartão aparece mesmo com `realAds = false`, usando a unidade de teste; em produção ele fica oculto enquanto `realAds` for falso.
  - A doação externa continua independente do anúncio.

## D43 — Tema Modern e tokens dinâmicos

- **Data:** 12/12/2026
- **Contexto:** D18 definiu o Modern como segundo tema do MVP, mas a interface tinha cores literais e estilos estáticos.
- **Decisão:**
  - `src/theme/active.ts` guarda o tema ativo; `themeStore` persiste a escolha (`slycalc.theme`) e a restaura na abertura.
  - `colors`, `radius`, `fonts` e `type` passaram a ser proxies que leem os tokens do tema ativo.
  - `createThemedStyles` substituiu `StyleSheet.create` nas telas: cada tema tem seu próprio cache de estilos, com cores, raios e tipografia aplicados na criação.
  - Todas as cores literais de componentes foram trocadas por tokens semânticos (`cyan`, `violet`, `pink`, `gold`, `panel`, `steel`, etc.); `withAlpha` gera as variantes translúcidas e `glow` desliga os brilhos de texto no Modern.
  - Configurações ganhou a escolha **Neon Xen / Modern** em Aparência, com troca imediata sem reiniciar.
  - A Home no Modern dispensa arte de fundo, emblema e hexágonos, mantendo display, controles, teclado, ferramentas e histórico.
  - O Modern escuro usa grafite/azul-marinho, cartões arredondados e âmbar como acento; a tipografia vira Space Grotesk na interface e JetBrains Mono nos números.
- **Consequências:**
  - THM-001, THM-002, THM-004 e REQ-015 atendidos.
  - O modo claro e o "seguir o sistema" (THM-003/THM-005) ficam para a próxima etapa; os dois temas entregues são escuros.
  - Nenhum componente de tela usa cor literal; os valores vivem em `src/theme/tokens.ts`.

## D44 — Reformulação visual do tema Modern

- **Data:** 12/12/2026
- **Contexto:** o Modern entregue em D43 ficou parecido demais com o Xen: mesma composição em órbita, mesmos acentos e mesma atmosfera. O produto pediu cores novas e uma Home em botões quadrados/retangulares, inspirada em `specs/img/new_calc.jpeg`.
- **Decisão:**
  - Paleta do Modern passa a **grafite esverdeado** com acento **verde-menta** (`#7DF0BE`) e contornos **violeta** (`#8B5CF6`); âmbar sai do tema.
  - A Home do Modern deixa a composição do Xen e passa a ter: cabeçalho com marca e ícones, cartão de cálculo rápido com expressão/resultado, controles `C % ⌫`, três atalhos quadrados (Descontos, Parcelas, Comparar) ao lado do teclado 4×4, grade 2×3 com Conversor, Orçamento, Regra de 3, Gas, Rachar Conta e Todas as ferramentas, e cartão de últimos cálculos.
  - Todos os botões da Home do Xen continuam disponíveis: os oito atalhos, idioma, apoiar, ajuda, configurações, todas as ferramentas e ver histórico.
  - A Home do Modern usa `ScrollView` e não depende da escala 390×844 do Xen.
  - Ícones que ainda usavam hex literal em JSX passaram a usar tokens, para não vazar a paleta Xen no Modern.
- **Consequências:**
  - O Modern fica visualmente distinto do Xen sem perder nenhuma função.
  - `specs/8_tema_modern.md` foi reescrito para refletir a nova direção.
  - Modo claro continua pendente.

## D45 — Relevo e paleta dos botões do Modern

- **Data:** 12/12/2026
- **Contexto:** os botões do Modern estavam chapados e a paleta verde sobre preto não lembrava a referência `new_calc.jpeg`.
- **Decisão:**
  - Todo botão do Modern passou a usar o componente `Chunky`: aro externo de 1 px, vão na cor do fundo, face afundada com borda de 1 px e **base interna de 2 px mais brilhante**, simulando alto relevo.
  - Ao toque, o botão desce 1 px e a base perde intensidade.
  - A paleta mudou para **azul-marinho/teal**: fundo `#0F131E`, face das teclas `#102631`, aros e números em ciano `#7FE7E3` e operadores em verde `#8CF28C`; atalhos mantêm o contorno violeta.
  - O visor, os controles `C % ⌫`, o teclado, os atalhos quadrados/retangulares e o cartão de recentes usam o mesmo relevo.
- **Consequências:**
  - O Modern fica mais próximo da referência e visualmente distinto do Xen.
  - Nenhuma função ou rota mudou.
  - A paleta do tema e a especificação `8_tema_modern.md` foram atualizadas.

## D46 — Temas Ember e Orchid

- **Data:** 12/12/2026
- **Contexto:** o produto pediu mais dois temas mantendo o design do Modern (layout, relevo e tipografia), com novas paletas.
- **Decisão:**
  - Foram adicionados os temas **Ember** (grafite quente, coral e cobre) e **Orchid** (ameixa, lavanda e rosa), escolhidos entre três propostas.
  - Os dois reaproveitam integralmente a Home, os botões com relevo e a tipografia do Modern; mudam apenas as cores.
  - `ThemeId` passou a `xen | modern | ember | orchid`; `PALETTES`, `FONT_MAPS`, `TYPE_MAPS` e `TOOL_TYPE_MAPS` ganharam as duas entradas.
  - Qualquer tema diferente de `xen` usa a Home do Modern, e o brilho de texto (`glow`) fica desligado.
  - Configurações → Aparência mostra os quatro temas em chips.
  - Ember: fundo `#120D0B`, números `#FFC38A`, operadores `#FF8A5B`, atalhos `#D97757`, resultados `#FFD9A0`.
  - Orchid: fundo `#0F0B16`, números `#C9B2FF`, operadores `#FF8FD8`, atalhos `#7C5CFF`, resultados `#FFD6F2`.
- **Consequências:**
  - Quatro temas disponíveis, todos persistidos pela mesma preferência.
  - Nenhum layout ou fluxo novo; só paleta.
  - A Home visual usa `key={theme}` e um re-render ao ganhar foco: troca de tema reconstrói as superfícies sem remontar o cálculo, preservando a expressão digitada.
  - Modo claro continua pendente para todos.

## D47 — Modo claro e seguir o sistema

- **Data:** 12/12/2026
- **Contexto:** os quatro temas tinham apenas modo escuro; THM-003 e THM-005 pediam claro e a opção de seguir o sistema.
- **Decisão:**
  - Cada tema ganhou uma paleta clara (`PALETTES[tema].light`), com fundos claros, textos escuros e acentos escurecidos para manter contraste.
  - Configurações → Aparência ganhou **Sistema / Escuro / Claro**; a preferência é persistida junto com o tema.
  - `useTheme()` resolve o modo (preferência manual ou `useColorScheme`) e devolve `{ theme, mode }`.
  - A raiz do app só renderiza depois de reidratar tema e modo, evitando piscar o tema padrão na abertura.
  - `StatusBar` e `NavigationBar` alternam entre claro e escuro; `SystemUI` acompanha a cor de fundo.
  - No Xen claro, a arte de fundo e o emblema são suavizados (scrim forte e emblema a 16%) para não escurecer a tela; a marca recebe `tintColor` escuro nos modos claros.
  - No Modern/Ember/Orchid claros, os botões com relevo usam faces claras e aros escurecidos, mantendo o efeito de alto relevo.
- **Consequências:**
  - THM-002 e THM-003 atendidos; quatro temas × dois modos.
  - A troca de tema/modo reconstrói a Home visual sem perder o cálculo digitado.
  - A auditoria formal de contraste AA (THM-005) continua pendente, apesar da revisão visual.

## D48 — Auditoria de contraste AA dos temas

- **Data:** 12/12/2026
- **Contexto:** THM-005 exigia contraste AA verificado por tema × modo; até D47 havia apenas revisão visual.
- **Decisão:**
  - Foi criado `scripts/contrast-audit.mjs`, executável com `npm run audit:contrast`, que lê as oito paletas de `src/theme/tokens.ts`.
  - O script verifica texto normal a **4,5:1**, ícones a **3:1**, o rótulo do botão `=` sobre a face tingida e os aros dos botões a **3:1** (alfa 0,8).
  - Ajustes para passar: no claro, `textMuted` foi escurecido nos quatro temas; `accent` foi escurecido em Xen (`#8A5C00`), Modern (`#116B33`) e Ember (`#AB3A0B`); `cyan` do Ember foi para `#A34708` e `danger` do Modern para `#C81E1E`.
  - O aro do componente `Chunky` subiu de alfa 0,55 para 0,8, o que também deixa o relevo mais nítido.
- **Consequências:**
  - As oito paletas passam na auditoria.
  - THM-005 coberto para textos, ícones principais e aros; divisórias decorativas e estados desabilitados ficam fora do escopo do script.
  - A verificação é reproduzível em CI ou antes de release.

## D49 — Categorias no backup

- **Data:** 12/12/2026
- **Contexto:** DATA-007 pedia escolher as categorias incluídas no backup; até então o JSON levava sempre histórico, favoritos e preferências.
- **Decisão:**
  - Configurações → Backup ganhou três seletores persistidos: **Histórico**, **Favoritos** e **Preferências**.
  - O export respeita a seleção:
    - Histórico desmarcado + Favoritos marcado → exporta somente linhas favoritas.
    - Favoritos desmarcado → mantém as linhas, mas zera `isFavorite`.
    - Preferências desmarcadas → `data.preferences = null`.
  - Sem nenhuma categoria, o app avisa e não exporta.
  - Na importação, backup só de preferências pede confirmação e restaura idioma/moeda sem mexer no histórico; o resumo mostra “0 cálculos · Preferências”.
  - Backup sem cálculos e sem preferências é recusado; importar não oferece **Substituir** nesses casos, evitando apagar o histórico.
- **Consequências:**
  - DATA-007 atendido, com o `schemaVersion` inalterado e `preferences` agora anulável.
  - O checksum continua cobrindo todo o `data`, inclusive a escolha de categorias refletida no arquivo.
  - Ajuda ganhou uma entrada sobre backup.

## D50 — Exportação do histórico em PDF

- **Data:** 12/12/2026
- **Contexto:** HIST-009 previa PDF como P2; CSV e TXT já existiam desde D31/D38.
- **Decisão:**
  - O PDF é gerado no próprio app, sem módulo nativo novo: um escritor mínimo de PDF 1.4 em `src/features/settings/pdf.ts`, com fonte Helvetica/WinAnsi e paginação A4.
  - Cada linha traz data/hora, expressão, resultado e local; linhas longas quebram em até 96 caracteres e o rodapé mostra a página.
  - O arquivo é escrito no cache em base64 e compartilhado com `application/pdf` como `slycalc-historico.pdf`.
  - Caracteres fora do WinAnsi são convertidos (menos sinal, setas etc.) para manter o texto legível.
- **Consequências:**
  - HIST-009 passa a cobrir CSV, TXT e PDF, sem dependência de `expo-print` nem rebuild nativo.
  - A exportação usa a mesma checagem de histórico vazio das outras opções e tolera acentos.
  - O PDF é somente texto/tabela, sem estilo gráfico do app.

## D51 — Reconstrução da Home Xen e rótulo da calculadora

- **Data:** 12/12/2026
- **Contexto:** ao trocar tema ou modo, partes da Home do Xen mantinham estilos do modo anterior — no Xen claro a tagline, as teclas e “Todas as ferramentas” continuavam em ciano claro, quase invisíveis. A Home do Xen também não tinha indicação visual de que o visor abre a calculadora completa.
- **Decisão:**
  - O bloco visual do Xen (provider de escala e filhos) recebe `key` com tema+modo, reconstruindo todas as superfícies sem remontar a tela; a expressão digitada continua no estado da Home.
  - O link “abrir calculadora” passou a se chamar **“calculadora completa”** nos dois layouts e nos três idiomas.
  - A fonte do link aumentou: 9,5 → 11 no Xen (mantendo caixa alta) e 11 → 13 no Modern.
  - No Xen claro, o link usa `cyanSoft`, que é escuro o bastante sobre o fundo claro.
- **Consequências:**
  - A troca de tema/modo atualiza imediatamente todas as cores da Home do Xen.
  - O caminho para a calculadora completa fica explícito nos quatro temas.
  - Nenhum cálculo ou rascunho é perdido na troca.

## D52 — Coração de doação pulsando

- **Data:** 12/12/2026
- **Contexto:** o coração que abre a doação era estático nos cabeçalhos.
- **Decisão:**
  - O coração virou o componente `PulseHeart`: pulsa em escala (1 → 1,14) e, no auge, recebe preenchimento vermelho translúcido dentro do contorno.
  - A animação usa `Animated` nativo (transform + opacity). Cada pulsação é uma **sessão de 5 s** com quatro batidas de 1,25 s (subida, descida e pausa).
  - As sessões acontecem em momentos aleatórios: a primeira entre 2 e 6 s e, depois de cada sessão, um intervalo aleatório entre 1 e 3 min — **média de 2 min**.
  - Vale para a Home do Xen e para a Home do Modern/Ember/Orchid.
  - Com **reduzir movimento** ativo no sistema, a animação é desligada e o coração fica apenas contornado.
  - O coração do herói da tela de doação continua estático.
- **Consequências:**
  - O acesso à doação ganha destaque sem alterar o fluxo.
  - A preferência de acessibilidade do aparelho é respeitada.

## D53 — Revisão de segurança do código

- **Data:** 12/12/2026
- **Contexto:** revisão solicitada antes da publicação; app offline com histórico financeiro local, backup/importação e anúncio recompensado.
- **Escopo:** código do app, dependências, manifesto Android, importação/exportação e configuração de anúncios.
- **Verificado sem achados:**
  - Nenhum segredo, token ou senha no código; IDs de anúncio são públicos e os de produção vêm de variáveis de build.
  - SQL do histórico 100% parametrizado (sem concatenação).
  - Sem `eval`, `new Function` ou renderização de HTML; todo texto do usuário vai para `Text`.
  - URLs externas fixas (doação e privacidade) em HTTPS; câmbio e configuração também em HTTPS.
  - Logs só de erro de anúncio, sem dados do usuário.
- **Correções aplicadas:**
  - CSV: campos que começam com `=`, `+`, `@`, tab, CR ou com `-` não numérico recebem apóstrofo, neutralizando injeção de fórmula no Excel.
  - Backup: limite de **5 MB** antes de ler e no parse, máximo de 10.000 cálculos, profundidade máxima de 32 no JSON canônico, expressão/resultado até 500 caracteres e local até 300.
  - Configuração remota de anúncios só aceita `EXPO_PUBLIC_CONFIG_URL` se começar com `https://`.
  - `app.json` bloqueia `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` e `SYSTEM_ALERT_WINDOW` no prebuild; o APK fica só com `INTERNET` (mais as permissões do SDK de anúncios).
- **Riscos residuais / aceitos:**
  - `npm audit` aponta 6 avisos moderados: `minimatch` via `@expo/fingerprint` (build) e `css-what` via `react-native-svg` (runtime). O caminho do `css-what` depende de seletores CSS externos, que o app não fornece; corrigir exige upgrade do Expo/SVG. Monitorar.
  - O checksum SHA-256 é sem chave: detecta corrupção, não autentica a origem (D41).
  - O backup exportado não é criptografado e contém histórico/preferências; o compartilhamento é sempre uma ação do usuário.
  - `allowBackup=true` é intencional (DATA-006).
  - O bloqueio de IDs de teste do AdMob em produção depende de `EAS_BUILD_PROFILE`/`APP_VARIANT`; builds locais de release precisam definir a variante.
  - ~~A página da política de privacidade ainda não está publicada (404).~~ Resolvido em D54.
- **Consequências:**
  - Sem vulnerabilidades críticas ou altas no código revisado.
  - Exportação/importação ficam protegidas contra injeção de fórmula, arquivos gigantes e JSON profundo.
  - O APK de release deixa de pedir armazenamento externo e sobreposição de janelas.

## D54 — Política de privacidade publicada

- **Data:** 12/12/2026
- **Contexto:** a política de privacidade entrou no ar em `https://apps.mabesi.dev/slycalc/privacy_policy.html` (HTTP 200, também responde sem `.html`).
- **Decisão:**
  - O README passa a declarar a política como publicada e a limitação de 404 foi removida.
  - O link no app permanece o mesmo, em Configurações, antes de Sobre.
  - O risco residual correspondente em D53 foi marcado como resolvido.
- **Consequências:**
  - A pendência de publicação da política está fechada.
  - O conteúdo da página cobre dados locais, AdMob/UMP, doação externa e LGPD.
  - Observação: o texto da página ainda diz que o backup JSON está “em desenvolvimento” e cita exportação apenas em CSV; o app já oferece backup completo, TXT e PDF. Vale sincronizar a página em uma próxima atualização (fora deste repositório).

## D55 — Limpeza de imagens e protótipos em specs

- **Data:** 12/12/2026
- **Contexto:** o repositório acumulou imagens brutas, variantes de logo e a pasta de protótipos; o produto confirmou backup externo e pediu limpeza preservando o que o app usa e o que tem valor histórico.
- **Removido:**
  - `specs/prototype/` inteira (≈23 MB), incluindo HTMLs versionados e PNGs não rastreados.
  - Imagens não referenciadas em `specs/img`: `diamante-botão.png`, `diamante-teclado.png`, `diamantes.png`, as três variantes `Emblema…`, `logo.png` duplicado, `logo_dark.png`, `logo_prata.png`, `logo_t.png`, `logo_t_mono.png` e `slycalc_logo.jpeg` (≈15 MB).
  - As três imagens `Gemini_Generated_Image_*.jpeg` (≈1,7 MB) e `Sem título.webp`, confirmadas como não usadas.
  - `specs/reference/parser/node_modules/` local (não rastreado).
  - Regras de `.gitignore` específicas da pasta de protótipos.
- **Preservado:**
  - `assets/images/` — tudo que o app usa em runtime.
  - A arte-fonte do Xen, agora em `specs/img/` (o `fundo.jpeg` duplicado ficou em uma única cópia).
  - `specs/img/new_calc.jpeg`, `fundo.jpeg` e `slycalc.jpeg` — referências visuais citadas nos specs.
  - `specs/printscreen/` — capturas oficiais, incluindo os quatro temas nos dois modos.
  - `specs/reference/parser/` (código e vetores) — referência do parser citada no spec 11.
  - Todos os documentos `.md`; o `specs/_historico/tela_slycalc.md` foi removido em D56.
- **Consequências:**
  - `specs/` cai de ~57 MB para ~20 MB.
  - Referências textuais aos protótipos continuam nos documentos como registro histórico, com nota no topo dos specs afetados.
  - Nenhum caminho de runtime foi alterado.

## D56 — Remoção do histórico `tela_slycalc.md`

- **Data:** 13/12/2026
- **Contexto:** o documento original de UI/tema já tinha sido superado e suas informações extraídas para os specs numerados. O spec 3 pedia mantê-lo como registro histórico; o produto confirmou que o backup existe e autorizou a remoção.
- **Decisão:**
  - `specs/_historico/tela_slycalc.md` foi removido; a pasta `_historico` deixou de existir.
  - As referências nos specs 3, 4, 5 e 6 passam a indicar a remoção em D56.
  - A errata da §6 de `6_tema_xen.md` permanece como registro das premissas invalidadas.
- **Consequências:**
  - `specs/` perde ~40 KB, sem perda das decisões finais.
  - O conteúdo original continua acessível no histórico do Git.
  - Nenhum arquivo de runtime ou caminho do app foi alterado.

## D57 — Assinatura de release e preparação da Play Store

- **Data:** 14/12/2026
- **Contexto:** o build de release ainda usava a chave de debug; faltavam keystore, configuração de assinatura e checklist de publicação.
- **Decisão:**
  - Keystore PKCS12 criado em `~/.config/slycalc/release/slycalc-release.jks`, com credenciais em `keystore.env` (600) fora do repositório.
  - Plugin `plugins/withReleaseSigning.js` injeta `signingConfigs.release` no `build.gradle` gerado e usa a chave de release apenas quando `SLYCALC_KEYSTORE_PATH` existe.
  - Script `npm run android:release` (AAB) e `npm run android:release:apk` (APK) carregam as credenciais, avisam se `APP_VARIANT` não for `production` e rodam `android:prepare` antes do Gradle.
  - `versionCode` passou a ser explícito no `app.json`.
  - Checklist de ficha, Data Safety, anúncios e envio criado em `specs/14_publicacao_play.md`.
- **Consequências:**
  - O AAB de release pode ser assinado localmente sem expor segredos no Git.
  - Backup do keystore e do `keystore.env` é obrigatório para futuras atualizações.
  - Publicação na Play Store segue pendente de ficha, capturas e revisão final.

## D58 — IDs reais do AdMob

- **Data:** 16/12/2026
- **Contexto:** o produto forneceu o App ID Android e o bloco Rewarded reais para publicação com anúncios.
- **Decisão:**
  - Credenciais de build em `~/.config/slycalc/release/build.env` (fora do repositório): `APP_VARIANT=production`, App ID `ca-app-pub-5835658762461800~9606452615` e Rewarded `ca-app-pub-5835658762461800/6894685488`.
  - `app.config.ts` exige/valida o App ID iOS apenas quando ele é informado; build Android não precisa de app iOS no AdMob.
  - A guarda de produção recusa qualquer ID com prefixo de teste (App IDs e unidade rewarded).
  - `scripts/build-release.sh` carrega o `build.env` e roda prebuild apenas se o App ID no manifesto ou o plugin de assinatura divergirem.
  - `appconfig.json` do repo `apps` passou a ter `slycalc.realAds = true` em `https://apps.mabesi.dev/appconfig.json`.
  - AAB de produção assinado gerado e copiado para `../slycalc-release/slycalc-1.0.0-vc1.aab`.
- **Consequências:**
  - O app está pronto para teste interno na Play Store com anúncios reais.
  - O AAB anterior com unidades de teste foi descartado.
  - Ficha da Play Store, Data Safety e envio continuam pendentes.

## D59 — UMP: reavaliação do consentimento e modo de teste

- **Data:** 16/12/2026
- **Contexto:** depois de fechar “Opções de privacidade”, o app não reavaliava o consentimento nem recarregava o anúncio; em desenvolvimento o UMP era sempre pulado, dificultando validar o formulário.
- **Decisão:**
  - `showPrivacyOptions()` agora retorna o consentimento atualizado lido via `AdsConsent.getConsentInfo()`.
  - O cartão do anúncio atualiza `privacyOptionsRequired`, bloqueia o anúncio se `canRequestAds` virar falso e chama `ad.load()` se o consentimento for permitido e o anúncio ainda não estiver pronto.
  - Modo de teste em desenvolvimento com `EXPO_PUBLIC_UMP_TEST_EEA=1`: usa `debugGeography: EEA`, `forceTesting` no Android e `EXPO_PUBLIC_UMP_TEST_DEVICE_IDS` opcional; só é avaliado quando `__DEV__` é verdadeiro.
  - Com a flag, o `gatherConsent` roda mesmo usando a unidade de teste, desde que o manifesto tenha o App ID real e a mensagem esteja publicada no AdMob.
- **Consequências:**
  - O usuário pode recusar/alterar o consentimento e o anúncio reage sem reiniciar o app.
  - O formulário UMP pode ser validado antes do build de produção.
  - Sem a flag, o comportamento de desenvolvimento continua usando anúncio de teste sem UMP.

## D60 — Correção do R8 no release (WorkManager)

- **Data:** 16/12/2026
- **Contexto:** o primeiro APK de release, após instalar e abrir, fechava com `FATAL EXCEPTION: Failed to create an instance of androidx.work.impl.WorkDatabase`.
- **Diagnóstico:** com `minifyEnabled=true`, o R8 removeu o construtor `<init>()` de `androidx.work.impl.WorkDatabase_Impl` (visível em `usage.txt`), que o Room instancia por reflexão; o `proguard.txt` do WorkManager 2.7.0 não protege esse construtor.
- **Decisão:**
  - Adicionada a regra `-keep class androidx.work.impl.WorkDatabase_Impl { *; }` em `proguard-rules.pro`.
  - O plugin `plugins/withReleaseSigning.js` passou a injetar essa regra no arquivo gerado pelo prebuild (`withRoomKeepRules`).
  - O APK de release foi reconstruído e testado: instala no aparelho físico, o processo sobe sem crash e abre no emulador Pixel_API_35 (Home e Apoiar).
- **Consequências:**
  - A minificação/R8 continua habilitada no release, com a regra preservada em futuros prebuilds.
  - O AAB de produção precisou ser regerado com a correção.
  - O teste no emulador mostrou “Ad unavailable” na tela Apoiar (sem Play Services/mensagem UMP), sem crash do app.

## D61 — Personalização da Home

- **Data:** 16/12/2026
- **Contexto:** D04 e HOME-001..008 previam atalhos personalizáveis, favoritos, seções ocultáveis, uso local e sugestões; a funcionalidade não havia sido implementada e o produto não encontrava onde reorganizar os botões.
- **Decisão:**
  - Store persistido `slycalc.home`: até 8 atalhos, favoritos, seções ocultas, frequência de uso por ferramenta e sugestões dispensadas.
  - Tela `/home-customize` acessível em Configurações → Aparência → **Personalizar Home** e pelos links **Personalizar** na Home (Xen e Modern/Ember/Orchid).
  - Slots reordenados por arrastar pelo ☰ (`PanResponder`) e por setas ↑/↓ acessíveis; remoção pela lixeira; adição de ferramentas disponíveis até o limite de 8.
  - No layout Modern, os três primeiros slots viram atalhos quadrados e os demais, retangulares.
  - Favoritos podem ser alternados na própria tela e no catálogo de ferramentas, que passa a listar favoritos primeiro.
  - Seções ocultáveis: cálculo rápido (visor), atalhos, todas as ferramentas, últimos cálculos e sugestões.
  - A abertura de uma ferramenta registra uso; com ≥ 5 usos em 14 dias fora dos slots, aparece uma sugestão com **Fixar** e **Agora não** (alerta na Home e card na personalização), nunca aplicada automaticamente.
  - **Restaurar padrão** limpa atalhos, seções, favoritos, uso e sugestões.
  - Os slots padrão seguem a lista da especificação; as posições hexagonais do Xen foram reordenadas para o layout de fábrica continuar igual.
- **Consequências:**
  - HOME-001..008 atendidos; HOME-009 e HOME-010 já funcionavam.
  - A organização vale para os quatro temas, sem alterar dados ou cálculos.
  - Organização e uso ficam locais e não entram no backup JSON (apenas histórico e preferências de idioma/moeda continuam no backup).

## D62 — Complementos de conformidade após auditoria da especificação

- **Data:** 16/12/2026
- **Contexto:** após a personalização da Home, foi feita uma varredura nos requisitos da especificação para encontrar itens ainda não implementados.
- **Decisão:**
  - **NAV-006:** o catálogo ganhou busca por nome/descrição e chips das 5 categorias (Todas, Matemática, Finanças, Compras, Cotidiano, Conversores), mantendo favoritos primeiro.
  - **HIST-001:** cada linha do histórico mostra o ícone e o nome da ferramenta de origem (quando houver `toolId`).
  - **NAV-009:** o cabeçalho de cada tela de ferramenta ganhou um botão de Histórico que abre `/history?tool=<id>` já filtrado pela ferramenta e categoria.
  - **DATA-010:** teto de histórico configurável em Configurações → Dados (500, 1.000, 2.000 ou 5.000; padrão 2.000). Ao passar do limite, os cálculos mais antigos não favoritos são descartados; importações também respeitam o teto.
  - **DATA-002:** o arquivo de backup exportado passou a se chamar `slycalc-backup.slycalc.json`.
  - **SRC-002:** o cache de câmbio passou a carregar `methodology` além de `source` e `fetchedAt`.
- **Pendências conhecidas:**
  - **HIST-007:** o toque no histórico reutiliza a expressão na calculadora da Home; não repreenche os campos da ferramenta de origem (exigiria guardar o snapshot de entradas por cálculo).
  - **HIST-011:** a lista é cronológica e o filtro Favoritos restringe aos favoritos; não existe uma ordenação separada “favoritos primeiro”.
- **Consequências:**
  - A maior parte dos requisitos do MVP fica coberta; as duas pendências acima ficam registradas nos requisitos.

## D63 — Modo Sistema preso ao escuro no Android

- **Data:** 18/12/2026
- **Contexto:** aparelho com tema claro e modo **Sistema** selecionado continuava mostrando o app em modo escuro.
- **Causa:** `app.json` tinha `"userInterfaceStyle": "dark"`, e o plugin do `expo-system-ui` grava isso em `expo_system_ui_user_interface_style`; no Android o listener nativo chama `AppCompatDelegate.setDefaultNightMode(MODE_NIGHT_YES)`, fazendo `useColorScheme()` retornar sempre `dark`.
- **Decisão:**
  - `userInterfaceStyle` passou para `"automatic"` (segue o sistema).
  - O recurso nativo `expo_system_ui_user_interface_style` do projeto Android atual foi atualizado para `automatic`; prebuilds futuros aplicam o mesmo valor.
  - `useTheme()` continua resolvendo **Sistema / Escuro / Claro** a partir de `useColorScheme()`.
- **Consequências:**
  - No modo Sistema o app acompanha o tema do aparelho e reage à troca dinâmica.
  - Escolhas manuais de Escuro/Claro continuam vencendo o sistema.
  - O APK/AAB precisam ser regerados para incluir o recurso nativo corrigido.

## D64 — Reabrir cálculo na ferramenta e ordenação do histórico

- **Data:** 18/12/2026
- **Contexto:** das pendências registradas em D62, faltavam HIST-007 (reabrir o cálculo preenchido na ferramenta de origem) e HIST-011 (ordenar por recentes ou favoritos).
- **Decisão:**
  - A tabela `calculations` ganhou a coluna `payload TEXT` (migração `ALTER TABLE`).
  - Ao salvar um cálculo de ferramenta, `historyStore.add` guarda um snapshot JSON do rascunho atual via `snapshotToolDraft`; o backup, a importação e o merge também carregam `payload` (limite de 20.000 caracteres).
  - Ao tocar em uma linha do histórico com `toolId` e `payload`, `restoreToolDraft` valida campo a campo (modos, enums, arrays e limites) e aplica o rascunho no `useToolDraft`; a tela navega para `/tool/<id>`. Registros antigos sem payload continuam abrindo a expressão na calculadora da Home.
  - O filtro do histórico ganhou o botão **Recentes / Favoritos primeiro**, que ordena favoritos no topo mantendo a ordem cronológica dentro de cada grupo.
- **Consequências:**
  - HIST-007 e HIST-011 atendidos; dados antigos permanecem compatíveis.
  - O payload é validado antes de ser restaurado, evitando estados inválidos vindos de backup editado.
  - O backup continua com checksum cobrindo o novo campo.

## D65 — Correção do nome do pacote

- **Data:** 18/12/2026
- **Contexto:** o identificador do app estava `dev.mabesi.slycalc`; o correto é `com.mabesi.slycalc`.
- **Decisão:**
  - `app.json`: `android.package` e `ios.bundleIdentifier` passaram para `com.mabesi.slycalc`.
  - Projeto Android gerado renomeado: `namespace`, `applicationId`, `MainActivity.kt` e `MainApplication.kt` em `com/mabesi/slycalc`; prebuilds futuros já usam o novo pacote.
- **Consequências:**
  - É uma nova identidade de app: instalar o novo APK não atualiza o antigo (`dev.mabesi.slycalc`), que deve ser desinstalado; dados locais do app antigo não migram.
  - O AAB/APK de release precisam ser regerados.
  - Play Console deve usar `com.mabesi.slycalc`. No AdMob, atualizar o pacote do app ou criar o app com o nome correto (se os IDs mudarem, atualizar o `build.env` e o `appconfig.json`).

## D66 — Padrão de fábrica Xen escuro

- **Data:** 18/12/2026
- **Contexto:** o app estreia com tema Xen, mas o modo inicial estava em “Sistema”.
- **Decisão:** o padrão de fábrica do tema passa a ser **Neon Xen no modo escuro** (`theme: 'xen'`, `mode: 'dark'`), mantendo as opções Sistema/Escuro/Claro em Configurações e as preferências já salvas.
- **Consequências:**
  - Instalações novas abrem em Xen escuro mesmo com o aparelho no tema claro.
  - Quem já escolheu outro tema/modo continua com a preferência persistida.
  - Nova release gerada com a mesma versão (`1.0.0`), porém com `versionCode 2` (reemitida após correção do `versionCode`).

## D67 — Política de versionamento

- **Data:** 18/12/2026
- **Contexto:** as releases estavam mantendo a mesma versão mesmo com correções e novas funcionalidades.
- **Decisão:**
  - Toda alteração gera nova versão, seguindo SemVer: **patch** para correção de bug, **minor** para nova funcionalidade e **major** para mudança incompatível.
  - O `versionCode` Android é sempre incrementado em 1, independentemente do tipo.
  - Rebuild da mesma versão usa `npm run version:code` (mantém o SemVer e soma 1 no `versionCode`).
  - O build de release sincroniza `versionName`/`versionCode` no projeto nativo mesmo quando o prebuild é pulado.
  - Scripts `version:patch`, `version:minor` e `version:major` (`scripts/bump-version.mjs`) atualizam `app.json`, `package.json` e `package-lock.json` de uma vez.
- **Consequências:**
  - O próximo build após uma correção será `1.0.1` (versionCode `3`); após uma funcionalidade nova, `1.1.0`.
  - A Play Store nunca recebe dois AABs com o mesmo `versionCode`.
  - **Correção:** o build inicial do padrão Xen escuro saiu como `1.0.0` (versionCode 1), mas o correto era `versionCode 2`; a release foi reemitida e os artefatos `vc1` foram substituídos por `vc2`.
  - Scripts e regra documentados no README e em `specs/14_publicacao_play.md`.

## D68 — Ajustes de feedback dos testadores (1.0.1, versionCode 3)

- **Data:** 20/12/2026
- **Contexto:** feedbacks apontaram contraste baixo em textos secundários, fontes pequenas e botões com área de toque curta; dúvida sobre quando o histórico salva; e favoritos que não refletiam nos botões da Home.
- **Decisões:**
  - **Contraste e legibilidade:** `textSecondary` e `textMuted` foram clareados nos temas escuros e escurecidos nos temas claros, mantendo o matiz de cada tema; a auditoria de contraste passou a cobrir também `surfaceElevated` e `panel`. A escala tipográfica subiu os corpos pequenos (legendas 12 px, corpo 15 px, textos de ferramentas 15–16 px) e os botões ganharam área mínima de toque de 44 px (ícones, chips, passos, estrelas, lixeiras e links da Home).
  - **Histórico:** confirmado que os cálculos são gravados no SQLite ao tocar em `=` (calculadora) ou em **Salvar** (ferramentas), sem erro de gravação; a tela de histórico agora também carrega o store ao abrir e explica no estado vazio como salvar em cada caso. A ajuda ganhou uma nota fixa em cada ferramenta explicando que **Salvar** guarda no histórico, e o tópico Histórico distingue `=` de **Salvar**.
  - **Favoritos na Home:** favoritar/desfavoritar no catálogo ou em Personalizar agora adiciona/remove o botão nos atalhos da Home (limite de 8; quando cheio, a nova favorita substitui o último atalho não favorito). A preferência continua persistida em `slycalc.home`; estados antigos com favoritos fora dos atalhos são reconciliados na hidratação.
- **Consequências:**
  - Versão `1.0.1` (versionCode `3`), gerada com assinatura e IDs de produção.
  - Textos secundários e legendas ficam mais legíveis em claro e escuro; toques acidentais diminuem.
  - O estado vazio do histórico e a ajuda deixam claro quando o cálculo é salvo.
  - Favoritar/desfavoritar reflete imediatamente na Home ao voltar e persiste ao reabrir o app.
  - A proposta de app completo foi mantida; a sugestão de reduzir ferramentas ou dividir em apps separados foi recusada.

## D69 — Ordem única de ferramentas no lugar de favoritos

- **Data:** 20/12/2026
- **Contexto:** o esquema de favoritar ferramentas no catálogo não funcionou como esperado pelos testadores; o comportamento desejado é controlar os botões da Home pela ordenação das ferramentas. O comando **Personalizar** também estava no bloco de histórico, embora seja relacionado às ferramentas.
- **Decisões:**
  - **Sem favoritos de ferramentas:** o store `slycalc.home` trocou `slots` + `favorites` por uma única lista `order` com as 11 ferramentas. Os favoritos de cálculos no histórico continuam existindo normalmente.
  - **Primeiras 8 na Home:** os oito primeiros itens de `order` são renderizados nos botões da Home (Xen, hexágonos; Modern, atalhos) com o ícone e o nome de cada ferramenta. O catálogo também segue essa ordem, mantendo busca e categorias.
  - **Personalizar:** a tela agora exibe uma única lista reordenável por arrastar ou setas, com selo **Home** nos 8 primeiros e sem seções de adicionar/remover/remover favoritos. A sugestão por uso move a ferramenta para a 8ª posição quando aceita.
  - **Botão na Home:** o comando **Personalizar** virou um botão de ícone (`sliders`) ao lado de **Todas as ferramentas** na Home Xen e no tema Modern; deixou de aparecer no cabeçalho de histórico/recentes.
  - **Migração:** instalações antigas têm `slots`/`favoritos` reconciliados para `order` (atalhos antigos primeiro, depois os demais na ordem padrão).
- **Consequências:**
  - Reordenar em Personalizar atualiza imediatamente os botões da Home e o catálogo, e persiste ao reabrir.
  - Não há mais estrela de favorito no catálogo nem lista de favoritos em Personalizar.
  - Reemissão da versão `1.0.1` (versionCode `3`), substituindo os artefatos anteriores.

## D70 — Teclado deixa de cobrir os resultados nas ferramentas

- **Data:** 20/12/2026
- **Contexto:** em Android com edge-to-edge o `adjustResize` do manifesto não encolhia a área do app; com o teclado aberto, os resultados e o botão Salvar no fim das ferramentas ficavam atrás do teclado.
- **Decisão:**
  - `ToolScreen` passou a envolver cabeçalho e conteúdo em `KeyboardAvoidingView` (`padding` no iOS, `height` no Android).
  - `ToolScroll` ganhou `flex: 1` para ocupar a área restante e padding inferior maior (`spacing.xl`).
  - O seletor de moedas (`CurrencyPicker`) também foi envolvido por `KeyboardAvoidingView`.
- **Consequências:**
  - O viewport das ferramentas encolhe acima do teclado e os resultados/ações do fim da página ficam visíveis por rolagem.
  - A reemissão `1.0.1` (versionCode `3`) inclui esta correção.

## D71 — Home rolável, mais últimos cálculos e ícone de configurações

- **Data:** 20/12/2026
- **Contexto:** na Home Xen, a linha **Todas as ferramentas + Personalizar** encostava nas legendas dos hexágonos acima; a seção de últimos cálculos mostrava só dois itens e não cabia na rolagem; **Personalizar** e **Configurações** usavam o mesmo ícone `sliders`.
- **Decisões:**
  - A Home Xen passou a ser uma `ScrollView` com palco de altura fixa (`STAGE_H = 650`) escalado pela largura; o rodapé entrou no fluxo normal com margem superior de 20 unidades e laterais de 16.
  - **Últimos cálculos** passou a exibir até 5 itens em lista vertical, cada um com o ícone da ferramenta de origem; a tela rola até o fim da seção (o tema Modern também passou a mostrar 5 itens, já em `ScrollView`).
  - **Configurações** ganhou o ícone `gear` (engrenagem) na Home Xen e no tema Modern; **Personalizar** continua com `sliders`, agora com rótulo acessível "Personalizar Home".
- **Consequências:**
  - Há espaço visual entre os botões de ferramentas e a linha Todas as ferramentas.
  - A seção de últimos cálculos cresce conforme o histórico e pode ser vista inteira rolando a Home.
  - Os dois comandos ficam visualmente distintos.
  - A reemissão `1.0.1` (versionCode `3`) inclui estes ajustes.

## D72 — Botão Ver todas na mesma linha da última ferramenta (temas não Xen)

- **Data:** 20/12/2026
- **Contexto:** nos temas Modern, Ember e Orchid o botão **Todas as ferramentas** ocupava uma linha inteira abaixo dos atalhos, aumentando a altura da Home.
- **Decisão:**
  - Nesses temas o botão passou a se chamar **Ver todas** (`home.viewAll`: "Ver todas" / "View all" / "Ver todas", exibido em maiúsculas) e foi compactado.
  - Ele ocupa a metade direita da linha da última ferramenta (5 atalhos largos = 2+2+1) e mantém o ícone de **Personalizar Home** ao lado; quando os atalhos estão ocultos, os dois ocupam a linha inteira.
  - A Home Xen mantém **Todas as ferramentas**.
- **Consequências:**
  - A Home dos temas não Xen fica mais curta e alinhada.
  - Alteração pronta no `main`; **sem novo release/versão** nesta rodada, conforme solicitado.

## Decisões técnicas tomadas por consequência (não entrevistadas)

| ID | Decisão | Justificativa |
| :--- | :--- | :--- |
| T01 | `expo-sqlite` para histórico | Busca, filtro e exclusão em lote sem reescrever 2.000 registros por gravação |
| T02 | `decimal.js` | Precisão decimal sem native; atende `CALC-004` |
| T03 | `Zustand` | Estado leve, testável, sem provider |
| T04 | Parser próprio (tokenizer + recursive descent) | `CALC-001`; proibido `eval`. Implementado em `reference/parser` |
| T05 | Exportação CSV/TXT no MVP, PDF depois | Evita dependência pesada sem perda de valor |
| T06 | 8 slots na Home | Mantém a geometria hexagonal do mockup e a regra 80/20 |
| T07 | Sem indicadores de mercado por padrão | `1:1848`; opcional em Configurações |
| T08 | Dias úteis/feriados fora do MVP | Exigiria tabela atualizável; conflita com simplicidade |

## Índice de rastreabilidade

| Documento | Estado |
| :--- | :--- |
| `1_slycalc_concept.md` | Histórico — não editar |
| `2_slycalc_questions.md` | Histórico — decisões D01–D09 absorvidas |
| `3_analise_e_conflitos.md` | Vigente — análise |
| `4_especificacao_final.md` | **Vigente — fonte única** |
| `5_registro_de_decisoes.md` | Vigente — este arquivo |
| `6_tema_xen.md` | Vigente — guia do tema 05 + errata |
| `tela_slycalc.md` | **Obsoleto** — substituído por `6_tema_xen.md`; removido em D56 |
