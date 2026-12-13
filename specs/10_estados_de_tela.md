# Estados de tela

> **Protótipos:** os arquivos HTML/PNG de `specs/prototype/` foram removidos do repositório em D55; as referências abaixo são históricas.


**Status:** exploração visual, aprovada como direção. O texto é a referência de microcopy.
**Protótipo:** `prototype/estados.html` (`?t=xen` ou `?t=modern`).
**Imagens:** `estados_xen.png` · `estados_modern.png` · `estado_*.png` (9 telas no tema Xen).

---

## 1. Princípios de escrita

1. Diga **o que aconteceu** e **o que fazer**, em uma frase cada.
2. Nunca use "Ops", "Erro 500", "Algo deu errado" ou emoji.
3. Nunca culpe o usuário: "informe a quantidade", não "você esqueceu".
4. Sempre ofereça uma saída: abrir a calculadora, limpar, tentar de novo, inserir manualmente.
5. Estado vazio não é erro — o tom é neutro e convidativo.
6. Nenhum estado bloqueia o app. Se a rede falhou, o resto continua funcionando.
7. Cor nunca é o único sinal: todo estado tem ícone e texto.
8. Estados são lidos por leitor de tela (`accessibilityLiveRegion` para o resultado do cálculo).

---

## 2. Os nove estados

| # | Estado | Quando aparece | Visual | Microcopy | Ação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Histórico vazio** | Nenhum cálculo salvo | Ícone de relógio em disco, centralizado | "Nenhum cálculo ainda" · "Tudo que você calcular aparece aqui automaticamente, com a ferramenta que gerou o resultado." | Abrir calculadora / importar backup |
| 2 | **Busca sem resultado** | Filtro ou termo sem correspondência | Ícone de lupa com subtração | "Nada encontrado para “aluguel”" · "Tente outro termo, um valor ou remova os filtros de categoria." | Limpar busca |
| 3 | **Erro de cálculo** | Divisão por zero, expressão malformada, parênteses abertos | Visor com borda vermelha, resultado "—" e linha de erro | "Não é possível dividir por zero" | Limpar / Corrigir |
| 4 | **Campos incompletos** | Falta um dado para o resultado | Cartão âmbar compacto, alinhado à esquerda | "Falta um dado para comparar" · "Informe a quantidade do produto B. O preço por kg aparece assim que os dois lados estiverem completos." | — (foco no campo) |
| 5 | **Carregando** | Consulta de cotação em andamento | Cartão com três barras de esqueleto e rótulo "Buscando cotação" | — | Cancelar |
| 6 | **Offline com cache** | Sem rede, mas há última cotação válida | Faixa âmbar no topo com ícone de wifi cortado | "Sem conexão" · "Usando a cotação de 12/12 às 09:41" | Tentar / inserir taxa manual |
| 7 | **Offline sem cache** | Sem rede e sem valor salvo | Faixa vermelha no topo + cartão de estado | "Sem conexão e sem cotação salva" · "Conecte-se para buscar a cotação ou informe a taxa manualmente. As demais ferramentas continuam funcionando." | Inserir taxa manual |
| 8 | **Backup concluído** | Exportação ou importação bem-sucedida | Cartão verde com check | "Backup exportado" · "slycalc-backup-2026-12-11.json · 248 KB" | Compartilhar |
| 9 | **Backup inválido** | Arquivo corrompido ou de versão mais nova | Cartão vermelho com triângulo | "Arquivo incompatível" · "Este backup é de uma versão mais nova do Slycalc (schema 3). Atualize o app para importar." | Escolher outro arquivo / Cancelar |

---

## 3. Regras por tipo

| Tipo | Cor | Ícone | Bloqueia? |
| :--- | :--- | :--- | :--- |
| Vazio | Âmbar suave | Relógio, lupa, pasta | Não |
| Incompleto | Âmbar | Círculo com "i" | Não |
| Erro de cálculo | Vermelho | Círculo com exclamação | Não — o estado anterior é preservado |
| Offline | Âmbar (cache) / vermelho (sem cache) | Wifi cortado | Não |
| Sucesso | Verde | Check | Não |
| Falha de arquivo | Vermelho | Triângulo | Não |

---

## 4. Detalhes de implementação

- **Erro de cálculo**: nunca limpar a expressão automaticamente. O usuário corrige o trecho.
- **Offline**: a faixa aparece no topo do conteúdo, não como modal. Some quando a conexão volta ou quando o usuário insere a taxa manual.
- **Cache**: sempre exibir fonte e data; nunca apresentar valor antigo como atual.
- **Esqueleto**: manter a altura final do cartão para não deslocar o layout quando o dado chega.
- **Backup**: mostrar nome e tamanho do arquivo; confirmar antes de substituir dados.
- **Acessibilidade**: cada faixa e cartão de estado tem `accessibilityRole="alert"` quando é erro, e o foco vai para a ação principal.

---

## 5. O que ainda não está coberto

- Onboarding e primeira execução.
- Permissões negadas (armazenamento, notificações).
- Falha ao salvar no armazenamento local (disco cheio).
- Erro de exportação (sem espaço, sem app para compartilhar).
- Estados de tema (carregando fontes).
