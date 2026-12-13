# Padrão tipográfico

**Status:** vigente. Fonte única para todas as telas.
**Módulo:** `src/theme/typography.ts` (`type`)

---

## 1. Escala

| Token | Fonte | Tamanho | Altura de linha | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `screenTitle` | display do tema (Bahianita no Xen) | 26 | — | Título de tela, no cabeçalho |
| `sectionLabel` | mono (JetBrains/Syne) | 11 | — | Rótulo de seção, caixa alta |
| `listTitle` | Syne Mono | 15 | — | Nome de item em lista (ferramenta, tópico) |
| `body` | Space Grotesk | 14 | 21 | Texto corrido |
| `bodySmall` | Space Grotesk | 13 | 19 | Descrição, apoio |
| `controlLabel` | Syne Mono | 14 | — | Rótulo de botão de controle (memória) |
| `helper` | Syne Mono | 13 | — | Ação auxiliar secundária |
| `actionLink` | Syne Mono | 15 | — | Ação auxiliar de destaque, como "Ver etapas" |
| `formula` | mono | 15 | 22 | Linha de cálculo: passos e expressão |
| `displayExpression` | mono | 13,5 | — | Linha da expressão no visor |
| `caption` | Syne Mono | 11 | 15 | Legenda e metadado |
| `value` | mono Medium | 17,5 | — | Valor em lista e histórico |
| `valueLarge` | mono | 30 | — | Resultado principal |
| `button` | Space Grotesk SemiBold | 15 | — | Rótulo de botão |

---

## 2. Regras

1. **Nenhuma tela define `fontSize` próprio.** Importa `type` e usa o token.
2. **Piso funcional de 11 px.** Abaixo disso, apenas elemento decorativo (nunca texto que o usuário precisa ler).
3. **Números são monoespaçados.** Títulos de tela usam a display do tema.
4. **Texto corrido tem altura de linha** (`body` 21, `bodySmall` 19). Nunca usar texto de apoio sem `lineHeight`.
5. **A Home é a exceção de escala**: ela multiplica os tamanhos pelo fator do desenho (`s = largura / 390`), porque o layout é ancorado numa arte.
6. **Contraste não é responsabilidade da tipografia**, mas tamanho e peso ajudam: `body` e `bodySmall` usam `textSecondary`, nunca `textMuted` em texto funcional.

---

## 2.1 Escala das ferramentas

As telas de ferramentas usam um degrau acima da escala geral, porque são densas: o usuário lê e digita em pé, muitas vezes com o teclado aberto. Ficam em `src/features/tools/typography.ts` (`toolType`).

| Token | Fonte | Tamanho | Altura | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `label` | Syne Mono | 16 | — | Rótulo de campo, chip e linha de resultado |
| `body` | Space Grotesk | 16 | 23 | Dica vazia, aviso e confirmação |
| `input` | mono Medium | 22 | — | Valor digitado no campo |
| `listTitle` | Syne Mono | 17 | — | Nome do produto |
| `section` | mono | 13 | — | Rótulo de seção |
| `formulaLabel` | mono | 14,5 | — | Título "Fórmula" |
| `formula` | mono | 14 | 20 | Fórmula aplicada |
| `action` | Space Grotesk SemiBold | 17 | — | Copiar, Compartilhar, Salvar |

Nenhum texto funcional dessas telas fica abaixo de **13 px**.

---

## 3. Onde já está aplicado

| Tela | Estado |
| :--- | :--- |
| Ajuda | **Aplicado** (títulos 15, descrição 13, ícones 22, seção 11) |
| Calculadora | **Aplicado** |
| Descontos | **Aplicado** (escala `toolType`) |
| Comparador | **Aplicado** (escala `toolType`) |
| Rachar Conta | **Aplicado** (escala `toolType`) |
| Parcelas | **Aplicado** (escala `toolType`) |
| Conversor | **Aplicado** (escala `toolType`) |
| Regra de 3 | **Aplicado** (escala `toolType`) |
| Gas | **Aplicado** (escala `toolType`) |
| Orçamento | **Aplicado** (escala `toolType`) |
| Margem | **Aplicado** (escala `toolType`) |
| Datas | **Aplicado** (escala `toolType`) |
| Áreas | **Aplicado** (escala `toolType`) |
| Histórico | Pendente (usa tamanhos inline) |
| Configurações e Doação | **Aplicado** (idioma, dados e link externo) |
| Home | Usa a escala de desenho, com os mesmos tamanhos-base |

**Próximo passo:** migrar as telas restantes para `type` e remover os `fontSize` inline.

---

## 4. Como usar

```tsx
import { type } from '@/theme/typography';

const styles = StyleSheet.create({
  title: { ...type.listTitle, color: colors.text },
  description: { ...type.bodySmall, color: colors.textSecondary },
});
```
