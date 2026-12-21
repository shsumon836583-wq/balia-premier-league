"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PlayerDashboard() {
  const router = useRouter();

  const [player, setPlayer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/player-dashboard", {
          cache: "no-store"
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            router.replace("/player-login");
            return;
          }

          throw new Error(data.error || "Dashboard loading failed");
        }

        setPlayer(data.player);
        setMatches(data.matches || []);

      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  const gold = "#d4af37";

  const cardStyle = {
    background: "#151515",
    border: "1px solid #80651e",
    borderRadius: "10px",
    padding: "16px",
    marginBottom: "15px"
  };

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#080808",
        color: gold,
        display: "grid",
        placeItems: "center"
      }}>
        Loading Player Dashboard...
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: "18px"
    }}>

      <header style={{ textAlign: "center", padding: "20px" }}>
        <h1 style={{ color: gold }}>
          🏆 BPL PLAYER DASHBOARD
        </h1>
        <p style={{ color: "#aaa" }}>
          BALIA PREMIER LEAGUE - SEASON 3
        </p>
      </header>

      {error && (
        <p style={{ color: "#ff5555", textAlign: "center" }}>
          {error}
        </p>
      )}

      {player && (
        <>
          <section style={cardStyle}>
            <h2 style={{ color: gold }}>👤 MY PROFILE</h2>

            <p><b>Name:</b> {player.player_name}</p>
            <p><b>District:</b> {player.district}</p>
            <p><b>Phone:</b> {player.phone_number}</p>
            <p><b>Team:</b> {player.team_name}</p>
            <p><b>eFootball ID:</b> {player.efootball_user_id}</p>

            <p style={{ color: "#4ade80" }}>
              Registration: APPROVED
            </p>

            <p style={{ color: "#4ade80" }}>
              Payment: APPROVED
            </p>
          </section>

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>⚽ MY MATCH FIXTURES</h2>

            {matches.length === 0 ? (
              <p style={{ color: "#aaa" }}>
                No matches scheduled yet.
              </p>
            ) : (
              matches.map((match) => (
                <div
                  key={match.id}
                  style={{
                    background: "#211b0e",
                    padding: "14px",
                    borderRadius: "8px",
                    marginBottom: "12px"
                  }}
                >
                  <h3 style={{ color: gold }}>
                    {match.player1_name} VS {match.player2_name}
                  </h3>

                  <p>Group: {match.group_name}</p>
                  <p>Match Day: {match.match_day}</p>
                  <p>Match No: {match.match_no}</p>
                  <p>Time: {match.match_time || "Not announced"}</p>

                  {match.player1_score !== null &&
                   match.player1_score !== undefined &&
                   match.player2_score !== null &&
                   match.player2_score !== undefined && (
                    <p style={{ color: "#4ade80" }}>
                      Result: {match.player1_score} - {match.player2_score}
                    </p>
                  )}
                </div>
              ))
            )}
          </section>

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>📊 GROUP POINTS TABLE</h2>
            <p style={{ color: "#ccc" }}>
              View the current group standings and qualification updates.
            </p>

            <button
              onClick={() => router.push("/points-table")}
              style={{
                width: "100%",
                padding: "13px",
                background: gold,
                color: "black",
                border: "none",
                borderRadius: "7px",
                fontWeight: "bold",
                fontSize: "15px"
              }}
            >
              VIEW POINTS TABLE
            </button>
          </section>
        </>
      )}

    </main>
  );
}
