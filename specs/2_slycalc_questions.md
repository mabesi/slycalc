Gere as especificações do projeto, com requisitos, funcionalidades, estrutura recomendada e proposta de layouts (o app terá 5 temas de layout disponíveis para mudança pelo usuário). Cada layout deve ser totalmente diferente para atender gostos de usuários diferentes, desde um modelo mais sóbrio e um minimalista, até um inovador e os futuristas ultra-avançados.

Grill-me para dirimir eventuais dúvidas e conflitos que restarem no conceito.

# **Slycalc — Especificação geral do projeto**

Documento de concepção · Versão 0.1  
5 sistemas visuais

A proposta é transformar o conceito da Slycalc em uma especificação funcional e técnica que possa servir como referência para um agente de desenvolvimento de software.

Antes de fechar a especificação definitiva, vou conduzir uma etapa de *Product Discovery*, questionando as decisões que ainda podem gerar conflitos de produto, arquitetura ou experiência de utilização.

**Não vou assumir que todas as ideias anteriores estão definitivamente aprovadas.** Vou preservar as decisões consolidadas e identificar aquilo que precisa de sua aprovação.

## **1\. Visão e posicionamento do produto**

**Slycalc — Smart calculations. Simpler life.**

Uma calculadora inteligente para o cotidiano, que combina cálculos tradicionais com ferramentas especializadas para resolver situações práticas de maneira rápida, intuitiva e confiável.

A Slycalc não pretende ser:

* Uma calculadora científica profissional.  
* Uma plataforma de análise financeira.  
* Um aplicativo de controle financeiro completo.  
* Um chatbot ou assistente de inteligência artificial.  
* Um catálogo interminável de calculadoras pouco utilizadas.

Seu propósito é permitir que qualquer pessoa resolva questões numéricas cotidianas com o mínimo de esforço.

**Princípios fundamentais:**

1. Regra 80/20: priorizar as funcionalidades utilizadas pela maioria das pessoas.  
2. UX-first: experiência de utilização como principal diferencial competitivo.  
3. Precisão: resultados matemáticos determinísticos e confiáveis.  
4. Rapidez: operações frequentes acessíveis em poucos toques.  
5. Inteligência contextual: automatizações e sugestões sem necessidade de IA.  
6. Privacidade: processamento e armazenamento local.  
7. Independência: consultas externas opcionais, sem backend próprio.  
8. Personalização: cinco experiências visuais realmente distintas.

Esses princípios refletem a evolução do conceito original e suas decisões mais recentes.

slycalc\_concept.md

## **2\. Requisitos gerais**

| ID | Requisito | Prioridade |
| ----- | ----- | ----- |
| REQ-001 | Funcionamento sem backend próprio | Obrigatório |
| REQ-002 | Cálculos matemáticos locais | Obrigatório |
| REQ-003 | Histórico armazenado localmente | Obrigatório |
| REQ-004 | Cinco layouts selecionáveis | Obrigatório |
| REQ-005 | Interface adaptável aos diferentes layouts | Obrigatório |
| REQ-006 | Consultas opcionais a fontes públicas | Obrigatório |
| REQ-007 | Cache local dos dados externos | Obrigatório |
| REQ-008 | Histórico pesquisável e reutilizável | Obrigatório |
| REQ-009 | Resultados instantâneos durante a digitação | Obrigatório |
| REQ-010 | Personalização dos atalhos | Alta |
| REQ-011 | Exportação e importação de dados | Alta |
| REQ-012 | Acessibilidade e adaptação a diferentes telas | Alta |

### **Restrições arquiteturais**

* Não utilizar banco de dados remoto.  
* Não exigir cadastro ou autenticação.  
* Não depender de serviços pagos.  
* Não depender de IA externa.  
* Não exigir internet para cálculos essenciais.  
* Não incorporar chaves privadas de provedores nos aplicativos.  
* Não permitir que a indisponibilidade de uma API comprometa a calculadora.

Uma observação importante: fontes gratuitas nem sempre concedem autorização para redistribuição comercial dos dados. Cada integração deverá passar por validação de licença, limites e condições de uso.

## **3\. Organização funcional**

A proposta é trabalhar com seis grandes grupos de funcionalidades.

**Grupo A — Uso muito frequente**

P0

**Porcentagens e descontos**

Descontos, acréscimos, diferenças e economia.

**Comparador de preços**

Preço por kg, litro, unidade e melhor oferta.

**Divisão de valores**

Contas, despesas, gorjetas e rateios.

**Parcelamentos**

Parcelas, juros e comparação à vista.

**Conversores**

Moedas, medidas, peso, volume e temperatura.

**Calculadora tradicional**

Operações básicas e expressões contínuas.

**Grupo B — Uso recorrente**

P1

* Combustível e viagens.  
* Regra de três.  
* Orçamento simples.  
* Margem e lucro.  
* Datas e períodos.  
* Áreas e medidas.  
  **Grupo C — Uso ocasional**

Funcionalidades adicionais, acessíveis pelo catálogo, sem ocupar espaço privilegiado na Home.

* Juros compostos.  
* Atualização monetária.  
* Conversão cambial com cotações atuais.  
* Cálculos de salário e horas.  
* Ferramentas matemáticas complementares.

A divisão acima é a proposta inicial de escopo, não uma obrigação de implementar tudo simultaneamente.

## **4\. Navegação e hierarquia de telas**

Minha recomendação é manter quatro áreas principais, com configurações acessíveis pelo cabeçalho.

# **Slycalc**

Aplicativo

**Home**

Atalhos e cálculos rápidos

**Calcular**

Calculadora livre

**Ferramentas**

Catálogo e categorias

**Histórico**

Pesquisas e favoritos

**Configurações**

Preferências e aparência

### **4.1 Home**

A Home deverá privilegiar as tarefas mais frequentes.

Hierarquia recomendada:

1. Cabeçalho com identidade Slycalc, acesso às configurações e personalização.  
2. Área de cálculo rápido.  
3. Quatro ferramentas principais em destaque.  
4. Acesso às demais ferramentas.  
5. Últimos cálculos.  
6. Eventual seção opcional de indicadores externos.

Os indicadores financeiros não devem aparecer por padrão. A Home precisa continuar simples.

### **4.2 Calculadora**

* Teclado numérico.  
* Operações básicas.  
* Parênteses.  
* Expressões completas.  
* Resultado em tempo real.  
* Edição de expressões anteriores.  
* Backspace e limpar tudo.  
* Histórico da sessão.  
* Acesso às etapas do cálculo.

### **4.3 Ferramentas**

* Categorias objetivas.  
* Campo de pesquisa.  
* Favoritos.  
* Ferramentas mais utilizadas.  
* Descrições curtas.  
* Acesso direto à calculadora especializada.

Cada ferramenta terá uma estrutura própria de entrada e resultados, sem obrigar o usuário a conhecer fórmulas matemáticas.

### **4.4 Histórico**

* Pesquisa textual.  
* Filtros por categoria.  
* Exclusão individual e múltipla.  
* Favoritos.  
* Reutilização.  
* Edição de operações.  
* Agrupamento opcional por assunto.  
* Exportação.

## **5\. Estrutura padrão das ferramentas**

Cada calculadora especializada deverá obedecer a um padrão funcional:

## **Comparador de preços**

Exemplo ilustrativo de uma ferramenta especializada.

**Produto A**

Preço

**R\$ 12,90**

Quantidade

**500 g**

**Produto B**

Preço

**R\$ 21,90**

Quantidade

**1 kg**

Melhor custo-benefício

# **Produto B**

Preço por kg — A

**R\$ 25,80**

Preço por kg — B

**R\$ 21,90**

**Economia de 15,12% por kg.**

Copiar · Salvar · Compartilhar · Ver cálculo

Estrutura funcional:

1. Nome e descrição.  
2. Entradas mínimas necessárias.  
3. Preenchimento inteligente quando aplicável.  
4. Resultado principal.  
5. Comparações e informações complementares.  
6. Explicação do cálculo.  
7. Copiar, compartilhar e salvar.  
8. Reutilizar dados anteriores.

## **6\. Cinco sistemas de layout**

Esta é uma das partes mais importantes do projeto.

Não recomendo implementar cinco simples combinações de cores. Isso não justificaria o diferencial de personalização que você pretende oferecer.

Cada opção deve representar uma identidade visual completa, com linguagem própria, composição, tipografia, elementos gráficos, distribuição dos componentes, animações e comportamento visual.

PROPOSTA INICIAL DE DIREÇÕES VISUAIS

[Mobile UI Design Calculator Simplified](https://images.openai.com/static-rsc-4/iiuh7vFR2YUN281MIQ2j8KylslRtKEeZ9UcsJN_zJ5aVBePaFqdCt-kmMxYjPjmY5JnO8upgltgUCqo_btGUKex8UuY08IRC43MITFTZ3fipYkMSRpMyfhovHL0hPqi8Uv4TImfdNgK_DLc7uVx5xYegmQRIdYx1ez-rzhHvDiI?purpose=inline)

**01 — Classic / Executive**

Clássico e sóbrio

* Elegância e discrição.  
* Tons de marfim, grafite, azul-marinho e dourado discreto.  
* Tipografia refinada.  
* Cards estruturados e bem definidos.  
* Poucos efeitos e animações.

Público: pessoas que preferem uma ferramenta profissional, confiável e atemporal.

[Calculator App Light mode & Dark mode by Ambesh Karanjit on Dribbble](https://images.openai.com/static-rsc-4/1UT9QavQiPYKnScwcJIdlurdLidUQU2eXnsTz0nUPFu1jeyZGqEyvq-hTEZHdevxfgaxd5_7av5V8wU_dGlCgCm_S9-LZBdSkG9LlCVShzf0BRvf1YeBINYx9RUSIXgBUsTbEWumbKj1ITdNj5tu1xS4wU3Xo8zr_rnbuUELM_Y?purpose=inline)

**02 — Pure / Minimal**

Minimalista

* Branco, preto e cinzas.  
* Muito espaço negativo.  
* Números grandes e legíveis.  
* Poucos contornos e divisórias.  
* Interface extremamente direta.

Público: pessoas que valorizam simplicidade, velocidade e ausência de distrações.

[A modern calculator UI designed in Figma\! by Shreya Jaiswal on Dribbble](https://images.openai.com/static-rsc-4/u0kjHl3Ssj_OyPO1QvBVmtTVDQB5pqzD_yZ36giuw9_Xl4bon536k9RKdM-fZQ2qrIVKvffceW1_jciy9DWoboiVrPS-l7y5Bk_cRGD8yY1wXRiTOxCkx-dAwgIMN_hrQimEAmeACIQQ88ijAQOW78qOqKyvQZVAYKx3ZyrRORg?purpose=inline)

**03 — Playful / Modern**

Amigável e inovador

* Cores vivas e combinações dinâmicas.  
* Formas orgânicas.  
* Cards expressivos.  
* Ícones ilustrativos.  
* Microinterações e feedback visual.

Público: usuários que gostam de interfaces amigáveis, acolhedoras e estimulantes.

[SavePay \- Sua Conta Digital Completa](https://images.openai.com/static-rsc-4/iXcgvFghZ0zH6Xdec5tdypNQGVBpiV78J5Cf31989yzeHFEfh9kJk-pqJCfxIt1tzmK1nuiXU8FHsWODfxxMrPy-4XzVqKQ08__gzAuuzPwDBZQvDCYadu98cp7Gn0-nsrN5XM56jV3XzzMrIIihUwNn6y0NhONWukzy7K8MAPQ?purpose=inline)

**04 — Neo / Advanced**

Futurista inovador

* Glassmorphism e transparências.  
* Gradientes e iluminação ambiental.  
* Componentes flutuantes.  
* Gráficos integrados.  
* Transições sofisticadas.

Público: usuários que gostam de tecnologia e interfaces contemporâneas.

[Nano Banana prompt: Futuristic holographic command cent...](https://images.openai.com/static-rsc-4/9Cbfe7QGTjex4KmfyK-MF3rOq02RIzqyml-xycaGmGPD784_6uMQDkqG7aI_vmCk-e6qZbt9hM3LU6TApnVjEA3bJ4UXGI5HuYH_7WGegnC0HCo5aCwUN-1MLDDBpz-cpM0QzbzxYaorv8CE7f5Ac95C2wkNdTPjpCw16Xv1rFM?purpose=inline)

**05 — Xen / Beyond**

Futurista ultra-avançado

* Linguagem visual extraterrestre.  
* Geometrias não convencionais.  
* Elementos biofuturistas.  
* Materiais holográficos.  
* Iluminação energética.  
* Animações e elementos visuais não convencionais.

Público: entusiastas de tecnologia, inovação e experiências visuais extraordinárias.

As imagens são referências de direção artística, não layouts aprovados.

### **6.1 Regras comuns aos cinco layouts**

Apesar das diferenças visuais:

* Todas as funcionalidades deverão estar disponíveis em todos os temas.  
* A navegação principal deverá continuar reconhecível.  
* Os campos de entrada deverão manter comportamentos previsíveis.  
* Os resultados deverão possuir hierarquia e legibilidade equivalentes.  
* Nenhum tema poderá prejudicar a velocidade de utilização.  
* As preferências do usuário deverão persistir.  
* A troca de layout não poderá apagar dados ou histórico.

**Recomendação técnica:** criar um Design System com tokens semânticos e cinco implementações visuais. A lógica das ferramentas e o motor matemático serão compartilhados, enquanto os componentes de apresentação poderão variar de maneira significativa.

Isso evita desenvolver cinco aplicativos independentes.

## **7\. Arquitetura técnica recomendada**

A arquitetura deverá separar completamente a lógica de negócio, a interface e as integrações externas.

**Presentation Layer**

Cinco sistemas visuais · Navegação · Componentes

**Application Layer**

Ferramentas · Casos de uso · Histórico · Preferências

**Calculation Engine**

Expressões e fórmulas

**Local Storage**

Histórico e configurações

**Data Sources Manager**

APIs e provedores

**Utility Services**

Formatação e conversões

**External Open Data Providers**

BCB · IBGE · ANP · Frankfurter · Outros provedores aprovados

### **7.1 Módulos internos**

| Módulo | Responsabilidade |
| ----- | ----- |
| Calculator Engine | Operações matemáticas e expressões |
| Formula Engine | Fórmulas das ferramentas especializadas |
| Tool Registry | Registro e descoberta das ferramentas |
| History Manager | Histórico e reutilização |
| Favorites Manager | Favoritos e atalhos |
| Preferences Manager | Preferências e temas |
| Data Sources Manager | Consultas externas e fallback |
| Cache Manager | Armazenamento temporário de dados |
| Export Manager | Exportação e importação |
| Design System | Cinco identidades visuais |

### **7.2 Organização sugerida de diretórios**

Proponho uma arquitetura modular, evitando uma estrutura excessivamente complexa.

```
src/
├── app/
│   ├── navigation/
│   ├── providers/
│   └── screens/
│
├── core/
│   ├── calculator/
│   ├── formulas/
│   ├── formatting/
│   ├── validation/
│   └── types/
│
├── features/
│   ├── home/
│   ├── calculator/
│   ├── tools/
│   ├── history/
│   ├── favorites/
│   └── settings/
│
├── tools/
│   ├── percentage/
│   ├── price-comparison/
│   ├── bill-split/
│   ├── installments/
│   ├── converters/
│   ├── fuel/
│   ├── rule-of-three/
│   ├── budget/
│   ├── profit-margin/
│   ├── dates/
│   └── measurements/
│
├── data/
│   ├── sources/
│   ├── providers/
│   ├── cache/
│   └── repositories/
│
├── storage/
├── design-system/
│   ├── shared/
│   ├── themes/
│   │   ├── classic/
│   │   ├── pure/
│   │   ├── playful/
│   │   ├── neo/
│   │   └── xen/
│   └── components/
│
└── shared/
    ├── components/
    ├── hooks/
    └── utilities/
```

É uma estrutura inicial, que deverá ser refinada de acordo com a tecnologia escolhida.

## **8\. Motor matemático e confiabilidade**

Este é um dos componentes mais críticos do projeto.

Requisitos:

* Precedência correta dos operadores.  
* Suporte a parênteses.  
* Edição de expressões.  
* Tratamento de divisão por zero.  
* Tratamento de valores inválidos.  
* Precisão interna independente da apresentação.  
* Arredondamento configurável.  
* Formatação brasileira e internacional.  
* Testes de regressão.  
* Resultados determinísticos.

**Recomendação:** utilizar uma representação decimal adequada para operações financeiras, evitando erros típicos de ponto flutuante binário.

O motor deverá ser independente da interface e das ferramentas especializadas.

## **9\. Integrações externas e dados atualizados**

A Slycalc poderá consultar informações online sem possuir backend próprio.

| Categoria | Fonte candidata | Observação |
| ----- | ----- | ----- |
| Moedas | Frankfurter | Cotações de referência |
| Dólar | Banco Central | PTAX |
| Inflação | IBGE | IPCA e índices |
| Juros | BCB SGS | Selic e séries disponíveis |
| Combustíveis | ANP | Preços médios históricos |
| Criptomoedas | CoinMarketCap | Verificar condições comerciais |
| Ações | A definir | Exige validação de licenciamento |

### **Regras obrigatórias**

1. Consulta primária e fontes alternativas compatíveis.  
2. Timeout e tentativas limitadas.  
3. Cache local.  
4. Identificação da origem dos dados.  
5. Data e hora de referência.  
6. Identificação de dados desatualizados.  
7. Nenhuma informação antiga apresentada como atual.  
8. Nenhuma dependência obrigatória de uma fonte externa.

Um detalhe importante: o fato de uma API ser gratuita não significa necessariamente que permita uso comercial irrestrito. A aprovação de cada provedor deverá fazer parte dos critérios de integração.

## **10\. Requisitos não funcionais**

| Área | Requisito |
| ----- | ----- |
| Desempenho | Resposta imediata às operações comuns |
| Inicialização | Abertura rápida, sem carregamentos desnecessários |
| Offline | Todas as funções matemáticas essenciais disponíveis |
| Persistência | Nenhuma perda de estado ao alternar aplicativos |
| Privacidade | Nenhum envio de histórico para servidores |
| Segurança | Validação de entradas e proteção do armazenamento |
| Acessibilidade | Contraste, fontes ajustáveis e áreas de toque adequadas |
| Usabilidade | Poucas interações para tarefas frequentes |
| Manutenção | Módulos independentes e testes automatizados |
| Compatibilidade | Diferentes resoluções e dimensões de tela |

## **11\. Estratégia de testes**

O projeto deverá ter testes específicos para cada camada.

* **Unitários:** fórmulas, conversões, operações e arredondamentos.  
* **Integração:** histórico, armazenamento e provedores externos.  
* **Interface:** navegação, campos, teclado e componentes.  
* **Visuais:** consistência dos cinco layouts.  
* **Regressão:** impedir que alterações prejudiquem funções existentes.  
* **Resiliência:** indisponibilidade de APIs e ausência de internet.  
* **Usabilidade:** quantidade de toques, clareza e facilidade de descoberta.

Um critério particularmente importante: trocar de layout não poderá modificar o resultado, o estado ou o comportamento matemático de nenhuma ferramenta.

## **12\. Roadmap recomendado**

| Fase | Entrega |
| ----- | ----- |
| 0 | Decisões de produto e UX |
| 1 | Design System e cinco layouts |
| 2 | Arquitetura e motor matemático |
| 3 | Calculadora principal e histórico |
| 4 | Seis ferramentas P0 |
| 5 | Ferramentas P1 |
| 6 | Fontes externas e cache |
| 7 | Testes, acessibilidade e otimização |
| 8 | Preparação para publicação |

Minha recomendação é validar primeiro a experiência visual e os fluxos principais, antes de implementar dezenas de funcionalidades.

# **13\. Grill-me: decisões que precisamos fechar**

Agora começa a parte mais importante. Existem decisões que podem mudar significativamente o projeto.

Vou conduzir a entrevista **uma pergunta por vez**, com alternativas quando isso facilitar a decisão. Depois de cada resposta, atualizarei as especificações e apresentarei a próxima questão.

Não precisamos aceitar uma das alternativas se você tiver uma proposta diferente.

## **Pergunta 1 — Os cinco layouts serão realmente independentes?**

Você mencionou que deseja cinco layouts completamente diferentes, desde um modelo sóbrio até interfaces futuristas ultra-avançadas.

Precisamos definir o quanto essa diferença poderá afetar a organização visual e a disposição dos elementos.

## **Qual abordagem você prefere?**

**A — Mesma estrutura, cinco aparências**

Mais simples  
Todos os layouts possuem exatamente a mesma disposição de elementos, navegação e componentes. Mudam cores, fontes, bordas, efeitos e aparência.  
Exemplo: cinco versões visuais da mesma Home.  
[Daily UI \#04 \| Calculator計算機. 即便是簡單的計算機 也存在UX \| by Evena Chang \| Medium](https://images.openai.com/static-rsc-4/hLeluQ1__jE1IIX3duEjK8FfDjzVnOGrvzjLeDjrnLY-6KQZZ91d8tnHw6yNJ123HhAWClQMn20InRH-Sfrn7lodUuBBceiKIeKjvu3ijVzfA51y1eRwke5EHAjgDxFTP4tNeZBywXuS5Is9GFgxDkbJfQGxVNNEBf1SOnKPbaE?purpose=inline)  
[evenaproject.medium.com](https://evenaproject.medium.com/daily-ui-04-calculator%E8%A8%88%E7%AE%97%E6%A9%9F-7e3da3241a74?utm_source=chatgpt.com)

**B — Mesma estrutura funcional, composições diferentes**  
Cada layout pode reorganizar cards, teclados, resultados, atalhos e áreas da Home, mantendo a navegação e a funcionalidade equivalentes.

Exemplo: uma Home com cards tradicionais, outra minimalista, outra holográfica.  
[Glassmorphism Calculator App :: Behance](https://images.openai.com/static-rsc-4/Dxdjm-7z8Vxfr9eYV59isqze8i5TcuXBuZq-kFtVg-KjgoN66z84I391n_DaTUF3GFPD_mbGgwdmNvChoIEl3cjgnurUoGm_KKFFvTgVa3R_5KzXnujKevmgZSR6oKD9hMEsfFMbxSnImz7asb8UOP9mRwEBlOI5DCXJSO_mdH8?purpose=inline)  
[behance.net](https://www.behance.net/gallery/116776847/Glassmorphism-Calculator-App?utm_source=chatgpt.com)

**C — Cinco experiências completamente diferentes**  
Cada layout pode ter sua própria composição, navegação visual, distribuição de informações e interação, inclusive com diferentes maneiras de apresentar a calculadora.

Exemplo: cinco experiências de utilização que parecem produtos diferentes.  
[Mastering Your Math: The Ultimate Guide to the Calculator Widget for Android in 2025 \| widgetopia Blog](https://images.openai.com/static-rsc-4/0mQlRzxd5wOgybzyQXnTz18TygS9VzzyBFRIT-jUhpCEe94EPA9kxVb0VCZpLje88T4Cc2xqmYKPOU65g9m1UMAr4z1EQcH6ejMB_mGg7gG-Xf7IvYrlDEblXBwRU8wHFd5U5dHSzLYiSGI4158t-heIT-4_1MWyoGpGSxMBdVQ?purpose=inline)  
[widgetopia.io](https://widgetopia.io/blog/calculator-widget-for-android?utm_source=chatgpt.com)

**D — Outra proposta**

Opção selecionada: B

Confirmar resposta

**Minha recomendação inicial é B.** Ela permite que os cinco temas tenham identidades realmente distintas, sem multiplicar desnecessariamente o custo de desenvolvimento, manutenção e testes.

A decisão também determinará como construiremos o Design System e como os agentes de desenvolvimento deverão implementar os componentes.

Minha decisão para a pergunta 1 sobre os cinco layouts da Slycalc: B. Continue a entrevista e atualize as especificações.

## **Atualização da especificação — decisão 1**

Decisão confirmada: B

Os cinco layouts terão **a mesma estrutura funcional, mas composições visuais e organizacionais diferentes**. Portanto, não serão apenas cinco combinações de cores.

Isso significa que cada tema poderá reorganizar elementos como:

* Cards, atalhos e áreas da Home.  
* Disposição e apresentação dos campos de entrada.  
* Teclado e controles de cálculo.  
* Hierarquia visual dos resultados.  
* Forma de apresentar comparações, economia e explicações.

As funcionalidades e os fluxos essenciais continuarão equivalentes entre os temas. A navegação principal deverá permanecer reconhecível, e a troca de layout não poderá apagar ou reiniciar um cálculo em andamento.

**Consequência arquitetural:** a Slycalc deverá separar a lógica das ferramentas e dos cálculos da composição visual. Cada tema terá seus próprios componentes e regras de apresentação, compartilhando os mesmos serviços, dados e funcionalidades.

A especificação dos temas passa, portanto, de *cinco skins* para **cinco experiências visuais distintas sobre uma base funcional comum**.

## **Entrevista — Pergunta 2: plataforma de lançamento**

Precisamos definir onde a Slycalc será executada, pois isso afeta a arquitetura, a navegação, os componentes visuais e a implementação dos cinco layouts.

**Qual será a plataforma-alvo?**

1. **Android:** foco inicial em smartphones Android.  
2. **Android e iOS:** aplicativo mobile multiplataforma.  
3. **Web:** aplicação acessível pelo navegador, adaptada a desktop e mobile.  
4. **Mobile e Web:** Android, iOS e navegador, compartilhando a maior parte do código.  
5. **Desktop e Mobile:** incluir também Windows, Linux e/ou macOS.  
6. **Outra estratégia:** descreva.

Minha recomendação inicial é a opção **2**, caso o objetivo seja lançar um aplicativo mobile completo. A opção **4** faz sentido se a versão web for parte importante da distribuição desde o início.

Qual opção você escolhe?

React Native com Expo, lançamento inicial para Android e posterior para iOS

## **Atualização da especificação — decisão 2**

Decisão confirmada

**Stack e estratégia de lançamento:**

* **Framework:** React Native.  
* **Ambiente de desenvolvimento:** Expo.  
* **Primeira plataforma:** Android.  
* **Segunda plataforma:** iOS, em uma etapa posterior.  
* **Estratégia:** manter uma única base de código multiplataforma, evitando bifurcações desnecessárias entre Android e iOS.

### **Consequências para a arquitetura**

A especificação passa a considerar:

1. Interface mobile-first, com adaptação às convenções de cada sistema operacional.  
2. Cinco temas implementados como sistemas de composição visual, não apenas arquivos de cores.  
3. Persistência local para histórico, preferências, favoritos e configurações.  
4. Motor de cálculos independente dos componentes React Native.  
5. Abstração de armazenamento e recursos nativos para facilitar a futura migração para iOS.  
6. Testes prioritariamente em Android no MVP, com validação de compatibilidade iOS antes do segundo lançamento.

A estrutura recomendada deverá separar `features`, `calculation-engine`, `storage`, `navigation` e `design-system`, com os cinco temas isolados da lógica de negócio.

## **Entrevista — Pergunta 3: temas claros e escuros**

Agora precisamos definir como os cinco layouts funcionarão em relação à aparência clara e escura.

Minha recomendação é permitir que o usuário escolha tanto o **estilo visual** quanto o **modo de aparência**, sem limitar a identidade de cada tema.

**Como você prefere?**

1. **Tema fixo:** cada um dos cinco layouts tem sua própria paleta, sem alternância entre claro e escuro.  
2. **Claro e escuro em todos:** cada layout possui duas versões, preservando sua identidade visual nas duas.  
3. **Automático:** cada layout tem uma aparência própria, mas o aplicativo adapta cores conforme o sistema operacional ou horário.  
4. **Personalizável:** cinco layouts, cada um com claro, escuro e automático, além de ajustes manuais de cores.

**Minha recomendação: opção 2**, com uma configuração adicional para seguir o sistema operacional. Isso permite, por exemplo, usar o tema futurista Xen em uma versão clara ou escura, sem perder sua identidade.

Qual opção você escolhe?

2

## **Atualização da especificação — decisão 3**

Decisão confirmada

Os cinco layouts terão **duas variantes de aparência: clara e escura**.

Total: 5 identidades visuais × 2 modos de aparência \= 10 combinações.

| Layout | Versão clara | Versão escura |
| ----- | ----- | ----- |
| Classic / Executive | Marfim, grafite e azul-marinho | Grafite profundo e azul-marinho |
| Pure / Minimal | Branco, preto e cinzas | Preto e cinzas |
| Playful / Modern | Cores vivas e fundos claros | Cores vibrantes sobre fundos escuros |
| Neo / Advanced | Glassmorphism luminoso | Glassmorphism escuro e iluminação |
| Xen / Beyond | Materiais e cores alienígenas luminosas | Ambientes alienígenas profundos e holográficos |

**Requisitos adicionais:**

* A identidade visual de cada layout deve ser preservada nos dois modos.  
* Contraste, legibilidade e acessibilidade devem ser verificados separadamente.  
* A mudança de modo não pode alterar os dados ou interromper cálculos.  
* A preferência deve ser persistida localmente.

## **Entrevista — Pergunta 4: personalização da Home**

A Home terá quatro elementos fundamentais: cálculo rápido, atalhos, acesso às ferramentas e histórico recente.

Precisamos decidir quanto controle o usuário terá sobre sua organização.

1. **Home fixa:** mesma organização para todos, com apenas o layout visual escolhido.  
2. **Personalização manual:** usuário pode reorganizar atalhos, escolher ferramentas favoritas, ocultar seções e mudar a ordem dos elementos.  
3. **Personalização automática:** o aplicativo reorganiza a Home conforme frequência e padrões de utilização.  
4. **Híbrida:** personalização manual, com sugestões automáticas baseadas no uso. O usuário mantém o controle e pode aceitar ou rejeitar sugestões.

**Minha recomendação: opção 4\.** Combina a inteligência adaptativa proposta para a Slycalc com previsibilidade: o aplicativo sugere, mas não modifica a organização sem autorização.

Qual opção você escolhe?

4

## **Atualização da especificação — decisão 4**

Decisão confirmada: híbrida

A Home terá **personalização manual com sugestões inteligentes**, mantendo o usuário no controle.

### **Requisitos funcionais adicionados**

| ID | Requisito |
| ----- | ----- |
| HOME-001 | Permitir reorganizar atalhos e seções. |
| HOME-002 | Permitir adicionar e remover atalhos. |
| HOME-003 | Permitir escolher ferramentas favoritas. |
| HOME-004 | Permitir ocultar e reexibir seções. |
| HOME-005 | Registrar localmente a frequência de utilização das ferramentas. |
| HOME-006 | Sugerir atalhos com base no comportamento de uso. |
| HOME-007 | Solicitar autorização antes de aplicar sugestões automáticas. |
| HOME-008 | Permitir restaurar a organização padrão. |

**Diretriz importante:** as sugestões devem ser processadas localmente, sem depender de IA externa ou backend.

Exemplo: se o usuário utiliza frequentemente o comparador de preços, a Slycalc pode sugerir que ele seja colocado entre os primeiros atalhos. A decisão final continua sendo do usuário.

## **Entrevista — Pergunta 5: calculadora tradicional**

A calculadora tradicional será uma das áreas principais da navegação. Precisamos estabelecer seu nível de complexidade.

Qual deve ser sua capacidade?

1. **Básica:** soma, subtração, multiplicação, divisão, porcentagem, parênteses e operações sequenciais.  
2. **Básica aprimorada:** tudo da opção 1, mais raiz quadrada, potência, inverso, memória e histórico de operações.  
3. **Científica compacta:** tudo da opção 2, mais seno, cosseno, tangente, logaritmos, constantes matemáticas e notação científica.  
4. **Científica completa:** incluir funções avançadas, estatística, equações e outros recursos científicos.

**Minha recomendação: opção 2\.**

Ela oferece uma calculadora cotidiana bastante completa, sem transformar a Slycalc em uma calculadora científica e comprometer seu posicionamento. Recursos científicos poderão ser avaliados posteriormente como ferramentas secundárias.

Qual opção você escolhe?

2

## **Atualização da especificação — decisão 5**

Decisão confirmada: opção 2

A calculadora tradicional será **básica aprimorada**, oferecendo recursos cotidianos sem se tornar científica.

### **Funcionalidades aprovadas**

| Recurso | Descrição |
| ----- | ----- |
| Operações básicas | Soma, subtração, multiplicação e divisão |
| Porcentagem | Cálculos percentuais e operações com percentual |
| Parênteses | Expressões com prioridade matemática |
| Operações sequenciais | Continuidade de cálculos sem reiniciar |
| Raiz quadrada | Cálculo de raiz quadrada |
| Potência | Elevação de números a expoentes |
| Inverso | Recíproco de um número |
| Memória | MC, MR, M+ e M− |
| Histórico | Visualização e reutilização de operações |

### **Requisitos técnicos**

* Precisão numérica adequada, evitando erros comuns de ponto flutuante.  
* Tratamento de divisão por zero e expressões inválidas.  
* Separação entre valor interno e valor formatado para exibição.  
* Suporte a vírgula decimal conforme a localização.  
* Histórico persistente localmente.  
* Operações executadas instantaneamente e sem internet.

Recursos científicos avançados ficam fora do escopo inicial.

## **Entrevista — Pergunta 6: conversor de moedas**

O conversor de moedas é um caso importante porque a Slycalc foi concebida inicialmente com funcionamento totalmente offline e sem serviços externos.

Existem algumas possibilidades:

1. **Somente conversão manual:** usuário informa a taxa de câmbio. Funciona integralmente offline.  
2. **Cotações online:** consulta taxas atualizadas pela internet, sem funcionamento offline para moedas.  
3. **Online com cache:** consulta cotações quando há internet e utiliza a última cotação armazenada quando estiver offline.  
4. **Conversão manual \+ online com cache:** usuário pode consultar cotações automaticamente ou informar uma taxa manualmente. A última cotação fica armazenada localmente.

**Minha recomendação: opção 4\.**

Ela preserva a autonomia do aplicativo, permite conversões offline e oferece flexibilidade para quem precisa utilizar uma taxa específica, como uma cotação comercial negociada.

Qual opção você escolhe?

4

## **Atualização da especificação — decisão 6**

Decisão confirmada: opção 4

O conversor de moedas terá **consulta automática de cotações, cache local e entrada manual de taxas**.

### **Requisitos funcionais**

| ID | Requisito |
| ----- | ----- |
| FX-001 | Converter entre moedas disponíveis. |
| FX-002 | Consultar cotações online quando houver conexão. |
| FX-003 | Armazenar localmente a última cotação obtida. |
| FX-004 | Permitir conversões offline com a cotação armazenada. |
| FX-005 | Permitir informar manualmente uma taxa de câmbio. |
| FX-006 | Identificar a origem da taxa: automática ou manual. |
| FX-007 | Exibir a data e hora da última atualização conhecida. |
| FX-008 | Permitir atualizar as cotações manualmente. |
| FX-009 | Informar claramente quando a cotação utilizada estiver desatualizada. |

**Regra de confiabilidade:** nunca apresentar uma cotação armazenada como se fosse atual. A interface deve deixar explícita a idade e a origem dos dados.

A consulta online será opcional: nenhuma falha de conexão poderá comprometer as demais funcionalidades.

### **Ajuste importante no conceito original**

A decisão 6 introduz uma mudança em relação ao documento inicial, que estabelecia a Slycalc como 100% offline e sem integrações externas.

Para evitar contradições na arquitetura, precisamos atualizar formalmente esse princípio.

## **Entrevista — Pergunta 7: política de conectividade**

Qual será a regra geral de utilização da internet?

1. **Offline absoluto:** nenhuma funcionalidade consulta a internet. O conversor de moedas também utiliza apenas taxas manuais.  
2. **Offline-first com exceções:** todas as funcionalidades principais funcionam offline; somente ferramentas explicitamente dependentes de dados externos, como o conversor de moedas, podem acessar a internet.  
3. **Offline-first expansível:** além das exceções da opção 2, a arquitetura poderá incorporar futuramente outras fontes externas, como combustíveis, índices econômicos e cotações, sempre de maneira opcional.

**Minha recomendação: opção 3\.** Ela mantém a simplicidade e a autonomia da Slycalc, mas evita limitar sua evolução futura. A integração de cada nova fonte continuará dependendo de uma decisão explícita de produto.

Qual opção você escolhe?

3

## **Atualização da especificação — decisão 7**

Decisão confirmada: opção 3

A Slycalc adotará a arquitetura **Offline-First expansível**.

Isso significa que:

* O aplicativo deverá funcionar sem internet para todas as operações matemáticas e ferramentas que não dependam de dados externos.  
* Consultas online serão opcionais e ficarão restritas às ferramentas que realmente necessitem de informações atualizadas.  
* A arquitetura permitirá adicionar novos provedores de dados sem modificar o motor de cálculos.  
* Dados externos terão cache local, identificação de origem e data de atualização.  
* Falhas de conexão, indisponibilidade de APIs ou limites de consultas não poderão comprometer o restante do aplicativo.

### **Arquitetura de integração**

A especificação deverá incluir um módulo de provedores independentes:

`Data Sources → Provider Adapters → Cache → Features`

Cada ferramenta solicitará os dados por uma interface própria, sem depender diretamente de um fornecedor específico.

Possíveis expansões futuras, ainda não aprovadas como funcionalidades do MVP:

* Preços de combustíveis.  
* Índices econômicos.  
* Atualização monetária.  
* Cotações de ativos.  
* Outras fontes públicas de dados.

**Importante:** a possibilidade arquitetural de integração não significa que todas essas funcionalidades serão desenvolvidas. Cada uma deverá ser avaliada separadamente.

## **Entrevista — Pergunta 8: idiomas e localização**

Precisamos definir o idioma inicial e o nível de internacionalização da Slycalc.

Isso afeta textos, moedas, separadores decimais, formatos de datas, unidades de medida e apresentação de números.

Qual estratégia prefere?

1. **Somente português brasileiro:** interface em PT-BR, moeda padrão BRL e formatos brasileiros.  
2. **Português brasileiro \+ inglês:** dois idiomas desde o lançamento.  
3. **Multilíngue desde o início:** estrutura preparada para vários idiomas, lançando inicialmente em PT-BR e inglês.  
4. **Multilíngue com detecção automática:** utilizar o idioma e a região do dispositivo, permitindo alteração manual nas configurações.

**Minha recomendação: opção 3**, com arquitetura preparada para internacionalização, mas sem aumentar desnecessariamente o escopo inicial. A primeira versão pode ser integralmente em português brasileiro, enquanto a estrutura já permite adicionar traduções posteriormente.

Qual opção você escolhe?

3

## **Atualização da especificação — decisão 8**

Decisão confirmada: opção 3

A Slycalc terá arquitetura **multilíngue desde o início**, mas o lançamento inicial será em português brasileiro.

### **Requisitos de internacionalização**

* **Idioma inicial:** português brasileiro (PT-BR).  
* **Preparação para novos idiomas:** inglês e outros idiomas poderão ser adicionados sem alterar a lógica das ferramentas.  
* Textos da interface separados do código-fonte.  
* Formatação regional independente do idioma.  
* Suporte a diferentes separadores decimais e de milhar.  
* Moedas, datas, percentuais e unidades formatados conforme a região selecionada.  
* Preferência de idioma persistida localmente.  
* Traduções incompletas não poderão gerar textos técnicos ou identificadores internos na interface.

A arquitetura deverá distinguir três conceitos: idioma da interface, região/formatação e moeda preferencial. Eles não precisam ser necessariamente iguais.

## **Entrevista — Pergunta 9: armazenamento, backup e sincronização**

Até aqui, a especificação mantém o princípio de não utilizar backend próprio, cadastro ou banco de dados remoto. Entretanto, precisamos definir como o usuário poderá preservar seus dados ao trocar de celular ou reinstalar o aplicativo.

Considere que a Slycalc armazenará localmente histórico, favoritos, preferências, cálculos salvos e configurações dos cinco layouts.

**Qual estratégia deseja adotar?**

1. **Somente armazenamento local:** dados ficam exclusivamente no dispositivo. Não haverá backup ou exportação.  
2. **Armazenamento local \+ backup manual:** permitir exportar e importar os dados por arquivo, por exemplo, para transferência entre dispositivos.  
3. **Armazenamento local \+ backup do sistema:** utilizar os mecanismos de backup do Android e, futuramente, do iOS, além de oferecer exportação e importação manual.  
4. **Sincronização em nuvem opcional:** além das opções anteriores, permitir sincronização entre dispositivos usando uma conta ou serviço externo.

**Minha recomendação: opção 3\.** Preserva a filosofia sem backend próprio, oferece uma forma prática de recuperar os dados e evita obrigar o usuário a criar uma conta.

Qual opção você escolhe?

3

## **Atualização da especificação — decisão 9**

Decisão confirmada: opção 3

A Slycalc utilizará **armazenamento local com backup do sistema operacional e backup manual**.

### **Requisitos funcionais**

| ID | Requisito |
| ----- | ----- |
| DATA-001 | Armazenar dados do aplicativo localmente. |
| DATA-002 | Permitir exportar os dados para arquivo. |
| DATA-003 | Permitir importar um backup anteriormente exportado. |
| DATA-004 | Validar a integridade e a versão do arquivo antes da importação. |
| DATA-005 | Permitir restaurar dados sem exigir cadastro. |
| DATA-006 | Integrar-se aos mecanismos de backup disponíveis no Android e, posteriormente, no iOS. |
| DATA-007 | Permitir escolher quais categorias de dados serão incluídas no backup manual, se tecnicamente viável. |

### **Decisões arquiteturais**

* Não haverá conta obrigatória nem backend próprio.  
* O armazenamento será abstraído para facilitar a implementação nas duas plataformas.  
* O formato de backup deverá ter versão e permitir futuras migrações.  
* A importação deverá proteger os dados existentes contra sobrescrita acidental.  
* A sincronização automática entre dispositivos não fará parte do escopo aprovado.

**Observação técnica:** o backup do sistema operacional não equivale a uma garantia de recuperação em qualquer situação. A exportação manual será o mecanismo de portabilidade sob controle do usuário.

## **Entrevista — Pergunta 10: monetização**

Precisamos definir a estratégia comercial desde cedo, porque ela influencia a arquitetura, a experiência de uso, os recursos gratuitos e os cinco layouts.

Uma das reclamações recorrentes identificadas na pesquisa de concorrentes foi a publicidade excessiva, especialmente quando interrompe cálculos ou ocupa áreas importantes da interface. A Slycalc deve evitar repetir esse problema.

Qual modelo você prefere?

1. **Totalmente gratuita e sem anúncios:** sem monetização direta.  
2. **Gratuita com anúncios discretos:** publicidade em áreas secundárias, nunca durante cálculos.  
3. **Freemium:** versão gratuita com recursos essenciais e versão Premium com funcionalidades adicionais, sem anúncios.  
4. **Compra única:** pagamento para desbloquear o aplicativo completo, sem assinatura ou anúncios.  
5. **Híbrida:** versão gratuita com anúncios discretos, opção Premium por assinatura ou compra única e recursos adicionais exclusivos.

**Minha recomendação inicial: opção 5**, desde que a versão gratuita continue realmente útil e os anúncios nunca interrompam operações. Isso permite testar diferentes estratégias comerciais sem comprometer a proposta central do produto.

Qual opção você escolhe?

