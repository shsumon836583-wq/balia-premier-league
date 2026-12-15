"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
        <h1 style={{color:"#d4af37", textAlign:"center"}}>
          🏆 BPL ADMIN
        </h1>

        <p style={{textAlign:"center", color:"#aaa"}}>
          Admin Login
        </p>

        <form onSubmit={(e) => e.preventDefault()}>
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

          <button type="submit" style={buttonStyle}>
            LOGIN
          </button>
        </form>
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
  fontWeight: "bold"
};
