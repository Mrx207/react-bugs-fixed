# Case Study 04 — Race Condition in Async State

## The Bug

A product search component was showing wrong results. Typing "wireless mouse" would briefly show the correct results, then flash back to results for "wireles" — a partial query from a previous keystroke. The bug was inconsistent: fast typing on a slow connection triggered it reliably; on a fast connection it was hard to reproduce. No errors, no warnings. Just subtly wrong data that users noticed only because the results changed twice.

## The Setup

The search input fires an API call on every change event. Each keystroke dispatches a new request:

```jsx
async function handleChange(e) {
  const value = e.target.value;
  setQuery(value);
  const results = await searchProducts(value);
  setResults(results); // is this always the right response?
}
```

The assumption baked into this code: responses arrive in the same order as requests. That assumption fails on real networks.

## My Debugging Process

1. **Reproduce with artificial latency.** Add `await new Promise(r => setTimeout(r, Math.random() * 1000))` inside the mock API function to simulate variable response times. Type "abc" quickly. The results for "a" regularly arrive after the results for "abc" and overwrite them.

2. **Add request sequencing logs.** Log the query string at the time the request is fired and at the time the response arrives: `console.log('fired:', query)` and `console.log('received:', query, 'results:', data)`. On slow simulated connections, you'll see received logs arriving out of order — "received: ab" after "received: abc".

3. **Confirm the root cause.** JavaScript's `await` suspends the function body, but does not prevent the event handler from being called again. Each keystroke creates an independent async execution path. There is nothing to coordinate which response "wins" when they converge on `setResults`.

4. **Evaluate fix options.** Three common approaches:
   - **Ignore stale responses:** track the "latest query" in a ref; in the response handler, compare the response's query against the ref and discard if it doesn't match.
   - **Cancel stale requests with `AbortController`:** store the current controller in a ref; abort it before firing a new request. This stops the network request entirely rather than just discarding the response.
   - **Debounce:** delay firing requests until the user pauses typing. Reduces the problem but doesn't eliminate it — responses can still race.

5. **Apply `AbortController` via ref.** This is the most complete solution. Stale requests are cancelled at the network level, not just ignored after they arrive.

## The Root Cause

Async functions in JavaScript run concurrently — multiple calls to `handleChange` can be in-flight simultaneously, each suspended at different `await` points. When responses arrive, each resumes independently and calls `setResults`. The last `setResults` call wins, regardless of which request was most recent. On variable-latency networks, request N-1 can resolve after request N, overwriting correct results with stale ones.

This is a class of bug that only exists in asynchronous UI code with user-paced input. It cannot be caught by unit tests that test one request at a time.

## The Fix

Store the current `AbortController` in a `useRef`. Before firing a new request, call `abort()` on the previous one. The previous fetch rejects with `AbortError`, which is caught and silently discarded. Only the most recent request can ever reach `setResults`.

See `buggy.jsx` vs `fixed.jsx` for the full before/after.

## The Lesson

Any time user input drives a sequence of async requests, you need a mechanism to discard stale responses. `AbortController` with a ref is the most robust approach. Debouncing alone is not sufficient — it reduces frequency but doesn't prevent races on slow connections.
