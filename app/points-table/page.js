
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const seasons = [1, 2, 3];
const groups = "ABCDEFGH".split("");

export default function PointsTable() {
  const router = useRouter();

  const [fixtures, setFixtures] = useState([]);
  const [season, setSeason] = useState("1");
  const [group, setGroup] = useState("A");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    setLoading(true);
    setError("");

    fetch(`/api/points-table?season=${season}`, {
      cache: "no-store"
    })
      .then((res) => {
        if (!res.ok) throw new Error("Points table load failed");
        return res.json();
      })
      .then((data) => setFixtures(data.fixtures || []))
      .catch(() => {
        setError("Points Table লোড করা যাচ্ছে না।");
        setFixtures([]);
      })
      .finally(() => setLoading(false));
  }, [season]);

  const players = {};

  fixtures
    .filter((match) => (match.group_name || "A") === group)
    .forEach((match) => {
      const p1 = match.player1_name;
      const p2 = match.player2_name;
      const s1 = Number(match.player1_score);
      const s2 = Number(match.player2_score);

      if (!p1 || !p2 || !Number.isFinite(s1) || !Number.isFinite(s2)) {
        return;
      }

      if (!players[p1]) {
        players[p1] = {
          name: p1, P: 0, W: 0, D: 0, L: 0,
          GF: 0, GA: 0, GD: 0, PTS: 0
        };
      }

      if (!players[p2]) {
        players[p2] = {
          name: p2, P: 0, W: 0, D: 0, L: 0,
          GF: 0, GA: 0, GD: 0, PTS: 0
        };
      }

      const a = players[p1];
      const b = players[p2];

      a.P++;
      b.P++;

      a.GF += s1;
      a.GA += s2;
      b.GF += s2;
      b.GA += s1;

      if (s1 > s2) {
        a.W++;
        a.PTS += 3;
        b.L++;
      } else if (s2 > s1) {
        b.W++;
        b.PTS += 3;
        a.L++;
      } else {
        a.D++;
        b.D++;
        a.PTS++;
        b.PTS++;
      }
    });

  const standings = Object.values(players)
    .map((p) => ({ ...p, GD: p.GF - p.GA }))
    .sort((a, b) =>
      b.PTS - a.PTS ||
      b.GD - a.GD ||
      b.GF - a.GF ||
      a.name.localeCompare(b.name)
    );

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      padding: "16px",
      fontFamily: "Arial"
    }}>

      <button
        onClick={handleBack}
        style={styles.backButton}
      >
        ← BACK
      </button>

      <h1 style={{
        textAlign: "center",
        color: "#f5c542"
      }}>
        BPL SEASON {season}
      </h1>

      <h2 style={{ textAlign: "center" }}>
        POINTS TABLE
      </h2>

      <p style={{
        textAlign: "center",
        color: "#aaa"
      }}>
        Official Group Standings
      </p>

      <label style={{
        display: "block",
        color: "#f5c542",
        fontWeight: "bold",
        marginTop: "25px"
      }}>
        SELECT SEASON
      </label>

      <select
        value={season}
        onChange={(e) => setSeason(e.target.value)}
        style={{
          width: "100%",
          padding: "13px",
          marginTop: "8px",
          background: "#171717",
          color: "#f5c542",
          border: "1px solid #f5c542",
          borderRadius: "6px",
          fontSize: "16px"
        }}
      >
        {seasons.map((s) => (
          <option key={s} value={String(s)}>
            Season {s}
          </option>
        ))}
      </select>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px",
        margin: "20px 0"
      }}>
        {groups.map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            style={{
              padding: "10px 15px",
              border: "1px solid #f5c542",
              borderRadius: "6px",
              background: group === g ? "#f5c542" : "#171717",
              color: group === g ? "#000" : "#fff",
              fontWeight: "bold"
            }}
          >
            Group {g}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ textAlign: "center" }}>
          Loading...
        </p>
      ) : error ? (
        <p style={{
          textAlign: "center",
          color: "red"
        }}>
          {error}
        </p>
      ) : (
        <>
          <h3 style={{ color: "#f5c542" }}>
            SEASON {season} - GROUP {group}
          </h3>

          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              minWidth: "650px",
              borderCollapse: "collapse",
              background: "#151515",
              fontSize: "13px"
            }}>
              <thead>
                <tr style={{
                  background: "#292929",
                  color: "#f5c542"
                }}>
                  {[
                    "POS", "PLAYER", "P", "W", "D",
                    "L", "GF", "GA", "GD", "PTS"
                  ].map((h) => (
                    <th key={h} style={{
                      padding: "12px 7px",
                      borderBottom: "1px solid #444"
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {standings.length === 0 ? (
                  <tr>
                    <td colSpan="10" style={{
                      textAlign: "center",
                      padding: "25px"
                    }}>
                      এই Season ও Group-এ এখনো কোনো প্রকাশিত ম্যাচের ফলাফল নেই।
                    </td>
                  </tr>
                ) : standings.map((p, i) => (
                  <tr key={p.name} style={{
                    textAlign: "center",
                    borderBottom: "1px solid #333"
                  }}>
                    <td style={{ padding: "12px 7px" }}>
                      {i + 1}
                    </td>

                    <td style={{
                      padding: "12px 7px",
                      textAlign: "left",
                      fontWeight: "bold",
                      color: "#f5c542"
                    }}>
                      {p.name}
                    </td>

                    {[
                      "P", "W", "D", "L",
                      "GF", "GA", "GD", "PTS"
                    ].map((key) => (
                      <td key={key} style={{
                        padding: "12px 7px"
                      }}>
                        {p[key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p style={{
        textAlign: "center",
        color: "#888",
        marginTop: "30px",
        fontSize: "12px"
      }}>
        Balia Premier League • Season {season}
      </p>
    </main>
  );
}

const styles = {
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
  }
};
