
"use client";

import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const [active, setActive] = useState("dashboard");
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const items = [
    ["player-approval", "PLAYER APPROVAL"],
    ["registered-players", "REGISTERED PLAYERS"],
    ["fixtures-management", "FIXTURES MANAGEMENT"],
    ["match-results", "MATCH RESULTS"],
    ["points-table", "POINTS TABLE"],
    ["tournament-settings", "TOURNAMENT SETTINGS"],
    ["announcements", "ANNOUNCEMENTS"],
    ["payments", "PAYMENTS"]
  ];

  async function loadPlayers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/players", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Players load failed");
      }

      setPlayers(data.players || []);
    } catch (err) {
      setError(err.message || "Connection error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (
      active === "registered-players" ||
      active === "player-approval"
    ) {
      loadPlayers();
    }
  }, [active]);

  const current = items.find(item => item[0] === active);

  const pendingPlayers = players.filter(
    player => player.status === "pending"
  );

  const displayedPlayers =
    active === "player-approval"
      ? pendingPlayers
      : players;

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      padding: "20px",
      fontFamily: "Arial"
    }}>

      <h1 style={{
        color: "#d4af37",
        textAlign: "center"
      }}>
        👑 BPL ADMIN PANEL
      </h1>

      <h2 style={{ color: "#d4af37" }}>
        {current ? current[1] : "ADMIN DASHBOARD"}
      </h2>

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
              padding: "20px 8px",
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

      {(active === "registered-players" ||
        active === "player-approval") && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>

          <h2 style={{ color: "#d4af37" }}>
            {active === "player-approval"
              ? "PENDING PLAYERS"
              : "ALL REGISTERED PLAYERS"}
          </h2>

          <p>
            Total Registered: {players.length}
          </p>

          <p>
            Pending Approval: {pendingPlayers.length}
          </p>

          <button
            onClick={loadPlayers}
            style={{
              padding: "10px 16px",
              background: "#d4af37",
              border: 0,
              borderRadius: "6px",
              fontWeight: "bold"
            }}
          >
            REFRESH PLAYERS
          </button>

          {loading && <p>Loading players...</p>}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {!loading && !error && displayedPlayers.length === 0 && (
            <p>No players found.</p>
          )}

          {displayedPlayers.map(player => (
            <div
              key={player.id}
              style={{
                marginTop: "15px",
                padding: "15px",
                background: "#171717",
                border: "1px solid #80651e",
                borderRadius: "8px"
              }}
            >
              <h3 style={{ color: "#d4af37" }}>
                {player.player_name}
              </h3>

              <p>District: {player.district}</p>
              <p>Phone: {player.phone_number}</p>
              <p>Team: {player.team_name}</p>
              <p>eFootball ID: {player.efootball_user_id}</p>

              <p>
                Status: {player.status || "pending"}
              </p>
            </div>
          ))}
        </section>
      )}

      {active === "dashboard" && (
        <section style={{
          marginTop: "25px",
          padding: "20px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>
            WELCOME ADMIN
          </h2>
          <p>Balia Premier League Management System</p>
        </section>
      )}

    </main>
  );
}
