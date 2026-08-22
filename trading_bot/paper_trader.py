import logging
import time

import ccxt
import pandas as pd

from trading_bot.data import fetch_ohlcv
from trading_bot.portfolio import Portfolio
from trading_bot.strategy import SMACrossoverStrategy

logger = logging.getLogger(__name__)


def run_paper_trading(
    exchange_id: str,
    symbol: str,
    timeframe: str,
    strategy: SMACrossoverStrategy,
    initial_balance: float,
    fee_pct: float,
    poll_seconds: int,
    max_iterations: int = None,
):
    """Bucle de trading simulado: no envia ordenes reales, solo registra lo que haria."""
    exchange = getattr(ccxt, exchange_id)({"enableRateLimit": True})
    portfolio = Portfolio(initial_balance, fee_pct)

    warmup = strategy.slow_period + 5
    df = fetch_ohlcv(exchange_id, symbol, timeframe, limit=warmup)

    iterations = 0
    last_seen = df.index[-1]

    while max_iterations is None or iterations < max_iterations:
        signals = strategy.generate_signals(df)
        last_row = signals.iloc[-1]

        if last_row["signal"] == 1:
            portfolio.buy(last_row["close"], last_row.name)
            logger.info("PAPER BUY  %s @ %.2f", symbol, last_row["close"])
        elif last_row["signal"] == -1:
            portfolio.sell(last_row["close"], last_row.name)
            logger.info("PAPER SELL %s @ %.2f", symbol, last_row["close"])

        equity = portfolio.equity(last_row["close"])
        logger.info("Equity actual: %.2f (cash=%.2f, pos=%.6f)", equity, portfolio.cash, portfolio.position)

        iterations += 1
        if max_iterations is not None and iterations >= max_iterations:
            break

        time.sleep(poll_seconds)

        new_df = fetch_ohlcv(exchange_id, symbol, timeframe, limit=warmup)
        if new_df.index[-1] == last_seen:
            continue
        last_seen = new_df.index[-1]
        df = new_df

    return portfolio
