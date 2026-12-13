# Telas de ferramentas — protótipos

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


**Status:** exploração visual. O conteúdo é ilustrativo; as regras de cálculo estão em `4_especificacao_final.md` §5.3.
**Protótipo:** `prototype/ferramentas.html` — abre nos dois temas com `?t=xen` ou `?t=modern`.
**Imagens:** `ferramentas_xen.png` · `ferramentas_modern.png` · `tela_ferramenta_*.png` (10 telas no tema Xen).

---

## 1. Estrutura comum

Toda ferramenta segue o mesmo esqueleto, na ordem:

1. Cabeçalho: voltar, título, favoritar.
2. Chips de modo, quando a ferramenta tem variantes.
3. **Dados**: campos com rótulo à esquerda e valor à direita.
4. **Resultado**: valor principal em destaque, linhas de apoio.
5. **Fórmula**: bloco com trilho âmbar.
6. **Últimos desta ferramenta**: duas linhas.
7. Barra de ações: Copiar · Compartilhar · Salvar.

A barra de ações fica ancorada no rodapé, ao alcance do polegar.

---

## 2. As dez telas

| Ferramenta | Entradas | Resultado principal |
| :--- | :--- | :--- |
| **Descontos** | Valor, percentual; modos Desconto/Acréscimo/Variação/Sucessivos | Valor final + economia |
| **Divisão** | Total, pessoas (stepper), gorjeta | Valor por pessoa + total com gorjeta |
| **Parcelas** | Valor, nº de parcelas (stepper), juros | Parcela, total pago, juros + tabela |
| **Conversores** | Categoria, valor de origem, unidade, unidade de destino | Valor convertido + equivalências |
| **Combustível** | Distância, consumo, preço, ida e volta | Custo da viagem, litros, custo/km |
| **Regra de três** | A, B, C; direta/inversa | X + proporção |
| **Orçamento** | Receitas, despesas, teto | Saldo, comprometimento, lista |
| **Margem** | Custo, preço | Margem, lucro, markup |
| **Datas** | Data inicial, final; diferença/somar/subtrair | Dias, semanas, meses |
| **Áreas** | Forma, dimensões, vãos | Área útil, perímetro, material |

O **Comparador** já estava prototipado em `telas.html` e segue o mesmo esqueleto, com dois painéis de produto.

---

## 3. Sistema de tokens

O mesmo HTML rende os dois temas sem duplicação, trocando variáveis CSS:

| Token | Xen | Modern |
| :--- | :--- | :--- |
| `--pa/--pb` (painel) | gradiente índigo | `#161C26` |
| `--line` | `rgba(150,180,210,.18)` | `#2A3444` |
| `--amber` | `#E9B25C` | `#F0A93C` |
| `--r` (raio) | `0` | `14px` |
| `--facet` (clip-path) | polígono de cantos cortados | `none` |
| `--tf` (título) | Bahianita | Space Grotesk |
| `--nf` (número) | Syne Mono | JetBrains Mono |

Consequência para a implementação: o componente de ferramenta é **um só**, com a aparência vinda do tema. Não há duas telas para manter.

---

## 4. O que não está resolvido

- Estados vazios, de erro, de carregamento e offline.
- Teclado numérico e máscara de moeda/data.
- Validação de campo e mensagens.
- Tabela completa de parcelas (o protótipo mostra três linhas e "ver todas").
- Gráficos — fora do escopo do MVP.
- Acessibilidade: foco, leitor de tela e contraste de cada componente.
