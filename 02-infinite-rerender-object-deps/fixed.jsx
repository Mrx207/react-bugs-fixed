import { useState, useEffect } from "react";

async function fetchOrders(filters) {
  await new Promise((r) => setTimeout(r, 200));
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

  useEffect(() => {
    // FIX: construct the filters object inside the effect so it never appears
    // in the dependency array. The dep is now `userId` — a string primitive.
    // Primitives compare by value: Object.is("u1", "u1") === true.
    // The effect only re-runs when userId actually changes.
    const filters = { userId, status: "pending", limit: 20 };

    setLoading(true);
    fetchOrders(filters).then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, [userId]); // stable — string comparison, no new reference on every render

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
