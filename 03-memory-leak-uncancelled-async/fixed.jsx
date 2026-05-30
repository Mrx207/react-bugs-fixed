import { useState, useEffect } from "react";

// The signal parameter makes this function abort-aware.
// Passing it through to fetch means the browser will cancel the
// network request itself when abort() is called — not just ignore the response.
async function fetchUserProfile(userId, signal) {
  await new Promise((r) => setTimeout(r, 1500));
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  return {
    id: userId,
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
    role: "Senior Engineer",
    joinedAt: "March 2021",
  };
}

export default function UserProfile({ userId }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // FIX: one AbortController per effect invocation
    const controller = new AbortController();

    fetchUserProfile(userId, controller.signal)
      .then((data) => setProfile(data))
      .catch((err) => {
        // FIX: AbortError is the expected outcome of cleanup — not an error.
        // Any other error (network failure, 4xx/5xx) is a real problem.
        if (err.name !== "AbortError") setError(err.message);
      });

    // FIX: cleanup runs when the component unmounts OR before the effect
    // re-runs with a new userId. Either way, the in-flight request is cancelled.
    return () => controller.abort();
  }, [userId]);

  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  if (!profile) return <p>Loading profile...</p>;

  return (
    <div style={{ fontFamily: "sans-serif", padding: "1rem" }}>
      <h2>{profile.name}</h2>
      <p>{profile.role}</p>
      <p>{profile.email}</p>
      <p style={{ color: "#888", fontSize: "0.875rem" }}>
        Member since {profile.joinedAt}
      </p>
    </div>
  );
}
