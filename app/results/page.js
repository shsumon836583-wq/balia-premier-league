
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ResultsPage() {
  const router = useRouter();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [seasonFilter, setSeasonFilter] = useState("all");

  const gold = "#d4af37";

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    async function loadResults() {
      try {
        const response = await fetch("/api/public-results", {
          cache: "no-store"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Results loading failed");
        }

        setResults(data.results || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  const seasons = [
    ...new Set(results.map(match => String(match.season)))
  ].sort((a, b) => Number(b) - Number(a));

  const filteredResults = results.filter(match => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      !searchText ||
      match.player1_name?.toLowerCase().includes(searchText) ||
      match.player2_name?.toLowerCase().includes(searchText) ||
      match.player1_district?.toLowerCase().includes(searchText) ||
      match.player2_district?.toLowerCase().includes(searchText);

    const matchesSeason =
      seasonFilter === "all" ||
      String(match.season) === seasonFilter;

    return matchesSearch && matchesSeason;
  });

  const cardStyle = {
    background: "#151515",
    border: "1px solid #80651e",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "15px"
  };

  const backButtonStyle = {
    background: gold,
    color: "#080808",
    border: "1px solid #f0d36b",
    borderRadius: "7px",
    padding: "11px 18px",
    fontWeight: "900",
    fontSize: "13px",
    cursor: "pointer",
    marginBottom: "12px"
  };

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#080808",
        color: gold,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        padding: "20px"
      }}>
        <button
          style={backButtonStyle}
          onClick={handleBack}
        >
          ← BACK
        </button>

        <div style={{
          width: "100%",
          flex: 1,
          display: "grid",
          placeItems: "center"
        }}>
          Loading BPL Match Results...
        </div>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: "16px"
    }}>

      <button
        style={backButtonStyle}
        onClick={handleBack}
      >
        ← BACK
      </button>

      <header style={{
        textAlign: "center",
        padding: "25px 10px"
      }}>
        <h1 style={{
          color: gold,
          fontSize: "28px"
        }}>
          🏆 BPL MATCH RESULTS
        </h1>

        <p style={{ color: "#aaa" }}>
          BALIA PREMIER LEAGUE
        </p>

        <p style={{
          color: "#4ade80",
          fontWeight: "bold"
        }}>
          OFFICIAL PUBLISHED RESULTS
        </p>
      </header>

      <section style={{
        ...cardStyle,
        textAlign: "center"
      }}>
        <h2 style={{
          color: gold,
          fontSize: "32px",
          margin: "5px"
        }}>
          {results.length}
        </h2>

        <p style={{ color: "#aaa", margin: "5px" }}>
          TOTAL PUBLISHED MATCHES
        </p>
      </section>

      {error && (
        <p style={{
          color: "#ff5555",
          textAlign: "center"
        }}>
          {error}
        </p>
      )}

      <section style={cardStyle}>
        <h3 style={{ color: gold }}>
          🔎 SEARCH MATCH
        </h3>

        <input
          type="text"
          placeholder="Player name or district..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "13px",
            background: "#222",
            color: "white",
            border: "1px solid #80651e",
            borderRadius: "7px",
            marginBottom: "12px"
          }}
        />

        <select
          value={seasonFilter}
          onChange={e => setSeasonFilter(e.target.value)}
          style={{
            width: "100%",
            padding: "13px",
            background: "#222",
            color: "white",
            border: "1px solid #80651e",
            borderRadius: "7px"
          }}
        >
          <option value="all">All Seasons</option>

          {seasons.map(season => (
            <option key={season} value={season}>
              Season {season}
            </option>
          ))}
        </select>
      </section>

      <h2 style={{ color: gold }}>
        ⚽ PUBLISHED MATCHES ({filteredResults.length})
      </h2>

      {filteredResults.length === 0 ? (
        <section style={{
          ...cardStyle,
          textAlign: "center"
        }}>
          <p style={{ color: "#aaa" }}>
            No published match results found.
          </p>
        </section>
      ) : (
        filteredResults.map(match => {
          const p1Score = Number(match.player1_score);
          const p2Score = Number(match.player2_score);

          const winner =
            p1Score > p2Score
              ? match.player1_name
              : p2Score > p1Score
                ? match.player2_name
                : "DRAW";

          return (
            <section key={match.id} style={cardStyle}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px",
                color: "#aaa",
                fontSize: "12px"
              }}>
                <span>
                  Season {match.season} • Group {match.group_name}
                </span>

                <span>
                  Match Day {match.match_day} • Match #{match.match_no}
                </span>
              </div>

              {match.result_banner_url && (
                <div style={{
                  marginTop: "15px",
                  marginBottom: "15px"
                }}>
                  <img
                    src={match.result_banner_url}
                    alt={`Match ${match.match_no} result banner`}
                    style={{
                      width: "100%",
                      height: "auto",
                      maxHeight: "500px",
                      objectFit: "contain",
                      display: "block",
                      borderRadius: "9px",
                      background: "#080808"
                    }}
                  />

                  <p style={{
                    color: gold,
                    textAlign: "center",
                    fontSize: "10px",
                    fontWeight: "bold",
                    letterSpacing: "2px",
                    marginTop: "8px"
                  }}>
                    OFFICIAL MATCH RESULT BANNER
                  </p>
                </div>
              )}

              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                alignItems: "center",
                gap: "10px",
                textAlign: "center",
                padding: "22px 0"
              }}>
                <div>
                  <h3 style={{
                    color: gold,
                    fontSize: "16px",
                    overflowWrap: "anywhere"
                  }}>
                    {match.player1_name}
                  </h3>

                  <p style={{
                    color: "#aaa",
                    fontSize: "12px"
                  }}>
                    {match.player1_district || ""}
                  </p>
                </div>

                <div>
                  <h1 style={{
                    color: "white",
                    fontSize: "28px",
                    margin: 0
                  }}>
                    {match.player1_score} - {match.player2_score}
                  </h1>

                  <p style={{
                    color: "#aaa",
                    fontSize: "11px"
                  }}>
                    FULL TIME
                  </p>
                </div>

                <div>
                  <h3 style={{
                    color: gold,
                    fontSize: "16px",
                    overflowWrap: "anywhere"
                  }}>
                    {match.player2_name}
                  </h3>

                  <p style={{
                    color: "#aaa",
                    fontSize: "12px"
                  }}>
                    {match.player2_district || ""}
                  </p>
                </div>
              </div>

              <div style={{
                textAlign: "center",
                background: "#211b0e",
                padding: "10px",
                borderRadius: "7px"
              }}>
                <p style={{
                  color: "#4ade80",
                  fontWeight: "bold",
                  margin: "4px"
                }}>
                  {winner === "DRAW"
                    ? "🤝 MATCH DRAW"
                    : `🏆 WINNER: ${winner}`}
                </p>

                <p style={{
                  color: "#aaa",
                  fontSize: "12px",
                  margin: "4px"
                }}>
                  {match.match_time || "Match completed"}
                </p>
              </div>
            </section>
          );
        })
      )}

      <footer style={{
        textAlign: "center",
        padding: "25px",
        color: "#777",
        fontSize: "12px"
      }}>
        © BALIA PREMIER LEAGUE • OFFICIAL RESULTS
      </footer>

    </main>
  );
}
