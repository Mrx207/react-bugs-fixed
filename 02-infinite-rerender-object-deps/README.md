# Case Study 02 — Infinite Re-render from Object Dependencies

## The Bug

A dashboard component loaded and immediately made the browser tab unresponsive. The network tab showed hundreds of API requests firing in rapid succession. No errors on first load — just a tab that froze within seconds of mounting. Adding a `console.log` at the top of the component confirmed it was re-rendering thousands of times per second.

## The Setup

The component fetches a list of pending orders on mount and whenever the active filters change. The filters are built from a `userId` prop into an object, then passed to a `useEffect` as a dependency.

```jsx
export default function OrderDashboard({ userId }) {
  const [orders, setOrders] = useState([]);

  // This object is created fresh on every render pass
  const filters = { userId, status: "pending", limit: 20 };

  useEffect(() => {
    fetchOrders(filters).then(setOrders);
  }, [filters]); // <-- is this safe?
}
```

The question: React uses `Object.is` to compare each dependency between renders. What does `Object.is({}, {})` return?

## My Debugging Process

1. **Add a render counter log.** Put `console.log('render')` at the top of the component. The console floods immediately — hundreds of renders per second. This is an infinite render loop, not a slow fetch.

2. **Check what's changing between renders.** Add `console.log('filters:', filters)` before the effect. Every log shows a new object with identical *values* but different *references* — the object literal `{ userId, status: "pending", limit: 20 }` is re-created on every render pass.

3. **Understand why this creates a loop.** React compares deps with `Object.is`. `Object.is(filters_render1, filters_render2)` is `false` (different references), so the effect fires. The effect calls `setOrders`, which triggers a re-render. The re-render creates a new `filters` object. `Object.is` returns `false` again. The effect fires again. Repeat.

4. **Confirm by temporarily commenting out `setOrders`.** The renders stop. This confirms the loop is: `filters changes → effect runs → state update → re-render → new filters object → repeat`.

5. **Pick the right fix.** Option A: stabilize `filters` with `useMemo` so the reference only changes when `userId` actually changes. Option B (simpler): move the object construction inside the effect and use the primitive `userId` as the dep. I use Option B in `fixed.jsx` because it requires no additional hooks.

## The Root Cause

JavaScript objects are compared by reference, not by value. `{ a: 1 } === { a: 1 }` is `false`. React's dependency comparison uses `Object.is`, which has the same behavior. An object literal declared in the component body is recreated on every render, so it is always a new reference — meaning `useEffect` sees a "changed" dependency on every single render, regardless of whether the data inside changed.

This is not a React bug. It's a consequence of how JavaScript equality works for objects, applied to a context where React makes equality checks every render.

## The Fix

**Option A — `useMemo`:** Wrap the object in `useMemo` with the primitive values as deps. The object reference stays stable between renders; `useMemo` only recomputes it when `userId` actually changes.

**Option B — move the object inside the effect:** Construct the object inside `useEffect` and list only the primitive `userId` as a dep. Primitives compare by value — `Object.is("abc", "abc")` is `true`.

Option B is shown in `fixed.jsx`. It's fewer moving parts.

See `buggy.jsx` vs `fixed.jsx` for the full before/after.

## The Lesson

Never put an object or array literal directly in a `useEffect` dependency array. If you need an object as a dep, either build it inside the effect or memoize it. The safe rule: only primitives (strings, numbers, booleans) and stable references (state, refs, memoized values) belong in deps arrays.
