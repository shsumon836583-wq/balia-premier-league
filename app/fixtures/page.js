
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function FixturesPage() {
  const router = useRouter();

  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [season, setSeason] = useState("all");
  const [group, setGroup] = useState("all");
  const [search, setSearch] = useState("");

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    async function loadFixtures() {
      try {
        const response = await fetch("/api/tournament-overview", {
          cache: "no-store"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Failed");
        }

        setFixtures(result.fixtures || []);
      } catch {
        setError("ম্যাচের তথ্য লোড করা যাচ্ছে না।");
      } finally {
        setLoading(false);
      }
    }

    loadFixtures();
  }, []);

  const seasons = [...new Set(fixtures.map(m => String(m.season)))];
  const groups = [...new Set(fixtures.map(m => m.group_name).filter(Boolean))];

  const filteredFixtures = useMemo(() => {
    return fixtures.filter(match => {
      const seasonMatch =
        season === "all" || String(match.season) === season;

      const groupMatch =
        group === "all" || match.group_name === group;

      const searchText = search.toLowerCase();

      const searchMatch =
        !search ||
        String(match.player1_name || "").toLowerCase().includes(searchText) ||
        String(match.player2_name || "").toLowerCase().includes(searchText) ||
        String(match.match_no || "").includes(searchText);

      return seasonMatch && groupMatch && searchMatch;
    });
  }, [fixtures, season, group, search]);

  const upcoming = filteredFixtures.filter(
    match => match.status !== "completed"
  );

  const completed = filteredFixtures.filter(
    match => match.status === "completed"
  );

  function MatchCard({ match }) {
    const isCompleted = match.status === "completed";
    const isPublished = isCompleted && match.result_published === true;

    return (
      <div style={styles.card}>
        <div style={styles.top}>
          <span>SEASON {match.season}</span>
          <span>GROUP {match.group_name}</span>
          <span>DAY {match.match_day}</span>
          <span>MATCH {match.match_no}</span>
        </div>

        {match.fixture_banner_url && (
          <div style={styles.bannerWrap}>
            <img
              src={match.fixture_banner_url}
              alt={`Match ${match.match_no} fixture banner`}
              style={styles.banner}
            />
            <div style={styles.bannerLabel}>
              OFFICIAL FIXTURE BANNER
            </div>
          </div>
        )}

        <div style={styles.players}>
          <div>
            <strong>{match.player1_name}</strong>
            <small style={styles.district}>{match.player1_district || ""}</small>
          </div>

          <div style={styles.score}>
            {isPublished
              ? `${match.player1_score} - ${match.player2_score}`
              : "VS"}
          </div>

          <div>
            <strong>{match.player2_name}</strong>
            <small style={styles.district}>{match.player2_district || ""}</small>
          </div>
        </div>

        <div style={styles.bottom}>
          <span>🕒 {match.match_time || "Time not announced"}</span>

          <span style={
            isPublished
              ? styles.completed
              : isCompleted
              ? styles.waiting
              : styles.upcoming
          }>
            {isPublished
              ? "RESULT PUBLISHED"
              : isCompleted
              ? "RESULT PENDING"
              : "UPCOMING"}
          </span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <button style={styles.backButton} onClick={handleBack}>
          ← BACK
        </button>
        <h1 style={styles.heading}>⚽ BPL FIXTURES</h1>
        <p style={styles.center}>Loading Matches...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.page}>
        <button style={styles.backButton} onClick={handleBack}>
          ← BACK
        </button>
        <h1 style={styles.heading}>⚽ BPL FIXTURES</h1>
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
      <button style={styles.backButton} onClick={handleBack}>
        ← BACK
      </button>

      <header style={styles.header}>
        <div style={{ fontSize: 40 }}>👑</div>
        <h1 style={styles.heading}>BPL FIXTURES</h1>
        <p style={styles.subtitle}>BALIA PREMIER LEAGUE</p>
        <p style={styles.tagline}>OFFICIAL MATCH SCHEDULE</p>
      </header>

      <div style={styles.stats}>
        <div style={styles.stat}>
          <strong>{fixtures.length}</strong>
          <span>TOTAL MATCHES</span>
        </div>

        <div style={styles.stat}>
          <strong>{upcoming.length}</strong>
          <span>UPCOMING</span>
        </div>

        <div style={styles.stat}>
          <strong>{completed.length}</strong>
          <span>COMPLETED</span>
        </div>
      </div>

      <section style={styles.filters}>
        <h2 style={styles.sectionTitle}>🔎 FIND YOUR MATCH</h2>

        <input
          style={styles.input}
          placeholder="Search player name or match number..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          style={styles.select}
          value={season}
          onChange={e => setSeason(e.target.value)}
        >
          <option value="all">ALL SEASONS</option>
          {seasons.map(item => (
            <option key={item} value={item}>
              SEASON {item}
            </option>
          ))}
        </select>

        <select
          style={styles.select}
          value={group}
          onChange={e => setGroup(e.target.value)}
        >
          <option value="all">ALL GROUPS</option>
          {groups.map(item => (
            <option key={item} value={item}>
              GROUP {item}
            </option>
          ))}
        </select>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🔥 UPCOMING MATCHES ({upcoming.length})
        </h2>

        {upcoming.length ? (
          upcoming.map(match => (
            <MatchCard key={match.id} match={match} />
          ))
        ) : (
          <p style={styles.empty}>No upcoming matches found.</p>
        )}
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🏆 COMPLETED MATCHES ({completed.length})
        </h2>

        {completed.length ? (
          completed.map(match => (
            <MatchCard key={match.id} match={match} />
          ))
        ) : (
          <p style={styles.empty}>No completed matches found.</p>
        )}
      </section>

      <footer style={styles.footer}>
        👑 BALIA PREMIER LEAGUE
        <p>OFFICIAL eFOOTBALL TOURNAMENT</p>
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
    maxWidth: "950px",
    margin: "auto",
    fontFamily: "Arial, sans-serif"
  },
  backButton: {
    background: "#d4af37",
    color: "#080808",
    border: "1px solid #f0d36b",
    borderRadius: "7px",
    padding: "11px 18px",
    fontWeight: "900",
    fontSize: "13px",
    cursor: "pointer",
    marginBottom: "12px"
  },
  header: {
    textAlign: "center",
    padding: "20px 5px",
    borderBottom: "1px solid #80651e",
    marginBottom: "22px"
  },
  heading: {
    color: "#d4af37",
    fontSize: "29px",
    fontWeight: "900",
    margin: "8px"
  },
  subtitle: {
    letterSpacing: "3px",
    fontWeight: "bold"
  },
  tagline: {
    color: "#c6a54a",
    fontSize: "11px",
    letterSpacing: "2px"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "8px",
    marginBottom: "25px"
  },
  stat: {
    background: "#191919",
    border: "1px solid #5a4820",
    borderRadius: "9px",
    padding: "15px 4px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  filters: {
    background: "#171717",
    border: "1px solid #4d3e1c",
    borderRadius: "10px",
    padding: "15px",
    marginBottom: "25px"
  },
  sectionTitle: {
    color: "#d4af37",
    fontSize: "17px",
    borderLeft: "4px solid #d4af37",
    paddingLeft: "10px",
    marginBottom: "15px"
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginBottom: "10px",
    background: "#080808",
    color: "#fff",
    border: "1px solid #665323",
    borderRadius: "7px",
    fontSize: "14px"
  },
  select: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginBottom: "10px",
    background: "#080808",
    color: "#d4af37",
    border: "1px solid #665323",
    borderRadius: "7px",
    fontSize: "14px"
  },
  section: {
    marginBottom: "28px"
  },
  card: {
    background: "#171717",
    border: "1px solid #443819",
    borderRadius: "10px",
    padding: "13px",
    marginBottom: "12px",
    overflow: "hidden"
  },
  top: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "8px",
    color: "#c5a34b",
    fontSize: "10px",
    marginBottom: "17px"
  },
  bannerWrap: {
    marginBottom: "16px"
  },
  banner: {
    width: "100%",
    height: "auto",
    maxHeight: "450px",
    objectFit: "contain",
    display: "block",
    borderRadius: "8px",
    background: "#080808"
  },
  bannerLabel: {
    color: "#d4af37",
    textAlign: "center",
    fontSize: "10px",
    fontWeight: "bold",
    letterSpacing: "2px",
    marginTop: "8px"
  },
  players: {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    gap: "8px",
    alignItems: "center",
    textAlign: "center"
  },
  district: {
    display: "block",
    color: "#aaa",
    marginTop: "5px"
  },
  score: {
    color: "#e4c15a",
    fontSize: "20px",
    fontWeight: "bold"
  },
  bottom: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "8px",
    borderTop: "1px solid #333",
    marginTop: "15px",
    paddingTop: "12px",
    color: "#aaa",
    fontSize: "11px"
  },
  completed: {
    color: "#e4c15a",
    fontWeight: "bold"
  },
  waiting: {
    color: "#ffbd69",
    fontWeight: "bold"
  },
  upcoming: {
    color: "#72b9ff",
    fontWeight: "bold"
  },
  empty: {
    textAlign: "center",
    color: "#999",
    background: "#171717",
    padding: "18px",
    borderRadius: "8px"
  },
  footer: {
    textAlign: "center",
    color: "#d4af37",
    borderTop: "1px solid #5a4820",
    padding: "22px 5px",
    marginTop: "30px",
    fontSize: "13px"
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
    padding: "12px 20px",
    background: "#d4af37",
    border: "none",
    borderRadius: "7px",
    fontWeight: "bold"
  }
};
