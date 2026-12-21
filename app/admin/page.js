
"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        window.location.href = "/admin/dashboard";
      } else {
        setError(data.message || "Login failed");
      }
    } catch {
      setError("Connection error. Try again.");
    }

    setLoading(false);
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px"
    }}>
      <form onSubmit={handleLogin} style={{
        width: "100%",
        maxWidth: "380px",
        padding: "30px",
        border: "1px solid #d4af37",
        borderRadius: "15px",
        textAlign: "center"
      }}>
        <button
          type="button"
          onClick={handleBack}
          style={{
            display: "block",
            padding: "10px 18px",
            marginBottom: "20px",
            background: "linear-gradient(135deg, #d4af37, #f5df8b)",
            color: "#080808",
            border: 0,
            borderRadius: "7px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          ← BACK
        </button>

        <h1 style={{ color: "#d4af37" }}>👑 BPL ADMIN</h1>
        <p>Admin Login</p>

        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Username"
          required
          style={inputStyle}
        />

        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          required
          style={inputStyle}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button disabled={loading} style={buttonStyle}>
          {loading ? "PLEASE WAIT..." : "LOGIN"}
        </button>
      </form>
    </main>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "14px",
  marginTop: "15px",
  background: "#171717",
  color: "white",
  border: "1px solid #80651e",
  borderRadius: "7px"
};

const buttonStyle = {
  width: "100%",
  padding: "15px",
  marginTop: "20px",
  background: "#d4af37",
  color: "#080808",
  border: 0,
  borderRadius: "7px",
  fontWeight: "bold",
  cursor: "pointer"
};
