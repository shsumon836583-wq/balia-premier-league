
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PlayerDashboard() {
  const router = useRouter();

  const [player, setPlayer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [standing, setStanding] = useState(null);
  const [standings, setStandings] = useState([]);
  const [season, setSeason] = useState(3);
  const [group, setGroup] = useState("");
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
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

          throw new Error(
            data.error || "Dashboard loading failed"
          );
        }

        setPlayer(data.player);
        setMatches(data.matches || []);
        setStanding(data.myStanding || null);
        setStandings(data.standings || []);
        setSeason(data.season || 3);
        setGroup(data.group || "");

      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    if (logoutLoading) return;

    setLogoutLoading(true);

    try {
      const response = await fetch("/api/player-logout", {
        method: "POST",
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Logout failed");
      }

      router.replace("/player-login");
      router.refresh();

    } catch (err) {
      setError(err.message || "Logout failed");
      setLogoutLoading(false);
    }
  }

  const gold = "#d4af37";

  const cardStyle = {
    background: "#151515",
    border: "1px solid #80651e",
    borderRadius: "10px",
    padding: "16px",
    marginBottom: "15px"
  };

  const statBox = {
    background: "#211b0e",
    border: "1px solid #80651e",
    borderRadius: "8px",
    padding: "13px 5px",
    textAlign: "center"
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

      <header style={{
        textAlign: "center",
        padding: "20px"
      }}>
        <h1 style={{ color: gold }}>
          🏆 BPL PLAYER DASHBOARD
        </h1>

        <p style={{ color: "#aaa" }}>
          BALIA PREMIER LEAGUE - SEASON {season}
        </p>

        <button
          onClick={handleLogout}
          disabled={logoutLoading}
          style={{
            background: "#8b1e1e",
            color: "white",
            border: "1px solid #c44",
            borderRadius: "8px",
            padding: "13px 30px",
            fontWeight: "bold",
            fontSize: "15px",
            cursor: logoutLoading ? "not-allowed" : "pointer",
            opacity: logoutLoading ? 0.6 : 1,
            marginTop: "12px"
          }}
        >
          {logoutLoading ? "LOGGING OUT..." : "🚪 LOGOUT"}
        </button>
      </header>

      {error && (
        <p style={{
          color: "#ff5555",
          textAlign: "center"
        }}>
          {error}
        </p>
      )}

      {player && (
        <>
          {/* PLAYER PROFILE */}

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>
              👤 MY PROFILE
            </h2>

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

          {/* GROUP PERFORMANCE */}

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>
              🏆 MY GROUP PERFORMANCE
            </h2>

            {group ? (
              <>
                <p style={{ color: "#aaa" }}>
                  Season {season} • Group {group}
                </p>

                {standing ? (
                  <>
                    <div style={{
                      textAlign: "center",
                      padding: "15px",
                      background: "#211b0e",
                      borderRadius: "9px",
                      marginBottom: "15px"
                    }}>
                      <p style={{ color: "#aaa" }}>
                        CURRENT GROUP POSITION
                      </p>

                      <h1 style={{
                        color: gold,
                        fontSize: "42px",
                        margin: "8px"
                      }}>
                        #{standing.position}
                      </h1>

                      <h3 style={{
                        color: standing.position <= 2
                          ? "#4ade80"
                          : "#fbbf24"
                      }}>
                        {standing.position <= 2
                          ? "🏆 QUALIFIED"
                          : "⚔️ FIGHTING FOR QUALIFICATION"}
                      </h3>

                      <p style={{
                        color: "#aaa",
                        fontSize: "12px"
                      }}>
                        Top 2 players qualify • Current standings only
                      </p>
                    </div>

                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "9px"
                    }}>
                      {[
                        ["PLAYED", standing.P],
                        ["WIN", standing.W],
                        ["DRAW", standing.D],
                        ["LOSS", standing.L],
                        ["GF", standing.GF],
                        ["GA", standing.GA],
                        ["GD", standing.GD],
                        ["POINTS", standing.PTS],
                        ["POSITION", `#${standing.position}`]
                      ].map(([label, value]) => (
                        <div key={label} style={statBox}>
                          <p style={{
                            color: "#aaa",
                            fontSize: "11px",
                            margin: "3px"
                          }}>
                            {label}
                          </p>

                          <h2 style={{
                            color: gold,
                            margin: "7px 0"
                          }}>
                            {value}
                          </h2>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p style={{ color: "#aaa" }}>
                    এখনো কোনো প্রকাশিত ফলাফল নেই।
                    ম্যাচের ফলাফল প্রকাশ হলে Points ও Position দেখা যাবে।
                  </p>
                )}
              </>
            ) : (
              <p style={{ color: "#aaa" }}>
                তোমার Group Fixture এখনো তৈরি হয়নি।
              </p>
            )}
          </section>

          {/* COMPLETE GROUP POINTS TABLE */}

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>
              📊 GROUP POINTS TABLE
            </h2>

            {standings.length > 0 ? (
              <div style={{
                width: "100%",
                overflowX: "auto"
              }}>
                <table style={{
                  width: "100%",
                  minWidth: "540px",
                  borderCollapse: "collapse",
                  fontSize: "12px",
                  background: "#111"
                }}>
                  <thead>
                    <tr style={{
                      color: gold,
                      background: "#292929"
                    }}>
                      {[
                        "POS",
                        "PLAYER",
                        "P",
                        "W",
                        "D",
                        "L",
                        "GD",
                        "PTS"
                      ].map((h) => (
                        <th key={h} style={{
                          padding: "10px 6px"
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {standings.map((p) => (
                      <tr
                        key={p.name}
                        style={{
                          textAlign: "center",
                          background:
                            p.name.trim().toLowerCase() ===
                            player.player_name.trim().toLowerCase()
                              ? "#30250e"
                              : "transparent",
                          borderBottom: "1px solid #333"
                        }}
                      >
                        <td style={{ padding: "10px 5px" }}>
                          {p.position}
                        </td>

                        <td style={{
                          padding: "10px 5px",
                          textAlign: "left",
                          color: gold,
                          fontWeight: "bold"
                        }}>
                          {p.name}
                        </td>

                        {[
                          "P",
                          "W",
                          "D",
                          "L",
                          "GD",
                          "PTS"
                        ].map((key) => (
                          <td key={key} style={{
                            padding: "10px 5px"
                          }}>
                            {p[key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: "#aaa" }}>
                এখনো কোনো প্রকাশিত ম্যাচের ফলাফল নেই।
              </p>
            )}

            <p style={{
              color: "#aaa",
              fontSize: "12px",
              marginTop: "12px"
            }}>
              Win = 3 Points • Draw = 1 Point • Loss = 0 Points
            </p>

            <button
              onClick={() => router.push("/points-table")}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "12px",
                background: gold,
                color: "black",
                border: "none",
                borderRadius: "7px",
                fontWeight: "bold",
                fontSize: "15px",
                cursor: "pointer"
              }}
            >
              VIEW FULL POINTS TABLE
            </button>
          </section>

          {/* MATCH FIXTURES */}

          <section style={cardStyle}>
            <h2 style={{ color: gold }}>
              ⚽ MY MATCH FIXTURES
            </h2>

            {matches.length === 0 ? (
              <p style={{ color: "#aaa" }}>
                No matches scheduled yet.
              </p>
            ) : (
              matches.map((match) => {
                const published =
                  match.status === "completed" &&
                  match.result_published === true &&
                  match.player1_score !== null &&
                  match.player1_score !== undefined &&
                  match.player2_score !== null &&
                  match.player2_score !== undefined;

                return (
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

                    <p>Season: {match.season || season}</p>
                    <p>Group: {match.group_name}</p>
                    <p>Match Day: {match.match_day}</p>
                    <p>Match No: {match.match_no}</p>
                    <p>Time: {match.match_time || "Not announced"}</p>

                    {published ? (
                      <p style={{
                        color: "#4ade80",
                        fontWeight: "bold"
                      }}>
                        RESULT: {match.player1_score} - {match.player2_score}
                      </p>
                    ) : (
                      <p style={{ color: "#aaa" }}>
                        Result: Not published yet
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </section>
        </>
      )}

    </main>
  );
}
