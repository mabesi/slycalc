# Gramática do parser de expressões

**Versão:** 1.0 · **Data:** 11/12/2026
**Implementação de referência:** `reference/parser/` (TypeScript, sem `eval`)
**Testes:** `cd reference/parser && npm test` — 8 testes, 49 vetores de ouro, todos passando
**Demo:** `npm run demo`

---

## 1. Objetivo e escopo

Especifica como a Slycalc lê uma expressão digitada e produz um número. Cobre apenas a camada de expressão — as fórmulas financeiras (juros, parcelas, margem) ficam nas ferramentas.

**Dentro:** números, `+ − × ÷`, potência, raiz, parênteses, porcentagem, menos unário, localização decimal, erros tipados.

**Fora:** variáveis, funções trigonométricas, logaritmos, constantes (`π`), multiplicação implícita, factorial, porcentagem como operador binário.

---

## 2. Gramática

```
expression := term (("+" | "-") term)*
term       := unary (("*" | "/") unary)*
unary      := ("-" | "+") unary | power
power      := postfix ("^" unary)?
postfix    := primary ("%")*
primary    := number | "(" expression ")" | "√" unary
number     := digits (separator digits)*
```

`^` é associativo à **direita**: `2^3^2 = 512`.
`%` é pós-fixo e pode repetir: `10%% = 0,001`.

---

## 3. Tokens

| Entrada | Token | Normalização |
| :--- | :--- | :--- |
| `0-9`, vírgula, ponto | `number` | Ver §5 |
| `+` | `operator` | `+` |
| `-`, `−`, `–` | `operator` | `-` |
| `*`, `×` | `operator` | `*` |
| `/`, `÷` | `operator` | `/` |
| `^` | `operator` | `^` |
| `√` | `sqrt` | — |
| `%` | `percent` | — |
| `(`, `)` | `lparen`, `rparen` | — |
| espaço, tab, quebra de linha | ignorado | — |
| qualquer outro | erro `MALFORMED` | — |

---

## 4. Precedência e associatividade

Do menor para o maior:

| Nível | Operador | Associatividade | Exemplo |
| :--- | :--- | :--- | :--- |
| 1 | `+`, `-` | esquerda | `10-2-3 = 5` |
| 2 | `*`, `/` | esquerda | `10/2/5 = 1` |
| 3 | unário `-`, `+`, `√` | prefixo | `-√9 = -3` |
| 4 | `^` | direita | `2^3^2 = 512` |
| 5 | `%` | pós-fixo | `200×10% = 20` |

Consequências decididas:

- `-2^2 = -4` — o menos unário envolve a potência, como na matemática.
- `√9+1 = 4` — a raiz liga ao unário seguinte, não à soma.
- `2×3^2 = 18`.
- `--5 = 5`.

---

## 5. Números e localização

O parser recebe `decimalSeparator` (`','` padrão no pt-BR, `'.'` no en).

| Caso | Resultado |
| :--- | :--- |
| `1.000,50` (pt) | `1000.5` |
| `1,000.50` (en) | `1000.5` |
| `1.000` (pt) | `1000` — agrupamento válido |
| `1.000` (en) | `1` — ponto decimal |
| `1,000` (en) | `1000` — agrupamento válido |
| `1.5` (pt) | `1.5` — tolerância: agrupamento inválido vira decimal |
| `1,5` (en) | `1.5` — tolerância |
| `,5` | `0.5` |
| `1.000.00` (pt) | `MALFORMED` — agrupamento inválido com decimal |
| `5,` | `MALFORMED` — separador sem casas |

A tolerância existe para quem digita com o separador da outra localização. A ambiguidade é resolvida pela localização: `1.000` é mil no pt e um no en.

---

## 6. Semântica do `%`

| Expressão | Regra | Resultado |
| :--- | :--- | :--- |
| `B%` | `B / 100` | `10% = 0,1` |
| `A + B%` | `A + A×B/100` | `200+10% = 220` |
| `A − B%` | `A − A×B/100` | `200−10% = 180` |
| `A × B%` | `A×B/100` | `200×10% = 20` |
| `A ÷ B%` | `A ÷ (B/100)` | `200÷10% = 2000` |
| `A ^ B%` | `A^(B/100)` | `2^10% ≈ 1,0718` |

A regra contextual usa o valor **já avaliado** à esquerda, então encadeamentos funcionam: `200+10%+10% = 242`.

**Caso de borda documentado:** `10%+10% = 0,11`, porque a segunda porcentagem incide sobre `0,1`, não sobre `10`. O comportamento é consequência da regra; quem quer 20% deve digitar `20%`.

---

## 7. Erros

| Código | Quando | Mensagem ao usuário |
| :--- | :--- | :--- |
| `DIV_ZERO` | divisor zero, `0^negativo` | "Não é possível dividir por zero." |
| `UNBALANCED_PAREN` | parêntese aberto sem fechar ou fechado sem abrir | "Parênteses não fechados." |
| `MALFORMED` | entrada vazia, operador solto, número inválido, caractere desconhecido | "Expressão incompleta ou inválida." |
| `OVERFLOW` | resultado não finito ou acima de 10.000 dígitos | "O resultado é grande demais para ser exibido." |
| `DOMAIN` | `√` de negativo, base negativa com expoente fracionário | "Esta operação não existe para esses valores." |

O erro carrega a posição do caractere que o gerou. O parser nunca lança para a UI: `evaluateExpression` devolve um resultado tipado.

---

## 8. Proteção contra explosão

`9^9^9` teria ~370 milhões de dígitos. Antes de calcular, o motor estima os dígitos do resultado (`expoente × log10(base)`) e devolve `OVERFLOW` acima de **10.000**. Sem isso, o cálculo estoura a memória do processo — foi observado durante os testes.

---

## 9. Vetores de ouro

49 casos em `reference/parser/test/vectors.json`, cobrindo:

- precedência, associatividade e potência à direita;
- menos unário e raiz;
- `%` isolado, contextual e encadeado;
- decimais exatos (`0,1+0,2 = 0,3`);
- separadores pt e en, incluindo a tolerância;
- os cinco códigos de erro;
- entrada vazia, espaços e caracteres inválidos.

Esses vetores são a suíte de regressão do motor: qualquer alteração no parser que quebre um deles impede o merge.

---

## 10. Implementação de referência

```
reference/parser/
├── package.json
├── src/
│   ├── errors.ts      códigos e mensagens
│   ├── tokens.ts      tipos de token
│   ├── tokenizer.ts   leitura + normalização de número
│   ├── ast.ts         nós
│   ├── parser.ts      recursive descent
│   ├── evaluator.ts   Decimal, % contextual, limites
│   ├── format.ts      formatação por localização
│   ├── index.ts       evaluateExpression()
│   └── demo.ts        tabela de exemplo
└── test/
    ├── vectors.json
    └── parser.test.ts
```

A única dependência é `decimal.js`. Não há `eval`, `new Function` ou acesso a rede. Roda em Node 26 com type stripping; em versões anteriores, compilar com `tsc`.

### Uso

```ts
import { evaluateExpression } from './core/math/index.ts';

const r = evaluateExpression('200+10%', { decimalSeparator: ',', decimals: 2 });
if (r.ok) mostrar(r.display);   // "220,00"
else mostrarErro(r.code);       // 'DIV_ZERO' | ...
```

### Saída real do demo

```
2+3*2            8,00            ok
200+10%          220,00          ok
0,1+0,2          0,30            ok
-2^2             -4,00           ok
2^3^2            512,00          ok
1÷0              —               DIV_ZERO
(2+3             —               UNBALANCED_PAREN
9^9^9            —               OVERFLOW
```

---

## 11. Integração no app

1. Copiar `src/` para `core/math/` (ajustar as extensões de import conforme o bundler).
2. O motor não conhece React, storage nem tema — só string e número.
3. A UI chama `evaluateExpression` a cada tecla; em `MALFORMED` por entrada incompleta, mostra o último resultado válido em vez de erro.
4. O display usa `formatDecimal` com a região do usuário; o valor interno é o `value` canônico.
5. A memória (`M+`, `M−`, `MR`) guarda `Decimal`, nunca `number`.

---

## 12. Limites e decisões

| Decisão | Valor |
| :--- | :--- |
| Precisão interna | 28 dígitos, `ROUND_HALF_UP` |
| Arredondamento | só na formatação, nunca intermediário |
| Dígitos máximos | 10.000 (acima disso, `OVERFLOW`) |
| Multiplicação implícita | não suportada — exige `×` |
| Variáveis | não suportadas no MVP |
| `π`, funções trigonométricas | fora do MVP (D05) |
| Vírgula decimal | segue a região, com tolerância documentada |
