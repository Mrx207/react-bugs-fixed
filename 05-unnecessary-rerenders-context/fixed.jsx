import { createContext, useContext, useState } from "react";

// FIX: two narrow contexts — each holds only one concern
const ThemeContext = createContext(null);
const NotificationContext = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Deployment succeeded" },
  ]);
  return (
    <NotificationContext.Provider value={{ notifications, setNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}

// FIX: subscribes only to ThemeContext.
// Adding a notification does NOT cause this component to re-render.
function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  console.log("ThemeToggle rendered"); // now only logs on theme changes
  return (
    <button onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
      Theme: {theme}
    </button>
  );
}

// FIX: subscribes only to NotificationContext.
// Toggling the theme does NOT cause this component to re-render.
function NotificationBadge() {
  const { notifications, setNotifications } = useContext(NotificationContext);
  console.log("NotificationBadge rendered"); // now only logs on notification changes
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
    <ThemeProvider>
      <NotificationProvider>
        <div style={{ fontFamily: "sans-serif", padding: "1rem", display: "flex", gap: "1rem" }}>
          <ThemeToggle />
          <NotificationBadge />
        </div>
      </NotificationProvider>
    </ThemeProvider>
  );
}
