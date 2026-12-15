
"use client";

import { useState } from "react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const ADMIN_UID = "e931d456-c8f4-4384-a744-292ab7919c2f";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_KEY,
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || data.message || "Login failed");
      }

      if (data.user?.id !== ADMIN_UID) {
        throw new Error("You are not authorized as Admin.");
      }

      localStorage.setItem("bpl_admin_token", data.access_token);
      setLoggedIn(true);
      setMessage("Admin Login Successful!");
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("bpl_admin_token");
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    setMessage("");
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
      <div style={{
        width: "100%",
        maxWidth: "380px",
        border: "1px solid #d4af37",
        borderRadius: "15px",
        padding: "25px"
      }}>
        <h1 style={{ color: "#d4af37", textAlign: "center" }}>
          BPL ADMIN
        </h1>

        {loggedIn ? (
          <>
            <h2>Welcome Admin!</h2>
            <p>Admin Login Successful.</p>
            <button onClick={logout} style={buttonStyle}>
              LOGOUT
            </button>
          </>
        ) : (
          <>
            <p style={{ textAlign: "center", color: "#aaa" }}>
              Admin Login
            </p>

            <form onSubmit={handleLogin}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                required
                style={inputStyle}
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                style={inputStyle}
              />

              <button type="submit" disabled={loading} style={buttonStyle}>
                {loading ? "PLEASE WAIT..." : "LOGIN"}
              </button>
            </form>
          </>
        )}

        {message && (
          <p style={{ color: "#d4af37", textAlign: "center" }}>
            {message}
          </p>
        )}
      </div>
    </main>
  );
}

const inputStyle = {
  width: "100%",
  padding: "13px",
  margin: "10px 0 20px",
  boxSizing: "border-box",
  background: "#181818",
  color: "white",
  border: "1px solid #80651e",
  borderRadius: "7px"
};

const buttonStyle = {
  width: "100%",
  padding: "14px",
  background: "#d4af37",
  color: "#080808",
  border: "none",
  borderRadius: "7px",
  fontWeight: "bold",
  cursor: "pointer"
};
