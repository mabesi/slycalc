# Slycalc — Tema 05 "Xen / Beyond" + Tema 02 "Modern"

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


> **Nota (D18):** o tema 02 "Pure / Minimal" descrito ao final deste documento foi substituído pelo **Modern** no MVP. O Pure permanece como referência histórica; a especificação vigente do tema 02 está em `8_tema_modern.md`.

**Versão:** 1.0 · **Data:** 11/12/2026
**Substitui:** `tela_slycalc.md` (obsoleto; removido em D56)
**Escopo:** identidade visual, tokens, composição por tela, assets, movimento, acessibilidade e errata do pacote anterior.

---

## 1. Tema 05 — Xen / Beyond

### 1.1 Conceito

Um monólito cristalino de obsidiana refrativa: pedra vulcânica escura, facetas prismáticas e energia âmbar correndo por veios internos. A interface parece **esculpida**, não desenhada. A luz não decora — ela indica caminho, foco e resultado.

| Elemento | Direção |
| :--- | :--- |
| Materiais | Obsidiana translúcida, vidro facetado, metal escovado |
| Geometria | Hexágonos, prismas, cortes diagonais, bordas de 1 px luminosas |
| Luz | Âmbar emissivo em bordas e veios; índigo ambiente ao fundo |
| Profundidade | Camadas reais (superfície → elevada → visor), sombra curta e escura |
| Movimento | Pulso energético lento, transição de 180 ms, sem parallax |
| Tom | Preciso, silencioso, avançado — nunca "gamer" |

### 1.2 Paleta (tema escuro — padrão)

| Token semântico | Valor | Uso |
| :--- | :--- | :--- |
| `bg.base` | `#060810` | Fundo do app |
| `bg.texture` | asset `bg_obsidian_nebula` a 35% | Textura decorativa, nunca sob texto |
| `surface.default` | `#0E1322` (opaco) | Cards e blocos |
| `surface.elevated` | `#161E34` | Visor, modais |
| `border.subtle` | `#2C3A63` | Divisórias e contornos |
| `border.accent` | `#F59E0B` | Foco, seleção, resultado |
| `accent.primary` | `#F59E0B` | Ação principal, valor em destaque |
| `accent.bright` | `#FBBF24` | Hover/pressed, realce |
| `accent.soft` | `rgba(245,158,11,0.16)` | Fundo de chip e botão salvar |
| `onAccent` | `#060810` | Texto/ícone sobre âmbar (escuro) |
| `text.primary` | `#F8FAFC` | Números e títulos |
| `text.secondary` | `#94A3B8` | Rótulos e apoio |
| `text.muted` | `#64748B` | **Apenas decorativo** (ver §5.1) |
| `state.success` | `#10B981` | Vencedor, ganho |
| `state.danger` | `#FB7185` | Erro e perda |
| `focus.ring` | `#FBBF24` a 60% + 2 px | Foco de teclado |

### 1.3 Paleta (tema claro)

Mantém obsidiana e âmbar, mas sobre marfim mineral. O âmbar escurece para garantir contraste.

| Token semântico | Valor |
| :--- | :--- |
| `bg.base` | `#F2F4FA` |
| `surface.default` | `#FFFFFF` |
| `surface.elevated` | `#E9EDF7` |
| `border.subtle` | `#C7D0E4` |
| `accent.primary` | `#B45309` |
| `accent.bright` | `#D97706` |
| `accent.soft` | `rgba(180,83,9,0.10)` |
| `onAccent` | `#FFFFFF` |
| `text.primary` | `#0B1020` |
| `text.secondary` | `#475569` |
| `text.muted` | `#64748B` (**apenas decorativo**) |
| `state.success` | `#047857` |
| `state.danger` | `#BE123C` |

### 1.4 Tipografia

Três vozes tipográficas, deliberadamente distintas:

| Papel | Fonte | Peso | Tamanho |
| :--- | :--- | :--- | :--- |
| Wordmark | Custom (SVG) | — | 28–34 px |
| **Visor** (instrumento) | **JetBrains Mono** | 700 | 26 px, tracking −1,6 px, `tabular-nums` |
| **Teclas — dígitos** (comando) | **Archivo Narrow** / Barlow Condensed | 700 | 23 px |
| **Teclas — operadores** (símbolo) | **Space Grotesk** | 700 | 24 px, sem tracking negativo |
| Título de tela | Space Grotesk | 700 | 22 px |
| Rótulo de campo | Space Grotesk | 500 | 12–13 px |
| Corpo e ajuda | Space Grotesk | 400 | 14 px |
| Rótulo de nó | Space Grotesk | 500 | 12 px (mínimo funcional) |

**Como carregar (Expo, offline):** `npx expo install expo-font @expo-google-fonts/jetbrains-mono @expo-google-fonts/archivo-narrow @expo-google-fonts/space-grotesk`, depois `useFonts` antes do primeiro render. As famílias são empacotadas no bundle — nenhuma requisição em tempo de execução, nenhuma dependência de CDN. Licença OFL, uso comercial livre. Custo aproximado: 400–500 KB para 5 pesos. O protótipo HTML usa o CDN do Google Fonts apenas como prévia.

### 1.4.1 Experimento tipográfico em avaliação

Substituição integral das famílias de interface (exceto o wordmark, que é imagem) pelas quatro fontes solicitadas. Todas têm **apenas o peso 400** — não há negrito real, e negrito sintético foi descartado.

| Papel | Fonte | Corpo |
| :--- | :--- | :--- |
| Subtítulo "Calculadora Inteligente" | **Megrim** | 15 px, tracking 1,6 |
| Visor | **Syne Mono** | 30 px, tracking −1,2 |
| Controles `C % ⌫` | **Syne Mono** | 12 px |
| Teclado — dígitos | **Syne Mono** (escolhida) | 23 px, traço 0,32 px |
| Teclado — operadores e `=` | **Audiowide** | 23 px |
| Rótulos dos nós | **Syne Mono** | 15 px; os dois de cima ficam acima do hexágono |
| Rodapé — título do botão | **Bahianita** | 23 px, caixa alta |
| Rodapé — cabeçalhos e valores | **Syne Mono** | 11–12,5 px |

**Decisão:** dígitos em **Syne Mono**, operadores em **Audiowide**. A Audiowide estiliza os algarismos (`7` em Γ, `4` em Ч, `3` espelhado, zero cortado) e atrasa o reconhecimento, o que contraria o princípio de velocidade. Como operador é símbolo e não número, ele pode manter o caráter da Audiowide.

**Ajuste de legibilidade:** a Syne Mono tem traço fino em 400. Os dígitos usam 21 px com `-webkit-text-stroke: .32px` para ganhar corpo sem negrito sintético. No rodapé, os corpos subiram de 9–11 px para 11–12,5 px — abaixo disso a monoespaçada fica ilegível.

Protótipo: `prototype/home_xen_v3.{html,png}`. Comparativos em `fontes_visor.png` e `fontes_contexto.png`.

O visor usa monoespaçada para parecer leitura de instrumento: dígitos de largura fixa, separadores espaçados, sem ambiguidade entre `1`, `l` e `I`. O teclado usa condensada para caber confortavelmente em 47 px com presença forte. Os operadores usam a família geométrica da interface, criando contraste entre número e símbolo.

Ambas são OFL. Versionar os `.ttf` em `assets/fonts` e registrar em `expo-font` antes do primeiro render.

### 1.5 Composição — Home (baseada em asset)

> **Status: aprovada em 11/12/2026 (D15).** Referência vinculante para implementação.

A Home **não desenha o cristal em código**. O emblema é uma imagem PNG com transparência, gerada separadamente do fundo, e a interface é sobreposta a ela. Isso elimina a tentativa de reproduzir refração com SVG.

| Camada | Asset | Papel |
| :--- | :--- | :--- |
| 0 | `img/fundo.jpeg` | Nebulosa de fundo, `cover`, com scrim escuro |
| 1 | `img/diamantes-escuro.png` | Emblema: diamante superior, cristal inferior, 8 hexágonos e tendris |
| 2 | `prototype/slycalc_wordmark.png` | Marca |
| 3 | UI | Visor, controles, teclado, rótulos, rodapé |

```
┌──────────────────────────────────────┐
│  SLYCALC ✦                  ⚙        │  header
│        Calculadora Inteligente        │
│   ⬡ Orçamento        ⬡ Descontos      │
│              ╱╲                       │
│            ╱ visor ╲                  │  expressão + número
│   ⬡ Parcelas  ╲  ╱  ⬡ Comparador      │
│                C % ⌫                  │  controles
│   ⬡ Conversores [ teclado ] ⬡ Gráficos│  4 × 4 dentro do cristal
│   ⬡ Histórico   [       ]  ⬡ Matemática│
├──────────────────────────────────────┤
│  [ Todas as ferramentas            › ] │  allTools
│  ÚLTIMOS CÁLCULOS        ver histórico │  recent
│  Desconto 15%            R$ 195,50    │
│  Rachar conta             R$ 45,00    │
└──────────────────────────────────────┘
```

**Regras de composição:**

- Emblema com **412 px de largura** (escala 0,402 do original 1024), centralizado, topo em 52 px.
- O visor fica na **metade superior** do diamante, onde ele é mais largo; abaixo do equador o diamante estreita e não cabe um número de 15 caracteres.
- O teclado fica **dentro do cristal inferior**, deixando a moldura e o ápice visíveis.
- Os rótulos são texto real, posicionados sob cada hexágono; os dois das pontas são alinhados à borda da tela porque o hexágono está a 4% da margem.
- O rodapé ocupa a área livre abaixo do emblema com `allTools` e `recent`.
- Toque no visor abre a Calculadora com o conteúdo atual (`HOME-009`).
- Nenhum nó para Histórico, Matemática ou Gráficos.

**Ajustes de interface consolidados (v3):**

| Elemento | Regra |
| :--- | :--- |
| Teclas | Fundo `rgba(17,23,38,.66)`, 50 × 50 px, cantos cortados em 9 px. Dígitos em Syne Mono 23 px; operadores em Audiowide 23 px. |
| Visor | Placa de 310 × 54 px, moldura em gradiente âmbar (1 px), fundo `rgba(4,8,16,.85)`, cantos cortados em 15 px. **Sem linha de expressão** — só o número, centralizado. |
| Fonte do visor | Dinâmica: base 28 px, reduz de 0,5 em 0,5 até 12 px até o valor caber na largura útil (284 px). Nunca quebra linha. |
| Controles | `C`, `%` e apagar são botões reais de 36 × 28 px, acima do teclado, com relevo e feedback de toque. |
| Ícones dos nós | Ícone vetorial de 36 px em âmbar, centrado no **rosto** do hexágono. Posições finais em CSS: 59/124, 329/124, 57/288, 331/288, **44/439**, **346/440**, **80/585**, 313/588. `:active` reduz para 0,86 e acende halo; retorna em 130 ms. |
| Tipografia | Visor em monoespaçada (instrumento); dígitos em condensada; operadores na geométrica da interface. Três vozes, não uma fonte para tudo. |
| Rodapé | Botão facetado de 52 px com título em Bahianita 22 px; recentes com valor 17,5 px e contexto 12,5 px. |
| Últimos cálculos | **Chips de resultado**, não lista. Cada chip: valor em destaque (15,5 px) + contexto completo (9,5 px) + ícone da ferramenta. Sem linha divisória e sem valor alinhado à direita — o padrão "descrição ←→ valor" é o que fazia a seção parecer cupom fiscal. |
| Altura do rodapé | Início em 660 px; chips de 60 px; margem inferior de 38 px |
| Configurações | Alvo de 34 px com ícone de 30 px. |

### 1.5.1 Medidas do emblema

Base: `diamantes-escuro.png`, 1024 × 1536 (proporção **1,5**), conteúdo em 42–984 × 86–1432. Escala aplicada: **0,402** (412 px de largura).

| Elemento | Posição no original (% da imagem) | Na tela (390 × 844) |
| :--- | :--- | :--- |
| Diamante superior — ápice | (50, 7,5) | (195, 98) |
| Diamante superior — equador | y 25,0; pontas em 13 e 87 | y 207; x 51 e 339 |
| Diamante superior — ponta inferior | (50, 43,5) | (195, 321) |
| Cristal inferior — ombros | y 49–50 | y 355 |
| Cristal inferior — corpo | 26–74 × 50–83 | 107–305 × 361–565 |
| Cristal inferior — ponta | (50, 88) | (195, 596) |
| Nós — centro do rosto | TL · TR · ML · MR · LL · LR · BL · BR | 59/124 · 329/124 · 57/288 · 331/288 · **58/439** · **342/440** · **62/585** · **313/588** |
| Hexágono | ≈ 12% da largura | ≈ 45 px |
| Visor — placa | — | 310 × 84 px, topo em 166 |
| Visor — número | — | centro y 208, 34 px → 14 px (dinâmico) |
| Controles `C % ⌫` | — | y 296, botões de 42 × 34, fonte 15 px |
| Teclado | — | x 86–304, y 352–570; tecla 50 px, gap 6 |
| Rodapé | — | a partir de y 678 |

**Cores da UI** (o emblema é arte; estes são os tokens de interface):

| Uso | Valor |
| :--- | :--- |
| Âmbar do número | gradiente `#FFEDD2 → #F5C783 → #CE8C3C` |
| Texto da expressão | `#CDC6C2` |
| Rótulo dos nós | `#C6D6E6` |
| Tecla | `rgba(14,19,31,.52)`, borda `rgba(170,200,230,.22)` |
| Operador | `#EDBA72` |
| `=` | borda `rgba(233,178,92,.55)`, texto `#FFE3B6` |

**Wordmark:** `prototype/slycalc_wordmark.png` (304 × 115, RGBA), extraído da imagem original por alfa de luminância.

### 1.5.2 Desvios obrigatórios

| # | Referência | Implementação | Motivo |
| :--- | :--- | :--- | :--- |
| 1 | Teclado 3 × 4 com `0` repetido | Teclado 4 × 4: `7 8 9 ÷ / 4 5 6 × / 1 2 3 − / 0 , + =` | A referência não tem `3, 6, 8, 9`. |
| 2 | Tecla ≈ 33 dp | Tecla 47 × 47 dp | Mínimo de toque de 44 dp. |
| 3 | `C`, `⌫` e `%` no teclado | Faixa de controles acima do teclado | Libera a 4ª coluna para os operadores e mantém 4 linhas dentro do cristal. |
| 4 | Rótulos fazem parte da arte | Texto real da interface | Tradução, leitor de tela e contraste. |
| 5 | Rótulos centrados sob o hexágono | Pontas alinhadas à borda | Os hexágonos LL/LR estão a 4% da margem; centralizar cortaria o texto. |
| 6 | Emblema em 1024 × 1536 | 412 px de largura | Escala máxima que mantém os 8 hexágonos dentro da tela. |

**Limitação conhecida:** a proporção do emblema (1,5) é mais larga que a do celular (2,16). Isso limita os hexágonos a ~45 px e os rótulos a ~10,5 px. Um emblema gerado em 1024 × 1800 (ou com mais margem lateral) permitiria hexágonos e rótulos maiores.

### 1.5.3 Escolha de variante

| Variante | Uso | Observação |
| :--- | :--- | :--- |
| `diamantes-escuro.png` | **Padrão do tema escuro** | Contraste preservado; texto e teclado legíveis |
| `diamantes_claro.png` | Skin opcional | Muito luminoso: exige scrim extra de ~0,25 para o visor continuar legível |

Protótipos: `prototype/home_xen_v3.html` (escuro) e `home_xen_v3.png`.

### 1.6 Componentes

| Componente | Contrato | Particularidade Xen |
| :--- | :--- | :--- |
| `PrismDisplay` | `expression?, value, subtitle?, onPress?` | Texto sobre o diamante do emblema, sem moldura desenhada, `minimumFontScale 0.45` |
| `HexNodeButton` | `label, icon, onPress, size?, active?` | Hexágono SVG, gradiente obsidiana, borda que acende ao toque |
| `FacetKeypad` | `onKey, layout` | Teclas de vidro sobre o cristal, grade 4 × 4: `7 8 9 ÷ / 4 5 6 × / 1 2 3 − / 0 , + =` |
| `CalcControls` | `onClear, onBackspace, onPercent` | Faixa `C % ⌫` acima do teclado, 11,5 px |
| `ResultBreakdown` | `title, mainResult, rows, formula, onSave` | Card de obsidiana com trilho âmbar à esquerda da fórmula |
| `CrystalField` | `label, value, unit?, onChange, error?` | Campo escuro com borda que vira âmbar no foco |
| `SectionHeader` | `title, action?` | Rótulo em caixa alta, espaçamento 1 px |
| `LangButton` | `current, onSelect` | Globo de 24 px; abre folha inferior com bandeiras, Automático, Português, English e Español |
| `HelpButton` | `onPress` | Interrogação em círculo; abre a página de tópicos |
| `AdSlot` | `slot` | Superfície neutra, sem brilho, altura reservada |

Regra: **nenhum componente aceita cor por prop.** A variação vem do tema.

### 1.7 Assets

| Asset | Existe | Uso | Ajuste necessário |
| :--- | :--- | :--- | :--- |
| `img/fundo.jpeg` | Sim (756 × 1344) | Fundo da Home | Exportar em 1080 × 1920; compressão WebP |
| `img/diamantes-escuro.png` | Sim (1024 × 1536, RGBA) | Emblema padrão | Comprimir sem perder os veios; ~450 KB |
| `img/diamantes_claro.png` | Sim (1024 × 1536, RGBA) | Variante luminosa | Exige scrim extra; avaliar custo/benefício |
| `img/diamantes-fundo.png` | Sim (1024 × 1536) | Referência de composição | **Não usar como camada** — já tem fundo embutido |
| `slycalc_wordmark.png` | Sim (304 × 115) | Marca | Vetorizar para nitidez em 3x |
| Ícone do app | **Não** | Launcher | Emblema simplificado, legível a 48 px |
| Estados vazios | **Não** | Histórico, busca, ferramenta | 3 ilustrações leves |
| Versão clara dos 4 assets | **Não** | Tema claro | Recolorir para marfim/âmbar escuro |

**Orçamento de peso:** nenhum asset acima de 250 KB; total de imagens ≤ 8 MB.

---

## 2. Tema 02 — Pure / Minimal

### 2.1 Conceito

O oposto deliberado de Xen: nenhuma textura, nenhum brilho, nenhuma sombra. Tipografia como interface. O número é o protagonista e o espaço vazio é parte do design.

| Elemento | Direção |
| :--- | :--- |
| Materiais | Papel digital: superfícies chapadas |
| Geometria | Retângulos, linhas de 1 px, cantos de 2 px |
| Luz | Nenhuma; contraste por peso tipográfico |
| Profundidade | Zero elevação; separação por espaço e filete |
| Movimento | Apenas fade de 120 ms; nada se move |
| Tom | Silencioso, editorial, direto |

### 2.2 Tokens

**Claro**

| Token | Valor |
| :--- | :--- |
| `bg.base` | `#FFFFFF` |
| `surface.default` | `#FFFFFF` |
| `surface.elevated` | `#F5F5F5` |
| `border.subtle` | `#E5E5E5` |
| `border.strong` | `#111111` |
| `accent.primary` | `#111111` |
| `text.primary` | `#111111` |
| `text.secondary` | `#525252` |
| `text.muted` | `#737373` |
| `state.success` | `#15803D` |
| `state.danger` | `#B91C1C` |

**Escuro:** `bg.base #0A0A0A`, `surface #0A0A0A`, `elevated #171717`, `border #262626`, `accent #FAFAFA`, `text.primary #FAFAFA`, `text.secondary #A3A3A3`, `text.muted #737373`.
**`onAccent`:** `#FFFFFF` no claro, `#0A0A0A` no escuro.

### 2.3 Tipografia

Uma única família (Inter ou system) em três pesos: 400, 600, 800. Visor em 48–64 px, `tabular-nums`, peso 800. Sem fonte mono — números alinhados por `fontVariant`.

### 2.4 Composição — Home (diferente de Xen, mesma função)

```
┌──────────────────────────────────────┐
│ Slycalc                    ⏱   ⚙     │
│                                      │
│ 125 + 350                            │
│ 475                                  │  visor tipográfico grande
│ ─────────────────────────────────    │
│                                      │
│ Descontos                      →     │
│ Comparador de preços           →     │  lista vertical
│ Rachar conta                   →     │
│ Parcelamentos                  →     │
│ ─────────────────────────────────    │
│ Todas as ferramentas           →     │
│                                      │
│ Últimos                              │
│ Desconto 15%           R$ 195,50     │
│ Rachar conta 4 pessoas  R$ 45,00     │
└──────────────────────────────────────┘
```

**Diferença legítima sob D01:** a Home do Pure é lista, não órbita; o visor é tipográfico, não prismático; não há imagens; o teclado é plano e só existe na tela Calculadora.

### 2.5 Componentes

Mesmos contratos, implementações distintas: `PrismDisplay` → `ValueDisplay` (texto sobre fundo chapado), `HexNodeButton` → `ToolRow` (linha com rótulo e seta), `CrystalField` → `UnderlineField` (filete inferior), `ResultBreakdown` → `ResultBlock` (filete superior, sem card).

---

## 3. Regras comuns aos dois temas

1. Estrutura de navegação idêntica: pilha a partir da Home, sem abas.
2. Mesmos 8 slots, mesmas ferramentas, mesmos resultados.
3. Troca de tema preserva estado, histórico e cálculo em andamento.
4. Nenhum tema esconde funcionalidade.
5. A marca é a mesma; só a superfície muda.
6. Todo texto funcional tem contraste ≥ 4,5:1.
7. Nenhum texto sobre imagem.
8. Movimento respeita `prefers-reduced-motion`.

---

## 4. Movimento

| Interação | Xen | Pure |
| :--- | :--- | :--- |
| Toque em nó/tecla | Borda acende 180 ms + `Haptics.Light` | Fundo cinza 120 ms |
| Resultado atualiza | Fade de opacidade 120 ms | Sem animação |
| Abertura de tela | Slide 220 ms | Fade 120 ms |
| Pulso decorativo do prisma | 2,4 s, opacidade 0,85→1 | Não existe |
| Erro | Tremor leve 1×, 120 ms | Borda inferior vermelha, sem tremor |

Com redução de movimento ativa: nenhum pulso, nenhum slide, nenhum tremor. Apenas troca de estado instantânea.

---

## 5. Acessibilidade

### 5.1 Contraste medido (Xen escuro sobre `#060810`)

| Par | Razão | Veredito |
| :--- | :--- | :--- |
| `#F8FAFC` sobre `#060810` | ≈ 18,4:1 | AA/AAA |
| `#F59E0B` sobre `#060810` | ≈ 9,3:1 | AA/AAA |
| `#94A3B8` sobre `#060810` | ≈ 7,8:1 | AA |
| `#64748B` sobre `#060810` | ≈ 4,2:1 | **Reprovado para texto pequeno** |
| `#FFFFFF` sobre `#F59E0B` | ≈ 2,1:1 | **Proibido** — rótulo escuro (`#060810`) dá ≈ 9,3:1 |
| `#FFFFFF` sobre `#B45309` (claro) | ≈ 5,0:1 | **Aprovado** — é o rótulo correto no tema claro |
| `#0B1020` sobre `#B45309` (claro) | ≈ 3,8:1 | **Reprovado** — não usar texto escuro sobre âmbar claro |

**Regra derivada:** a cor do rótulo sobre âmbar depende do tema. No escuro, âmbar claro (`#F59E0B`) pede texto escuro. No claro, âmbar escuro (`#B45309`) pede texto branco. Um único token `onAccent` resolve: `#060810` no escuro, `#FFFFFF` no claro.

**Regras derivadas:**
- `text.muted` só em texto ≥ 24 px ou decorativo — em ambos os modos ele fica abaixo de 4,5:1.
- Botão âmbar usa `onAccent`, nunca branco fixo. No escuro: texto `#060810`. No claro: texto `#FFFFFF`.
- Nunca usar `text.muted` para rótulo de campo, ajuda, erro ou unidade.

### 5.2 Toque e foco

- Alvo mínimo 44×44 pt. Nó hexagonal de 66 px atende; o rótulo abaixo **também** é tocável.
- Anel de foco visível de 2 px em todos os elementos focáveis.
- Teclas com `accessibilityLabel` falado ("sete", "mais", "apagar", "limpar").

### 5.3 Leitor de tela

- Visor com `accessibilityLiveRegion="polite"`, anunciando **resultado**, não a cada dígito.
- Expressão lida por extenso ao focar o visor.
- Nós anunciam "Descontos, abrir calculadora de descontos".
- Erros anunciados e ligados ao campo por `accessibilityHint`.

---

## 6. Errata de `tela_slycalc.md`

> O documento original foi removido em D56; esta seção permanece como registro histórico.

O documento anterior é preservado como histórico. As correções abaixo são **obrigatórias** para quem implementar.

| Linha | O que está escrito | Correção |
| :--- | :--- | :--- |
| 1, 16, 641 | App "100% offline", "sem nenhuma conexão de rede" | Offline-first com consultas opcionais (D07). Cálculo nunca depende de rede. |
| 1, 5 | Uma única identidade, "mockup aprovado" | A identidade é o **tema 05 (Xen)**; o app suporta 2 temas no MVP e 5 na arquitetura (D10). |
| 29–66 | Sem `data/`, `providers/`, `ads/`, `i18n/` | Incluir os módulos de `4_especificacao_final.md` §16. |
| 35 | "MMKV ou AsyncStorage" | `expo-sqlite` para histórico; `AsyncStorage` só para preferências (T01). |
| 37 | "sem eval" | Correto. Adicionar: sem `parseFloat`; `decimal.js` obrigatório. |
| 41 | Conversores apenas offline | Câmbio com fonte online, cache, taxa manual, origem e data (D06). |
| 57–65 | 8 telas, Descontos e Parcelas fundidos | 12 ferramentas; Descontos e Parcelas separados (D12). Faltam Datas e Áreas. |
| 73 | Lista de dependências | Faltam `decimal.js`, `expo-sqlite`, `expo-file-system`, `expo-sharing`, `expo-localization`, `zustand`, `i18n`. |
| 78 | "Home não utiliza abas" | **Confirmado** (D11). Adicionar: Histórico e Configurações no cabeçalho e botão "Todas as ferramentas". |
| 82 | 8 nós com Histórico, Matemática e Gráficos | Substituir por 8 ferramentas; Calculadora é o prisma; Histórico no cabeçalho; Gráficos deixa de ser nó. |
| 83 | Faixa científica com `π` | Remover `π`, trigonometria e log. Manter `√`, `xʸ`, `%`, parênteses. Frações viram ferramenta, não tecla. |
| 84 | Descontos + Parcelamentos em uma tela | Duas telas com fluxos próprios. |
| 97–125 | Um único `tokens` escuro | Tokens em três camadas (`primitives` → `semantic` → `theme`), com Xen e Pure × claro/escuro. |
| 202–207 | Expressão com `ellipsizeMode="head"` e 13 px | O corte à esquerda esconde o início da conta. Manter a expressão rolável, com `accessibilityLabel` completo e alternativa de edição. |
| 196 | `overlay` a 0,72 sobre imagem | Texto funcional nunca sobre imagem; usar superfície opaca. |
| 513–531 | `parseFloat` + `replace(',', '.')` | `Decimal` em todo o caminho; parse tolerante só na borda de entrada. |
| 626 | `backgroundColor: '#070A12'` literal | Token `surface.default`; nenhuma cor literal em componente. |
| 639–699 | Storage sem busca, exclusão individual, exportação, versão | Implementar `HIST-001..011`, `DATA-001..010`. |
| 668 | Teto fixo de 500 | Configurável, padrão 2.000, com descarte do mais antigo não favoritado. |
| 668 | `slice(0, 500)` sem paginação | Consulta paginada no SQLite; nunca carregar tudo em memória. |

---

## 7. Realce neon (telas de conteúdo)

O tema Xen usa as cores da arte de fundo para dar profundidade às telas que não têm a imagem do emblema (ferramentas, calculadora, histórico, ajuda e placeholders). A Home mantém a arte e recebe apenas os acentos.

| Papel | Cor | Uso |
| :--- | :--- | :--- |
| Roxo | `#A855F7` | Borda de chip inativo, botão Copiar, cartões |
| Ciano | `#22D3EE` | Borda de resultado, Compartilhar, ícones, títulos de seção |
| Magenta | `#E879F9` | Fórmula, excluir, ações destrutivas |
| Amarelo | `#FDE047` | Valor em destaque (resultado, histórico, visor) |
| Âmbar | `#FBBF24` | Ação primária (Salvar) e seleção ativa |

Regras:

- **Uma borda de 1 px** por cartão/botão; nada de preenchimento neon em área grande.
- **Glow só no texto de destaque** (`textShadowColor` + `textShadowRadius` 8–14), nunca em parágrafo.
- **Contraste acima de tudo:** texto funcional continua claro ou escuro, conforme o fundo; o neon é realce, não a cor de leitura.
- **Seleção ativa** continua em âmbar com texto escuro; o neon fica nos itens inativos e nas bordas.
- Componentes de ferramenta recebem `neon` por prop; telas próprias (calculadora, histórico, ajuda) aplicam os mesmos pares localmente.
- `toolType` define os tamanhos; o realce não altera a escala tipográfica.

---

## 8. Checklist de revisão de tela (para qualquer tema)

- [ ] Todos os slots da Home existem (`quickCalc`, `primaryTools`, `allTools`, `recent`, `adSlot`).
- [ ] Nenhum nó duplica destino de cabeçalho.
- [ ] Teclado completo e correto, com `C` e `⌫`.
- [ ] Resultado e expressão são dados distintos.
- [ ] Nenhuma cor literal no componente.
- [ ] Nenhum texto sobre imagem.
- [ ] Contraste AA verificado no tema × modo.
- [ ] Alvos ≥ 44 pt.
- [ ] Rótulos de acessibilidade em todas as teclas e nós.
- [ ] Funciona com fonte a 200% sem corte.
- [ ] Funciona com redução de movimento.
- [ ] Nenhum anúncio em tela de cálculo.
- [ ] Estado preservado ao voltar.
- [ ] Nenhuma string no JSX.
