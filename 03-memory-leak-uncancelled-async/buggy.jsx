import { useState, useEffect } from "react";

async function fetchUserProfile(userId) {
  // Simulates a slow API — 1.5s response time to make the race window easy to hit
  await new Promise((r) => setTimeout(r, 1500));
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
    // BUG: no cleanup function is returned. If the component unmounts before
    // the fetch resolves (e.g., user navigates away during the 1.5s window),
    // the .then callback still fires and calls setProfile on a dead component.
    // React logs: "Can't perform a React state update on an unmounted component."
    fetchUserProfile(userId)
      .then((data) => setProfile(data))
      .catch((err) => setError(err.message));

    // Missing: return () => { /* cancel the fetch */ };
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
