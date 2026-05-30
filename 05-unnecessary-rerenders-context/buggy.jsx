import { createContext, useContext, useState } from "react";

// Single context holding two completely unrelated pieces of state
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Deployment succeeded" },
  ]);

  // BUG: the value object is recreated on every AppProvider render.
  // Any state change (theme OR notifications) causes every consumer to re-render —
  // even consumers that only care about the other slice of state.
  return (
    <AppContext.Provider value={{ theme, setTheme, notifications, setNotifications }}>
      {children}
    </AppContext.Provider>
  );
}

// Only uses theme and setTheme
function ThemeToggle() {
  const { theme, setTheme } = useContext(AppContext);
  // This will also log whenever a notification is added — unrelated state change
  console.log("ThemeToggle rendered");
  return (
    <button onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
      Theme: {theme}
    </button>
  );
}

// Only uses notifications
function NotificationBadge() {
  const { notifications, setNotifications } = useContext(AppContext);
  // This will also log whenever the theme changes — unrelated state change
  console.log("NotificationBadge rendered");
  function addNotification() {
    setNotifications((prev) => [
      ...prev,
      { id: Date.now(), text: "New alert" },
    ]);
  }
  return (
    <div>
      <span>Alerts: {notifications.length}</span>{" "}
      <button onClick={addNotification}>+ Add</button>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div style={{ fontFamily: "sans-serif", padding: "1rem", display: "flex", gap: "1rem" }}>
        <ThemeToggle />
        <NotificationBadge />
      </div>
    </AppProvider>
  );
}
