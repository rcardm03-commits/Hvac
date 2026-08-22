import pandas as pd


class SMACrossoverStrategy:
    """Compra cuando la SMA rapida cruza hacia arriba la SMA lenta, vende al cruzar hacia abajo."""

    def __init__(self, fast_period: int = 20, slow_period: int = 50):
        if fast_period >= slow_period:
            raise ValueError("fast_period debe ser menor que slow_period")
        self.fast_period = fast_period
        self.slow_period = slow_period

    def generate_signals(self, df: pd.DataFrame) -> pd.DataFrame:
        out = df.copy()
        out["sma_fast"] = out["close"].rolling(self.fast_period).mean()
        out["sma_slow"] = out["close"].rolling(self.slow_period).mean()

        above = out["sma_fast"] > out["sma_slow"]
        crossed_up = above & ~above.shift(1, fill_value=False)
        crossed_down = ~above & above.shift(1, fill_value=False)

        out["signal"] = 0
        out.loc[crossed_up, "signal"] = 1
        out.loc[crossed_down, "signal"] = -1
        return out
