import { useState } from "react";

// Simulates variable API latency — responses deliberately arrive out of order
async function searchProducts(query) {
  const delay = 200 + Math.random() * 900;
  await new Promise((r) => setTimeout(r, delay));
  return Array.from({ length: 3 }, (_, i) => ({
    id: `${query}-${i}`,
    name: `${query} — result ${i + 1}`,
  }));
}

export default function ProductSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleChange(e) {
    const value = e.target.value;
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);

    // BUG: each keystroke launches an independent async call. There is nothing
    // to stop an older, slower response from arriving after a newer, faster one.
    // If the user types "mac" and the response for "ma" arrives last, the UI
    // shows results for "ma" while the input shows "mac".
    const data = await searchProducts(value);
    setResults(data);
    setLoading(false);
  }

  return (
    <div style={{ fontFamily: "sans-serif", padding: "1rem", maxWidth: 400 }}>
      <h2>Product Search</h2>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Type to search..."
        style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
      />
      {loading && <p>Searching...</p>}
      <ul>
        {results.map((r) => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </div>
  );
}
