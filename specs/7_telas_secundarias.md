# Telas secundárias — protótipos de direção visual

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


**Status:** exploração visual, não especificação funcional. O conteúdo é ilustrativo e os fluxos não estão fechados.
**Base:** `prototype/telas.html` (cinco telas em um arquivo) · `telas_visao_geral.png` · PNGs individuais.
**Relação com a Home:** a Home (D15) mantém o emblema de cristais. **As demais telas não usam o cristal** — herdam apenas paleta, tipografia, geometria facetada e linguagem de controles.

---

## 1. Princípios

1. **Sem cristais.** Nada de emblema, veios ou diamantes fora da Home.
2. **Fundo escuro com nebulosa discreta** e uma malha técnica de 40 px a 5% de opacidade. Dá profundidade sem competir com o conteúdo.
3. **Superfícies facetadas.** Painéis com cantos cortados (não arredondados) e filete interno de 1 px.
4. **Âmbar é ação e dado.** Tudo que é resultado, seleção ou ação primária é âmbar. O resto é azul-acinzentado.
5. **Tipografia com três vozes:** Bahianita em títulos, Syne Mono em texto e números, Space Grotesk em nomes de cartão e botões.
6. **Nenhuma barra de abas.** Navegação por pilha, com voltar no cabeçalho.

---

## 2. Tokens

| Papel | Valor |
| :--- | :--- |
| Fundo | `#06080f` |
| Nebulosa | `fundo.jpeg` a 44%, com scrim em gradiente |
| Malha | 40 px, `rgba(180,210,240,.6)` a 5,5% |
| Painel | gradiente `rgba(24,32,52,.86)` → `rgba(9,13,23,.92)` |
| Filete | `rgba(150,180,210,.18)` |
| Âmbar | `#E9B25C` |
| Âmbar claro (dado) | `#F6DEB4` |
| Texto | `#E8EEF6` |
| Secundário | `#8FA3B8` |
| Terciário | `#6E8199` |
| Positivo | `#5EEAD4` |
| Corte de painel | 13 px |
| Corte de cartão | 9–10 px |
| Corte de botão | 7–8 px |
| Raio | nenhum (só corte) |

---

## 3. Componentes

| Componente | Uso |
| :--- | :--- |
| `Panel` | Bloco facetado com filete interno |
| `IconButton` | 34 × 34, filete, ícone de 16 px |
| `Search` | 42 px, ícone + placeholder em Syne Mono |
| `Chip` | Filtro; ativo em âmbar com texto escuro |
| `Segmented` | 3 opções, ativo em âmbar |
| `Toggle` | 36 × 19, trilho âmbar quando ligado |
| `ToolCard` | Ícone 30 px + nome + descrição |
| `HistoryCard` | Ícone + expressão + resultado + hora + favorito |
| `StatCard` | Rótulo, valor em destaque, linhas de apoio |
| `ActionBar` | Copiar · Compartilhar · Salvar |
| `SectionLabel` | `◆` âmbar + caixa alta com tracking 1,8 px |

**Piso tipográfico:** nenhum texto funcional abaixo de 11 px. Rótulos de seção 11, chips 11, descrições 11, corpo 13, valores 13–15, títulos 26, números de resultado 24–30.

---

## 4. Estrutura das telas

### 4.1 Calculadora
Cabeçalho com voltar e histórico · visor com expressão e resultado · barra de memória (`MC MR M+ M−`) · faixa científica (`√ xʸ 1/x ±`) · bloco **Sessão** com as duas últimas operações · teclado 4 × 5 ancorado no rodapé · link "Ver etapas".

### 4.2 Ferramentas
Cabeçalho com busca · campo de busca · chips de categoria · seção **Favoritas** (2 cartões) · seção **Todas** (8 cartões em grade 2 × 4).

### 4.3 Histórico
Cabeçalho com exportar · busca · filtros · grupos por data (**Hoje**, **Ontem**) · cartões com ícone da ferramenta, expressão, resultado, hora e estrela.

### 4.4 Configurações
**Aparência** (cartões Xen/Pure + segmentado Claro/Escuro/Automático) · **Formato dos números** (casas, separador, arredondamento, vibração) · **Dados** (exportar, importar, limpar) · **Sobre** (versão, offline).

### 4.5 Ferramenta (modelo para as 12)
Cabeçalho com favoritar · dois painéis de entrada (A/B) com preço, quantidade e unidade · **Resultado** com vencedor, custos unitários e economia · **Como foi calculado** · **Últimos desta ferramenta** · barra de ações.

Este modelo serve às 12 ferramentas: muda o conteúdo dos painéis de entrada, o resultado e a fórmula.

---

## 5. O que ainda não está resolvido

- Conteúdo dos cartões, textos e números são ilustrativos.
- Não há estados vazios, de erro, de carregamento ou de offline.
- Não há navegação real entre telas — são páginas estáticas.
- O tema Modern foi desenhado depois (D18) e está em `8_tema_modern.md`; as telas de ferramentas existem nos dois temas em `9_telas_ferramentas.md`.
- Acessibilidade não foi verificada (contraste, foco, leitor de tela) — a paleta é a mesma da Home, que já tem AA nos tokens principais.
- O catálogo mostra 8 dos 12 itens; a lista real é rolável.
- Com o piso de 11 px, a tela de Configurações exigiu reduzir a altura das linhas de 50 para 48 px e a prévia de tema de 74 para 70 px.
