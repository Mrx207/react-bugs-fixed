# Case Study 05 — Unnecessary Re-renders from Context

## The Bug

A settings panel component had noticeable input lag. Typing into any text field in the settings UI caused a visible stutter — not enough to be broken, but enough that users noticed. Profiling in React DevTools revealed the culprit: a `NotificationBadge` component in the top nav was re-rendering on every keystroke inside the settings panel, even though it had nothing to do with settings. The profile showed it taking ~4ms per render, 10–15 times per second while the user typed.

## The Setup

The app used a single `AppContext` to hold global state — both the UI theme settings and the notification list:

```jsx
const AppContext = createContext(null);

function AppProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [notifications, setNotifications] = useState([]);

  return (
    <AppContext.Provider value={{ theme, setTheme, notifications, setNotifications }}>
      {children}
    </AppContext.Provider>
  );
}
```

The `SettingsPanel` consumed `theme` and `setTheme`. The `NotificationBadge` consumed only `notifications`. They shared the same context.

## My Debugging Process

1. **Use React DevTools Profiler.** Record a profiling session while updating the theme. Under "Ranked" view, components are sorted by render time. `NotificationBadge` appears in the list even though its data (`notifications`) didn't change. The "Why did this render?" tooltip shows: "Context value changed."

2. **Add console.log to each consumer.** `console.log('NotificationBadge rendered')` fires on every theme change. `console.log('ThemeToggle rendered')` fires on every notification. Each component is rendering on the other's state changes.

3. **Understand why.** React's context works by reference: every time the `AppContext.Provider`'s `value` prop changes, all consumers of that context re-render. The `value` object `{ theme, setTheme, notifications, setNotifications }` is recreated on every render of `AppProvider`. So any state change in `AppProvider` — theme or notifications — causes every consumer to re-render.

4. **Check if `React.memo` helps.** Wrapping `NotificationBadge` in `memo` does *not* fix this. `memo` only prevents re-renders caused by prop changes. Context subscriptions bypass `memo` — a component subscribed to a context will always re-render when that context's value changes, regardless of memoization.

5. **Split the context.** Separate `ThemeContext` and `NotificationContext` so each consumer only subscribes to what it actually reads. Theme changes no longer trigger notification consumers, and vice versa.

## The Root Cause

React's context uses referential equality on the `value` prop. When `value` changes (new object reference), all `useContext(SomeContext)` calls in the tree queue a re-render. A monolithic context that holds unrelated state means all consumers are coupled — any state change anywhere in the context triggers re-renders everywhere.

`React.memo` is the wrong tool here because memoization wraps a component's *props*, not its context subscriptions. Context subscriptions are internal to the component and will always re-render it when the context changes.

## The Fix

Split the single context into two: `ThemeContext` and `NotificationContext`. Each provider holds only its own state. Each consumer subscribes only to the context it reads. Theme changes are invisible to notification consumers, and vice versa.

For more complex cases where splitting context isn't feasible, libraries like `use-context-selector` provide a selector pattern (similar to Redux's `useSelector`) that re-renders a consumer only when the specific slice it selects has changed.

See `buggy.jsx` vs `fixed.jsx` for the full before/after.

## The Lesson

A React Context is a pub/sub channel: every subscriber re-renders whenever the channel broadcasts. If you put unrelated state in the same context, you're coupling unrelated components' render cycles. Keep contexts narrow. If a context grows beyond 2–3 tightly related values, consider splitting it.
