# Pools

App instalável (PWA) para acompanhar posições em pools de liquidez: mostra se você está ganhando ou perdendo, o preço médio quando o preço sai da faixa por cima ou por baixo, as taxas e a comparação com só segurar os tokens.

## O que faz

- Segue várias pools de uma vez: cole a carteira pública (Uniswap v3 e PancakeSwap v3), links ou números.
- Cada pool tem um menu com telas interativas: previsão de taxas, preço e faixa, taxas, seu resultado e estratégias.
- Estratégias: remontar ou esperar (com a história dos últimos 90 dias), comparar larguras, dividir em duas faixas, quando reinvestir as taxas, outras pools do mesmo par, montar nova faixa e proteger da queda.
- A previsão usa o volume dos últimos 7 dias (GeckoTerminal) e as taxas que a pool pagou de verdade, e mostra o volume e a liquidez necessários para cada rendimento.
- Preço ao vivo: o da própria pool, acompanhado pela Binance entre uma leitura e outra. Volatilidade de 30 dias pela Binance ou, se o par não estiver lá, pelos fechamentos da pool.
- Pools cotadas em outra moeda também mostram o resultado em dólar, com o câmbio do dia da entrada.
- Ao montar uma nova faixa, diz quanto de cada moeda colocar e quanto comprar ou vender a partir do que já está na pool.
- Taxas a receber lidas da blockchain: Uniswap v3 e v4, PancakeSwap v3 e Orca.
- Perda impermanente, LVR, preço de empate, hedge e comparação de larguras de faixa.
- Gráfico de preço: os últimos dias, a faixa e até onde o preço costuma ir, com o resultado em cada preço.
- Histórico diário e backup em arquivo.
- Dois estilos, escolhidos em Ajustes: lago impressionista ou piscina com moedas em 3D.
- Exemplo pronto com cinco pools em situações diferentes: abra o app com `#exemplo` no fim do endereço. Não mexe nas pools salvas.

## Usar neste computador

Precisa do [Node.js](https://nodejs.org). Não há dependências para instalar.

```
npm start
```

Abra http://localhost:8770 e clique em **Instalar app**.

## Testes

```
npm test
```

## Privacidade

Não há servidor próprio, conta nem conexão com carteira. As posições ficam no aparelho. O app consulta a Binance (pares), servidores públicos das redes (número ou endereço da posição), a API da Orca (pool), o GeckoTerminal (volume da pool e, em “Outras pools do par”, o nome dos dois tokens) e o Google Fonts. Nunca digite a frase de recuperação da sua carteira.

## Limites

- Saques de taxas antigos precisam ser digitados; recompensas extras não entram.
- As contas não incluem impostos nem funding. Não é recomendação de investimento.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `src/calc.js` | cálculos da posição |
| `src/chain.js` | leitura das blockchains |
| `src/lago.js` | lago da lista de pools |
| `src/ponte.js` | ponte da tela de uma pool |
| `src/piscina.js` | piscina do segundo estilo |
| `src/modelos.js` | moedas e baú em 3D |
| `src/precos.js` | preço ao vivo e histórico da Binance |
| `src/dados.js` | posições salvas no aparelho |
| `src/app.js` | telas e navegação |
| `src/exemplo.js` | carteira de exemplo |
| `sw.js` | funcionamento sem internet |

Usa [three.js](https://threejs.org) 0.149 (licença MIT, em `vendor/`).

## Lago e ponte

Cada nenúfar é uma pool: o tamanho é o valor aplicado, a flor abre com o preço na faixa. A água fica verde no ganho, coral na perda, e mais agitada quando o preço oscila mais. Dá para parar o movimento em Ajustes.

Dentro de uma pool, a ponte é a faixa e a pessoa é o preço: se o preço sai da faixa, ela sai da ponte. Na faixa completa, a ponte não tem fim.

## Piscina

Cada moeda é uma pool e a altura dela é o preço: a superfície é o máximo da faixa, o fundo é o mínimo. Abaixo da faixa, a moeda fica no fundo sem cor; acima, fica em uma boia. O baú enche com as taxas, as ondas seguem as negociações de ontem contra a média de 30 dias (GeckoTerminal) e a linha clara é o preço dos últimos 7 dias (Binance). Sem esses dados, a linha some e a água fica normal.

## Entrada e preço de compra

Para pools adicionadas pelo número ou pela carteira, o app lê na blockchain cada depósito, retirada e saque. Se você comprou o token antes, informe o preço médio em Sua entrada: o resultado passa a contar desde a compra.
