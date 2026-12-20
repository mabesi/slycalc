# Slycalc — Especificação Final

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


**Versão:** 1.0
**Data:** 11/12/2026
**Status:** fonte única da verdade (substitui a v0.1 de `2_slycalc_questions.md` e as premissas desatualizadas de `tela_slycalc.md`, removido em D56)
**Base:** `1_slycalc_concept.md`, `2_slycalc_questions.md`, `3_analise_e_conflitos.md`, mockups Obsidiana e decisões D01–D14 de `5_registro_de_decisoes.md`
**Alvo:** React Native + Expo, Android primeiro, iOS em seguida, base de código única

---

## 1. Produto

### 1.1 Posicionamento

> **Slycalc — Smart calculations. Simpler life.**
> Menos esforço. Mais precisão. Mais possibilidades.

Uma calculadora inteligente para o cotidiano que transforma perguntas numéricas do dia a dia em respostas claras em poucos toques. Não é calculadora científica, não é planilha financeira, não é chatbot.

### 1.2 Proposta de valor

| Pilar | O que entrega | Como é medido |
| :--- | :--- | :--- |
| Precisão matemática | Motor determinístico com decimal exato | Zero erro de ponto flutuante em testes de ouro |
| Eficiência | Tarefa frequente em ≤ 3 toques a partir da Home | Auditoria de fluxo por ferramenta |
| Ferramentas realmente úteis | 12 ferramentas do cotidiano, sem catálogo inflado | Uso por ferramenta (local) |
| Histórico e reutilização | Busca, filtro, favorito, reabrir preenchido | Recálculo em ≤ 2 toques |
| Privacidade e independência | Sem conta, sem backend, sem telemetria | Auditoria de rede |

### 1.3 Princípios invioláveis

1. **80/20** — a maioria do valor vem de poucas ferramentas; a Home reflete isso.
2. **Offline-first** — nenhuma função essencial depende de internet.
3. **Local-first** — cálculo, histórico e preferências no dispositivo.
4. **Sem conta, sem backend, sem IA externa.**
5. **Precisão acima de esperteza** — nunca adivinhar; na dúvida, pedir o dado.
6. **Nenhuma interrupção** — nada bloqueia um cálculo em andamento.
7. **Previsibilidade** — atualização não muda comportamento aprendido sem aviso.
8. **Acessibilidade como requisito**, não como polimento.

### 1.4 Não objetivos

Calculadora científica completa · gestão financeira (contas recorrentes, conciliação, investimentos) · análise de mercado · chat · catálogo de centenas de calculadoras · sincronização entre dispositivos.

---

## 2. Decisões consolidadas

| ID | Decisão | Efeito na especificação |
| :--- | :--- | :--- |
| D01 | Layouts com mesma estrutura funcional e composições distintas | Contrato de dados e fluxos iguais; apresentação varia por tema |
| D02 | React Native + Expo, Android → iOS | Uma base; abstrações de storage/file/nav |
| D03 | Claro + escuro em todo tema | Tokens em três camadas; nenhuma cor literal em componente |
| D04 | Home híbrida (manual + sugestão aprovada) | `HOME-001..008` |
| D05 | Calculadora básica aprimorada | Sem trigonometria/logaritmo |
| D06 | Câmbio manual + online com cache | `FX-001..009` |
| D07 | Offline-first expansível | `Data Sources Manager` obrigatório |
| D08 | Multilíngue desde o início, PT-BR no lançamento | Zero string no JSX |
| D09 | Local + backup do sistema + export/import versionado | `DATA-001..008` |
| **D10** | **MVP com 2 temas (Xen + Pure); arquitetura para 5** | `REQ-004` reescrito |
| **D11** | **Sem abas inferiores; navegação em pilha a partir da Home** | `NAV-001..012` |
| **D12** | **12 ferramentas no MVP** | Seção 5 completa |
| **D13** | **Gratuito com anúncios opcionais, não invasivos** | Seção 9 |
| **D14** | **Linguagem natural simples: decisão adiada** | Seção 10 (ponto de extensão) |

### 2.1 Princípios de conectividade (redação definitiva)

O Slycalc **funciona integralmente sem internet** para cálculo, histórico, preferências e todas as ferramentas determinísticas. Consultas externas são **opcionais, explícitas por ferramenta, com cache local, identificação de fonte, data de referência e fallback controlado**. Ausência de rede nunca é erro — é um estado normal.

---

## 3. Requisitos gerais

### 3.1 Arquitetura e plataforma

| ID | Requisito | Pri. |
| :--- | :--- | :--- |
| REQ-001 | Funcionar sem backend próprio | Obrigatório |
| REQ-002 | Todo cálculo matemático executado localmente | Obrigatório |
| REQ-003 | Histórico e preferências armazenados localmente | Obrigatório |
| REQ-004 | Arquitetura de temas suportando 5 identidades; **MVP entrega 2 (Xen, Pure)** | Obrigatório |
| REQ-005 | Toda funcionalidade disponível nos dois temas do MVP | Obrigatório |
| REQ-006 | Consultas opcionais a fontes públicas, por ferramenta | Obrigatório |
| REQ-007 | Cache local de dados externos com proveniência | Obrigatório |
| REQ-008 | Histórico pesquisável, filtrável e reutilizável | Obrigatório |
| REQ-009 | Resultado atualizado durante a digitação | Obrigatório |
| REQ-010 | Atalhos da Home personalizáveis (8 slots) | Alta |
| REQ-011 | Exportação e importação de dados versionada | Alta |
| REQ-012 | Acessibilidade WCAG 2.2 AA e adaptação a telas | Alta |
| REQ-013 | Nenhuma chave privada de provedor embutida no app | Obrigatório |
| REQ-014 | Indisponibilidade de API não afeta funções essenciais | Obrigatório |
| REQ-015 | Troca de tema não altera dados, estado nem resultado | Obrigatório |
| REQ-016 | Estado de cálculo preservado ao alternar aplicativos | Obrigatório |
| REQ-017 | Anúncio recompensado apenas na tela de doação, nunca automático | Obrigatório |
| REQ-018 | Doação por link externo, independente de anúncios | Alta |
| REQ-019 | Interface em português, inglês e espanhol desde o lançamento, com padrão do sistema | Obrigatório |

### 3.2 Restrições

- Sem banco remoto, cadastro, autenticação, sincronização.
- Sem serviço pago como dependência obrigatória.
- Sem IA externa e sem inferência remota.
- Sem `eval`, `new Function` ou avaliação dinâmica de código.
- Sem SDK de anúncio que interfira em cálculo (ver §9).
- Sem permissões além de: internet (opcional), vibração, notificações (opcional).

---

## 4. Navegação

### 4.1 Modelo: pilha a partir da Home (D11)

Não há barra de abas. A Home é a **central de comando** e todo o resto é alcançado por ela, pelo cabeçalho ou por botões contextuais. Isso exige que a Home exponha tudo sem esconder funções em menus profundos.

```
RootStack (NativeStack)
├── Home                       → hub
├── Calculator                 → via visor prismático ou nó "Calcular"
├── ToolsCatalog               → via "Todas as ferramentas"
├── History                    → via link "ver histórico" na seção Recentes
├── Donation                   → via coração no cabeçalho
├── Help                       → via ícone de ajuda no cabeçalho
├── Settings                   → via ícone do cabeçalho
├── SettingsBackup             → dentro de Configurações
├── ThemesGallery              → dentro de Configurações
└── tools/
    ├── Percentage
    ├── PriceComparison
    ├── BillSplit
    ├── Installments
    ├── Converters
    ├── Fuel
    ├── RuleOfThree
    ├── Budget
    ├── ProfitMargin
    ├── Dates
    ├── AreaVolume
    └── (Calculadora é tela própria, não ferramenta do catálogo)
```

### 4.2 Requisitos de navegação

| ID | Requisito |
| :--- | :--- |
| NAV-001 | A Home é a raiz e o único ponto de entrada após o splash. |
| NAV-002 | Toda tela não-Home tem voltar visível no topo e suporta gesto de voltar do Android. |
| NAV-003 | O cabeçalho da Home expõe **Apoiar** (coração) e **Configurações**; o Histórico é acessado pelo link "ver histórico" na seção Recentes. |
| NAV-013 | O coração abre a tela de doação em um toque, de qualquer estado do app. |
| NAV-014 | O botão de idioma fica no canto esquerdo do cabeçalho, à esquerda do coração, e abre o seletor de idioma. |
| NAV-015 | O botão de ajuda fica ao lado de Configurações, no canto direito, e abre a página de tópicos. |
| NAV-004 | Nenhuma ferramenta fica a mais de 2 toques da Home (nó → tela, ou "Todas as ferramentas" → tela). |
| NAV-005 | A Home oferece 8 slots de atalho configuráveis (`HOME-002`). |
| NAV-006 | "Todas as ferramentas" abre o catálogo com busca e as 5 categorias. *(D62.)* |
| NAV-007 | Ferramentas sem slot na Home permanecem acessíveis em ≤ 2 toques. |
| NAV-008 | Ao voltar de uma ferramenta, os dados digitados permanecem na tela enquanto a sessão durar. |
| NAV-009 | Abrir Histórico a partir de um resultado filtra automaticamente pela ferramenta de origem. *(D62: ícone de histórico no cabeçalho de cada ferramenta.)* |
| NAV-010 | Deep link por ferramenta (`slycalc://tool/percentage`) abre a tela já pronta. |
| NAV-011 | Nenhuma tela exige mais de um modal sobreposto. |
| NAV-012 | O back físico do Android nunca fecha o app a partir de uma tela interna. |

### 4.3 Estrutura da Home

Ordem vertical (composição Obsidiana; outros temas podem recompor, preservando os slots):

| # | Slot | Conteúdo | Obrigatório |
| :--- | :--- | :--- | :--- |
| 1 | `header` | Wordmark Slycalc; à esquerda Idioma e Apoiar (vermelho); à direita Ajuda e Configurações | Sim |
| 2 | `quickCalc` | PrismDisplay: expressão + resultado ao vivo; toque abre Calculadora com o conteúdo | Sim |
| 3 | `primaryTools` | 8 nós hexagonais com ícone + rótulo | Sim |
| 4 | `allTools` | Botão "Todas as ferramentas" com contagem | Sim |
| 5 | `recent` | Até 3 cálculos recentes; link "Ver histórico" | Sim |
| 6 | `suggestion` | Chip de sugestão local, dispensável | Condicional |
| 7 | `adSlot` | Banner opcional, apenas se anúncios ativos (§9) | Opcional |
| 8 | `indicators` | Indicadores externos, **oculto por padrão** | Opcional/off |

**Slots 3 — padrão de fábrica:** Descontos · Comparador · Rachar Conta · Parcelas · Conversores · Combustível · Regra de três · Orçamento.
**Slots 4 — demais ferramentas:** Datas · Áreas e medidas · Margem e lucro.
**Regra:** "Calcular", "Histórico" e "Ferramentas" **não** ocupam nós — já estão no visor, no cabeçalho e no botão.

### 4.4 Requisitos da Home

> **Status:** HOME-001..008 implementados em D61; HOME-009 e HOME-010 já estavam atendidos.

| ID | Requisito |
| :--- | :--- |
| HOME-001 | Reorganizar atalhos e seções por arrastar-e-soltar. |
| HOME-002 | Ordenar as 11 ferramentas; as 8 primeiras viram botões da Home. |
| HOME-003 | Ordem única das ferramentas define os 8 botões da Home e o catálogo (sem favoritos de ferramentas). |
| HOME-004 | Ocultar e reexibir seções. |
| HOME-005 | Registrar frequência de uso localmente, por ferramenta. |
| HOME-006 | Sugerir atalho com base em uso (≥ 5 usos em 14 dias e fora dos slots). |
| HOME-007 | Nunca aplicar sugestão sem confirmação explícita. |
| HOME-008 | Restaurar organização padrão. |
| HOME-009 | Preservar a expressão do visor ao navegar para outra tela e voltar. |
| HOME-010 | Não exibir mais de 3 itens em "Últimos cálculos". |

---

## 5. Ferramentas (escopo MVP: 12)

### 5.1 Catálogo e categorias

| # | Ferramenta | Categoria | Pri. | Offline | Online opcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Calculadora | — (raiz) | P0 | Sim | Não |
| 2 | Porcentagens e descontos | Matemática | P0 | Sim | Não |
| 3 | Comparador de preços | Compras | P0 | Sim | Não |
| 4 | Rachar Conta | Cotidiano | P0 | Sim | Não |
| 5 | Parcelamentos | Finanças | P0 | Sim | Não |
| 6 | Conversores (unidades + moedas) | Conversores | P0 | Sim | Sim (câmbio) |
| 7 | Combustível e viagens | Cotidiano | P1 | Sim | Futuro (ANP) |
| 8 | Regra de três | Matemática | P1 | Sim | Não |
| 9 | Orçamento simples | Finanças | P1 | Sim | Não |
| 10 | Margem e lucro | Finanças | P1 | Sim | Não |
| 11 | Datas e períodos | Cotidiano | P1 | Sim | Não |
| 12 | Áreas e medidas | Cotidiano | P1 | Sim | Não |

**Categorias (5, fixas):** Matemática · Finanças · Compras · Cotidiano · Conversores.
"Mercado financeiro" e "Economia" não são categorias no MVP.

### 5.2 Estrutura padrão de toda ferramenta

Toda tela de ferramenta implementa, nesta ordem:

1. **Cabeçalho**: título, descrição de uma linha, voltar.
2. **Entradas**: mínimo necessário, com teclado numérico, unidade e validação inline.
3. **Chips de valores rápidos** quando aplicável (5%, 10%, 15% / 3x, 6x, 12x).
4. **Resultado principal** em destaque, atualizado ao digitar.
5. **Detalhamento** (linhas de apoio) e comparações/economia.
6. **Fórmula aplicada** em bloco recolhível "Como foi calculado".
7. **Ações**: Copiar · Compartilhar · Salvar (e Fixar quando fizer sentido).
8. **Reutilizar dados anteriores** (últimos valores da mesma ferramenta).
9. **Histórico da ferramenta** (link para Histórico filtrado).

Protótipos visuais: `prototype/ferramentas.html` (`?t=xen` ou `?t=modern`), `ferramentas_xen.png` e `ferramentas_modern.png`. Cada ferramenta usa o mesmo componente, com a aparência vinda do tema.

Estados (vazio, incompleto, erro, carregando, offline, sucesso) e microcopy: `10_estados_de_tela.md`.

Regras transversais:

- Nenhum campo obrigatório bloqueia o cálculo: campos incompletos simplesmente não produzem resultado.
- Resultado vazio mostra dica do próximo campo, nunca erro.
- Erro de domínio (divisão por zero, quantidade zero) aparece junto ao campo, em linguagem natural.
- Estado preservado ao sair e voltar durante a sessão.
- Nenhum anúncio, pop-up ou modal promocional.

### 5.3 Especificação por ferramenta

#### T01 — Calculadora (P0)
**Entrada:** teclado próprio; expressão editável em qualquer posição.
**Recursos:** `+ − × ÷`, `%`, parênteses, `√`, `xʸ`, `1/x`, `±`, vírgula decimal, memória `MC/MR/M+/M−`, `C` (limpar tudo), `⌫` (apagar caractere).
**Semântica de `%`:**
| Expressão | Interpretação |
| :--- | :--- |
| `B%` isolado | `B/100` |
| `A + B%` | `A + A×B/100` |
| `A − B%` | `A − A×B/100` |
| `A × B%` | `A×B/100` |
| `A ÷ B%` | `A ÷ (B/100)` |
**Saída:** expressão completa visível, resultado em tempo real, "Ver etapas" com substituição passo a passo.
**Critérios de aceite:**
- `2+3×2` = `8`.
- `(2+3)×2` = `10`.
- `200+10%` = `220`.
- `200−10%` = `180`.
- `200×10%` = `20`.
- `1÷0` → erro `DIV_ZERO`, estado preservado.
- Editar um dígito no meio recalcula tudo.
- Alternar de app e voltar preserva expressão e resultado.

#### T02 — Porcentagens e descontos (P0)
**Modos:** (a) X% de Y; (b) desconto sobre preço; (c) acréscimo; (d) variação entre A e B; (e) descontos sucessivos; (f) "quanto economizei".
**Fórmulas:** `parte = base × p/100`; `final = base × (1 − p/100)`; `variação = (B−A)/A × 100`; sucessivos `1 − Π(1−pi/100)`.
**Aceite:** `15% de 870` = `130,50`; `230` com `15%` de desconto = `195,50`; sucessivos `10%` e `20%` = `28%` (não 30%); variação `80→100` = `+25%`.
**Borda:** p > 100 permitido em acréscimo, bloqueado em desconto com aviso; base 0 → resultado 0 e aviso.

#### T03 — Comparador de preços (P0)
**Entrada:** 2 a 3 produtos: preço + quantidade + unidade (`g, kg, ml, L, un, m, m², doses`).
**Saída:** custo normalizado (R$/kg, R$/L, R$/un), vencedor destacado, economia absoluta e percentual, equivalência em "por 100 g" quando ajudar.
**Fórmula:** `custoUnitário = preço / quantidadeNaUnidadeBase`; `economia% = (maior − menor) / maior × 100`.
**Aceite:** A `R$12,90 / 500 g` = `R$25,80/kg`; B `R$21,90 / 1 kg` = `R$21,90/kg`; vencedor B com `15,12%` de economia.
**Borda:** unidades de famílias diferentes (kg vs L) → bloqueia comparação com explicação; empate → "mesmo custo unitário"; quantidade 0 → não calcula.

#### T04 — Rachar Conta (P0)
**Seções:** (1) **dados da conta** — estabelecimento, data/hora e pessoas; (2) **entradas, couvert e outros** — valores que não entram na gorjeta; (3) **consumo** — total do consumo, gorjeta e partes diferentes.
**Entrada:** total do consumo, pessoas, entradas, couvert, outros valores, gorjeta (0/10/12/15/custom) e partes individuais opcionais (valor final pago por uma ou mais pessoas, já com a gorjeta).
**Saída:** valor de cada parte, valor por pessoa do restante, total da conta, gorjeta e ajuste de centavos; estabelecimento e data/hora vão para o histórico.
**Regra:** `gorjeta = consumo × p/100`; `total = consumo + extras + gorjeta`. As partes são **valores finais** desse total, já com a gorjeta embutida; não se calcula gorjeta sobre a parte. `restante = total − partes` é dividido entre as pessoas sem parte. Divisão em centavos; o resto é distribuído 1 centavo por pessoa, garantindo soma exata.
**Aceite:** `100 / 3` → `33,34 + 33,33 + 33,33 = 100,00`; `200` com `10%` e `4` pessoas → `55,00` cada; consumo `300`, extras `35`, `10%`, `4` pessoas e uma parte de `100` → total `365,00`, parte `100,00` e `3` pessoas a `88,33` (uma delas `88,34`).
**Borda:** pessoas = 0; partes maiores que o total; partes em número maior que pessoas; sobra sem pessoas para dividir → erro. Consumo = 0 e sem extras → resultado 0.

#### T05 — Parcelamentos (P0)
**Modos:** (a) sem juros; (b) parcela fixa com juros (Tabela Price); (c) comparação à vista × parcelado; (d) taxa efetiva a partir de valor parcelado.
**Fórmulas:** Price `PMT = PV·i / (1 − (1+i)^−n)`; total `= PMT·n`; juros `= total − PV`; juros simples `= PV·i·n` quando o modo for explícito.
**Saída:** valor da parcela, total pago, juros totais, tabela de amortização recolhível.
**Aceite:** `2300 / 8` sem juros = `287,50`; `1200`, `2% a.m.`, `6x` → parcela `214,23`; total e juros consistentes com a tabela. *(Valor corrigido em D22: a versão anterior trazia 214,30 por erro de cálculo.)*
**Borda:** `n = 0` ou `i < 0` → erro; `i = 0` cai no modo sem juros; arredondamento só na exibição, nunca no meio do cálculo.

#### T06 — Conversores (P0)
**Categorias:** comprimento · massa · volume · área · temperatura · velocidade · tempo · culinária · moedas.
**Unidades:** tabela interna determinística, base SI por categoria.
**Moedas:** D06/D30 — **taxa manual** e **cotação online** com 20 moedas comuns em lista suspensa pesquisável. Provedor principal `open.er-api.com`; fallback `currency-api` (fawazahmed0) via jsDelivr, sem chave. Cache de 12 h, origem e data visíveis e selo **"desatualizada"** quando o cache vence. Offline usa o cache ou a taxa manual.
**Aceite:** `1 in = 2,54 cm`; `0 °C = 32 °F`; `1 xícara = 240 ml`; conversão inversa retorna ao valor original dentro da precisão configurada; moedas com taxa manual (`100 BRL` a `0,2 USD/BRL` = `20 USD`), busca online que preenche a taxa, cache com origem/data e inversão da taxa ao trocar as moedas.
**Borda:** moeda sem cotação e sem taxa manual → campos de resultado vazios com convite a informar taxa; nunca usar 0 como substituto.

#### T07 — Combustível e viagens (P1)
**Entrada:** tipo de combustível (gasolina, álcool, diesel ou flex), distância, consumo (km/L), preço(s), proporção gasolina/álcool no flex, ida e volta, pedágio, nº de pessoas.
**Saída:** litros necessários, custo total, custo por km, custo por pessoa, preço médio do litro no flex e comparação etanol × gasolina apenas no flex.
**Fórmulas:** `litros = distância / consumo`; `custo = litros × preço + pedágio`; `custo/km = custo / distância`; flex `preçoMédio = (preçoGasolina × %gasolina + preçoEtanol × %álcool) / 100`; etanol viável se `preçoEtanol / preçoGasolina ≤ 0,70`.
**Aceite:** `300 km`, `10 km/L`, `R$6/L` → `30 L`, `R$180`, `R$0,60/km`; no flex, etanol a `R$4,00` contra gasolina `R$6,00` = `66,7%` → viável; flex `60%` gasolina a `R$6,00` + `40%` etanol a `R$4,00` → preço médio `R$5,20/L`, custo `R$156,00` e `R$0,52/km`.
**Borda:** proporção fora de 0–100 → erro; falta de preço para a fração usada → erro; etanol/diesel não têm comparação com gasolina.

#### T08 — Regra de três (P1)
**Entrada:** grade 2×2 — **A** e **B** na primeira linha; **C** na segunda esquerda e **X** (resultado) na segunda direita. Setas bidirecionais cruzam as diagonais (A↔X e B↔C), reproduzindo o cálculo no papel. Modo direto ou inverso.
**Fórmula:** direta `X = B·C/A`; inversa `X = A·B/C`.
**Aceite:** `2→5, 4→X` = `10`; inversa `2→5, 4→X` = `2,5`.
**Borda:** A = 0 ou C = 0 → erro de domínio com explicação.

#### T09 — Orçamento simples (P1)
**Entrada:** múltiplas receitas (descrição + valor), despesas (descrição + valor + categoria) e teto mensal.
**Saída:** total de receitas, total de despesas, saldo, % do teto comprometido, maior categoria e "quanto posso guardar" (o saldo).
**Aceite:** receita `3500`, despesas `1600 + 230 + 99` → saldo `1571`; comprometimento `55,1%`.
**Limite de escopo:** sem recorrência, sem contas bancárias, sem conciliação, sem múltiplos meses.

#### T10 — Margem e lucro (P1)
**Modos:** (a) custo + preço → lucro, margem, markup; (b) custo + margem desejada → preço; (c) preço + margem → custo máximo.
**Fórmulas:** `lucro = preço − custo`; `margem% = lucro / preço × 100`; `markup% = lucro / custo × 100`.
**Aceite:** custo `100`, preço `150` → lucro `50`, margem `33,33%`, markup `50%`.
**Borda:** preço 0 → margem indefinida (não 0); custo 0 → markup indefinido.

#### T11 — Datas e períodos (P1)
**Modos:** diferença entre datas; somar/subtrair dias, semanas ou meses; idade.
**Saída:** dias corridos, semanas, meses aproximados, dia da semana.
**Aceite:** `01/01/2026 → 31/01/2026` = `30 dias`; `31/01 + 1 mês` = `28/02/2026` (ajuste de fim de mês).
**Limite:** dias úteis e feriados ficam para P2 (exigiriam tabela atualizável).

#### T12 — Áreas e medidas (P1)
**Entrada:** formas (retângulo, círculo, triângulo), múltiplos ambientes, vãos descontados; consumo por m².
**Saída:** área, perímetro, volume, material estimado (tinta, piso, cimento) com folga configurável.
**Aceite:** parede `3,00 × 2,70` com porta `0,80 × 2,10` → `8,10 − 1,68 = 6,42 m²`; tinta `1 L / 10 m²`, 2 demãos, folga 10% → `1,41 L` → arredondar para embalagem inteira.
**Borda:** dimensão ≤ 0 → não calcula; vão maior que a parede → aviso.

---

## 6. Motor de cálculo

### 6.1 Requisitos

| ID | Requisito |
| :--- | :--- |
| CALC-001 | Parser próprio, sem `eval`/`new Function`. |
| CALC-002 | Precedência e associatividade corretas; menos unário suportado. |
| CALC-003 | Parênteses balanceados validados antes da avaliação. |
| CALC-004 | Aritmética em decimal (28 dígitos internos), nunca `number` para dinheiro. |
| CALC-005 | Arredondamento `ROUND_HALF_UP` apenas na formatação. |
| CALC-006 | Erros tipados: `DIV_ZERO`, `MALFORMED`, `UNBALANCED_PAREN`, `OVERFLOW`, `DOMAIN`. |
| CALC-007 | Nenhum arredondamento intermediário em séries financeiras. |
| CALC-008 | Motor isolado de React e de storage (puro, testável). |
| CALC-009 | Nenhum erro derruba a tela: toda exceção vira estado de erro local. |

**Especificação formal:** `11_gramatica_parser.md`.
**Implementação de referência:** `reference/parser/` — TypeScript, sem `eval`, 49 vetores de ouro. Pode ser copiada para `core/math/` e usada como suíte de regressão.

### 6.2 Contratos de tipos

```ts
type Decimal = import('decimal.js').default;

type CalcErrorCode =
  | 'DIV_ZERO' | 'MALFORMED' | 'UNBALANCED_PAREN'
  | 'OVERFLOW' | 'DOMAIN';

type CalcResult =
  | { ok: true; value: Decimal; steps: CalculationStep[] }
  | { ok: false; code: CalcErrorCode; at?: number };

interface CalculationStep {
  label: string;        // "Parênteses", "Multiplicação", "Resultado"
  expression: string;   // "2 + 3 × 2"
  value: string;        // "8"
}
```

### 6.3 Formatação

| Regra | Valor |
| :--- | :--- |
| Separador decimal | vírgula em pt-BR, ponto em en-US |
| Separador de milhar | ponto em pt-BR |
| Casas padrão — dinheiro | 2 |
| Casas padrão — genérico | até 6 |
| Casas configuráveis | 0 a 6 |
| Notação científica | automática acima de 12 dígitos inteiros |
| Truncamento de visor | nunca; reduz fonte até 45% |

**Independência obrigatória:** idioma ≠ região ≠ moeda. O usuário pode ler em português com formatação en-US e moeda EUR.

---

## 7. Dados e persistência

### 7.1 Escolhas técnicas

| Necessidade | Tecnologia | Justificativa |
| :--- | :--- | :--- |
| Histórico, favoritos, uso | `expo-sqlite` | Busca, filtro, paginação e exclusão em lote sem reescrever array |
| Preferências simples | `AsyncStorage` | Volume baixo, leitura síncrona auxiliar |
| Aritmética | `decimal.js` | Puro JS, offline, sem native |
| Estado | `Zustand` | Leve, sem provider, fácil de testar |
| Exportação | `expo-file-system` + `expo-sharing` | Arquivo local, sem servidor |
| Clipboard | `expo-clipboard` | Nativo, offline |
| Idioma e região | `expo-localization` | Detecta o idioma do sistema sem permissão |
| Tradução | `i18n-js` + catálogos JSON | Leve, sem backend, com fallback por chave |

### 7.2 Modelo de dados

```
calculations
  id TEXT PK, tool_id TEXT, category TEXT,
  expression TEXT, result_text TEXT, result_num TEXT,
  payload TEXT (JSON, reabre preenchido),
  is_favorite INTEGER, created_at INTEGER, updated_at INTEGER

pinned_tools          tool_id TEXT PK, position INTEGER
usage_stats           tool_id TEXT PK, count INTEGER, last_used_at INTEGER
preferences           key TEXT PK, value TEXT
cache_entries         cache_key TEXT PK, payload TEXT, source TEXT,
                      methodology TEXT, fetched_at INTEGER, expires_at INTEGER
```

### 7.3 Requisitos

| ID | Requisito |
| :--- | :--- |
| DATA-001 | Persistência local de histórico, favoritos, preferências e configurações. |
| DATA-002 | Exportar dados para arquivo `.slycalc.json`. *(CSV em D31; backup JSON com preferências em D36 e checksum em D41.)*
| DATA-003 | Importar backup exportado, com confirmação. *(Entregue em D36 com Mesclar/Substituir.)* |
| DATA-004 | Validar `schemaVersion` e `checksum` antes de importar. *(D41: schema e SHA-256 sobre JSON canônico.)* |
| DATA-005 | Restaurar sem cadastro. |
| DATA-006 | Participar do backup do sistema (Android; iOS depois). *(Atendido pelo `allowBackup` do Android; SQLite e preferências entram no backup do sistema.)* |
| DATA-007 | Escolher categorias incluídas no backup (histórico, prefs, favoritos). *(D49: Histórico, Favoritos e Preferências.)* |
| DATA-008 | Migrações encadeadas e idempotentes. |
| DATA-009 | Importação não destrutiva: mesclar ou substituir, nunca sobrescrever em silêncio. |
| DATA-010 | Teto de histórico configurável (padrão 2.000), com descarte do mais antigo não favoritado. *(D62.)* |

### 7.4 Formato de backup

```json
{
  "app": "slycalc",
  "schemaVersion": 1,
  "exportedAt": "2026-12-11T12:00:00Z",
  "checksum": "sha256:...",
  "data": {
    "calculations": [], "pinnedTools": [],
    "preferences": {}, "usageStats": []
  }
}
```
Cache de dados externos **não** entra no backup por padrão.

### 7.5 Requisitos do histórico

| ID | Requisito |
| :--- | :--- |
| HIST-001 | Lista cronológica com ferramenta, expressão, resultado e data. *(D62: ícone e nome da ferramenta.)* |
| HIST-002 | Busca textual por expressão, resultado e rótulo da ferramenta. |
| HIST-003 | Filtro por categoria e por ferramenta. *(Categoria em D39 e ferramenta em D40.)* |
| HIST-004 | Favoritar e desafixar. |
| HIST-005 | Excluir individualmente. |
| HIST-006 | Selecionar múltiplos e excluir em lote. |
| HIST-007 | Reabrir cálculo preenchido na ferramenta de origem. *(D64: snapshot do rascunho.)* |
| HIST-008 | Copiar e compartilhar resultado. |
| HIST-009 | Exportar CSV, TXT e PDF. *(PDF em D50.)* |
| HIST-010 | Limpar tudo preservando favoritos, com confirmação. |
| HIST-011 | Ordenar por recentes ou por favoritos. *(D64: alternância Recentes/Favoritos primeiro.)* |

---

## 8. Integrações externas

### 8.1 Arquitetura

```
Feature → DataSourceRepository → ProviderAdapter(A|B) → Validator → Cache → Feature
```

| ID | Requisito |
| :--- | :--- |
| SRC-001 | Nenhuma tela chama API diretamente. |
| SRC-002 | Todo dado externo carrega `source`, `fetchedAt`, `methodology`. *(D62: `methodology` adicionado ao cache de câmbio.)* |
| SRC-003 | Timeout curto, retry limitado (máx. 2) e sem retry em erro de contrato. |
| SRC-004 | Fallback apenas entre fontes de mesma metodologia. |
| SRC-005 | Falha total → último valor válido com selo de idade; nunca zero. |
| SRC-006 | TTL por tipo: câmbio 12 h, índices 24 h, combustível 7 dias. |
| SRC-007 | Sem consulta a cada renderização; somente sob ação ou expiração. |
| SRC-008 | Toda fonte passa por checklist de licença antes da integração. |
| SRC-009 | Chaves, se houver, vêm do usuário ou de build config — nunca hardcoded. |

### 8.2 Fontes aprovadas para o MVP

| Dado | Principal | Alternativa | Licença |
| :--- | :--- | :--- | :--- |
| Câmbio USD/BRL | BCB PTAX (OData) | Frankfurter | Pública |
| Outras moedas | Frankfurter | — | Livre, com atribuição |
| Ações | **não integrado** | — | Pendente |

Fora do MVP, apenas previstas: IPCA (IBGE/SIDRA), Selic/CDI (BCB SGS), combustíveis (ANP).

---

## 9. Anúncios e doação

> **Status:** fechado em 11/12/2026 (D16/D17) e implementado em 12/12/2026 (D42). Modelo herdado do MySplit (ciclo de vida do rewarded) com as proteções do Cadrimil (UMP, cache de configuração e validação de build de produção).

### 9.1 Modelo

| Item | Decisão |
| :--- | :--- |
| Formato | **Somente recompensado (rewarded)** |
| Único local | **Tela de doação**, atrás do botão "Ver anúncio" |
| Entrada | **Coração no cabeçalho da Home**, ao lado da engrenagem |
| Banners | **Nenhum** — nem na Home, nem no Histórico, nem em ferramentas |
| Interstitial / app open / native | **Proibidos** |
| Toggle global | **Não existe** — a ação de tocar é o consentimento |
| Doação | **Link externo**, independente de anúncios |
| Recompensa | Apenas agradecimento local, sem SSV e sem benefício persistido |

### 9.2 Requisitos

| ID | Requisito |
| :--- | :--- |
| ADS-001 | O único formato permitido é o recompensado. |
| ADS-002 | O único ponto de exibição é a tela de doação. |
| ADS-003 | Proibido em Home, Calculadora, ferramentas, Histórico, Configurações, onboarding, backup e busca. |
| ADS-004 | Nenhum anúncio é carregado na inicialização; a solicitação acontece ao montar a tela de doação. |
| ADS-005 | Nenhum anúncio é exibido sem toque explícito do usuário. |
| ADS-006 | Não existe preferência global de anúncios; o opt-in é a própria ação. |
| ADS-007 | Anúncios sempre não personalizados (`requestNonPersonalizedAdsOnly: true`). |
| ADS-008 | UMP/LGPD executado apenas quando a unidade real está em uso; "Opções de privacidade" quando exigido. |
| ADS-009 | Unidade de teste enquanto `realAds` for falso, a configuração estiver carregando ou a variável estiver ausente. |
| ADS-010 | Build de produção recusa App ID ou unidade de teste, ausente ou com formato inválido. |
| ADS-011 | A recompensa é apenas local (alerta de agradecimento); fechar o anúncio antes de `EARNED_REWARD` não concede nada. |
| ADS-012 | Falha ao carregar o anúncio não bloqueia a doação externa nem qualquer outra função do app. |
| ADS-013 | Erros de anúncio são registrados em log e nunca exibidos como erro do aplicativo. |

### 9.3 Configuração remota

```json
{ "slycalc": { "realAds": false, "launched": "...", "updated": "..." } }
```

| Regra | Valor |
| :--- | :--- |
| URL | `EXPO_PUBLIC_CONFIG_URL` com fallback para `https://apps.mabesi.dev/appconfig.json` |
| Chave lida | `slycalc` |
| Timeout | 5 s |
| Falha | Mantém o último valor em cache; sem cache, `realAds = false` |
| Cache | Último valor válido persistido localmente |
| Bloqueio de startup | Nenhum — a busca é assíncrona e o app abre independentemente |
| Atualização | Vale na próxima abertura; não há tempo real |
| Escopo | Global por configuração; sem flag por usuário ou perfil de build |

### 9.4 IDs e segredos

| Variável | Onde é lida | Fallback |
| :--- | :--- | :--- |
| `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID` | `app.config.ts` (build time) | App ID de teste do Google |
| `EXPO_PUBLIC_ADMOB_IOS_APP_ID` | `app.config.ts` (build time) | App ID de teste do Google |
| `EXPO_PUBLIC_ADMOB_REWARDED_ID` | provider do rewarded (bundle time) | Unidade de teste |
| `EXPO_PUBLIC_CONFIG_URL` | configuração remota | `apps.mabesi.dev` |

Alterar o **App ID** exige novo binário (`expo prebuild`/EAS). Alterar a **unidade** exige novo bundle. Nenhum valor real é versionado; ambos vão para os segredos do EAS.

### 9.5 Doação

| Regra | Decisão |
| :--- | :--- |
| Entrada | Ícone de coração no cabeçalho da Home, 34 px, sempre visível |
| Tela | Doação com dois caminhos: **Doar** (link externo) e **Ver anúncio** (só com `realAds`) |
| Doar | `Linking.openURL` para `https://apps.mabesi.dev/donate`; nunca bloqueado por anúncio |
| Métodos na página externa | Pix · Cripto EVM · Wise · Bitcoin Lightning |
| Pagamento in-app | **Fora do MVP** — sem Play Billing |
| Pendência de política | Confirmar a política de doações do Google Play antes da publicação |
| Privacidade | A página externa de doação precisa de política própria; o app aponta para `https://apps.mabesi.dev/slycalc/privacy_policy.html` em Configurações, antes de Sobre. |

### 9.6 Arquitetura

```
DonationScreen
├── DonateButton      → Linking.openURL(página externa)
├── WatchAdButton     → RewardedAdProvider.show()   (só se realAds)
└── privacy options   → UMP (quando exigido)

RewardedAdProvider (react-native-google-mobile-ads)
├── chooseUnit(realAds, loading, env) → real | test
├── load on screen mount
├── EARNED_REWARD → agradecimento local
└── ERROR → retry 5 s, sem UI de erro

ConfigRepository
├── fetch(EXPO_PUBLIC_CONFIG_URL, timeout 5 s)
├── cache last valid
└── fail → realAds = false
```

### 9.7 Privacidade

- Política de privacidade obrigatória, cobrindo o AdMob e a página de doação.
- Data Safety da Play Store deve declarar a coleta do SDK de anúncios, mesmo com anúncios não personalizados.
- Nenhum identificador de publicidade é solicitado antes do consentimento (UMP) com unidade real.

---

## 10. Linguagem natural (decisão adiada — D14)

**Estado:** fora do escopo do MVP. O produto quer permitir frases simples ("15% de 230", "230 em 8 vezes"), mas a profundidade será discutida depois.

O que a especificação garante desde já, para não haver refatoração:

| ID | Requisito de extensão |
| :--- | :--- |
| NL-001 | O campo de entrada da Home aceita texto livre sem quebrar o teclado. |
| NL-002 | O motor expõe `parseExpression(input)` separado de `evaluate(tokens)`. |
| NL-003 | Um futuro `IntentResolver` recebe o texto, devolve `{ toolId, payload }` e **reutiliza** as ferramentas existentes — não cria cálculo paralelo. |
| NL-004 | Toda intenção reconhecida é **exibida** ao usuário antes de aplicar ("Entendi: desconto de 15% sobre 230 → abrir Descontos"). |
| NL-005 | Ambiguidade nunca é resolvida silenciosamente: o app pergunta ou não interpreta. |
| NL-006 | Nenhum modelo remoto. Se houver, será regra local e determinística. |

---

## 11. Temas

### 11.1 MVP

| Tema | Identidade | Modos |
| :--- | :--- | :--- |
| **05 — Xen / Beyond** (padrão) | Monólito cristalino de obsidiana, índigo profundo, âmbar energético, hexágonos, prismas | Escuro (padrão) e claro |
| **02 — Modern** (D18/D44/D45) | Azul-marinho/teal, atalhos retangulares com relevo, números ciano, operadores verdes e contornos violeta, sem cristais | Escuro e claro (D47) |
| **03 — Ember** (D46) | Grafite quente, coral/cobre, atalhos retangulares com relevo | Escuro e claro (D47); layout do Modern |
| **04 — Orchid** (D46) | Ameixa profunda, lavanda/rosa, atalhos retangulares com relevo | Escuro e claro (D47); layout do Modern |

Arquitetura pronta para 01 Classic, 03 Playful e 04 Neo, entregues em versões seguintes **sem alterar dados ou fluxos**.

### 11.2 Requisitos

| ID | Requisito |
| :--- | :--- |
| THM-001 | Troca de tema não apaga dados, não interrompe cálculo e não muda resultado. |
| THM-002 | Preferência de tema e modo persistida localmente. |
| THM-003 | Modo "seguir o sistema" disponível para os dois temas. *(D47: Sistema, Escuro e Claro nos quatro temas.)* |
| THM-004 | Nenhum componente usa cor literal; apenas token semântico. *(D43.)* |
| THM-005 | Contraste AA verificado separadamente em cada tema × modo. *(D48: `npm run audit:contrast` cobre as 8 paletas.)* |
| THM-006 | Layout nunca depende de imagem para ser legível (fallback vetorial obrigatório). |
| THM-007 | Marca (wordmark e ícone) constante em todos os temas. |

Detalhes de tokens, composição e assets: `6_tema_xen.md`.

---

## 12. Requisitos não funcionais

| Área | Meta |
| :--- | :--- |
| Abertura a frio | ≤ 1,5 s em aparelho intermediário |
| Resposta por tecla | ≤ 16 ms |
| Busca no histórico | ≤ 50 ms com 5.000 registros |
| Scroll de listas | 60 fps estáveis |
| Tamanho do pacote | ≤ 50 MB |
| Memória | ≤ 150 MB em uso típico |
| Offline | 100% das funções determinísticas |
| Persistência | Zero perda de estado ao alternar apps |
| Privacidade | Zero tráfego de histórico, preferências ou resultados |
| Acessibilidade | WCAG 2.2 AA; alvos ≥ 44×44 pt; fonte até 200% |
| Manutenção | Módulos independentes; motor com ≥ 95% de cobertura |

---

## 13. Acessibilidade

| ID | Requisito |
| :--- | :--- |
| A11Y-001 | Toda tecla tem `accessibilityLabel` (ex.: "sete", "mais", "apagar"). |
| A11Y-002 | Ordem de foco segue a ordem visual; nenhum elemento decorativo no foco. |
| A11Y-003 | Resultado é anunciado por `accessibilityLiveRegion` ao mudar. |
| A11Y-004 | Erros são anunciados e associados ao campo. |
| A11Y-005 | Contraste mínimo 4,5:1 para texto e 3:1 para ícones e bordas. |
| A11Y-006 | Texto funcional nunca sobre imagem ou gradiente. |
| A11Y-007 | `prefers-reduced-motion` respeitado: sem brilho pulsante, sem parallax. |
| A11Y-008 | Área de toque mínima de 44×44 pt, inclusive nos nós hexagonais. |
| A11Y-009 | Navegação completa por leitor de tela sem depender de cor. |
| A11Y-010 | Estados nunca comunicados apenas por cor (usar ícone ou texto). |

---

## 14. Internacionalização

| ID | Requisito |
| :--- | :--- |
| I18N-001 | Nenhuma string de UI no JSX; catálogo por chave. |
| I18N-002 | Idiomas no lançamento: **português (pt-BR), inglês (en) e espanhol (es)**. `pt-BR` é o catálogo-fonte. |
| I18N-003 | Idioma padrão = **idioma do sistema**. Se não for pt, en ou es, usa **inglês**; se a tradução estiver incompleta, cai em `pt-BR` por chave. |
| I18N-004 | Preferência manual do usuário é persistida e vence a do sistema. "Automático" volta a seguir o sistema e reage à mudança de idioma. |
| I18N-005 | Trocar de idioma não reinicia o app, não perde estado e não altera dados. |
| I18N-006 | **Idioma, região e formato acompanham o idioma escolhido** (pt → pt-BR, en → en-US, es → es-ES). A moeda preferencial continua ajustável em Configurações. |
| I18N-007 | Números, datas, percentuais e moeda formatados por região. |
| I18N-008 | Unidades com símbolo localizado (`km`, `kg`, `pol`/`in`). |
| I18N-009 | Tradução incompleta não quebra layout; fallback por chave, nunca chave crua. |
| I18N-010 | O botão de idioma fica no cabeçalho da Home, **entre Apoiar e Configurações**, e abre um seletor com Automático, Português, English e Español. |
| I18N-011 | O seletor indica o idioma ativo e o modo Automático. |
| I18N-012 | Registros do histórico guardam a expressão original (dados), não o texto traduzido; rótulos da interface mudam com o idioma. |

---

## 15. Testes

| Camada | Escopo | Meta |
| :--- | :--- | :--- |
| Unitário — motor | Parser, precedência, decimal, erros, formatação | ≥ 95% |
| Unitário — fórmulas | As 12 ferramentas, cada modo e cada borda | ≥ 90% |
| Integração | SQLite, migração, backup/import, cache | ≥ 80% |
| Componente | Campos, teclado, resultado, estados vazios/erro | ≥ 80% |
| Visual | Xen e Pure × claro/escuro em 3 larguras | Snapshots-chave |
| Regressão | Matriz de aceite da §5.3 automatizada | 100% dos critérios |
| Resiliência | Modo avião; API 500/timeout/payload inválido | Obrigatório |
| Acessibilidade | Contraste, rótulos, foco, leitor de tela | Obrigatório |

**Testes de ouro obrigatórios:** `2+3×2=8`, `200+10%=220`, divisão de conta fechando em centavos, comparação de preços, Price com `i=0`, backup round-trip idêntico, troca de tema sem perda de estado.

**Parser:** os 49 vetores de `reference/parser/test/vectors.json` são a linha de base. `cd reference/parser && npm test` precisa passar antes de qualquer alteração no motor.

Ferramentas: Jest, React Native Testing Library, `fast-check` (propriedades do motor).

---

## 16. Estrutura de código

```
src/
├── app/
│   ├── navigation/          RootStack, deep links
│   ├── providers/           Theme, i18n, Ads, Database
│   └── screens/             Home, Calculator, ToolsCatalog, History, Settings
├── core/
│   ├── math/                tokenizer, parser, evaluator, decimal, errors
│   ├── formulas/            as 12 ferramentas (puras)
│   ├── formatting/          número, moeda, data, unidade
│   ├── validation/          schemas de entrada
│   └── types/
├── features/
│   ├── home/                slots, personalização, sugestões
│   ├── calculator/          teclado, visor, memória, etapas
│   ├── tools/               registry, catálogo, busca
│   ├── history/             consulta, filtros, lote, exportação
│   ├── settings/            preferências, backup, temas
│   └── ads/                 AdProvider, AdSlot, política
├── tools/                   12 implementações de tela + contrato
├── data/
│   ├── sources/             contratos por tipo de dado
│   ├── providers/           BCB, Frankfurter, (futuros)
│   ├── cache/
│   └── repositories/
├── storage/                 sqlite, migrations, backup
├── design-system/
│   ├── primitives/          cores, tipografia, espaçamento, raio, sombra
│   ├── semantic/            tokens por papel
│   ├── themes/              xen/, pure/, (classic/, playful/, neo/)
│   └── components/          PrismDisplay, HexNode, FacetKeypad, ResultBreakdown…
├── i18n/                    pt-BR + loader
└── shared/                  hooks, utils
```

Regra de dependência: `design-system` e `core` **não** importam `app`; `tools` importa `core` e `design-system`, nunca `data` diretamente.

---

## 17. Roadmap

| Fase | Entrega | Critério de saída |
| :--- | :--- | :--- |
| F0 | Decisões e especificação | D01–D14 fechadas, este documento aprovado |
| F1 | Fundação | Tokens Xen/Pure, navegação, SQLite, i18n, providers |
| F2 | Motor + Calculadora | 95% de cobertura, todos os critérios de T01 |
| F3 | Histórico | HIST-001..011 e backup DATA-001..010 |
| F4 | 6 ferramentas P0 | T02–T06 com critérios de aceite verdes |
| F5 | 6 ferramentas P1 | T07–T12 com critérios de aceite verdes |
| F6 | Fontes online | Câmbio com cache, proveniência e fallback |
| F7 | Anúncios | ADS-001..010 com `NoopProvider` por padrão |
| F8 | Qualidade e publicação | A11y AA, performance, testes, lojas |
| F9 | Temas 01/03/04 | Cada tema com claro/escuro e paridade funcional |

**Fora de ordem obrigatória:** ANP, IPCA, Selic, ações, gráficos, linguagem natural — todos dependem de decisão de produto posterior.

---

## 18. Critérios de aceite do produto (v1.0)

1. Em modo avião, todas as 12 ferramentas e a calculadora funcionam.
2. Nenhuma tela exibe anúncio, modal ou interrupção durante entrada ou resultado.
3. Trocar Xen ↔ Pure e claro ↔ escuro preserva estado, dados e resultado.
4. Backup exportado e reimportado reproduz histórico, favoritos e preferências.
5. Todos os números exibidos passam pela formatação regional, sem truncamento no visor.
6. Nenhuma string aparece sem tradução.
7. Nenhum erro do usuário gera crash ou tela branca.
8. Nenhum dado sai do dispositivo sem ação explícita do usuário.
9. A tarefa mais comum (desconto, divisão, comparação) é concluída em ≤ 3 toques a partir da Home.
10. O app abre em ≤ 1,5 s e responde à digitação em ≤ 16 ms.

---

## 19. Riscos abertos

| Risco | Efeito | Mitigação |
| :--- | :--- | :--- |
| Anúncios mal especificados | Retrabalho em UI e privacidade | `AdProvider` isolado e `NoopProvider` como padrão até a spec |
| 12 ferramentas no MVP | Qualidade diluída | Critérios de aceite por ferramenta; P1 pode atrasar sem travar P0 |
| Linguagem natural indefinida | Escopo instável | Ponto de extensão `NL-001..006`, sem promessa de data |
| Assets pesados | APK grande e jank | WebP comprimido, fallback vetorial, orçamento de 50 MB |
| Fonte de ações sem licença | Bloqueio jurídico | Fora do MVP |
| 5 temas | Custo de QA cresce | Dois no MVP, tokens desde o início |
