import { useState, useEffect } from "react";

// Simulates a price feed API — returns a price with small random fluctuation
async function fetchPrice(symbol) {
  const basePrices = { BTC: 67200, ETH: 3500, SOL: 180 };
  const base = basePrices[symbol] ?? 100;
  await new Promise((r) => setTimeout(r, 100)); // simulate network latency
  return base + Math.floor(Math.random() * 400 - 200);
}

export default function PriceTicker({ symbol = "BTC" }) {
  const [price, setPrice] = useState(null);
  const [updateCount, setUpdateCount] = useState(0);

  useEffect(() => {
    // Fetch immediately on mount so there's no blank state on first render
    fetchPrice(symbol).then((p) => setPrice(p));

    const interval = setInterval(async () => {
      const p = await fetchPrice(symbol);
      setPrice(p);

      // BUG: `updateCount` was captured when this effect ran (initial render),
      // so its value here is always 0. Every tick computes 0 + 1 = 1.
      // The counter will never exceed 1 no matter how many times the interval fires.
      setUpdateCount(updateCount + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []); // empty deps — effect runs once, closure captures updateCount = 0 forever

  return (
    <div style={{ fontFamily: "monospace", padding: "1rem", border: "1px solid #ccc" }}>
      <h2>{symbol} / USD</h2>
      <p>
        Price: <strong>${price?.toLocaleString() ?? "Loading..."}</strong>
      </p>
      <p>
        Updates since mount: <strong>{updateCount}</strong>
        {/* This number will always read 1 after the first tick — never 2, 3, etc. */}
      </p>
    </div>
  );
}
