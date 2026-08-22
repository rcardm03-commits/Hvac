# Bot de trading

Bot simple de trading algoritmico en cripto (via [ccxt](https://github.com/ccxt/ccxt)),
con estrategia de cruce de medias moviles (SMA), backtesting y modo "paper trading"
(simulado, sin dinero real ni API keys).

## Instalacion

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Configuracion

Editar `config.yaml`: exchange, par (`symbol`), timeframe y parametros de la
estrategia (`fast_period` / `slow_period` de las medias moviles).

## Uso

### Backtest (datos historicos)

```bash
python -m trading_bot.main --mode backtest --config config.yaml
```

Descarga velas historicas publicas del exchange configurado, aplica la
estrategia y muestra retorno total, numero de operaciones y win rate.

### Paper trading (simulado en vivo)

```bash
python -m trading_bot.main --mode paper --config config.yaml
```

Sondea el exchange cada `poll_seconds` segundos, aplica la estrategia sobre
la vela mas reciente y registra en el log las operaciones que *haria*, sin
enviar ninguna orden real. Util para validar el comportamiento antes de
conectar una cuenta real.

Para pruebas rapidas sin esperar el poll completo:

```bash
python -m trading_bot.main --mode paper --max-iterations 3
```

## Pasar a trading real

Este bot **no** envia ordenes reales ni usa API keys. Para eso habria que:

1. Autenticar el exchange en `trading_bot/data.py` / `paper_trader.py` con tus
   API keys (usar variables de entorno, nunca hardcodear credenciales).
2. Reemplazar la logica simulada de `Portfolio` en `paper_trader.py` por
   llamadas reales `exchange.create_order(...)`.
3. Probar extensamente en modo backtest y paper trading primero, y empezar
   con montos pequenos.

## Tests

```bash
PYTHONPATH=. pytest tests/ -q
```

## Estructura

```
config.yaml              # configuracion (exchange, symbol, estrategia)
trading_bot/
  data.py                 # descarga de velas OHLCV via ccxt
  strategy.py              # estrategia SMA crossover
  portfolio.py              # simulacion de cuenta (cash/posicion)
  backtester.py              # motor de backtesting
  paper_trader.py             # bucle de trading simulado en vivo
  main.py                       # CLI (--mode backtest|paper)
tests/
  test_strategy.py         # tests de estrategia, portfolio y backtest
```
