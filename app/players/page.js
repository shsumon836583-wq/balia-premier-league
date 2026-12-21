
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PlayersPage() {
  const router = useRouter();

  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  useEffect(() => {
    async function loadPlayers() {
      try {
        const response = await fetch("/api/public-players", {
          cache: "no-store"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Failed to load players");
        }

        setPlayers(result.players || []);
      } catch (err) {
        setError("Player information load করা যাচ্ছে না।");
      } finally {
        setLoading(false);
      }
    }

    loadPlayers();
  }, []);

  const filteredPlayers = players.filter((player) => {
    const value = search.toLowerCase();

    return (
      (player.player_name || "").toLowerCase().includes(value) ||
      (player.district || "").toLowerCase().includes(value) ||
      (player.team_name || "").toLowerCase().includes(value)
    );
  });

  function PlayerAvatar({ player, size = 65 }) {
    return (
      <div style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: "#302710",
        border: "2px solid #d4af37",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.45
      }}>
        {player.avatar_url ? (
          <img
            src={player.avatar_url}
            alt={player.player_name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }}
          />
        ) : (
          "👤"
        )}
      </div>
    );
  }

  function PlayerCard({ player }) {
    return (
      <div style={styles.playerCard}>
        <div style={styles.playerHeader}>
          <PlayerAvatar player={player} size={65} />

          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={styles.playerName}>
              {player.player_name}
            </h3>

            <p style={styles.playerInfo}>
              📍 {player.district || "District not available"}
            </p>

            <p style={styles.playerInfo}>
              ⚽ {player.team_name || "Team not available"}
            </p>

            <span style={styles.approvedBadge}>
              ✓ APPROVED
            </span>
          </div>
        </div>

        <div style={styles.stats}>
          <div>
            <strong>{player.total_matches}</strong>
            <span>MATCH</span>
          </div>

          <div>
            <strong style={{ color: "#42d982" }}>
              {player.wins}
            </strong>
            <span>WIN</span>
          </div>

          <div>
            <strong style={{ color: "#ff6969" }}>
              {player.losses}
            </strong>
            <span>LOSS</span>
          </div>

          <div>
            <strong style={{ color: "#e4c15a" }}>
              {player.draws}
            </strong>
            <span>DRAW</span>
          </div>
        </div>

        <div style={styles.goals}>
          <span>Goals For: {player.goals_for}</span>
          <span>Goals Against: {player.goals_against}</span>
          <span>
            GD: {player.goal_difference > 0 ? "+" : ""}
            {player.goal_difference}
          </span>
        </div>

        <button
          style={styles.profileButton}
          onClick={() => setSelectedPlayer(player)}
        >
          VIEW PLAYER PROFILE →
        </button>
      </div>
    );
  }

  return (
    <main style={styles.page}>
      <button
        onClick={handleBack}
        style={styles.backButton}
      >
        ← BACK
      </button>

      <header style={styles.header}>
        <div style={{ fontSize: 42 }}>👑</div>

        <h1 style={styles.heading}>BPL PLAYERS</h1>

        <h2 style={styles.subtitle}>
          BALIA PREMIER LEAGUE
        </h2>

        <p style={styles.tagline}>
          OFFICIAL PLAYER DIRECTORY
        </p>
      </header>

      <div style={styles.totalCard}>
        <strong style={styles.totalNumber}>
          {players.length}
        </strong>

        <span>REGISTERED APPROVED PLAYERS</span>
      </div>

      <input
        style={styles.search}
        placeholder="Search player, district or team..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p style={styles.message}>
          Loading Players...
        </p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : filteredPlayers.length === 0 ? (
        <p style={styles.message}>
          No players found.
        </p>
      ) : (
        <section>
          <h2 style={styles.sectionTitle}>
            ⚽ PLAYER DIRECTORY ({filteredPlayers.length})
          </h2>

          <div style={styles.grid}>
            {filteredPlayers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
              />
            ))}
          </div>
        </section>
      )}

      {selectedPlayer && (
        <div
          style={styles.overlay}
          onClick={() => setSelectedPlayer(null)}
        >
          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={styles.closeButton}
              onClick={() => setSelectedPlayer(null)}
            >
              ✕
            </button>

            <div style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "15px"
            }}>
              <PlayerAvatar
                player={selectedPlayer}
                size={115}
              />
            </div>

            <h2 style={styles.modalName}>
              {selectedPlayer.player_name}
            </h2>

            <div style={{
              textAlign: "center",
              marginBottom: "15px"
            }}>
              <span style={styles.approvedBadge}>
                ✓ APPROVED PLAYER
              </span>
            </div>

            <p style={styles.modalInfo}>
              📍 {selectedPlayer.district}
            </p>

            <p style={styles.modalInfo}>
              ⚽ {selectedPlayer.team_name}
            </p>

            <div style={styles.profileStats}>
              <div>
                <strong>{selectedPlayer.total_matches}</strong>
                <span>Matches</span>
              </div>

              <div>
                <strong>{selectedPlayer.wins}</strong>
                <span>Wins</span>
              </div>

              <div>
                <strong>{selectedPlayer.draws}</strong>
                <span>Draws</span>
              </div>

              <div>
                <strong>{selectedPlayer.losses}</strong>
                <span>Losses</span>
              </div>
            </div>

            <h3 style={styles.historyTitle}>
              🏆 MATCH HISTORY
            </h3>

            {!selectedPlayer.matches ||
            selectedPlayer.matches.length === 0 ? (
              <p style={styles.message}>
                No published matches yet.
              </p>
            ) : (
              selectedPlayer.matches.map((match) => (
                <div
                  key={match.id}
                  style={styles.historyCard}
                >
                  <small>
                    SEASON {match.season} · GROUP {match.group_name}
                  </small>

                  <p>
                    {match.player1_name}{" "}
                    <strong style={{ color: "#e4c15a" }}>
                      {match.player1_score} - {match.player2_score}
                    </strong>{" "}
                    {match.player2_name}
                  </p>

                  <small>
                    DAY {match.match_day} · MATCH {match.match_no}
                  </small>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <footer style={styles.footer}>
        👑 BALIA PREMIER LEAGUE

        <p>OFFICIAL eFOOTBALL PLAYER DIRECTORY</p>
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
    maxWidth: "1000px",
    margin: "auto",
    fontFamily: "Arial, sans-serif"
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
    padding: "20px 5px",
    borderBottom: "1px solid #80651e",
    marginBottom: "22px"
  },

  heading: {
    color: "#d4af37",
    fontSize: "30px",
    fontWeight: "900",
    margin: "8px"
  },

  subtitle: {
    fontSize: "16px",
    letterSpacing: "3px"
  },

  tagline: {
    color: "#c6a54a",
    fontSize: "11px",
    letterSpacing: "2px"
  },

  totalCard: {
    background: "#191919",
    border: "1px solid #80651e",
    borderRadius: "10px",
    padding: "18px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "15px"
  },

  totalNumber: {
    color: "#d4af37",
    fontSize: "30px"
  },

  search: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    background: "#191919",
    color: "#fff",
    border: "1px solid #80651e",
    borderRadius: "8px",
    marginBottom: "22px",
    fontSize: "14px"
  },

  sectionTitle: {
    color: "#d4af37",
    fontSize: "17px",
    marginBottom: "15px"
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
    gap: "14px"
  },

  playerCard: {
    background: "linear-gradient(145deg,#202020,#111)",
    border: "1px solid #80651e",
    borderRadius: "12px",
    padding: "15px",
    boxShadow: "0 5px 15px #0008"
  },

  playerHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },

  playerName: {
    color: "#e4c15a",
    fontSize: "18px",
    margin: "0 0 6px",
    overflowWrap: "anywhere"
  },

  playerInfo: {
    color: "#aaa",
    fontSize: "12px",
    margin: "4px 0"
  },

  approvedBadge: {
    display: "inline-block",
    background: "#10351f",
    color: "#42d982",
    border: "1px solid #267a45",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "10px",
    fontWeight: "bold",
    marginTop: "5px"
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "5px",
    background: "#101010",
    padding: "12px 5px",
    borderRadius: "8px",
    marginTop: "15px",
    textAlign: "center"
  },

  goals: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "7px",
    color: "#aaa",
    fontSize: "10px",
    margin: "13px 0"
  },

  profileButton: {
    width: "100%",
    padding: "12px",
    background: "linear-gradient(90deg,#b88b20,#f3d36b)",
    color: "#080808",
    border: "none",
    borderRadius: "7px",
    fontWeight: "bold",
    cursor: "pointer"
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.85)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px"
  },

  modal: {
    background: "#171717",
    border: "1px solid #d4af37",
    borderRadius: "13px",
    padding: "20px",
    width: "100%",
    maxWidth: "500px",
    maxHeight: "85vh",
    overflowY: "auto",
    position: "relative"
  },

  closeButton: {
    position: "absolute",
    right: "12px",
    top: "12px",
    background: "#333",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    padding: "7px 10px",
    cursor: "pointer"
  },

  modalName: {
    textAlign: "center",
    color: "#e4c15a"
  },

  modalInfo: {
    textAlign: "center",
    color: "#aaa",
    fontSize: "13px"
  },

  profileStats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "8px",
    textAlign: "center",
    margin: "20px 0"
  },

  historyTitle: {
    color: "#d4af37",
    fontSize: "15px"
  },

  historyCard: {
    background: "#0d0d0d",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "9px",
    fontSize: "12px",
    overflowWrap: "anywhere"
  },

  message: {
    color: "#aaa",
    textAlign: "center",
    padding: "20px"
  },

  error: {
    color: "#ff7777",
    textAlign: "center"
  },

  footer: {
    textAlign: "center",
    color: "#d4af37",
    borderTop: "1px solid #5a4820",
    padding: "22px 5px",
    marginTop: "30px",
    fontSize: "13px"
  }
};
