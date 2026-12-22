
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
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const fileInputRef = useRef(null);

  const [activeSection, setActiveSection] = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const [readNotificationIds, setReadNotificationIds] = useState([]);
  const [readStateLoaded, setReadStateLoaded] = useState(false);

  const gold = "#d4af37";

  const unreadCount = notifications.filter(
    (item) => !readNotificationIds.includes(item.id)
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
      const saved = localStorage.getItem(
        "bpl_player_read_notifications"
      );

      const parsed = saved ? JSON.parse(saved) : [];

      setReadNotificationIds(
        Array.isArray(parsed) ? parsed : []
      );
    } catch {
      setReadNotificationIds([]);
    } finally {
      setReadStateLoaded(true);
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
      setNotificationError(
        err.message || "Notifications loading failed"
      );
    } finally {
      setNotificationLoading(false);
    }
  }

  function markNotificationAsRead(id) {
    const updated = [
      ...new Set([...readNotificationIds, id])
    ];

    setReadNotificationIds(updated);

    localStorage.setItem(
      "bpl_player_read_notifications",
      JSON.stringify(updated)
    );
  }

  function markAllNotificationsAsRead() {
    const updated = [
      ...new Set([
        ...readNotificationIds,
        ...notifications.map((item) => item.id)
      ])
    ];

    setReadNotificationIds(updated);

    localStorage.setItem(
      "bpl_player_read_notifications",
      JSON.stringify(updated)
    );
  }

  function openNotifications() {
    setMenuOpen(false);
    setActiveSection("notifications");
    loadNotifications();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    if (activeSection === "notifications") {
      setActiveSection("dashboard");
      return;
    }

    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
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

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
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

      setPlayer((previous) => ({
        ...previous,
        avatar_url: result.avatar_url
      }));

      setAvatarMessage("✅ Profile picture updated successfully!");

    } catch (err) {
      setAvatarMessage(err.message || "Photo upload failed");
    } finally {
      setAvatarLoading(false);
      event.target.value = "";
    }
  }

  const cardStyle = {
    background: "linear-gradient(145deg,#191919,#101010)",
    border: "1px solid #70591c",
    borderRadius: "15px",
    padding: "18px",
    marginBottom: "18px",
    boxShadow: "0 5px 20px #0008"
  };

  const statBox = {
    background: "#211b0e",
    border: "1px solid #70591c",
    borderRadius: "10px",
    padding: "13px 5px",
    textAlign: "center"
  };

  const buttonStyle = {
    width: "100%",
    padding: "15px",
    background: "linear-gradient(90deg,#b88b20,#f3d36b,#b88b20)",
    color: "#080808",
    border: "none",
    borderRadius: "10px",
    fontWeight: "bold",
    fontSize: "15px",
    cursor: "pointer"
  };

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#080808",
        color: gold,
        display: "grid",
        placeItems: "center",
        fontSize: "18px"
      }}>
        🏆 Loading BPL Dashboard...
      </main>
    );
  }

  const menuItems = [
    ["🏠", "HOME", "home"],
    ["🔔", "NOTIFICATIONS", "notifications"],
    ["👤", "MY PROFILE", "profile"],
    ["⚽", "MY MATCH FIXTURES", "fixtures"],
    ["📊", "GROUP POINTS TABLE", "points"],
    ["🏆", "TOURNAMENT OVERVIEW", "tournament"]
  ];

  function goToSection(section) {
    setMenuOpen(false);

    if (section === "notifications") {
      openNotifications();
      return;
    }

    if (section === "home") {
      setActiveSection("dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (section === "profile") {
      setActiveSection("dashboard");
      setTimeout(() => {
        document.getElementById("profile")?.scrollIntoView({
          behavior: "smooth"
        });
      }, 100);
    }

    if (section === "fixtures") {
      setActiveSection("dashboard");
      setTimeout(() => {
        document.getElementById("fixtures")?.scrollIntoView({
          behavior: "smooth"
        });
      }, 100);
    }

    if (section === "points") {
      router.push("/points-table");
    }

    if (section === "tournament") {
      router.push("/tournament");
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial,sans-serif",
      padding: "12px",
      maxWidth: "900px",
      margin: "auto"
    }}>

      {/* HEADER */}

      <header style={{
        background: "linear-gradient(135deg,#211b0e,#111)",
        border: "1px solid #80651e",
        borderRadius: "15px",
        padding: "16px",
        marginBottom: "18px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          flexWrap: "wrap"
        }}>
          <div>
            <h2 style={{
              color: gold,
              margin: "0",
              fontSize: "21px"
            }}>
              🏆 BPL
            </h2>

            <p style={{
              color: "#aaa",
              fontSize: "10px",
              margin: "5px 0 0"
            }}>
              BALIA PREMIER LEAGUE
            </p>
          </div>

          <button
            onClick={handleBack}
            style={{
              background: "#211b0e",
              color: gold,
              border: "1px solid #d4af37",
              padding: "12px 15px",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "13px",
              cursor: "pointer"
            }}
          >
            ← BACK
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: gold,
              color: "black",
              border: "none",
              padding: "12px 18px",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "14px",
              cursor: "pointer"
            }}
          >
            {menuOpen ? "✕ CLOSE" : "☰ MENU"}
          </button>
        </div>
      </header>

      {/* MENU VIEW */}

      {menuOpen ? (
        <section style={{
          background: "linear-gradient(145deg,#1c1c1c,#090909)",
          border: "1px solid #80651e",
          borderRadius: "15px",
          padding: "20px",
          minHeight: "65vh"
        }}>
          <h2 style={{
            color: gold,
            textAlign: "center",
            marginBottom: "8px"
          }}>
            🏆 PLAYER MENU
          </h2>

          <p style={{
            color: "#999",
            textAlign: "center",
            fontSize: "13px",
            marginBottom: "25px"
          }}>
            BALIA PREMIER LEAGUE • SEASON {season}
          </p>

          {menuItems.map(([icon, label, section]) => (
            <button
              key={section}
              onClick={() => goToSection(section)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                textAlign: "left",
                padding: "17px",
                marginBottom: "12px",
                background: "#191919",
                border: "1px solid #70591c",
                borderRadius: "10px",
                color: "white",
                fontSize: "15px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              <span style={{ fontSize: "21px" }}>{icon}</span>

              {label}

              {section === "notifications" && unreadCount > 0 && (
                <span style={{
                  marginLeft: "auto",
                  background: "#dc2626",
                  color: "white",
                  minWidth: "25px",
                  height: "25px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "bold",
                  padding: "0 5px"
                }}>
                  {unreadCount}
                </span>
              )}

              <span style={{
                marginLeft:
                  section === "notifications" && unreadCount > 0
                    ? "5px"
                    : "auto",
                color: gold
              }}>
                ›
              </span>
            </button>
          ))}

          <button
            onClick={handleLogout}
            disabled={logoutLoading}
            style={{
              ...buttonStyle,
              background: "#851e1e",
              color: "white",
              marginTop: "12px",
              opacity: logoutLoading ? 0.6 : 1
            }}
          >
            {logoutLoading ? "LOGGING OUT..." : "🚪 LOGOUT"}
          </button>
        </section>
      ) : activeSection === "notifications" ? (

        /* NOTIFICATIONS PAGE */

        <section style={{
          background: "linear-gradient(145deg,#191919,#101010)",
          border: "1px solid #80651e",
          borderRadius: "15px",
          padding: "18px",
          minHeight: "65vh"
        }}>
          <h1 style={{
            color: gold,
            textAlign: "center",
            fontSize: "24px"
          }}>
            🔔 NOTIFICATIONS
          </h1>

          <p style={{
            color: "#999",
            textAlign: "center",
            fontSize: "12px",
            marginBottom: "22px"
          }}>
            BALIA PREMIER LEAGUE • OFFICIAL UPDATES
          </p>

          {readStateLoaded && (
            <div style={{
              textAlign: "center",
              marginBottom: "18px"
            }}>
              <span style={{
                display: "inline-block",
                background: unreadCount > 0
                  ? "#7f1d1d"
                  : "#14532d",
                color: "white",
                padding: "9px 18px",
                borderRadius: "25px",
                fontWeight: "bold",
                fontSize: "13px"
              }}>
                🔔 UNREAD NOTIFICATIONS: {unreadCount}
              </span>

              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsAsRead}
                  style={{
                    display: "block",
                    margin: "12px auto 0",
                    padding: "10px 16px",
                    background: gold,
                    color: "#080808",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer"
                  }}
                >
                  ✓ MARK ALL AS READ
                </button>
              )}
            </div>
          )}

          <button
            onClick={loadNotifications}
            disabled={notificationLoading}
            style={{
              ...buttonStyle,
              marginBottom: "18px",
              opacity: notificationLoading ? 0.6 : 1
            }}
          >
            {notificationLoading ? "LOADING..." : "↻ REFRESH NOTIFICATIONS"}
          </button>

          {notificationLoading && (
            <p style={{
              color: gold,
              textAlign: "center",
              padding: "20px"
            }}>
              🔄 Loading notifications...
            </p>
          )}

          {notificationError && (
            <p style={{
              color: "#ff6666",
              textAlign: "center",
              padding: "15px"
            }}>
              ❌ {notificationError}
            </p>
          )}

          {!notificationLoading &&
            !notificationError &&
            notifications.length === 0 && (
              <div style={{
                background: "#211b0e",
                border: "1px solid #70591c",
                borderRadius: "12px",
                padding: "30px 15px",
                textAlign: "center"
              }}>
                <div style={{ fontSize: "40px" }}>🔔</div>
                <h3 style={{ color: gold }}>
                  No Notifications Yet
                </h3>
                <p style={{ color: "#aaa", fontSize: "13px" }}>
                  নতুন কোনো নোটিফিকেশন প্রকাশিত হলে এখানে দেখা যাবে।
                </p>
              </div>
            )}

          {!notificationLoading &&
            !notificationError &&
            notifications.map((item) => {
              const isRead = readNotificationIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  style={{
                    background: "#211b0e",
                    border: isRead
                      ? "1px solid #444"
                      : "1px solid #d4af37",
                    borderRadius: "12px",
                    padding: "16px",
                    marginBottom: "14px"
                  }}
                >
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "10px"
                  }}>
                    <span style={{
                      background: item.audience === "players"
                        ? "#263c66"
                        : "#17452b",
                      color: item.audience === "players"
                        ? "#93c5fd"
                        : "#86efac",
                      padding: "6px 10px",
                      borderRadius: "20px",
                      fontSize: "10px",
                      fontWeight: "bold"
                    }}>
                      {item.audience === "players"
                        ? "👤 PLAYER NOTICE"
                        : "🌍 PUBLIC NOTICE"}
                    </span>

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}>
                      {!isRead ? (
                        <span style={{
                          background: "#dc2626",
                          color: "white",
                          padding: "5px 9px",
                          borderRadius: "20px",
                          fontSize: "10px",
                          fontWeight: "bold"
                        }}>
                          NEW
                        </span>
                      ) : (
                        <span style={{
                          color: "#4ade80",
                          fontSize: "11px",
                          fontWeight: "bold"
                        }}>
                          ✓ READ
                        </span>
                      )}
                    </div>

                    <span style={{
                      color: "#999",
                      fontSize: "10px"
                    }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString("en-BD", {
                            dateStyle: "medium",
                            timeStyle: "short"
                          })
                        : ""}
                    </span>
                  </div>

                  <h3 style={{
                    color: gold,
                    margin: "10px 0",
                    fontSize: "18px"
                  }}>
                    {item.title}
                  </h3>

                  <p style={{
                    color: "#ddd",
                    fontSize: "14px",
                    lineHeight: "1.7",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    marginBottom: "0"
                  }}>
                    {item.message}
                  </p>

                  {!isRead && (
                    <button
                      onClick={() => markNotificationAsRead(item.id)}
                      style={{
                        marginTop: "15px",
                        background: gold,
                        color: "#080808",
                        border: "none",
                        borderRadius: "8px",
                        padding: "10px 15px",
                        fontWeight: "bold",
                        fontSize: "12px",
                        cursor: "pointer"
                      }}
                    >
                      ✓ MARK AS READ
                    </button>
                  )}
                </article>
              );
            })}
        </section>

      ) : (

        <>
          {/* DASHBOARD BANNER */}

          <section style={{
            background: "linear-gradient(135deg,#35280b,#111,#35280b)",
            border: "1px solid #b58b28",
            borderRadius: "15px",
            padding: "25px 15px",
            textAlign: "center",
            marginBottom: "18px"
          }}>
            <h1 style={{
              color: gold,
              fontSize: "25px",
              margin: "0 0 8px"
            }}>
              🏆 PLAYER DASHBOARD
            </h1>

            <p style={{
              color: "#ddd",
              margin: "0",
              fontSize: "13px",
              letterSpacing: "2px"
            }}>
              SEASON {season}
            </p>

            <div style={{
              display: "inline-block",
              marginTop: "16px",
              padding: "8px 18px",
              border: "1px solid #d4af37",
              borderRadius: "30px",
              color: gold,
              fontSize: "12px"
            }}>
              ⚽ OFFICIAL BPL PLAYER AREA
            </div>
          </section>

          {error && (
            <p style={{
              color: "#ff5555",
              textAlign: "center",
              padding: "10px"
            }}>
              {error}
            </p>
          )}

          {player && (
            <>
              {/* PLAYER PROFILE */}

              <section id="profile" style={cardStyle}>
                <h2 style={{ color: gold, marginTop: "0" }}>
                  👤 MY PLAYER PROFILE
                </h2>

                <div style={{
                  background: "#211b0e",
                  borderRadius: "12px",
                  padding: "15px",
                  marginBottom: "15px",
                  textAlign: "center"
                }}>
                  {player.avatar_url ? (
                    <img
                      src={player.avatar_url}
                      alt="Player Profile"
                      style={{
                        width: "115px",
                        height: "115px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "3px solid #d4af37"
                      }}
                    />
                  ) : (
                    <div style={{
                      width: "115px",
                      height: "115px",
                      borderRadius: "50%",
                      background: "#302710",
                      border: "3px solid #d4af37",
                      display: "grid",
                      placeItems: "center",
                      margin: "auto",
                      fontSize: "48px"
                    }}>
                      👤
                    </div>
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
                    style={{
                      display: "block",
                      margin: "12px auto",
                      padding: "11px 20px",
                      background: gold,
                      color: "#080808",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      opacity: avatarLoading ? 0.6 : 1
                    }}
                  >
                    {avatarLoading
                      ? "UPLOADING..."
                      : player.avatar_url
                        ? "📷 CHANGE PHOTO"
                        : "📷 UPLOAD PHOTO"}
                  </button>

                  <p style={{
                    color: "#999",
                    fontSize: "11px",
                    margin: "5px 0 12px"
                  }}>
                    JPG, PNG or WEBP • Maximum 2 MB
                  </p>

                  {avatarMessage && (
                    <p style={{
                      color: avatarMessage.startsWith("✅")
                        ? "#4ade80"
                        : "#ff7777",
                      fontSize: "12px"
                    }}>
                      {avatarMessage}
                    </p>
                  )}

                  <h2 style={{
                    color: gold,
                    margin: "8px 0"
                  }}>
                    {player.player_name}
                  </h2>

                  <p style={{
                    color: "#aaa",
                    margin: "0"
                  }}>
                    {player.team_name}
                  </p>
                </div>

                {[
                  ["DISTRICT", player.district],
                  ["PHONE", player.phone_number],
                  ["TEAM", player.team_name],
                  ["eFOOTBALL ID", player.efootball_user_id]
                ].map(([label, value]) => (
                  <div key={label} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "10px",
                    padding: "12px 5px",
                    borderBottom: "1px solid #333"
                  }}>
                    <span style={{
                      color: "#aaa",
                      fontSize: "13px"
                    }}>
                      {label}
                    </span>

                    <b style={{
                      color: "white",
                      fontSize: "13px",
                      textAlign: "right",
                      overflowWrap: "anywhere"
                    }}>
                      {value || "-"}
                    </b>
                  </div>
                ))}

                <div style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "15px"
                }}>
                  <div style={{
                    flex: 1,
                    textAlign: "center",
                    background: "#10351f",
                    padding: "12px 5px",
                    borderRadius: "8px",
                    color: "#4ade80",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    ✓ REGISTRATION APPROVED
                  </div>

                  <div style={{
                    flex: 1,
                    textAlign: "center",
                    background: "#10351f",
                    padding: "12px 5px",
                    borderRadius: "8px",
                    color: "#4ade80",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    ✓ PAYMENT APPROVED
                  </div>
                </div>
              </section>

              {/* GROUP PERFORMANCE */}

              <section style={cardStyle}>
                <h2 style={{ color: gold, marginTop: "0" }}>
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
                          padding: "18px",
                          background: "#211b0e",
                          border: "1px solid #70591c",
                          borderRadius: "12px",
                          marginBottom: "15px"
                        }}>
                          <p style={{
                            color: "#aaa",
                            fontSize: "12px"
                          }}>
                            CURRENT GROUP POSITION
                          </p>

                          <h1 style={{
                            color: gold,
                            fontSize: "55px",
                            margin: "5px"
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
                            fontSize: "11px"
                          }}>
                            Top 2 players qualify
                          </p>
                        </div>

                        <div style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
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
                                fontSize: "10px",
                                margin: "3px"
                              }}>
                                {label}
                              </p>

                              <h2 style={{
                                color: gold,
                                margin: "7px 0"
                              }}>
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
                  </>
                ) : (
                  <p style={{ color: "#aaa" }}>
                    তোমার Group Fixture এখনো তৈরি হয়নি।
                  </p>
                )}
              </section>

              {/* GROUP POINTS TABLE */}

              <section style={cardStyle}>
                <h2 style={{ color: gold, marginTop: "0" }}>
                  📊 GROUP POINTS TABLE
                </h2>

                {standings.length > 0 ? (
                  <div style={{
                    width: "100%",
                    overflowX: "auto"
                  }}>
                    <table style={{
                      width: "100%",
                      minWidth: "520px",
                      borderCollapse: "collapse",
                      fontSize: "12px"
                    }}>
                      <thead>
                        <tr style={{
                          color: gold,
                          background: "#292929"
                        }}>
                          {["POS","PLAYER","P","W","D","L","GD","PTS"].map(h => (
                            <th key={h} style={{
                              padding: "12px 6px"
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
                            <td style={{ padding: "11px 5px" }}>
                              {p.position}
                            </td>

                            <td style={{
                              padding: "11px 5px",
                              textAlign: "left",
                              color: gold,
                              fontWeight: "bold"
                            }}>
                              {p.name}
                            </td>

                            {["P","W","D","L","GD","PTS"].map(key => (
                              <td key={key} style={{
                                padding: "11px 5px"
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
                  fontSize: "11px",
                  marginTop: "12px"
                }}>
                  WIN = 3 POINTS • DRAW = 1 POINT • LOSS = 0 POINTS
                </p>

                <button
                  onClick={() => router.push("/points-table")}
                  style={buttonStyle}
                >
                  VIEW FULL POINTS TABLE →
                </button>
              </section>

              {/* MATCH FIXTURES */}

              <section id="fixtures" style={cardStyle}>
                <h2 style={{ color: gold, marginTop: "0" }}>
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
                      <div key={match.id} style={{
                        background: "#211b0e",
                        border: "1px solid #70591c",
                        borderRadius: "12px",
                        padding: "15px",
                        marginBottom: "13px"
                      }}>
                        <p style={{
                          color: gold,
                          fontSize: "11px",
                          textAlign: "center"
                        }}>
                          MATCH DAY {match.match_day} • MATCH NO {match.match_no}
                        </p>

                        <h3 style={{
                          textAlign: "center",
                          color: "white",
                          fontSize: "17px"
                        }}>
                          {match.player1_name}
                        </h3>

                        <h2 style={{
                          textAlign: "center",
                          color: gold,
                          margin: "5px"
                        }}>
                          VS
                        </h2>

                        <h3 style={{
                          textAlign: "center",
                          color: "white",
                          fontSize: "17px"
                        }}>
                          {match.player2_name}
                        </h3>

                        <div style={{
                          textAlign: "center",
                          color: "#aaa",
                          fontSize: "12px",
                          marginTop: "12px"
                        }}>
                          <p>Season: {match.season || season}</p>
                          <p>Group: {match.group_name}</p>
                          <p>Time: {match.match_time || "Not announced"}</p>
                        </div>

                        {published ? (
                          <div style={{
                            background: "#10351f",
                            color: "#4ade80",
                            padding: "12px",
                            textAlign: "center",
                            borderRadius: "8px",
                            fontWeight: "bold",
                            marginTop: "12px"
                          }}>
                            🏆 RESULT: {match.player1_score} - {match.player2_score}
                          </div>
                        ) : (
                          <p style={{
                            color: "#aaa",
                            textAlign: "center",
                            fontSize: "12px"
                          }}>
                            ⏳ RESULT NOT PUBLISHED YET
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </section>

              {/* FOOTER */}

              <section style={{
                textAlign: "center",
                padding: "22px",
                border: "1px solid #70591c",
                borderRadius: "12px",
                background: "#111"
              }}>
                <h2 style={{ color: gold }}>
                  🏆 B A L I A  P R E M I E R  L E A G U E
                </h2>

                <p style={{
                  color: "#888",
                  fontSize: "11px"
                }}>
                  OFFICIAL PLAYER DASHBOARD • SEASON {season}
                </p>

                <button
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  style={{
                    ...buttonStyle,
                    background: "#851e1e",
                    color: "white",
                    marginTop: "10px",
                    opacity: logoutLoading ? 0.6 : 1
                  }}
                >
                  {logoutLoading ? "LOGGING OUT..." : "🚪 LOGOUT"}
                </button>
              </section>
            </>
          )}
        </>
      )}

    </main>
  );
}
