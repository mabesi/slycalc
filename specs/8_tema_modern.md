# Tema 02 — Modern

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


**Status:** aprovado em 11/12/2026 (D18) e **revisado em 12/12/2026 (D44)** a pedido do produto. Segundo tema do MVP; o **Xen continua sendo o padrão**.
**Referência visual:** `specs/img/new_calc.jpeg`.
**Protótipos antigos:** `prototype/home_modern.html` · `home_modern.png` · `home_modern_dark.png` · `home_modern_light.png`.

---

## 1. Conceito

O tema comum, agora com identidade própria para não competir com o Xen: **grafite esverdeado, acento verde-menta e bordas violeta**. Sem cristais, sem malha, sem imagem de fundo e sem glow. A interface é feita de **superfícies chapadas com cantos arredondados** e atalhos em **botões quadrados e retangulares**.

| Elemento | Direção |
| :--- | :--- |
| Materiais | Superfícies chapadas, sem brilho e sem imagem |
| Geometria | Cantos arredondados (12–22 px), sem cortes diagonais |
| Profundidade | Só borda de 1 px; sem sombra, sem glow |
| Acento | Verde-menta para números, ações e operadores |
| Contorno | Violeta nos atalhos de ferramenta |
| Movimento | Escala de 0,98 ao toque |

---

## 2. Paleta

### Escuro (padrão)

| Token | Valor |
| :--- | :--- |
| `bg` | `#0F131E` |
| `surface` | `#0B1119` |
| `surfaceElevated` (face das teclas) | `#102631` |
| `border` / `borderStrong` | `#243447` / `#2E4155` |
| `text` | `#E6F2F4` |
| `textSecondary` | `#9AAEB8` |
| `textMuted` | `#6D828E` |
| `accent` (operadores) | `#8CF28C` |
| `accentBright` | `#C9FFCB` |
| `cyan` (números e aros) | `#7FE7E3` |
| `violet` / `violetDeep` | `#B4A5FF` / `#8B5CF6` |
| `gold` (resultados) | `#A7F3D0` |
| `onAccent` | `#04140A` |
| `danger` / `heart` | `#F87171` / `#FB7185` |

### Claro

| Token | Valor |
| :--- | :--- |
| `bg` | `#F2F5F9` |
| `surface` | `#FFFFFF` |
| `surfaceElevated` | `#E7F0F3` |
| `border` / `borderStrong` | `#D0DCE3` / `#B9CAD4` |
| `text` | `#0F2028` |
| `textSecondary` / `textMuted` | `#425B67` / `#667F8B` |
| `accent` | `#15803D` |
| `accentBright` | `#166534` |
| `cyan` (números) | `#0F766E` |
| `violetDeep` (atalhos) | `#6D28D9` |
| `gold` (resultados) | `#047857` |
| `onAccent` | `#FFFFFF` |

O modo claro entrou em D47; a marca usa `tintColor` escuro.

---

## 3. Tipografia

| Papel | Fonte | Peso | Corpo |
| :--- | :--- | :--- | :--- |
| Marca | Wordmark (asset, igual ao Xen) | — | ~34 px de altura |
| Número do visor | JetBrains Mono | 700 | 34 px, tracking −1 |
| Expressão | JetBrains Mono | 400 | 13 px |
| Títulos de seção | Space Grotesk | 600 | 11 px, caixa alta, tracking 1,4 |
| Nome de ferramenta | Space Grotesk | 500 | 12–13 px |
| Teclas | JetBrains Mono | 500 | 20 px |
| Valores dos recentes | JetBrains Mono | 500 | 15 px |

Regra: mono só para número; todo o resto é Space Grotesk.

---

## 4. Composição da Home

```
┌──────────────────────────────────────┐
│ Slycalc                    🌐 ♥ ? ⚙   │  header
├──────────────────────────────────────┤
│ CÁLCULO RÁPIDO     abrir calculadora ›│
│ 1+2                                   │
│                                    3,00│  display (cartão)
├──────────────────────────────────────┤
│                              C  %  ⌫  │  controles
├──────────────┬───────────────────────┤
│ [Descontos]  │ 7  8  9  ÷            │
│ [Parcelas]   │ 4  5  6  ×            │  3 quadrados + teclado 4×4
│ [Comparar]   │ 1  2  3  −            │
│              │ 0  ,  =  +            │
├──────────────┴───────────────────────┤
│ [Conversor]        [Orçamento]        │
│ [Regra de 3]       [Gas]              │  grade 2 × 3
│ [Rachar Conta]     [Todas as ferramentas]│
├──────────────────────────────────────┤
│ ÚLTIMOS CÁLCULOS        ver histórico │
│ R$ 230,00 − 15%           R$ 195,50  │
└──────────────────────────────────────┘
```

**Diferenças estruturais em relação ao Xen (permitidas por D01):**

- Todos os oito atalhos do Xen continuam presentes, agora como **botões quadrados/retangulares** em grade, não em órbita hexagonal.
- O visor é um cartão com rótulo, expressão e resultado; não é uma placa sobre cristal.
- O teclado fica ao lado dos três atalhos quadrados, como na referência `new_calc.jpeg`.
- O rodapé de recentes virou um cartão de lista, com valor à direita.
- O cabeçalho mantém a mesma ordem funcional do Xen: marca, idioma, coração, ajuda e engrenagem.

---

## 5. Componentes

| Componente | Especificação |
| :--- | :--- |
| `Card` | `surface` + borda `border` + raio 16 |
| `ChunkyButton` | Aro externo de 1 px, face afundada com borda de 1 px e **base interna de 2 px mais brilhante**, criando alto relevo. Aro ciano para números, verde para operadores e violeta para atalhos. |
| `QuickDisplay` | Rótulo, expressão em mono 13, número em mono 34, link "abrir calculadora" |
| `SquareToolTile` | 92 px de largura, raio 16, borda violeta, ícone 22, rótulo 12 |
| `WideToolTile` | metade da largura, 54 px de altura, ícone 20 + rótulo |
| `Key` | quadrado, raio 16, aro ciano, face `surfaceElevated`, base ciano brilhante |
| `OperatorKey` | mesmo relevo, aro e base verdes, texto verde |
| `EqualsKey` | face verde a 16%, base verde cheia |
| `IconButton` | 36 × 36, raio 12, borda `border` |
| `RecentRow` | expressão à esquerda, valor em mono verde à direita |

---

## 6. O que o tema não faz

- Não usa imagem de fundo, nebulosa, malha ou hexágonos.
- Não usa cantos facetados nem glow de texto.
- Não usa Bahianita (reservada ao Xen).
- Não altera dados, fluxos ou resultados — só a apresentação.

---

## 7. Pendências

- Contraste AA coberto por `npm run audit:contrast` (D48); divisórias decorativas ficam fora do escopo.
- Telas de estados vazios/erro/offline ainda não desenhadas especificamente para o Modern.

---

## 8. Variantes de paleta: Ember e Orchid

Entraram em D46 mantendo **todo o design do Modern** (composição, relevo, tipografia e raios). Só a paleta muda.

### 8.1 Ember (Brasa)

| Papel | Valor |
| :--- | :--- |
| `bg` | `#120D0B` |
| `surface` | `#1A1411` |
| `surfaceElevated` | `#241A14` |
| `cyan` (números/aros) | `#FFC38A` |
| `accent` (operadores) | `#FF8A5B` |
| `violetDeep` (atalhos) | `#D97757` |
| `gold` (resultados) | `#FFD9A0` |
| `text` / `textSecondary` | `#F7ECE4` / `#C9B3A6` |
| `danger` | `#FF6B6B` |

### 8.2 Orchid (Orquídea)

| Papel | Valor |
| :--- | :--- |
| `bg` | `#0F0B16` |
| `surface` | `#171022` |
| `surfaceElevated` | `#211530` |
| `cyan` (números/aros) | `#C9B2FF` |
| `accent` (operadores) | `#FF8FD8` |
| `violetDeep` (atalhos) | `#7C5CFF` |
| `gold` (resultados) | `#FFD6F2` |
| `text` / `textSecondary` | `#F2EBFF` / `#C3B3D9` |
| `danger` | `#FF6B8A` |

### 8.3 Versões claras

Ember claro usa fundo `#F8F2ED`, superfícies `#FFFFFF`, face `#F4E7DE`, números/acentos `#B45309`, operadores `#C2410C` e atalhos `#9A3412`. Orchid claro usa fundo `#F7F3FB`, superfícies `#FFFFFF`, face `#F0E8F8`, números `#6D28D9`, operadores `#BE185D` e atalhos `#7C3AED`. Em ambos, `onAccent` é `#FFFFFF`.
