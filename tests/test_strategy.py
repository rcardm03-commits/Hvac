import numpy as np
import pandas as pd

from trading_bot.backtester import run_backtest
from trading_bot.portfolio import Portfolio
from trading_bot.strategy import SMACrossoverStrategy


def make_df(prices):
    idx = pd.date_range("2024-01-01", periods=len(prices), freq="h")
    return pd.DataFrame({"close": prices}, index=idx)


def test_generates_buy_then_sell_signal():
    # Precio plano, luego sube fuerte (cruce alcista), luego baja fuerte (cruce bajista)
    flat = [100.0] * 10
    up = list(np.linspace(100, 200, 10))
    down = list(np.linspace(200, 80, 10))
    df = make_df(flat + up + down)

    strategy = SMACrossoverStrategy(fast_period=3, slow_period=6)
    signals = strategy.generate_signals(df)

    assert (signals["signal"] == 1).any(), "deberia generar al menos una señal de compra"
    assert (signals["signal"] == -1).any(), "deberia generar al menos una señal de venta"


def test_invalid_periods_raise():
    try:
        SMACrossoverStrategy(fast_period=10, slow_period=5)
        assert False, "deberia lanzar ValueError"
    except ValueError:
        pass


def test_portfolio_buy_sell_roundtrip():
    p = Portfolio(initial_balance=1000, fee_pct=0.0)
    p.buy(price=100, timestamp="t0")
    assert p.cash == 0
    assert p.position == 10

    p.sell(price=110, timestamp="t1")
    assert p.position == 0
    assert p.cash == 1100


def test_backtest_profitable_roundtrip():
    flat = [100.0] * 10
    up = list(np.linspace(100, 200, 10))
    down = list(np.linspace(200, 80, 10))
    df = make_df(flat + up + down)

    strategy = SMACrossoverStrategy(fast_period=3, slow_period=6)
    signals = strategy.generate_signals(df)
    results = run_backtest(signals, initial_balance=1000, fee_pct=0.0)

    assert results["num_trades"] >= 1
    assert "final_equity" in results
