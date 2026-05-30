# React Bugs I've Fixed — A Debugging Case Study Collection

I'm Rushikesh Deshmukh, a React developer with 2.5+ years working on a production MERN-based enterprise web client. This repo collects real-world React bugs I've debugged, with the symptom, my diagnosis approach, the fix, and the lesson learned. It's meant to demonstrate how I think about debugging, not just what I can build.

---

## Table of Contents

| # | Bug | Category | Difficulty |
|---|-----|----------|------------|
| [01](./01-stale-closure-useeffect/) | Stale closure in `useEffect` interval | Hooks / Closures | Medium |
| [02](./02-infinite-rerender-object-deps/) | Infinite re-render from object dependency | `useEffect` / Referential equality | Medium |
| [03](./03-memory-leak-uncancelled-async/) | Memory leak from uncancelled async request | Lifecycle / Cleanup | Medium |
| [04](./04-race-condition-async-state/) | Race condition in async state updates | Async / Concurrency | Hard |
| [05](./05-unnecessary-rerenders-context/) | Unnecessary re-renders from shared Context | Context / Performance | Hard |

---

## Why This Matters

Most React bugs in production aren't framework bugs — they're subtle misuse of hooks, effects, and state. A component that silently shows stale data, or one that hammers an API on every keystroke, or a memory leak that only surfaces after ten minutes of use: these are harder to catch than a failing test and more expensive to ignore.

Knowing how to identify and fix them is more valuable than knowing how to build new features. Any developer can follow a tutorial and wire up a form. Fewer can sit with a broken production component, form a hypothesis about what the runtime is actually doing, and verify it systematically.

These bugs share a common trait: they're invisible at first glance, they pass code review, and they only reveal themselves under specific conditions — a fast user, a slow network, a navigation event. That's what makes them expensive.

---

## What Each Case Study Covers

Each entry follows a consistent structure:

- **The Bug** — the symptom as a user or QA engineer would report it
- **The Setup** — enough code context to understand where the bug lives, without giving away the fix
- **My Debugging Process** — the actual steps I'd take to investigate, using React DevTools, console instrumentation, and isolation techniques
- **The Root Cause** — the technical explanation of why it happens
- **The Fix** — the minimal change that resolves it, with full before/after in `buggy.jsx` and `fixed.jsx`
- **The Lesson** — what to watch for next time

---

## Hire Me for React Bug Fixing

If you have a React codebase with persistent bugs, performance issues, or mysterious behavior that's eating sprint capacity — I can help.

I specialize in diagnosing and resolving the kinds of bugs that slip through automated testing: state consistency issues, async edge cases, performance regressions, and hook misuse. I've spent 2.5+ years debugging a production MERN stack application at scale.

- **Upwork:** [upwork.com/freelancers/~YOURID](https://www.upwork.com/freelancers/~YOURID)
- **LinkedIn:** [linkedin.com/in/YOURPROFILE](https://linkedin.com/in/YOURPROFILE)
- **Email:** your@email.com
