import { useState, useEffect } from "react";

async function fetchOrders(filters) {
  await new Promise((r) => setTimeout(r, 200)); // simulate network
  const allOrders = [
    { id: "ORD-001", item: "Keyboard", status: "pending", userId: "u1" },
    { id: "ORD-002", item: "Monitor", status: "pending", userId: "u2" },
    { id: "ORD-003", item: "Mouse",   status: "shipped", userId: "u1" },
  ];
  return allOrders
    .filter((o) => o.status === filters.status)
    .filter((o) => !filters.userId || o.userId === filters.userId)
    .slice(0, filters.limit);
}

export default function OrderDashboard({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // BUG: this object literal is created on every render.
  // Two objects with identical contents are NOT equal by reference:
  //   Object.is({ a: 1 }, { a: 1 }) === false
  // React uses Object.is for dep comparison, so it sees a "changed"
  // dependency on every render — even when nothing actually changed.
  const filters = { userId, status: "pending", limit: 20 };

  useEffect(() => {
    setLoading(true);
    fetchOrders(filters).then((data) => {
      setOrders(data);      // triggers re-render
      setLoading(false);    // triggers re-render
      // Each re-render creates a new `filters` object →
      // effect fires again → setOrders again → infinite loop
    });
  }, [filters]); // ← `filters` is a new reference on every render

  return (
    <div style={{ fontFamily: "sans-serif", padding: "1rem" }}>
      <h2>Pending Orders {userId ? `— ${userId}` : ""}</h2>
      {loading && <p>Loading...</p>}
      <ul>
        {orders.map((o) => (
          <li key={o.id}>{o.id}: {o.item}</li>
        ))}
      </ul>
    </div>
  );
}
