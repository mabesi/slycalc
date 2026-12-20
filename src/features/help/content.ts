import type { IconName } from '@/features/home/icons';
import type { Locale } from '@/i18n';

export interface HelpContent {
  intro: string;
  steps: string[];
  example?: string;
  formula?: string;
  tip?: string;
}

export interface HelpTopic {
  id: string;
  group: 'tools' | 'general';
  icon: IconName;
  titleKey: string;
  content: Record<Locale, HelpContent>;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'calculadora',
    group: 'general',
    icon: 'help',
    titleKey: 'calculator.title',
    content: {
      pt: {
        intro:
          'Use o visor para escrever a conta; o resultado é atualizado enquanto você digita.',
        steps: [
          'Toque nas teclas para montar a expressão.',
          'Use ( ) para mudar a ordem das operações.',
          'Toque em = para guardar no histórico. C limpa tudo e ⌫ apaga um caractere.',
          'Toque no visor da Home para abrir a calculadora com a conta atual.',
        ],
        example: '2 + 3 × 4 = 14. Com parênteses, (2 + 3) × 4 = 20.',
        formula: '× e ÷ são resolvidos antes de + e −. O % usa a base à esquerda.',
        tip: 'Toque em Ver etapas para acompanhar a ordem do cálculo.',
      },
      en: {
        intro: 'Use the display to type the expression; the result updates as you type.',
        steps: [
          'Tap the keys to build the expression.',
          'Use ( ) to change the order of operations.',
          'Tap = to save it to history. C clears everything and ⌫ deletes one character.',
          'Tap the Home display to open the calculator with the current expression.',
        ],
        example: '2 + 3 × 4 = 14. With parentheses, (2 + 3) × 4 = 20.',
        formula: '× and ÷ come before + and −. % uses the value on its left.',
        tip: 'Tap View steps to follow the calculation order.',
      },
      es: {
        intro:
          'Usa la pantalla para escribir la cuenta; el resultado se actualiza mientras escribes.',
        steps: [
          'Toca las teclas para armar la expresión.',
          'Usa ( ) para cambiar el orden de las operaciones.',
          'Toca = para guardar en el historial. C limpia todo y ⌫ borra un carácter.',
          'Toca la pantalla de Inicio para abrir la calculadora con la cuenta actual.',
        ],
        example: '2 + 3 × 4 = 14. Con paréntesis, (2 + 3) × 4 = 20.',
        formula: '× y ÷ se resuelven antes de + y −. El % usa la base a la izquierda.',
        tip: 'Toca Ver pasos para seguir el orden del cálculo.',
      },
    },
  },
  {
    id: 'descontos',
    group: 'tools',
    icon: 'descontos',
    titleKey: 'tool.descontos',
    content: {
      pt: {
        intro:
          'Calcula desconto, acréscimo, variação, X% de Y e descontos sucessivos.',
        steps: [
          'Escolha o modo.',
          'Informe o valor e o percentual; na variação, informe os dois valores.',
          'Leia o resultado e a economia. Toque em Salvar para guardar.',
        ],
        example: '230 com 15% de desconto = 195,50 e economia de 34,50.',
        formula: 'final = base × (1 − p/100); sucessivos = 1 − (1−p1)(1−p2).',
        tip: 'Desconto acima de 100% é bloqueado com aviso.',
      },
      en: {
        intro: 'Calculates discount, increase, change, X% of Y and successive discounts.',
        steps: [
          'Choose the mode.',
          'Enter the value and percentage; for change, enter both values.',
          'Read the result and the savings. Tap Save to keep it.',
        ],
        example: '230 with a 15% discount = 195.50 and 34.50 saved.',
        formula: 'final = base × (1 − p/100); successive = 1 − (1−p1)(1−p2).',
        tip: 'Discounts above 100% are blocked with a warning.',
      },
      es: {
        intro:
          'Calcula descuento, aumento, variación, X% de Y y descuentos sucesivos.',
        steps: [
          'Elige el modo.',
          'Indica el valor y el porcentaje; en variación, indica los dos valores.',
          'Lee el resultado y el ahorro. Toca Guardar para conservarlo.',
        ],
        example: '230 con 15% de descuento = 195,50 y ahorro de 34,50.',
        formula: 'final = base × (1 − p/100); sucesivos = 1 − (1−p1)(1−p2).',
        tip: 'Los descuentos superiores a 100% se bloquean con aviso.',
      },
    },
  },
  {
    id: 'comparador',
    group: 'tools',
    icon: 'comparador',
    titleKey: 'tool.comparador',
    content: {
      pt: {
        intro: 'Compara preços por kg, L, un, m ou m² e mostra o melhor custo-benefício.',
        steps: [
          'Informe preço e quantidade de cada produto.',
          'Escolha a unidade. Use + para incluir um terceiro produto.',
          'Veja o vencedor, a economia e a diferença por unidade.',
        ],
        example: '12,90 por 500 g = 25,80/kg. 21,90 por 1 kg = 21,90/kg. Economia de 15,12%.',
        formula: 'custo unitário = preço ÷ quantidade; economia = (maior − menor) ÷ maior × 100.',
        tip: 'Unidades de famílias diferentes, como kg e L, não podem ser comparadas.',
      },
      en: {
        intro: 'Compares prices per kg, L, unit, m or m² and shows the best value.',
        steps: [
          'Enter the price and quantity of each product.',
          'Choose the unit. Use + to add a third product.',
          'See the winner, the savings and the difference per unit.',
        ],
        example: '12.90 for 500 g = 25.80/kg. 21.90 for 1 kg = 21.90/kg. Savings of 15.12%.',
        formula: 'unit cost = price ÷ quantity; savings = (higher − lower) ÷ higher × 100.',
        tip: 'Units from different families, such as kg and L, cannot be compared.',
      },
      es: {
        intro:
          'Compara precios por kg, L, unidad, m o m² y muestra la mejor relación costo-beneficio.',
        steps: [
          'Indica el precio y la cantidad de cada producto.',
          'Elige la unidad. Usa + para añadir un tercer producto.',
          'Mira el ganador, el ahorro y la diferencia por unidad.',
        ],
        example: '12,90 por 500 g = 25,80/kg. 21,90 por 1 kg = 21,90/kg. Ahorro de 15,12%.',
        formula: 'costo unitario = precio ÷ cantidad; ahorro = (mayor − menor) ÷ mayor × 100.',
        tip: 'Unidades de familias distintas, como kg y L, no se pueden comparar.',
      },
    },
  },
  {
    id: 'divisao',
    group: 'tools',
    icon: 'cupom',
    titleKey: 'tool.divisao',
    content: {
      pt: {
        intro: 'Divide uma conta com entradas, couvert, partes diferentes e gorjeta.',
        steps: [
          'Preencha estabelecimento, data e número de pessoas.',
          'Some entradas, couvert e outros valores. Eles não pagam gorjeta.',
          'Informe o total do consumo e a gorjeta.',
          'Se alguém paga uma parte diferente, adicione o valor final. O restante é dividido entre os demais.',
        ],
        example: 'Consumo 300 + extras 35, gorjeta 10% = 365. Parte 100 e 3 pessoas = 88,34 + 88,33 + 88,33.',
        formula: 'gorjeta = consumo × p/100; total = consumo + extras + gorjeta; restante = total − partes.',
        tip: 'A parte diferente é um valor final, já com a gorjeta embutida.',
      },
      en: {
        intro: 'Splits a bill with starters, cover charge, different shares and tip.',
        steps: [
          'Fill in the place, date and number of people.',
          'Add starters, cover and other amounts. They do not get a tip.',
          'Enter the consumption total and the tip.',
          'If someone pays a different share, add the final amount. The rest is split among the others.',
        ],
        example: '300 consumption + 35 extras, 10% tip = 365. A 100 share and 3 people = 88.34 + 88.33 + 88.33.',
        formula: 'tip = consumption × p/100; total = consumption + extras + tip; remainder = total − shares.',
        tip: 'A different share is a final amount, already including the tip.',
      },
      es: {
        intro: 'Divide una cuenta con entradas, couvert, partes distintas y propina.',
        steps: [
          'Completa establecimiento, fecha y número de personas.',
          'Suma entradas, couvert y otros valores. No llevan propina.',
          'Indica el total del consumo y la propina.',
          'Si alguien paga una parte distinta, añade el valor final. El resto se divide entre los demás.',
        ],
        example: 'Consumo 300 + extras 35, propina 10% = 365. Parte 100 y 3 personas = 88,34 + 88,33 + 88,33.',
        formula: 'propina = consumo × p/100; total = consumo + extras + propina; restante = total − partes.',
        tip: 'La parte distinta es un valor final, con la propina ya incluida.',
      },
    },
  },
  {
    id: 'parcelas',
    group: 'tools',
    icon: 'parcelas',
    titleKey: 'tool.parcelas',
    content: {
      pt: {
        intro: 'Calcula parcelas sem juros ou pela Tabela Price.',
        steps: [
          'Escolha Sem juros ou Com juros.',
          'Informe o total e o número de parcelas.',
          'No modo com juros, informe a taxa mensal.',
          'Veja a parcela, o total e os juros. Use Ver tabela para o mês a mês.',
        ],
        example: '2300 em 8x sem juros = 287,50. 1200 a 2% a.m. em 6x = 214,23.',
        formula: 'PMT = PV × i ÷ (1 − (1+i)^−n).',
        tip: 'Taxa zero volta ao cálculo sem juros.',
      },
      en: {
        intro: 'Calculates installments with no interest or with the Price table.',
        steps: [
          'Choose No interest or With interest.',
          'Enter the total and the number of installments.',
          'With interest, enter the monthly rate.',
          'See the installment, total and interest. Use View table for month by month.',
        ],
        example: '2300 in 8x with no interest = 287.50. 1200 at 2% per month in 6x = 214.23.',
        formula: 'PMT = PV × i ÷ (1 − (1+i)^−n).',
        tip: 'A zero rate falls back to the no-interest calculation.',
      },
      es: {
        intro: 'Calcula cuotas sin intereses o con la tabla Price.',
        steps: [
          'Elige Sin intereses o Con intereses.',
          'Indica el total y el número de cuotas.',
          'Con intereses, indica la tasa mensual.',
          'Mira la cuota, el total y los intereses. Usa Ver tabla para el mes a mes.',
        ],
        example: '2300 en 8x sin intereses = 287,50. 1200 al 2% mensual en 6x = 214,23.',
        formula: 'PMT = PV × i ÷ (1 − (1+i)^−n).',
        tip: 'Una tasa cero vuelve al cálculo sin intereses.',
      },
    },
  },
  {
    id: 'conversores',
    group: 'tools',
    icon: 'conversores',
    titleKey: 'tool.conversores',
    content: {
      pt: {
        intro: 'Converte unidades de medida e moedas.',
        steps: [
          'Escolha a categoria.',
          'Digite o valor e escolha as unidades de origem e destino.',
          'Use Inverter para trocar as unidades.',
          'Em moedas, busque a cotação ou digite a taxa manual.',
        ],
        example: '1 in = 2,54 cm. 0 °C = 32 °F. 100 BRL a 0,173694 = 17,37 USD.',
        formula: 'resultado = valor × fator(origem) ÷ fator(destino); moedas = valor × taxa.',
        tip: 'A cotação mostra origem e data. Offline, use o cache ou a taxa manual.',
      },
      en: {
        intro: 'Converts measurement units and currencies.',
        steps: [
          'Choose the category.',
          'Enter the value and choose the source and target units.',
          'Use Swap to exchange the units.',
          'For currencies, fetch a quote or type the manual rate.',
        ],
        example: '1 in = 2.54 cm. 0 °C = 32 °F. 100 BRL at 0.173694 = 17.37 USD.',
        formula: 'result = value × factor(from) ÷ factor(to); currencies = value × rate.',
        tip: 'A quote shows source and date. Offline, use the cache or the manual rate.',
      },
      es: {
        intro: 'Convierte unidades de medida y monedas.',
        steps: [
          'Elige la categoría.',
          'Escribe el valor y elige las unidades de origen y destino.',
          'Usa Invertir para cambiar las unidades.',
          'En monedas, busca la cotización o escribe la tasa manual.',
        ],
        example: '1 in = 2,54 cm. 0 °C = 32 °F. 100 BRL a 0,173694 = 17,37 USD.',
        formula: 'resultado = valor × factor(origen) ÷ factor(destino); monedas = valor × tasa.',
        tip: 'La cotización muestra origen y fecha. Sin conexión, usa el caché o la tasa manual.',
      },
    },
  },
  {
    id: 'combustivel',
    group: 'tools',
    icon: 'combustivel',
    titleKey: 'tool.combustivel',
    content: {
      pt: {
        intro: 'Calcula o custo da viagem por tipo de combustível, inclusive flex.',
        steps: [
          'Escolha gasolina, álcool, diesel ou flex.',
          'Informe distância, consumo e preço do combustível.',
          'No flex, defina a proporção de gasolina; o restante é álcool.',
          'Ajuste ida e volta, pedágio e número de pessoas.',
        ],
        example: '300 km, 10 km/L, R$ 6/L = 30 L e R$ 180. Flex 60/40 a 6 e 4 = R$ 5,20/L e R$ 156.',
        formula: 'litros = distância ÷ consumo; custo = litros × preço + pedágio.',
        tip: 'A comparação etanol × gasolina aparece apenas no flex.',
      },
      en: {
        intro: 'Calculates trip cost by fuel type, including flex.',
        steps: [
          'Choose gasoline, ethanol, diesel or flex.',
          'Enter the distance, consumption and fuel price.',
          'For flex, set the gasoline share; the rest is ethanol.',
          'Adjust round trip, toll and number of people.',
        ],
        example: '300 km, 10 km/L, R$ 6/L = 30 L and R$ 180. Flex 60/40 at 6 and 4 = R$ 5.20/L and R$ 156.',
        formula: 'liters = distance ÷ consumption; cost = liters × price + toll.',
        tip: 'The ethanol vs gasoline comparison only appears for flex.',
      },
      es: {
        intro: 'Calcula el costo del viaje por tipo de combustible, incluido flex.',
        steps: [
          'Elige gasolina, etanol, diésel o flex.',
          'Indica distancia, consumo y precio del combustible.',
          'En flex, define la proporción de gasolina; el resto es etanol.',
          'Ajusta ida y vuelta, peaje y número de personas.',
        ],
        example: '300 km, 10 km/L, R$ 6/L = 30 L y R$ 180. Flex 60/40 a 6 y 4 = R$ 5,20/L y R$ 156.',
        formula: 'litros = distancia ÷ consumo; costo = litros × precio + peaje.',
        tip: 'La comparación etanol vs gasolina solo aparece en flex.',
      },
    },
  },
  {
    id: 'regra3',
    group: 'tools',
    icon: 'regra3',
    titleKey: 'tool.regra3',
    content: {
      pt: {
        intro: 'Resolve proporções diretas e inversas no mesmo formato do papel.',
        steps: [
          'Escolha Direta ou Inversa.',
          'Preencha A e B na primeira linha e C na segunda.',
          'X aparece no quarto campo, do lado direito.',
        ],
        example: '2 → 5 e 4 → X. Na direta, X = 10. Na inversa, X = 2,5.',
        formula: 'direta: X = B × C ÷ A; inversa: X = A × B ÷ C.',
        tip: 'A e C não podem ser zero.',
      },
      en: {
        intro: 'Solves direct and inverse proportions in the same layout as paper.',
        steps: [
          'Choose Direct or Inverse.',
          'Fill A and B in the first row and C in the second.',
          'X appears in the fourth field, on the right.',
        ],
        example: '2 → 5 and 4 → X. Direct gives X = 10. Inverse gives X = 2.5.',
        formula: 'direct: X = B × C ÷ A; inverse: X = A × B ÷ C.',
        tip: 'A and C cannot be zero.',
      },
      es: {
        intro: 'Resuelve proporciones directas e inversas con el mismo formato del papel.',
        steps: [
          'Elige Directa o Inversa.',
          'Completa A y B en la primera fila y C en la segunda.',
          'X aparece en el cuarto campo, a la derecha.',
        ],
        example: '2 → 5 y 4 → X. En directa, X = 10. En inversa, X = 2,5.',
        formula: 'directa: X = B × C ÷ A; inversa: X = A × B ÷ C.',
        tip: 'A y C no pueden ser cero.',
      },
    },
  },
  {
    id: 'orcamento',
    group: 'tools',
    icon: 'orcamento',
    titleKey: 'tool.orcamento',
    content: {
      pt: {
        intro: 'Organiza as receitas e despesas do mês.',
        steps: [
          'Adicione as receitas, como salário, aluguel e dividendos.',
          'Adicione as despesas com valor e categoria.',
          'Informe o teto mensal, se quiser acompanhar o comprometimento.',
          'Veja o saldo, a maior categoria e quanto pode guardar.',
        ],
        example: 'Receitas 4500, despesas 1929 e teto 3500 = saldo 2571 e 55,11% do teto.',
        formula: 'saldo = receitas − despesas; comprometimento = despesas ÷ teto × 100.',
        tip: 'Cada linha é descrição → valor; a lista aceita várias receitas e despesas.',
      },
      en: {
        intro: 'Organizes the month’s income and expenses.',
        steps: [
          'Add incomes such as salary, rent and dividends.',
          'Add expenses with an amount and category.',
          'Enter a monthly cap if you want to track usage.',
          'See the balance, the biggest category and how much you can save.',
        ],
        example: 'Income 4500, expenses 1929 and cap 3500 = balance 2571 and 55.11% of the cap.',
        formula: 'balance = income − expenses; cap used = expenses ÷ cap × 100.',
        tip: 'Each row is description → amount; the list accepts several incomes and expenses.',
      },
      es: {
        intro: 'Organiza los ingresos y gastos del mes.',
        steps: [
          'Añade ingresos como salario, alquiler y dividendos.',
          'Añade gastos con valor y categoría.',
          'Indica el tope mensual si quieres seguir el uso.',
          'Mira el saldo, la mayor categoría y cuánto puedes ahorrar.',
        ],
        example: 'Ingresos 4500, gastos 1929 y tope 3500 = saldo 2571 y 55,11% del tope.',
        formula: 'saldo = ingresos − gastos; uso del tope = gastos ÷ tope × 100.',
        tip: 'Cada fila es descripción → valor; la lista acepta varios ingresos y gastos.',
      },
    },
  },
  {
    id: 'margem',
    group: 'tools',
    icon: 'margem',
    titleKey: 'tool.margem',
    content: {
      pt: {
        intro: 'Calcula lucro, margem e markup a partir de custo e preço.',
        steps: [
          'Escolha Custo e preço, Custo e margem ou Preço e margem.',
          'Informe os dois valores pedidos.',
          'Veja lucro, margem e markup.',
        ],
        example: 'Custo 100 e preço 150 = lucro 50, margem 33,33% e markup 50%.',
        formula: 'lucro = preço − custo; margem = lucro ÷ preço × 100; markup = lucro ÷ custo × 100.',
        tip: 'Preço zero deixa a margem indefinida; custo zero, o markup.',
      },
      en: {
        intro: 'Calculates profit, margin and markup from cost and price.',
        steps: [
          'Choose Cost and price, Cost and margin, or Price and margin.',
          'Enter the two requested values.',
          'See profit, margin and markup.',
        ],
        example: 'Cost 100 and price 150 = profit 50, margin 33.33% and markup 50%.',
        formula: 'profit = price − cost; margin = profit ÷ price × 100; markup = profit ÷ cost × 100.',
        tip: 'A zero price leaves margin undefined; a zero cost leaves markup undefined.',
      },
      es: {
        intro: 'Calcula lucro, margen y markup a partir de costo y precio.',
        steps: [
          'Elige Costo y precio, Costo y margen, o Precio y margen.',
          'Indica los dos valores pedidos.',
          'Mira lucro, margen y markup.',
        ],
        example: 'Costo 100 y precio 150 = lucro 50, margen 33,33% y markup 50%.',
        formula: 'lucro = precio − costo; margen = lucro ÷ precio × 100; markup = lucro ÷ costo × 100.',
        tip: 'Precio cero deja el margen indefinido; costo cero, el markup.',
      },
    },
  },
  {
    id: 'datas',
    group: 'tools',
    icon: 'datas',
    titleKey: 'tool.datas',
    content: {
      pt: {
        intro: 'Calcula diferenças entre datas, soma ou subtrai períodos e calcula idade.',
        steps: [
          'Escolha Diferença, Somar ou Idade.',
          'Digite as datas no formato do idioma.',
          'No modo Somar, informe a quantidade e a unidade.',
          'Na Idade, deixe a referência vazia para usar hoje.',
        ],
        example: '01/01/2026 → 31/01/2026 = 30 dias. 31/01 + 1 mês = 28/02/2026.',
        formula: 'diferença = data final − data inicial; nova data = data ± quantidade × unidade.',
        tip: 'Meses são ajustados para o último dia quando necessário.',
      },
      en: {
        intro: 'Calculates date differences, adds or subtracts periods and calculates age.',
        steps: [
          'Choose Difference, Add or Age.',
          'Type the dates in the language format.',
          'In Add mode, enter the amount and unit.',
          'For Age, leave the reference empty to use today.',
        ],
        example: '01/01/2026 → 31/01/2026 = 30 days. 31/01 + 1 month = 28/02/2026.',
        formula: 'difference = end date − start date; new date = date ± amount × unit.',
        tip: 'Months are adjusted to the last day when needed.',
      },
      es: {
        intro: 'Calcula diferencias entre fechas, suma o resta períodos y calcula la edad.',
        steps: [
          'Elige Diferencia, Sumar o Edad.',
          'Escribe las fechas en el formato del idioma.',
          'En Sumar, indica la cantidad y la unidad.',
          'En Edad, deja la referencia vacía para usar hoy.',
        ],
        example: '01/01/2026 → 31/01/2026 = 30 días. 31/01 + 1 mes = 28/02/2026.',
        formula: 'diferencia = fecha final − fecha inicial; nueva fecha = fecha ± cantidad × unidad.',
        tip: 'Los meses se ajustan al último día cuando es necesario.',
      },
    },
  },
  {
    id: 'areas',
    group: 'tools',
    icon: 'areas',
    titleKey: 'tool.areas',
    content: {
      pt: {
        intro: 'Calcula área, perímetro e material para pintura e piso.',
        steps: [
          'Escolha retângulo, círculo ou triângulo.',
          'Informe as medidas. No retângulo, adicione portas e janelas como vãos.',
          'Ajuste a folga de material.',
          'Veja a tinta e o piso arredondados para embalagens inteiras.',
        ],
        example: '3,00 × 2,70 com porta 0,80 × 2,10 = 6,42 m². Tinta 1,41 L, 2 latas de 1 L.',
        formula: 'retângulo = largura × altura − vãos; círculo = πr²; triângulo = base × altura ÷ 2.',
        tip: 'A folga padrão é 10%. Vão maior que a parede gera aviso.',
      },
      en: {
        intro: 'Calculates area, perimeter and material for paint and flooring.',
        steps: [
          'Choose rectangle, circle or triangle.',
          'Enter the measurements. For rectangles, add doors and windows as openings.',
          'Adjust the material allowance.',
          'See paint and flooring rounded up to whole packages.',
        ],
        example: '3.00 × 2.70 with a 0.80 × 2.10 door = 6.42 m². Paint 1.41 L, 2 one-liter cans.',
        formula: 'rectangle = width × height − openings; circle = πr²; triangle = base × height ÷ 2.',
        tip: 'The default allowance is 10%. An opening larger than the wall raises a warning.',
      },
      es: {
        intro: 'Calcula área, perímetro y material para pintura y piso.',
        steps: [
          'Elige rectángulo, círculo o triángulo.',
          'Indica las medidas. En el rectángulo, añade puertas y ventanas como vanos.',
          'Ajusta el margen de material.',
          'Mira la pintura y el piso redondeados a envases enteros.',
        ],
        example: '3,00 × 2,70 con puerta 0,80 × 2,10 = 6,42 m². Pintura 1,41 L, 2 latas de 1 L.',
        formula: 'rectángulo = ancho × alto − vanos; círculo = πr²; triángulo = base × alto ÷ 2.',
        tip: 'El margen predeterminado es 10%. Un vano mayor que la pared genera aviso.',
      },
    },
  },
  {
    id: 'historico',
    group: 'general',
    icon: 'history',
    titleKey: 'history.title',
    content: {
      pt: {
        intro:
          'Guarda os cálculos salvos. A calculadora salva ao tocar em =; cada ferramenta salva ao tocar em Salvar.',
        steps: [
          'Na calculadora, toque em = para salvar. Nas ferramentas, toque em Salvar abaixo do resultado.',
          'Abra por ver histórico na Home ou pelo relógio na calculadora.',
          'Use a busca, as categorias e as ferramentas para filtrar o histórico.',
          'Toque em uma linha para reutilizar a expressão.',
          'Use Selecionar para marcar vários e excluir em lote.',
          'Use × para excluir uma linha ou a lixeira para limpar tudo, preservando favoritos.',
          'Toque na estrela para favoritar.',
        ],
        example: 'Um cálculo de 230 − 15% volta ao visor da Home ao ser tocado.',
        formula: 'O histórico guarda expressão, resultado, local e data/hora quando existirem.',
        tip: 'Exporte tudo em CSV, TXT ou PDF nas Configurações.',
      },
      en: {
        intro:
          'Stores saved calculations. The calculator saves when you tap =; each tool saves when you tap Save.',
        steps: [
          'In the calculator, tap = to save. In tools, tap Save below the result.',
          'Open it from view history on Home or from the clock in the calculator.',
          'Use search, categories and tools to filter the history.',
          'Tap a row to reuse the expression.',
          'Use Select to mark several and delete them together.',
          'Use × to delete one row or the trash button to clear everything, keeping favorites.',
          'Tap the star to favorite.',
        ],
        example: 'A 230 − 15% calculation returns to the Home display when tapped.',
        formula: 'History stores the expression, result, place and date/time when available.',
        tip: 'Export everything as CSV, TXT or PDF in Settings.',
      },
      es: {
        intro:
          'Guarda los cálculos. La calculadora guarda al tocar =; cada herramienta guarda al tocar Guardar.',
        steps: [
          'En la calculadora, toca = para guardar. En las herramientas, toca Guardar debajo del resultado.',
          'Ábrelo desde ver historial en Inicio o desde el reloj en la calculadora.',
          'Usa la búsqueda, las categorías y las herramientas para filtrar el historial.',
          'Toca una fila para reutilizar la expresión.',
          'Usa Seleccionar para marcar varios y eliminarlos juntos.',
          'Usa × para borrar una fila o la papelera para limpiar todo, conservando favoritos.',
          'Toca la estrella para favoritear.',
        ],
        example: 'Un cálculo de 230 − 15% vuelve a la pantalla de Inicio al tocarlo.',
        formula: 'El historial guarda expresión, resultado, lugar y fecha/hora cuando existan.',
        tip: 'Exporta todo en CSV, TXT o PDF desde Configuración.',
      },
    },
  },
  {
    id: 'idiomas',
    group: 'general',
    icon: 'globe',
    titleKey: 'language.title',
    content: {
      pt: {
        intro: 'Troca o idioma e o formato dos números.',
        steps: [
          'Toque no globo no cabeçalho da Home.',
          'Escolha Automático, Português, English ou Español.',
          'O separador decimal acompanha a região; a moeda pode ser ajustada em Configurações.',
        ],
        example: 'Português usa 1.234,56; inglês usa 1,234.56.',
        formula: 'pt → pt-BR; en → en-US; es → es-ES.',
        tip: 'O modo Automático segue o idioma do sistema.',
      },
      en: {
        intro: 'Changes the language and number format.',
        steps: [
          'Tap the globe in the Home header.',
          'Choose Automatic, Português, English or Español.',
          'The decimal separator follows the region; the currency can be adjusted in Settings.',
        ],
        example: 'Portuguese uses 1.234,56; English uses 1,234.56.',
        formula: 'pt → pt-BR; en → en-US; es → es-ES.',
        tip: 'Automatic follows the system language.',
      },
      es: {
        intro: 'Cambia el idioma y el formato de los números.',
        steps: [
          'Toca el globo en el encabezado de Inicio.',
          'Elige Automático, Português, English o Español.',
          'El separador decimal sigue la región; la moneda se puede ajustar en Configuración.',
        ],
        example: 'Portugués usa 1.234,56; inglés usa 1,234.56.',
        formula: 'pt → pt-BR; en → en-US; es → es-ES.',
        tip: 'El modo Automático sigue el idioma del sistema.',
      },
    },
  },
  {
    id: 'home',
    group: 'general',
    icon: 'star',
    titleKey: 'home.customizeTitle',
    content: {
      pt: {
        intro:
          'Personalize os atalhos, favoritos e seções da Home. Atalhos e favoritos são a mesma lista: o que você favorita aparece nos botões da Home.',
        steps: [
          'Abra Configurações ou toque em Personalizar na Home.',
          'Na lista de atalhos, arraste pelo ☰ ou use as setas para reordenar, até 8 atalhos.',
          'Adicione ferramentas disponíveis ou remova atalhos pela lixeira.',
          'Marque ferramentas favoritas: elas entram nos atalhos da Home e aparecem primeiro no catálogo; desfavoritar remove da Home.',
          'Desmarque seções que não quiser ver e restaure o padrão quando quiser.',
        ],
        example: 'Com 5 usos de uma ferramenta em 14 dias, o app sugere fixá-la; nada é adicionado sem confirmação.',
        tip: 'A frequência de uso e a organização ficam salvas apenas no aparelho.',
      },
      en: {
        intro:
          'Customize the Home shortcuts, favorites and sections. Shortcuts and favorites are the same list: whatever you favorite appears on the Home buttons.',
        steps: [
          'Open Settings or tap Customize on Home.',
          'In the shortcut list, drag the ☰ or use the arrows to reorder, up to 8 shortcuts.',
          'Add available tools or remove shortcuts with the trash button.',
          'Mark favorite tools: they are added to the Home shortcuts and appear first in the catalog; unfavoriting removes them from Home.',
          'Uncheck sections you do not want to see and restore defaults whenever you like.',
        ],
        example: 'After 5 uses of a tool in 14 days, the app suggests pinning it; nothing is added without confirmation.',
        tip: 'Usage frequency and layout are stored on the device only.',
      },
      es: {
        intro:
          'Personaliza los atajos, favoritas y secciones de Inicio. Atajos y favoritas son la misma lista: lo que marcas como favorita aparece en los botones de Inicio.',
        steps: [
          'Abre Configuración o toca Personalizar en Inicio.',
          'En la lista de atajos, arrastra desde ☰ o usa las flechas para reordenar, hasta 8 atajos.',
          'Añade herramientas disponibles o quita atajos con la papelera.',
          'Marca herramientas favoritas: entran en los atajos de Inicio y aparecen primero en el catálogo; desmarcarlas las quita de Inicio.',
          'Desmarca secciones que no quieras ver y restaura los predeterminados cuando quieras.',
        ],
        example: 'Tras 5 usos de una herramienta en 14 días, la app sugiere fijarla; nada se añade sin confirmación.',
        tip: 'La frecuencia de uso y la organización se guardan solo en el dispositivo.',
      },
    },
  },
  {
    id: 'temas',
    group: 'general',
    icon: 'sliders',
    titleKey: 'settings.appearance',
    content: {
      pt: {
        intro: 'Escolha entre Neon Xen, Modern, Ember e Orchid.',
        steps: [
          'Abra Configurações pela engrenagem da Home.',
          'Em Aparência, toque no tema desejado.',
          'Escolha o modo Sistema, Escuro ou Claro. O Sistema segue o aparelho.',
          'A troca é imediata e não altera dados nem cálculos.',
        ],
        example: 'Modern, Ember e Orchid usam atalhos retangulares e botões com relevo; o Xen mantém hexágonos e neon.',
        tip: 'A preferência fica salva no aparelho.',
      },
      en: {
        intro: 'Choose between Neon Xen, Modern, Ember and Orchid.',
        steps: [
          'Open Settings from the Home gear.',
          'Under Appearance, tap the theme you want.',
          'Choose System, Dark or Light mode. System follows the device.',
          'The change is immediate and does not alter data or calculations.',
        ],
        example: 'Modern, Ember and Orchid use rectangular shortcuts and raised buttons; Xen keeps hexagons and neon.',
        tip: 'The preference is saved on the device.',
      },
      es: {
        intro: 'Elige entre Neon Xen, Modern, Ember y Orchid.',
        steps: [
          'Abre Configuración desde la engranaje de Inicio.',
          'En Apariencia, toca el tema que quieras.',
          'Elige el modo Sistema, Oscuro o Claro. Sistema sigue el dispositivo.',
          'El cambio es inmediato y no altera datos ni cálculos.',
        ],
        example: 'Modern, Ember y Orchid usan atajos rectangulares y botones con relieve; Xen mantiene hexágonos y neón.',
        tip: 'La preferencia se guarda en el dispositivo.',
      },
    },
  },
  {
    id: 'backup',
    group: 'general',
    icon: 'sliders',
    titleKey: 'settings.backup',
    content: {
      pt: {
        intro: 'Salva e restaura histórico e preferências em um arquivo JSON.',
        steps: [
          'Abra Configurações e vá até Backup.',
          'Marque as categorias: Histórico, Favoritos e Preferências.',
          'Toque em Exportar backup (JSON) e compartilhe o arquivo.',
          'Para restaurar, toque em Importar backup (JSON) e escolha Mesclar ou Substituir.',
        ],
        example: 'Um backup só de preferências restaura idioma e moeda sem tocar no histórico.',
        tip: 'O arquivo tem checksum SHA-256 e é recusado se for alterado.',
      },
      en: {
        intro: 'Saves and restores history and preferences in a JSON file.',
        steps: [
          'Open Settings and go to Backup.',
          'Tick the categories: History, Favorites and Preferences.',
          'Tap Export backup (JSON) and share the file.',
          'To restore, tap Import backup (JSON) and choose Merge or Replace.',
        ],
        example: 'A preferences-only backup restores language and currency without touching history.',
        tip: 'The file has a SHA-256 checksum and is rejected if changed.',
      },
      es: {
        intro: 'Guarda y restaura historial y preferencias en un archivo JSON.',
        steps: [
          'Abre Configuración y ve a Copia de seguridad.',
          'Marca las categorías: Historial, Favoritos y Preferencias.',
          'Toca Exportar copia (JSON) y comparte el archivo.',
          'Para restaurar, toca Importar copia (JSON) y elige Combinar o Reemplazar.',
        ],
        example: 'Una copia solo de preferencias restaura idioma y moneda sin tocar el historial.',
        tip: 'El archivo tiene checksum SHA-256 y se rechaza si fue alterado.',
      },
    },
  },
  {
    id: 'apoiar',
    group: 'general',
    icon: 'heart',
    titleKey: 'donation.title',
    content: {
      pt: {
        intro: 'O app é gratuito e offline. A doação é opcional e não bloqueia nada.',
        steps: [
          'Toque no coração no cabeçalho da Home.',
          'Toque em Doar para abrir a página externa.',
          'Escolha Pix, cripto EVM, Wise ou Bitcoin Lightning.',
          'Se disponível, Ver anúncio exibe um recompensado e agradece no fim.',
        ],
        example: 'A página de doação abre no navegador; o app não processa pagamentos.',
        tip: 'Doar nunca bloqueia nenhuma função; o anúncio é opcional.',
      },
      en: {
        intro: 'The app is free and offline. Donations are optional and block nothing.',
        steps: [
          'Tap the heart in the Home header.',
          'Tap Donate to open the external page.',
          'Choose Pix, EVM crypto, Wise or Bitcoin Lightning.',
          'When available, Watch ad plays a rewarded ad and thanks you at the end.',
        ],
        example: 'The donation page opens in the browser; the app does not process payments.',
        tip: 'Donating never blocks any feature; the ad is optional.',
      },
      es: {
        intro: 'La app es gratuita y offline. La donación es opcional y no bloquea nada.',
        steps: [
          'Toca el corazón en el encabezado de Inicio.',
          'Toca Donar para abrir la página externa.',
          'Elige Pix, cripto EVM, Wise o Bitcoin Lightning.',
          'Si está disponible, Ver anuncio muestra un recompensado y agradece al final.',
        ],
        example: 'La página de donación abre en el navegador; la app no procesa pagos.',
        tip: 'Donar nunca bloquea ninguna función; el anuncio es opcional.',
      },
    },
  },
];
