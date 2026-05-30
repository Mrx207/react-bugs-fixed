# Case Study 01 — Stale Closure in useEffect

## The Bug

A live price ticker component was polling an API every 5 seconds and displaying both the current price and a running count of how many times the price had refreshed since the component mounted. The price itself updated correctly on every tick. The update counter, however, froze at 1 after the first refresh and never moved again — even though the price was clearly changing. No errors, no warnings, just silently wrong data.

## The Setup

The component sets up an interval inside a `useEffect` to poll a price endpoint. It tracks two pieces of state: the current `price` and an `updateCount`.

```jsx
const [price, setPrice] = useState(null);
const [updateCount, setUpdateCount] = useState(0);

useEffect(() => {
  const interval = setInterval(async () => {
    const p = await fetchPrice(symbol);
    setPrice(p);
    setUpdateCount(updateCount + 1); // what does `updateCount` resolve to here?
  }, 5000);

  return () => clearInterval(interval);
}, []); // effect runs once on mount
```

The question to ask: when the interval fires on tick 3, what value does `updateCount` have inside that callback?

## My Debugging Process

1. **Open React DevTools → Components panel.** Watch the component's state live while the interval ticks. `price` updates correctly every 5 seconds. `updateCount` increments from 0 to 1 on the first tick, then stays at 1 forever. The setter is being called — but with the wrong value.

2. **Add a console.log inside the interval.** Place `console.log('updateCount inside callback:', updateCount)` immediately before the setter call. Every tick logs `0`, regardless of how many ticks have passed. This confirms the closure is reading the initial value.

3. **Trace why.** The `useEffect` ran once (empty `[]` deps). At that moment, `updateCount` was `0`. JavaScript closures capture variables by reference to their declaring scope — but `updateCount` from `useState` is a primitive reassigned on each render. The closure captured the value `0` from the initial render. Subsequent renders create a new `updateCount` binding, but the interval callback has no reference to those new bindings.

4. **Verify the diagnosis.** Add `updateCount` to the dependency array temporarily. The counter now works correctly — but the interval is cleared and re-created on every render, which defeats the purpose of a stable interval and can cause timing drift.

5. **Apply the minimal fix.** Switch to the functional update form: `setUpdateCount(prev => prev + 1)`. The counter works, the interval is created once, and nothing inside the callback reads stale state.

## The Root Cause

React's `useState` values are immutable per-render — each render gets its own snapshot. When `useEffect` runs with `[]` dependencies, the closure it creates captures those per-render snapshots once. On tick 2, the interval callback still references the `updateCount` from render 1 (value: `0`), so it always computes `0 + 1 = 1`.

The setter's functional update form bypasses this entirely: `setUpdateCount(prev => prev + 1)` asks React to apply a transformation to the current state — React provides the current value as `prev` internally, so the callback never needs to close over `updateCount` at all.

## The Fix

Replace `setUpdateCount(updateCount + 1)` with `setUpdateCount(prev => prev + 1)`.

If the callback also needs to *read* `updateCount` for conditional logic (not just increment), the options are:
- Add it to the dependency array and accept interval re-creation on each change
- Store it in a `useRef` and read `countRef.current` inside the callback — refs are mutable and don't trigger re-renders

See `buggy.jsx` vs `fixed.jsx` for the full component.

## The Lesson

Any time you write a state setter inside a `useEffect` with a static dependency array, ask: does the new value depend on the old value? If yes and you're not using the functional update form, you have a stale closure.
