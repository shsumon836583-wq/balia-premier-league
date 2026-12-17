
"use client";

import { useState } from "react";

export default function AdminDashboard() {
  const [active, setActive] = useState("dashboard");

  const items = [
    ["player approval", "PLAYER APPROVAL"],
    ["registered players", "REGISTERED PLAYERS"],
    ["fixtures management", "FIXTURES MANAGEMENT"],
    ["match results", "MATCH RESULTS"],
    ["points table", "POINTS TABLE"],
    ["tournament settings", "TOURNAMENT SETTINGS"]
  ];

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      padding: "20px",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#d4af37", textAlign: "center" }}>
        👑 BPL ADMIN PANEL
      </h1>

      <p style={{ textAlign: "center", color: "#aaa" }}>
        BALIA PREMIER LEAGUE
      </p>

      <h2 style={{ color: "#d4af37" }}>ADMIN DASHBOARD</h2>

      <button onClick={() => setActive("dashboard")}>
        HOME
      </button>

      <section style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginTop: "20px"
      }}>
        {items.map(([id, name]) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            style={{
              padding: "22px 8px",
              background: active === id ? "#d4af37" : "#151515",
              color: active === id ? "#000" : "#d4af37",
              border: "1px solid #d4af37",
              borderRadius: "10px",
              fontWeight: "bold"
            }}
          >
            {name}
          </button>
        ))}
      </section>

      <section style={{
        marginTop: "25px",
        padding: "20px",
        border: "1px solid #d4af37",
        borderRadius: "10px"
      }}>
        <h2 style={{ color: "#d4af37" }}>
          {active === "dashboard"
            ? "WELCOME ADMIN"
            : items.find(item => item[0] === active)?.[1]}
        </h2>

        <p style={{ color: "#aaa" }}>
          {active === "dashboard"
            ? "Balia Premier League Management"
            : "এই বিভাগের Database সংযোগ পরের ধাপে চালু করব।"}
        </p>
      </section>
    </main>
  );
}
