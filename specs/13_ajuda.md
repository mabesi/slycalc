# Página de ajuda — especificação (para implementação futura)

**Status:** **implementado.** Accordion com 15 tópicos, conteúdo didático em pt/en/es, passos numerados, exemplo, fórmula e dica.
**Rota:** `/help` · **Acesso:** botão de ajuda no cabeçalho da Home, ao lado de Configurações.

---

## 1. Estrutura

- **Accordion**: cada tópico é uma linha que expande e recolhe o conteúdo.
- **Um tópico aberto por vez** (abrir um fecha o anterior), com animação curta de altura.
- O estado de expansão não precisa ser persistido.
- O primeiro tópico **não** abre automaticamente; a tela começa com todos recolhidos.
- Cada linha mostra ícone, título e um chevron que gira ao abrir.

| Elemento | Especificação |
| :--- | :--- |
| Altura da linha fechada | 56 px |
| Ícone | 24 px, âmbar |
| Título | `type.listTitle` (15 px) |
| Chevron | 18 px, âmbar, rotação de 90° ao abrir |
| Conteúdo | `type.bodySmall` (13/19), **justificado** |
| Separador | 1 px, `rgba(150,180,210,0.10)` |

---

## 2. Conteúdo de cada tópico

O texto deve ser **claro e didático**, sem jargão. Estrutura obrigatória:

1. **Para que serve** — uma frase, no vocabulário do usuário.
2. **Passo a passo numerado** — sempre que o fluxo tiver mais de duas etapas. Exemplo:
   1. Informe o valor original.
   2. Escolha o percentual.
   3. Leia o valor final e a economia.
3. **Exemplo com números reais** — "R$ 230,00 com 15% de desconto resulta em R$ 195,50."
4. **Fórmula aplicada** — em bloco monoespaçado, recolhível ou em destaque.
5. **Quando não usar** — limite do cálculo (ex.: comparador não compara kg com litro).
6. **Dica** — atalho ou erro comum, quando existir.

### 2.1 Requisitos de texto

| Requisito | Detalhe |
| :--- | :--- |
| Justificado | `textAlign: 'justify'` no bloco de conteúdo |
| Passos numerados | Lista ordenada, com número em âmbar e texto justificado |
| Exemplos | Sempre com valores concretos, formatados na região do usuário |
| Voz | Direta, sem "você deve", sem exclamação, sem emoji |
| Tamanho | Cada tópico entre 60 e 200 palavras |
| Tradução | pt, en e es completos — nada de texto só em português |

---

## 3. Tópicos previstos

| # | Tópico | Conteúdo mínimo |
| :--- | :--- | :--- |
| 1 | Calculadora | Operadores, `%`, parênteses, `C` e `⌫`, memória |
| 2 | Descontos | Desconto, acréscimo, variação, sucessivos |
| 3 | Comparar | Preço por kg/L/unidade, economia, unidades incompatíveis |
| 4 | Rachar Conta | Entradas/couvert, partes diferentes, gorjeta e arredondamento |
| 5 | Parcelas | Sem juros, Price, total e juros |
| 6 | Conversor | Categorias, inversão, câmbio com cache e taxa manual |
| 7 | Gas | Consumo, custo por km, gasolina × etanol |
| 8 | Regra de 3 | Direta e inversa, quando usar cada uma |
| 9 | Orçamento | Receitas, despesas, saldo e comprometimento |
| 10 | Histórico | Buscar, reutilizar no visor, excluir, exportar |
| 11 | Idiomas | Como trocar, o que muda (números e teclado) |
| 12 | Apoiar | Doação por link externo e anúncio opcional |

---

## 4. Critérios de aceite

- [ ] Cada tópico abre e fecha ao toque, com animação.
- [ ] Só um tópico aberto por vez.
- [ ] Todo texto de conteúdo usa `textAlign: 'justify'`.
- [ ] Passos numerados presentes onde o fluxo tem mais de duas etapas.
- [ ] Exemplo numérico em todos os tópicos de ferramenta.
- [ ] Nenhum texto abaixo de 13 px no conteúdo.
- [ ] Títulos em 15 px e ícones em 24 px.
- [ ] Conteúdo completo em pt, en e es.
- [ ] Leitor de tela anuncia o estado expandido (`accessibilityState={{ expanded }}`).
- [ ] Nenhum tópico depende de internet.

---

## 5. O que não fazer

- Não usar tooltip ou modal por tópico: o accordion mantém o contexto.
- Não repetir o rótulo do botão como texto de ajuda.
- Não usar capturas de tela que envelheçam a cada mudança de layout.
- Não traduzir com texto genérico: cada tópico precisa citar o fluxo real da ferramenta.

---

## 6. Estado atual

A tela em `src/app/help.tsx` usa accordion com um tópico aberto por vez. O conteúdo fica em `src/features/help/content.ts`, com 15 tópicos em pt, en e es. Os textos são justificados, os passos numerados e cada tópico de ferramenta traz exemplo, fórmula e dica. Os critérios de aceite de §4 estão atendidos.
