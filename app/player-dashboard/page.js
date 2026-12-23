
"use client";

import { useEffect, useState, useRef } from "react";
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
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [readNotificationIds, setReadNotificationIds] = useState([]);

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("HOME");
  const [activeSection, setActiveSection] = useState("dashboard");

  const gold = "#ffd12f";
  const publishedResults = matches.filter(m =>
    m.status === "completed" &&
    m.result_published === true &&
    m.player1_score != null &&
    m.player2_score != null
  );

  const totalMatches = Number(standing?.P || 0);
  const totalWon = Number(standing?.W || 0);
  const totalLost = Number(standing?.L || 0);
  const totalPoints = Number(standing?.PTS || 0);

  const upcomingMatches = matches.filter(m =>
    !(m.status === "completed" && m.result_published === true)
  );

  const unreadCount = notifications.filter(
    item => !readNotificationIds.includes(item.id)
  ).length;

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

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bpl_player_read_notifications");
      const parsed = saved ? JSON.parse(saved) : [];
      setReadNotificationIds(Array.isArray(parsed) ? parsed : []);
    } catch {
      setReadNotificationIds([]);
    }
  }, []);

  async function loadNotifications() {
    setNotificationLoading(true);
    setNotificationError("");

    try {
      const response = await fetch("/api/player-notifications", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.replace("/player-login");
          return;
        }
        throw new Error(data.error || "Notifications loading failed");
      }

      setNotifications(data.notifications || []);
    } catch (err) {
      setNotificationError(err.message || "Notifications loading failed");
    } finally {
      setNotificationLoading(false);
    }
  }

  function markAsRead(id) {
    const updated = [...new Set([...readNotificationIds, id])];
    setReadNotificationIds(updated);
    localStorage.setItem(
      "bpl_player_read_notifications",
      JSON.stringify(updated)
    );
  }

  function markAllRead() {
    const updated = [
      ...new Set([
        ...readNotificationIds,
        ...notifications.map(item => item.id)
      ])
    ];
    setReadNotificationIds(updated);
    localStorage.setItem(
      "bpl_player_read_notifications",
      JSON.stringify(updated)
    );
  }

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

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];

    if (!allowed.includes(file.type)) {
      setAvatarMessage("শুধু JPG, PNG অথবা WEBP ছবি দেওয়া যাবে।");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarMessage("ছবির সাইজ 2 MB-এর মধ্যে হতে হবে।");
      event.target.value = "";
      return;
    }

    setAvatarLoading(true);
    setAvatarMessage("");

    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await fetch("/api/player-avatar", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Photo upload failed");
      }

      setPlayer(previous => ({
        ...previous,
        avatar_url: result.avatar_url
      }));

      setAvatarMessage("Profile picture updated successfully!");
    } catch (err) {
      setAvatarMessage(err.message || "Photo upload failed");
    } finally {
      setAvatarLoading(false);
      event.target.value = "";
    }
  }

  function scrollToSection(id, tab) {
    setMenuOpen(false);
    setActiveSection("dashboard");
    if (tab) setActiveTab(tab);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  }

  function openSection(section) {
    setMenuOpen(false);

    if (section === "home") {
      setActiveSection("dashboard");
      setActiveTab("HOME");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (section === "result") {
      setActiveSection("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (section === "points") {
      router.push("/points-table");
    }

    if (section === "registration") {
      setActiveSection("registration");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (section === "tournament") {
      router.push("/tournament");
    }
  }

  const menuItems = [
    { icon: "⌂", label: "HOME", action: "home" },
    { icon: "🏅", label: "RESULT", action: "result" },
    { icon: "▥", label: "POINT TABLE", action: "points" },
    { icon: "▤", label: "MY REGISTRATION", action: "registration" },
    { icon: "🏆", label: "TOURNAMENT OVERVIEW", action: "tournament" }
  ];

  const panel = {
    background: "linear-gradient(145deg,#07152c,#030914)",
    border: "1px solid #a98525",
    borderRadius: "19px",
    padding: "17px",
    marginBottom: "15px",
    boxShadow: "0 5px 18px #0009"
  };

  const goldButton = {
    background: "linear-gradient(135deg,#ffe46b,#d5a900)",
    color: "#080808",
    border: "none",
    borderRadius: "11px",
    padding: "13px 17px",
    fontWeight: "900",
    cursor: "pointer"
  };

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#030b19",
        color: gold,
        fontSize: "18px",
        fontWeight: "bold"
      }}>
        🏆 LOADING BPL PLAYER...
      </main>
    );
  }

  const latestNotifications = notifications.slice(0, 3);

  return (
    <main style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top,#142b4b,#030914 65%)",
      color: "white",
      fontFamily: "Arial,sans-serif",
      padding: "10px 10px 105px",
      maxWidth: "900px",
      margin: "auto"
    }}>

      {/* HEADER */}

      <header style={{
        ...panel,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "13px",
        position: "relative"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
          <div style={{
            width: "55px",
            height: "55px",
            border: "2px solid #d5ad32",
            borderRadius: "14px",
            display: "grid",
            placeItems: "center",
            background: "#17233a",
            fontSize: "34px"
          }}>🏆</div>

          <div>
            <h2 style={{
              color: gold,
              margin: 0,
              fontSize: "21px",
              fontWeight: "1000"
            }}>BPL PLAYER</h2>
            <p style={{
              margin: "4px 0 0",
              fontSize: "11px",
              color: "#d5dbe6",
              letterSpacing: "1px"
            }}>BALIA PREMIER LEAGUE</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => {
              setActiveSection("notifications");
              setMenuOpen(false);
              loadNotifications();
            }}
            style={{
              background: "transparent",
              border: "none",
              color: gold,
              fontSize: "26px",
              position: "relative",
              cursor: "pointer"
            }}
          >
            ♧
            {unreadCount > 0 && (
              <span style={{
                position: "absolute",
                top: 0,
                right: 0,
                background: "#e11d48",
                borderRadius: "50%",
                width: "17px",
                height: "17px",
                fontSize: "10px",
                color: "white"
              }}>{unreadCount}</span>
            )}
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: "transparent",
              border: "none",
              color: gold,
              fontSize: "30px",
              cursor: "pointer"
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {error && (
        <p style={{ color: "#ff7777", textAlign: "center" }}>{error}</p>
      )}

      {/* PLAYER MENU */}

      {menuOpen && (
        <section style={{ ...panel, minHeight: "65vh" }}>
          <h2 style={{ color: gold, textAlign: "center" }}>🏆 PLAYER MENU</h2>
          <p style={{
            textAlign: "center",
            color: "#9ca3af",
            fontSize: "12px",
            marginBottom: "22px"
          }}>BALIA PREMIER LEAGUE • SEASON {season}</p>

          {menuItems.map(item => (
            <button
              key={item.action}
              onClick={() => openSection(item.action)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                padding: "17px",
                marginBottom: "11px",
                background: "linear-gradient(110deg,#142541,#081326)",
                border: "1px solid #b28b2b",
                borderRadius: "12px",
                color: "white",
                fontSize: "15px",
                fontWeight: "bold",
                textAlign: "left",
                cursor: "pointer"
              }}
            >
              <span style={{ color: gold, fontSize: "24px", width: "30px" }}>
                {item.icon}
              </span>
              {item.label}
              <span style={{ marginLeft: "auto", color: gold }}>›</span>
            </button>
          ))}

          <button
            onClick={handleLogout}
            disabled={logoutLoading}
            style={{
              width: "100%",
              padding: "16px",
              border: "1px solid #b91c1c",
              background: "#7f1d1d",
              color: "white",
              borderRadius: "12px",
              fontWeight: "bold",
              fontSize: "15px",
              marginTop: "7px"
            }}
          >
            {logoutLoading ? "LOGGING OUT..." : "⇥ LOGOUT"}
          </button>
        </section>
      )}

      {/* NOTIFICATIONS */}

      {!menuOpen && activeSection === "notifications" && (
        <section style={panel}>
          <h2 style={{ color: gold, textAlign: "center" }}>🔔 NOTIFICATIONS</h2>

          {unreadCount > 0 && (
            <button onClick={markAllRead} style={{
              ...goldButton,
              width: "100%",
              marginBottom: "15px"
            }}>
              MARK ALL AS READ ({unreadCount})
            </button>
          )}

          <button
            onClick={loadNotifications}
            disabled={notificationLoading}
            style={{ ...goldButton, width: "100%", marginBottom: "15px" }}
          >
            {notificationLoading ? "LOADING..." : "↻ REFRESH"}
          </button>

          {notificationError && (
            <p style={{ color: "#ff7777" }}>{notificationError}</p>
          )}

          {!notificationLoading && notifications.length === 0 && (
            <p style={{ color: "#aaa", textAlign: "center" }}>
              No notifications yet.
            </p>
          )}

          {notifications.map(item => {
            const isRead = readNotificationIds.includes(item.id);

            return (
              <article key={item.id} style={{
                background: "#10213b",
                border: "1px solid #70591c",
                borderRadius: "12px",
                padding: "15px",
                marginBottom: "12px"
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "8px"
                }}>
                  <span style={{ color: gold, fontSize: "11px" }}>
                    {item.audience === "players" ? "PLAYER NOTICE" : "PUBLIC NOTICE"}
                  </span>
                  <span style={{ color: isRead ? "#4ade80" : "#fb7185", fontSize: "11px" }}>
                    {isRead ? "READ" : "NEW"}
                  </span>
                </div>

                <h3 style={{ color: gold }}>{item.title}</h3>
                <p style={{
                  color: "#ddd",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.6
                }}>{item.message}</p>

                <p style={{ color: "#888", fontSize: "11px" }}>
                  {item.created_at
                    ? new Date(item.created_at).toLocaleString("en-BD")
                    : ""}
                </p>

                {!isRead && (
                  <button onClick={() => markAsRead(item.id)} style={goldButton}>
                    MARK AS READ
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* MY REGISTRATION */}

      {!menuOpen && activeSection === "registration" && (
        <section style={panel}>
          <h2 style={{ color: gold, textAlign: "center" }}>
            📋 MY REGISTRATION
          </h2>
          <p style={{ color: "#aaa", textAlign: "center", fontSize: "12px" }}>
            YOUR REGISTERED PLAYER INFORMATION
          </p>

          {player && [
            ["PLAYER NAME", player.player_name],
            ["DISTRICT", player.district],
            ["PHONE NUMBER", player.phone_number],
            ["TEAM NAME", player.team_name],
            ["eFOOTBALL ID", player.efootball_user_id],
            ["SEASON", player.season || season],
            ["REGISTRATION STATUS", player.status || "Approved"],
            ["PAYMENT METHOD", player.payment_method],
            ["TRANSACTION ID", player.transaction_id],
            ["PAYMENT STATUS", player.payment_status || "Approved"]
          ].map(([label, value]) => (
            <div key={label} style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "10px",
              borderBottom: "1px solid #35445a",
              padding: "13px 4px"
            }}>
              <span style={{ color: "#aab5c5", fontSize: "12px" }}>
                {label}
              </span>
              <b style={{
                color: label.includes("STATUS") ? "#4ade80" : "white",
                textAlign: "right",
                fontSize: "12px",
                overflowWrap: "anywhere"
              }}>{value || "-"}</b>
            </div>
          ))}

          <button
            onClick={() => openSection("home")}
            style={{ ...goldButton, width: "100%", marginTop: "18px" }}
          >
            ← BACK TO HOME
          </button>
        </section>
      )}

      {/* RESULT */}

      {!menuOpen && activeSection === "result" && (
        <section style={panel}>
          <h2 style={{ color: gold, textAlign: "center" }}>🏅 RESULT</h2>
          {publishedResults.length === 0 ? (
            <p style={{ color: "#aaa", textAlign: "center" }}>
              এখনো কোনো প্রকাশিত ম্যাচের ফলাফল নেই।
            </p>
          ) : publishedResults.map(match => (
            <div key={match.id} style={{
              background: "#10213b",
              border: "1px solid #70591c",
              borderRadius: "12px",
              padding: "15px",
              marginBottom: "12px",
              textAlign: "center"
            }}>
              <p style={{ color: gold, fontSize: "11px" }}>
                SEASON {match.season || season} • GROUP {match.group_name}
              </p>
              <h3>{match.player1_name}</h3>
              <h2 style={{ color: gold }}>
                {match.player1_score} - {match.player2_score}
              </h2>
              <h3>{match.player2_name}</h3>
              <p style={{ color: "#aaa", fontSize: "11px" }}>
                MATCH DAY {match.match_day} • MATCH NO {match.match_no}
              </p>
            </div>
          ))}
          <button
            onClick={() => openSection("home")}
            style={{ ...goldButton, width: "100%" }}
          >
            ← BACK TO HOME
          </button>
        </section>
      )}

      {/* DASHBOARD */}

      {!menuOpen && activeSection === "dashboard" && (
        <>
          {/* WELCOME PROFILE */}

          <section style={{
            ...panel,
            minHeight: "210px",
            background: "linear-gradient(120deg,#0b1930,#142b4b,#091426)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            overflow: "hidden"
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                color: gold,
                fontWeight: "bold",
                fontSize: "14px",
                margin: "0 0 10px"
              }}>PLAYER DASHBOARD</p>

              <h1 style={{
                fontSize: "clamp(25px,6vw,39px)",
                margin: "0 0 8px",
                fontWeight: "1000"
              }}>WELCOME BACK!</h1>

              <p style={{ color: "#d5dce8", fontSize: "13px" }}>
                Your tournament journey continues.
              </p>

              <div style={{
                borderTop: "1px solid #b28b2b",
                paddingTop: "10px",
                marginTop: "12px"
              }}>
                <h2 style={{
                  margin: 0,
                  color: "white",
                  fontSize: "18px",
                  overflowWrap: "anywhere"
                }}>{player?.player_name || "PLAYER NAME"}</h2>

                <p style={{
                  color: gold,
                  fontWeight: "bold",
                  margin: "5px 0 0",
                  fontSize: "14px"
                }}>SEASON {season} {group ? `· GROUP ${group}` : ""}</p>
              </div>
            </div>

            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <div style={{
                border: "4px solid #f3c82d",
                borderRadius: "50%",
                width: "105px",
                height: "105px",
                overflow: "hidden",
                background: "#17243a",
                display: "grid",
                placeItems: "center",
                fontSize: "48px",
                boxShadow: "0 0 18px #eabf37"
              }}>
                {player?.avatar_url ? (
                  <img
                    src={player.avatar_url}
                    alt="Player"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                  />
                ) : "👤"}
              </div>
              <button
                onClick={() => scrollToSection("profile", "PROFILE")}
                style={{
                  ...goldButton,
                  padding: "7px 9px",
                  fontSize: "10px",
                  marginTop: "9px"
                }}
              >PROFILE</button>
            </div>
          </section>

          {/* NEXT MATCH */}

          <section style={panel}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}>
              <h2 style={{ margin: 0, fontSize: "21px" }}>⚽ NEXT MATCH</h2>
              <span style={{
                background: gold,
                color: "#080808",
                borderRadius: "20px",
                padding: "7px 13px",
                fontSize: "11px",
                fontWeight: "bold"
              }}>UPCOMING</span>
            </div>

            {upcomingMatches.length > 0 ? (
              <div style={{
                display: "flex",
                overflowX: "auto",
                scrollSnapType: "x mandatory",
                gap: "12px",
                padding: "15px 0 5px"
              }}>
                {upcomingMatches.map(match => (
                  <div key={match.id} style={{
                    minWidth: "100%",
                    scrollSnapAlign: "start",
                    textAlign: "center"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-around",
                      gap: "5px"
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "43px", color: gold }}>🛡️</div>
                        <b style={{ fontSize: "14px" }}>
                          {match.player1_name}
                        </b>
                      </div>

                      <h1 style={{
                        color: gold,
                        fontSize: "32px",
                        textShadow: "0 0 14px #e8bb28"
                      }}>VS</h1>

                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "43px", color: gold }}>🛡️</div>
                        <b style={{ fontSize: "14px" }}>
                          {match.player2_name}
                        </b>
                      </div>
                    </div>

                    <p style={{
                      color: "#dbe2ef",
                      fontSize: "13px",
                      marginTop: "16px"
                    }}>
                      📅 Match Day {match.match_day} · {match.match_time || "Time not announced"} · Group {match.group_name}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{
                color: "#aaa",
                textAlign: "center",
                padding: "20px 0"
              }}>No upcoming match scheduled yet.</p>
            )}
          </section>

          {/* STATS */}

          <section id="stats" style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,minmax(0,1fr))",
            gap: "8px",
            marginBottom: "15px",
            scrollMarginTop: "15px"
          }}>
            {[
              ["🏆", totalMatches, "MATCHES"],
              ["🟢", totalWon, "WON"],
              ["❌", totalLost, "LOST"],
              ["⭐", totalPoints, "POINTS"]
            ].map(([icon, value, label]) => (
              <div key={label} style={{
                background: "linear-gradient(145deg,#10213b,#071326)",
                border: "1px solid #987525",
                borderRadius: "13px",
                padding: "13px 3px",
                textAlign: "center",
                minWidth: 0
              }}>
                <div style={{ fontSize: "25px" }}>{icon}</div>
                <h2 style={{
                  margin: "4px 0",
                  fontSize: "25px",
                  color: "white"
                }}>{value}</h2>
                <b style={{
                  fontSize: "9px",
                  color: "#d5dbe6"
                }}>{label}</b>
              </div>
            ))}
          </section>

          {/* QUICK ACCESS */}

          <section style={panel}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}>
              <h2 style={{ margin: 0, fontSize: "19px" }}>⚡ QUICK ACCESS</h2>
              <button
                onClick={() => setMenuOpen(true)}
                style={{
                  color: gold,
                  background: "transparent",
                  border: "none",
                  fontWeight: "bold"
                }}
              >See All ›</button>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,minmax(0,1fr))",
              gap: "7px",
              marginTop: "15px"
            }}>
              {[
                ["▦", "MY MATCHES", "fixtures"],
                ["▥", "MY RESULTS", "result"],
                ["◔", "MY STATISTICS", "stats"],
                ["♟", "PLAYER DIRECTORY", "directory"]
              ].map(([icon, label, target]) => (
                <button
                  key={target}
                  onClick={() => {
                    if (target === "fixtures") scrollToSection("fixtures", "MATCHES");
                    else if (target === "result") openSection("result");
                    else if (target === "stats") scrollToSection("stats", "STATS");
                    else router.push("/player-directory");
                  }}
                  style={{
                    background: "linear-gradient(145deg,#182943,#081326)",
                    border: "1px solid #e1b92e",
                    borderRadius: "13px",
                    minHeight: "95px",
                    padding: "9px 3px",
                    color: "white",
                    cursor: "pointer"
                  }}
                >
                  <div style={{
                    color: gold,
                    fontSize: "27px",
                    fontWeight: "bold"
                  }}>{icon}</div>
                  <b style={{
                    display: "block",
                    fontSize: "9px",
                    lineHeight: "1.3"
                  }}>{label}</b>
                </button>
              ))}
            </div>
          </section>

          {/* RECENT RESULTS + NOTIFICATIONS */}

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(2,minmax(0,1fr))",
            gap: "9px"
          }}>
            <section style={{
              ...panel,
              padding: "12px",
              marginBottom: "15px"
            }}>
              <h3 style={{
                color: gold,
                fontSize: "13px",
                margin: "0 0 12px"
              }}>🏆 RECENT RESULTS</h3>

              {publishedResults.slice(0, 2).map(match => (
                <div key={match.id} style={{
                  textAlign: "center",
                  borderBottom: "1px solid #35445a",
                  padding: "8px 0"
                }}>
                  <p style={{
                    fontSize: "10px",
                    overflowWrap: "anywhere"
                  }}>
                    {match.player1_name}
                  </p>
                  <h2 style={{
                    color: "#4ade80",
                    margin: "4px 0",
                    fontSize: "22px"
                  }}>
                    {match.player1_score} - {match.player2_score}
                  </h2>
                  <p style={{
                    fontSize: "10px",
                    overflowWrap: "anywhere"
                  }}>
                    {match.player2_name}
                  </p>
                </div>
              ))}

              {publishedResults.length === 0 && (
                <p style={{ color: "#aaa", fontSize: "11px" }}>
                  No published results yet.
                </p>
              )}

              <button
                onClick={() => openSection("result")}
                style={{
                  color: gold,
                  background: "transparent",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: "bold"
                }}
              >See All ›</button>
            </section>

            <section style={{
              ...panel,
              padding: "12px",
              marginBottom: "15px"
            }}>
              <h3 style={{
                color: gold,
                fontSize: "13px",
                margin: "0 0 12px"
              }}>🔔 LATEST NOTIFICATIONS</h3>

              {latestNotifications.map(item => (
                <div key={item.id} style={{
                  borderBottom: "1px solid #35445a",
                  padding: "7px 0"
                }}>
                  <b style={{
                    color: "#fff",
                    fontSize: "11px"
                  }}>{item.title}</b>
                  <p style={{
                    color: "#aaa",
                    fontSize: "10px",
                    lineHeight: 1.4
                  }}>{item.message}</p>
                </div>
              ))}

              {notifications.length === 0 && (
                <p style={{ color: "#aaa", fontSize: "11px" }}>
                  No notifications loaded.
                </p>
              )}

              <button
                onClick={() => {
                  setActiveSection("notifications");
                  loadNotifications();
                }}
                style={{
                  color: gold,
                  background: "transparent",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: "bold"
                }}
              >See All ›</button>
            </section>
          </div>

          {/* PLAYER PROFILE */}

          <section id="profile" style={{
            ...panel,
            scrollMarginTop: "15px"
          }}>
            <h2 style={{ color: gold, marginTop: 0 }}>👤 PLAYER PROFILE</h2>

            <div style={{ textAlign: "center" }}>
              {player?.avatar_url ? (
                <img
                  src={player.avatar_url}
                  alt="Player Profile"
                  style={{
                    width: "105px",
                    height: "105px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid #ffd12f"
                  }}
                />
              ) : (
                <div style={{
                  width: "105px",
                  height: "105px",
                  borderRadius: "50%",
                  background: "#17243a",
                  border: "3px solid #ffd12f",
                  display: "grid",
                  placeItems: "center",
                  margin: "auto",
                  fontSize: "42px"
                }}>👤</div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                style={{ display: "none" }}
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarLoading}
                style={{ ...goldButton, marginTop: "12px" }}
              >
                {avatarLoading ? "UPLOADING..." : "📷 CHANGE PHOTO"}
              </button>

              <p style={{ color: "#aaa", fontSize: "11px" }}>
                JPG, PNG or WEBP • Maximum 2 MB
              </p>

              {avatarMessage && (
                <p style={{ color: "#4ade80", fontSize: "12px" }}>
                  {avatarMessage}
                </p>
              )}
            </div>

            {[
              ["PLAYER NAME", player?.player_name],
              ["DISTRICT", player?.district],
              ["PHONE", player?.phone_number],
              ["TEAM", player?.team_name],
              ["eFOOTBALL ID", player?.efootball_user_id]
            ].map(([label, value]) => (
              <div key={label} style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
                padding: "12px 4px",
                borderBottom: "1px solid #35445a"
              }}>
                <span style={{ color: "#aab5c5", fontSize: "12px" }}>
                  {label}
                </span>
                <b style={{
                  fontSize: "12px",
                  textAlign: "right",
                  overflowWrap: "anywhere"
                }}>{value || "-"}</b>
              </div>
            ))}
          </section>

          {/* GROUP POINTS TABLE */}

          <section style={panel}>
            <h2 style={{ color: gold, marginTop: 0 }}>📊 GROUP POINTS TABLE</h2>

            {standing ? (
              <>
                <h1 style={{
                  color: gold,
                  fontSize: "48px",
                  textAlign: "center"
                }}>#{standing.position}</h1>

                <p style={{ color: "#aaa", textAlign: "center" }}>
                  Season {season} • Group {group}
                </p>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: "8px"
                }}>
                  {[
                    ["PLAYED", standing.P],
                    ["WIN", standing.W],
                    ["DRAW", standing.D],
                    ["LOSS", standing.L],
                    ["GF", standing.GF],
                    ["GA", standing.GA],
                    ["GD", standing.GD],
                    ["POINTS", standing.PTS]
                  ].map(([label, value]) => (
                    <div key={label} style={{
                      background: "#142541",
                      padding: "12px 5px",
                      borderRadius: "9px",
                      textAlign: "center"
                    }}>
                      <small style={{ color: "#aaa" }}>{label}</small>
                      <h2 style={{ color: gold, margin: "5px 0" }}>
                        {value ?? 0}
                      </h2>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p style={{ color: "#aaa" }}>
                এখনো কোনো প্রকাশিত ফলাফল নেই।
              </p>
            )}

            <button
              onClick={() => router.push("/points-table")}
              style={{ ...goldButton, width: "100%", marginTop: "15px" }}
            >
              VIEW FULL POINTS TABLE →
            </button>
          </section>

          {/* MATCH FIXTURES */}

          <section id="fixtures" style={{
            ...panel,
            scrollMarginTop: "15px"
          }}>
            <h2 style={{ color: gold, marginTop: 0 }}>⚽ MY MATCH FIXTURES</h2>

            {matches.length === 0 ? (
              <p style={{ color: "#aaa" }}>No matches scheduled yet.</p>
            ) : matches.map(match => {
              const published =
                match.status === "completed" &&
                match.result_published === true &&
                match.player1_score != null &&
                match.player2_score != null;

              return (
                <div key={match.id} style={{
                  background: "#10213b",
                  border: "1px solid #70591c",
                  borderRadius: "12px",
                  padding: "14px",
                  marginBottom: "12px"
                }}>
                  <p style={{
                    color: gold,
                    fontSize: "11px",
                    textAlign: "center"
                  }}>
                    MATCH DAY {match.match_day} • MATCH NO {match.match_no}
                  </p>

                  <h3 style={{ textAlign: "center" }}>
                    {match.player1_name}
                  </h3>
                  <h2 style={{
                    color: gold,
                    textAlign: "center"
                  }}>VS</h2>
                  <h3 style={{ textAlign: "center" }}>
                    {match.player2_name}
                  </h3>

                  <p style={{
                    color: "#aaa",
                    textAlign: "center",
                    fontSize: "12px"
                  }}>
                    Season {match.season || season} • Group {match.group_name}
                    <br />
                    Time: {match.match_time || "Not announced"}
                  </p>

                  {published && (
                    <div style={{
                      background: "#10351f",
                      color: "#4ade80",
                      padding: "11px",
                      textAlign: "center",
                      borderRadius: "8px",
                      fontWeight: "bold"
                    }}>
                      RESULT: {match.player1_score} - {match.player2_score}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* FIXED BOTTOM NAVIGATION */}

      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        maxWidth: "900px",
        margin: "auto",
        background: "rgba(2,9,19,.97)",
        border: "2px solid #e2b92c",
        borderBottom: "none",
        borderRadius: "19px 19px 0 0",
        boxShadow: "0 -5px 25px #000b",
        display: "grid",
        gridTemplateColumns: "repeat(4,1fr)",
        padding: "8px 4px 10px",
        backdropFilter: "blur(12px)"
      }}>
        {[
          ["⌂", "HOME"],
          ["▦", "MATCHES"],
          ["▥", "STATS"],
          ["♙", "PROFILE"]
        ].map(([icon, label]) => (
          <button
            key={label}
            onClick={() => {
              if (label === "HOME") {
                setActiveSection("dashboard");
                setActiveTab("HOME");
                setMenuOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else if (label === "MATCHES") {
                scrollToSection("fixtures", "MATCHES");
              } else if (label === "STATS") {
                scrollToSection("stats", "STATS");
              } else {
                scrollToSection("profile", "PROFILE");
              }
            }}
            style={{
              background: "transparent",
              border: "none",
              color: activeTab === label ? gold : "#e5e7eb",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              fontWeight: "bold",
              cursor: "pointer",
              padding: "5px 1px"
            }}
          >
            <span style={{
              fontSize: "30px",
              lineHeight: 1
            }}>{icon}</span>
            <span style={{ fontSize: "11px" }}>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
