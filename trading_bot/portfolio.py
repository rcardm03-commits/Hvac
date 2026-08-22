class Portfolio:
    """Simula una cuenta: mantiene balance en efectivo y una posicion, sin dinero real."""

    def __init__(self, initial_balance: float, fee_pct: float = 0.0):
        self.cash = initial_balance
        self.position = 0.0
        self.fee_pct = fee_pct
        self.trades = []

    def buy(self, price: float, timestamp):
        if self.cash <= 0:
            return
        fee = self.cash * self.fee_pct
        spend = self.cash - fee
        self.position = spend / price
        self.cash = 0.0
        self.trades.append({"time": timestamp, "side": "buy", "price": price, "qty": self.position})

    def sell(self, price: float, timestamp):
        if self.position <= 0:
            return
        proceeds = self.position * price
        fee = proceeds * self.fee_pct
        self.cash = proceeds - fee
        qty = self.position
        self.position = 0.0
        self.trades.append({"time": timestamp, "side": "sell", "price": price, "qty": qty})

    def equity(self, current_price: float) -> float:
        return self.cash + self.position * current_price
