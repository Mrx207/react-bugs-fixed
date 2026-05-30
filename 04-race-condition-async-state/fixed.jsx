import { useState, useRef } from "react";

// Signal parameter makes the function abort-aware — the in-progress
// setTimeout is cleared and the promise rejects with AbortError
async function searchProducts(query, signal) {
  const delay = 200 + Math.random() * 900;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, delay);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
  return Array.from({ length: 3 }, (_, i) => ({
    id: `${query}-${i}`,
    name: `${query} — result ${i + 1}`,
  }));
}

export default function ProductSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // FIX: store the controller for the current in-flight request.
  // A ref is used (not state) because changing it should not trigger a re-render.
  const controllerRef = useRef(null);

  async function handleChange(e) {
    const value = e.target.value;
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    // FIX: cancel the previous request before starting a new one.
    // The aborted request rejects with AbortError — caught below and ignored.
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);

    try {
      const data = await searchProducts(value, controller.signal);
      setResults(data);
    } catch (err) {
      // FIX: AbortError means a newer request superseded this one — expected, not an error.
      if (err.name !== "AbortError") throw err;
    } finally {
      // Only clear loading state if this controller is still the active one
      if (controllerRef.current === controller) setLoading(false);
    }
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
