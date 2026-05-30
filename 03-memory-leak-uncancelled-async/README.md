# Case Study 03 — Memory Leak from Uncancelled Async Request

## The Bug

A user profile page was logging a warning in the browser console: `Warning: Can't perform a React state update on an unmounted component. This is a no-op, but it indicates a memory leak in your application.` The warning only appeared when users navigated away from the profile page quickly — clicking the back button or switching routes before the profile data finished loading. The component worked correctly when left to load normally.

## The Setup

The component fetches user profile data inside a `useEffect` when a `userId` prop changes. Nothing unusual at first glance:

```jsx
useEffect(() => {
  fetchUserProfile(userId)
    .then((data) => setProfile(data))
    .catch((err) => setError(err.message));
}, [userId]);
```

The problem isn't visible from reading the code — it only manifests at runtime, under a specific timing condition: the component unmounts while a fetch is in-flight.

## My Debugging Process

1. **Reproduce the warning reliably.** Throttle the network in DevTools to "Slow 3G". Navigate to the profile page, then immediately navigate away. The warning appears in the console every time. Without throttling, the fetch completes before the user can navigate away, so the bug hides.

2. **Read the stack trace.** The warning points directly to the `setProfile(data)` call inside the `.then`. This confirms the fetch resolved after the component was already unmounted, and the callback tried to update state on a ghost component.

3. **Understand why React warns.** When a component unmounts, React tears down its state and fiber. Calling a state setter after teardown is a no-op, but React's warning tells you there's a reference to a destroyed component still alive somewhere — a classic memory leak indicator. In production (React 18+) the warning was removed, but the underlying leak remains.

4. **Check for a cleanup return.** The `useEffect` has no `return` statement. There's no mechanism to tell the pending fetch to stop when the component unmounts. The fetch will resolve and the `.then` callback will fire regardless of component lifecycle.

5. **Apply the fix.** Create an `AbortController` at the start of the effect, pass its `signal` to `fetch`, and return `controller.abort()` from the cleanup. When the component unmounts (or `userId` changes), React calls the cleanup, which cancels the in-flight request and prevents the `.then` from calling `setProfile`.

## The Root Cause

`useEffect` callbacks run after render and can start async work. React's cleanup mechanism (the function returned from `useEffect`) is designed to cancel that work when the component unmounts or when the effect is about to re-run. If you don't return a cleanup function, React has no way to stop the async work — it will resolve and attempt to update state regardless of whether the component still exists.

`AbortController` is the browser-native API for cancelling `fetch` requests. Passing `controller.signal` to fetch makes the request abort-aware. When `controller.abort()` is called, the fetch rejects with a `DOMException` named `"AbortError"` — which must be caught and silently ignored, since it's expected behavior, not an error.

## The Fix

1. Create an `AbortController` inside the effect
2. Pass `{ signal: controller.signal }` to the `fetch` call
3. Return `() => controller.abort()` as the cleanup function
4. In the catch handler, check `err.name !== "AbortError"` before setting error state

See `buggy.jsx` vs `fixed.jsx` for the full before/after.

## The Lesson

Every `useEffect` that starts async work should return a cleanup that cancels it. If the async function doesn't accept an abort signal directly, use an `isMounted` ref as a fallback guard — but prefer `AbortController` since it actually stops the network request rather than just ignoring the response.
