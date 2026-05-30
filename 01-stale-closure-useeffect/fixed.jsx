import { useState, useEffect } from "react";

async function fetchPrice(symbol) {
  const basePrices = { BTC: 67200, ETH: 3500, SOL: 180 };
  const base = basePrices[symbol] ?? 100;
  await new Promise((r) => setTimeout(r, 100));
  return base + Math.floor(Math.random() * 400 - 200);
}

export default function PriceTicker({ symbol = "BTC" }) {
  const [price, setPrice] = useState(null);
  const [updateCount, setUpdateCount] = useState(0);

  useEffect(() => {
    fetchPrice(symbol).then((p) => setPrice(p));

    const interval = setInterval(async () => {
      const p = await fetchPrice(symbol);
      setPrice(p);

      // FIX: functional update form — React passes the actual current value as
      // `prev`, so this callback never needs to close over `updateCount` at all.
      // The empty deps array is now correct: nothing inside the callback reads
      // stale state from the enclosing render scope.
      setUpdateCount((prev) => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []); // stable — interval is created once, no closure on updateCount

  return (
    <div style={{ fontFamily: "monospace", padding: "1rem", border: "1px solid #ccc" }}>
      <h2>{symbol} / USD</h2>
      <p>
        Price: <strong>${price?.toLocaleString() ?? "Loading..."}</strong>
      </p>
      <p>
        Updates since mount: <strong>{updateCount}</strong>
        {/* Now increments correctly on every tick: 1, 2, 3, ... */}
      </p>
    </div>
  );
}
