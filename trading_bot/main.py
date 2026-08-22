import argparse
import logging

import yaml

from trading_bot.backtester import print_results, run_backtest
from trading_bot.data import fetch_ohlcv
from trading_bot.paper_trader import run_paper_trading
from trading_bot.strategy import SMACrossoverStrategy

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")


def load_config(path: str) -> dict:
    with open(path) as f:
        return yaml.safe_load(f)


def build_strategy(cfg: dict) -> SMACrossoverStrategy:
    s = cfg["strategy"]
    return SMACrossoverStrategy(fast_period=s["fast_period"], slow_period=s["slow_period"])


def main():
    parser = argparse.ArgumentParser(description="Bot de trading (SMA crossover)")
    parser.add_argument("--mode", choices=["backtest", "paper"], default="backtest")
    parser.add_argument("--config", default="config.yaml")
    parser.add_argument("--max-iterations", type=int, default=None, help="Solo para --mode paper: limitar iteraciones (util para pruebas)")
    args = parser.parse_args()

    cfg = load_config(args.config)
    strategy = build_strategy(cfg)

    if args.mode == "backtest":
        bt_cfg = cfg["backtest"]
        df = fetch_ohlcv(
            cfg["exchange"], cfg["symbol"], cfg["timeframe"],
            since=bt_cfg.get("since"), limit=bt_cfg.get("limit", 1000),
        )
        signals = strategy.generate_signals(df)
        results = run_backtest(signals, bt_cfg["initial_balance"], bt_cfg["fee_pct"])
        print_results(results)

    elif args.mode == "paper":
        pt_cfg = cfg["paper_trading"]
        run_paper_trading(
            cfg["exchange"], cfg["symbol"], cfg["timeframe"], strategy,
            initial_balance=pt_cfg["initial_balance"],
            fee_pct=pt_cfg["fee_pct"],
            poll_seconds=pt_cfg["poll_seconds"],
            max_iterations=args.max_iterations,
        )


if __name__ == "__main__":
    main()
