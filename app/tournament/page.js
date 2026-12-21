
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function TournamentPage() {
  const router = useRouter();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSeason, setSelectedSeason] = useState("all");

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    async function loadTournament() {
      try {
        const response = await fetch("/api/tournament-overview", {
          cache: "no-store"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Tournament data load failed");
        }

        setData(result);
      } catch (err) {
        setError("Tournament data load করা যাচ্ছে না।");
      } finally {
        setLoading(false);
      }
    }

    loadTournament();
  }, []);

  const fixtures = data?.fixtures || [];

  const filteredFixtures = useMemo(() => {
    if (selectedSeason === "all") return fixtures;

    return fixtures.filter(
      (match) => String(match.season) === selectedSeason
    );
  }, [fixtures, selectedSeason]);

  const completedMatches = filteredFixtures.filter(
    (match) =>
      match.status === "completed" &&
      match.result_published === true
  );

  const upcomingMatches = filteredFixtures.filter(
    (match) => match.status !== "completed"
  );

  const pendingResults = filteredFixtures.filter(
    (match) =>
      match.status === "completed" &&
      match.result_published !== true
  );

  const seasons = data?.overview?.seasons || [];
  const groups = data?.overview?.groups || [];

  const stats = [
    {
      title: "APPROVED PLAYERS",
      value: data?.overview?.total_players || 0,
      icon: "👥"
    },
    {
      title: "TOTAL MATCHES",
      value: filteredFixtures.length,
      icon: "⚽"
    },
    {
      title: "COMPLETED",
      value: completedMatches.length,
      icon: "🏆"
    },
    {
      title: "UPCOMING",
      value: upcomingMatches.length,
      icon: "🔥"
    }
  ];

  function MatchCard({ match, showResult }) {
    const p1 = Number(match.player1_score);
    const p2 = Number(match.player2_score);

    let winner = "";

    if (showResult && Number.isFinite(p1) && Number.isFinite(p2)) {
      if (p1 > p2) winner = match.player1_name;
      else if (p2 > p1) winner = match.player2_name;
      else winner = "DRAW";
    }

    return (
      <div style={styles.matchCard}>
        <div style={styles.matchTop}>
          <span>
            SEASON {match.season} · GROUP {match.group_name}
          </span>
          <span>
            DAY {match.match_day} · MATCH {match.match_no}
          </span>
        </div>

        <div style={styles.players}>
          <div style={styles.player}>
            <strong>{match.player1_name}</strong>
          </div>

          <div style={styles.score}>
            {showResult ? `${match.player1_score} - ${match.player2_score}` : "VS"}
          </div>

          <div style={styles.player}>
            <strong>{match.player2_name}</strong>
          </div>
        </div>

        <div style={styles.matchBottom}>
          <span>🕒 {match.match_time || "Time not announced"}</span>

          {showResult ? (
            <span style={styles.winner}>
              {winner === "DRAW" ? "🤝 DRAW" : `🏆 ${winner}`}
            </span>
          ) : (
            <span style={styles.pending}>UPCOMING</span>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <button onClick={handleBack} style={styles.backButton}>
          ← BACK
        </button>

        <h1 style={styles.heading}>👑 BPL TOURNAMENT</h1>
        <p style={styles.center}>Loading Tournament...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.page}>
        <button onClick={handleBack} style={styles.backButton}>
          ← BACK
        </button>

        <h1 style={styles.heading}>👑 BPL TOURNAMENT</h1>
        <p style={styles.error}>{error}</p>

        <button
          style={styles.button}
          onClick={() => window.location.reload()}
        >
          TRY AGAIN
        </button>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <button onClick={handleBack} style={styles.backButton}>
        ← BACK
      </button>

      <header style={styles.header}>
        <div style={styles.crown}>👑</div>
        <h1 style={styles.heading}>BPL TOURNAMENT</h1>
        <h2 style={styles.subheading}>
          BALIA PREMIER LEAGUE
        </h2>
        <p style={styles.tagline}>
          THE HOME OF eFOOTBALL CHAMPIONS
        </p>
      </header>

      <section style={styles.statsGrid}>
        {stats.map((item) => (
          <div key={item.title} style={styles.statCard}>
            <div style={styles.statIcon}>{item.icon}</div>
            <div style={styles.statValue}>{item.value}</div>
            <div style={styles.statTitle}>{item.title}</div>
          </div>
        ))}
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>🏆 TOURNAMENT SEASONS</h2>

        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
          style={styles.select}
        >
          <option value="all">ALL SEASONS</option>
          {seasons.map((season) => (
            <option key={season} value={String(season)}>
              SEASON {season}
            </option>
          ))}
        </select>

        <div style={styles.groups}>
          {groups.length > 0 ? (
            groups.map((group) => (
              <span key={group} style={styles.groupChip}>
                GROUP {group}
              </span>
            ))
          ) : (
            <span style={styles.muted}>No groups available</span>
          )}
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🔥 UPCOMING MATCHES ({upcomingMatches.length})
        </h2>

        {upcomingMatches.length > 0 ? (
          upcomingMatches.map((match) => (
            <MatchCard key={match.id} match={match} showResult={false} />
          ))
        ) : (
          <p style={styles.empty}>No upcoming matches.</p>
        )}
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🏆 PUBLISHED RESULTS ({completedMatches.length})
        </h2>

        {completedMatches.length > 0 ? (
          completedMatches.map((match) => (
            <MatchCard key={match.id} match={match} showResult={true} />
          ))
        ) : (
          <p style={styles.empty}>No published results yet.</p>
        )}
      </section>

      {pendingResults.length > 0 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            ⏳ RESULTS AWAITING PUBLICATION ({pendingResults.length})
          </h2>

          {pendingResults.map((match) => (
            <MatchCard key={match.id} match={match} showResult={false} />
          ))}
        </section>
      )}

      <footer style={styles.footer}>
        <div>👑 BALIA PREMIER LEAGUE</div>
        <p>OFFICIAL eFOOTBALL TOURNAMENT WEBSITE</p>
        <small>© BPL ALL RIGHTS RESERVED</small>
      </footer>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#080808",
    color: "#fff",
    padding: "20px 14px",
    fontFamily: "Arial, sans-serif",
    maxWidth: "1000px",
    margin: "0 auto"
  },

  backButton: {
    background: "linear-gradient(90deg,#b88b20,#f3d36b)",
    color: "#080808",
    border: "none",
    borderRadius: "7px",
    padding: "11px 20px",
    fontWeight: "bold",
    fontSize: "13px",
    cursor: "pointer",
    marginBottom: "15px"
  },

  header: {
    textAlign: "center",
    padding: "25px 10px",
    borderBottom: "1px solid #8f722b",
    marginBottom: "25px"
  },
  crown: {
    fontSize: "42px"
  },
  heading: {
    color: "#d4af37",
    fontSize: "30px",
    fontWeight: "900",
    margin: "8px 0"
  },
  subheading: {
    color: "#fff",
    fontSize: "17px",
    letterSpacing: "3px"
  },
  tagline: {
    color: "#b99b48",
    fontSize: "11px",
    letterSpacing: "2px"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "30px"
  },
  statCard: {
    background: "#171717",
    border: "1px solid #55451e",
    borderRadius: "12px",
    padding: "18px 8px",
    textAlign: "center"
  },
  statIcon: {
    fontSize: "25px"
  },
  statValue: {
    color: "#e4c15a",
    fontSize: "28px",
    fontWeight: "bold",
    margin: "7px 0"
  },
  statTitle: {
    color: "#aaa",
    fontSize: "10px",
    fontWeight: "bold",
    letterSpacing: "1px"
  },
  section: {
    marginBottom: "30px"
  },
  sectionTitle: {
    color: "#d4af37",
    fontSize: "17px",
    borderLeft: "4px solid #d4af37",
    paddingLeft: "10px",
    marginBottom: "15px"
  },
  select: {
    width: "100%",
    padding: "13px",
    background: "#191919",
    color: "#e4c15a",
    border: "1px solid #8f722b",
    borderRadius: "8px",
    fontSize: "14px"
  },
  groups: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "14px"
  },
  groupChip: {
    background: "#29220f",
    color: "#e4c15a",
    border: "1px solid #8f722b",
    padding: "7px 13px",
    borderRadius: "20px",
    fontSize: "12px"
  },
  matchCard: {
    background: "#171717",
    border: "1px solid #403719",
    borderRadius: "10px",
    padding: "14px",
    marginBottom: "12px"
  },
  matchTop: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "7px",
    color: "#b99b48",
    fontSize: "10px",
    marginBottom: "18px"
  },
  players: {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "center",
    gap: "8px",
    textAlign: "center"
  },
  player: {
    fontSize: "14px",
    overflowWrap: "anywhere"
  },
  score: {
    color: "#e4c15a",
    fontSize: "19px",
    fontWeight: "bold"
  },
  matchBottom: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "8px",
    borderTop: "1px solid #333",
    paddingTop: "12px",
    marginTop: "15px",
    color: "#aaa",
    fontSize: "11px"
  },
  winner: {
    color: "#e4c15a",
    fontWeight: "bold"
  },
  pending: {
    color: "#69b7ff",
    fontWeight: "bold"
  },
  empty: {
    background: "#171717",
    padding: "18px",
    borderRadius: "8px",
    color: "#999",
    textAlign: "center"
  },
  muted: {
    color: "#999",
    fontSize: "12px"
  },
  center: {
    textAlign: "center",
    color: "#d4af37"
  },
  error: {
    textAlign: "center",
    color: "#ff7777"
  },
  button: {
    display: "block",
    margin: "15px auto",
    padding: "12px 22px",
    background: "#d4af37",
    color: "#000",
    border: "none",
    borderRadius: "7px",
    fontWeight: "bold"
  },
  footer: {
    textAlign: "center",
    borderTop: "1px solid #55451e",
    padding: "22px 5px",
    color: "#d4af37",
    fontSize: "13px"
  }
};
