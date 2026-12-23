
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PlayerLogin() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("/api/player-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone_number: phone.trim(),
          password
        }),
        signal: controller.signal
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (!data.success) {
        throw new Error("Login unsuccessful");
      }

      router.replace("/player-dashboard");

    } catch (err) {
      if (err.name === "AbortError") {
        setError("Server response timeout. Please try again.");
      } else {
        setError(err.message || "Something went wrong");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    marginBottom: "18px",
    background: "#171717",
    color: "white",
    border: "1px solid #80651e",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "15px"
  };

  const linkButtonStyle = {
    display: "block",
    width: "100%",
    padding: "13px",
    background: "transparent",
    color: "#d4af37",
    border: "1px solid #d4af37",
    borderRadius: "7px",
    fontSize: "14px",
    fontWeight: "bold",
    textAlign: "center",
    textDecoration: "none",
    boxSizing: "border-box",
    marginTop: "12px"
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: "20px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center"
    }}>
      <section style={{
        width: "100%",
        maxWidth: "420px",
        padding: "25px",
        background: "#101010",
        border: "1px solid #d4af37",
        borderRadius: "12px",
        boxSizing: "border-box"
      }}>

        <button
          type="button"
          onClick={handleBack}
          style={{
            background: "linear-gradient(90deg,#b88b20,#f3d36b)",
            color: "#080808",
            border: "none",
            borderRadius: "7px",
            padding: "11px 20px",
            fontWeight: "bold",
            fontSize: "13px",
            cursor: "pointer",
            marginBottom: "15px"
          }}
        >
          ← BACK
        </button>

        <h1 style={{
          color: "#d4af37",
          textAlign: "center"
        }}>
          🏆 BPL PLAYER LOGIN
        </h1>

        <p style={{
          color: "#aaa",
          textAlign: "center"
        }}>
          Balia Premier League Season 3
        </p>

        <form onSubmit={handleLogin}>

          <label>Phone Number</label>

          <input
            style={inputStyle}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your registered phone number"
            required
          />

          <label>Password</label>

          <input
            style={inputStyle}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              background: "#d4af37",
              color: "black",
              border: "none",
              borderRadius: "7px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>

        </form>

        {error && (
          <p style={{
            color: "#ff5555",
            textAlign: "center",
            marginTop: "18px"
          }}>
            {error}
          </p>
        )}

        <div style={{
          marginTop: "22px",
          borderTop: "1px solid #333",
          paddingTop: "15px"
        }}>

          <a
            href="/forgot-password"
            style={linkButtonStyle}
          >
            🔐 FORGOT PASSWORD?
          </a>

          <a
            href="/registration"
            style={{
              ...linkButtonStyle,
              background: "linear-gradient(90deg,#b88b20,#f3d36b)",
              color: "#080808",
              border: "none"
            }}
          >
            📝 NEW PLAYER? REGISTER NOW
          </a>

        </div>

        <p style={{
          textAlign: "center",
          color: "#aaa",
          fontSize: "13px",
          marginTop: "20px"
        }}>
          Registration and payment approval required before login.
        </p>

        <p style={{
          textAlign: "center",
          marginTop: "15px"
        }}>
          <a href="/" style={{ color: "#d4af37" }}>
            ← Back to Home
          </a>
        </p>

      </section>
    </main>
  );
}
