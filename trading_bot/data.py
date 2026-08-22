import ccxt
import pandas as pd


def fetch_ohlcv(exchange_id: str, symbol: str, timeframe: str, since: str = None, limit: int = 1000) -> pd.DataFrame:
    exchange_class = getattr(ccxt, exchange_id)
    exchange = exchange_class({"enableRateLimit": True})

    since_ms = exchange.parse8601(since) if since else None
    raw = exchange.fetch_ohlcv(symbol, timeframe=timeframe, since=since_ms, limit=limit)

    df = pd.DataFrame(raw, columns=["timestamp", "open", "high", "low", "close", "volume"])
    df["timestamp"] = pd.to_datetime(df["timestamp"], unit="ms")
    df.set_index("timestamp", inplace=True)
    return df


def fetch_latest_candle(exchange, symbol: str, timeframe: str) -> pd.Series:
    raw = exchange.fetch_ohlcv(symbol, timeframe=timeframe, limit=1)
    ts, o, h, l, c, v = raw[-1]
    return pd.Series(
        {"open": o, "high": h, "low": l, "close": c, "volume": v},
        name=pd.to_datetime(ts, unit="ms"),
    )
