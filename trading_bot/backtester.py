import logging

import pandas as pd

from trading_bot.portfolio import Portfolio

logger = logging.getLogger(__name__)


def run_backtest(df_with_signals: pd.DataFrame, initial_balance: float, fee_pct: float) -> dict:
    portfolio = Portfolio(initial_balance, fee_pct)

    for timestamp, row in df_with_signals.iterrows():
        if row["signal"] == 1:
            portfolio.buy(row["close"], timestamp)
        elif row["signal"] == -1:
            portfolio.sell(row["close"], timestamp)

    final_price = df_with_signals["close"].iloc[-1]
    final_equity = portfolio.equity(final_price)
    total_return_pct = (final_equity / initial_balance - 1) * 100

    sells = [t for t in portfolio.trades if t["side"] == "sell"]
    buys = [t for t in portfolio.trades if t["side"] == "buy"]
    wins = sum(
        1 for b, s in zip(buys, sells) if s["price"] > b["price"]
    )

    results = {
        "initial_balance": initial_balance,
        "final_equity": final_equity,
        "total_return_pct": total_return_pct,
        "num_trades": len(portfolio.trades),
        "num_round_trips": len(sells),
        "wins": wins,
        "win_rate_pct": (wins / len(sells) * 100) if sells else 0.0,
        "trades": portfolio.trades,
    }
    return results


def print_results(results: dict) -> None:
    print("\n=== Resultado del backtest ===")
    print(f"Balance inicial:   {results['initial_balance']:.2f}")
    print(f"Equity final:      {results['final_equity']:.2f}")
    print(f"Retorno total:     {results['total_return_pct']:.2f}%")
    print(f"Operaciones:       {results['num_trades']}")
    print(f"Round trips:       {results['num_round_trips']}")
    print(f"Win rate:          {results['win_rate_pct']:.2f}%")
