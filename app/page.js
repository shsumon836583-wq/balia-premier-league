
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [showHallOfFame, setShowHallOfFame] = useState(false);
  const [showPrizeDetails, setShowPrizeDetails] = useState(false);
  const [showRegistration, setShowRegistration] = useState(false);

  const [seasonSettings, setSeasonSettings] = useState([]);
  const [seasonAwards, setSeasonAwards] = useState([]);
  const [awardsLoading, setAwardsLoading] = useState(true);

  const [phone, setPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [form, setForm] = useState({
    player_name: "",
    district: "",
    phone_number: "",
    team_name: "",
    efootball_user_id: "",
    password: "",
    confirm_password: "",
    payment_method: "",
    transaction_id: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const gold = "#d4af37";

  useEffect(() => {
    async function loadAwards() {
      try {
        const response = await fetch("/api/season-awards", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok) {
          setSeasonSettings(data.settings || []);
          setSeasonAwards(data.awards || []);
        }
      } catch (error) {
        console.error("Awards loading error:", error);
      } finally {
        setAwardsLoading(false);
      }
    }

    loadAwards();
  }, []);

  const cardStyle = {
    background: "linear-gradient(145deg, #191919, #0b0b0b)",
    border: "1px solid #514321",
    borderRadius: "14px",
    padding: "18px",
    marginBottom: "18px",
    boxShadow: "0 5px 18px rgba(0,0,0,0.35)",
  };

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    marginBottom: "13px",
    borderRadius: "8px",
    border: "1px solid #514321",
    background: "#111",
    color: "#fff",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
  };

  const menuItems = [
    ["🏠 Home", "home"],
    ["🔔 Notification", "/notifications"],
    ["🏆 Match Result", "/results"],
    ["⚽ Fixture", "/fixtures"],
    ["📊 Point Table", "/points-table"],
    ["👤 Player Log In", "login"],
    ["📝 Registration", "registration"],
    ["🔐 Admin Log In", "/admin/dashboard"],
    ["⚙️ Setting", "/settings"],
    ["👑 Season Hall of Fame", "hall-of-fame"],
  ];

  function scrollToSection(id) {
    setMenuOpen(false);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 200);
  }

  function openRegistration() {
    setMenuOpen(false);
    setShowRegistration(true);

    setTimeout(() => {
      document.getElementById("registration")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 250);
  }

  function openHome() {
    setMenuOpen(false);
    setShowHallOfFame(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // PLAYER LOGIN
  async function handleLogin(e) {
    e.preventDefault();

    setLoginError("");
    setLoginLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("/api/player-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: phone.trim(),
          password: loginPassword,
        }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginError(data.error || data.message || "Login failed.");
        return;
      }

      router.replace("/player-dashboard");
    } catch (error) {
      if (error.name === "AbortError") {
        setLoginError("Request timeout. আবার চেষ্টা করো।");
      } else {
        setLoginError("Something went wrong. আবার চেষ্টা করো।");
      }
    } finally {
      clearTimeout(timeout);
      setLoginLoading(false);
    }
  }

  // PLAYER REGISTRATION
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (form.password.length < 8) {
      setMessage("Password কমপক্ষে ৮ অক্ষরের হতে হবে।");
      return;
    }

    if (form.password !== form.confirm_password) {
      setMessage("Password এবং Confirm Password মিলছে না।");
      return;
    }

    if (!form.payment_method || !form.transaction_id.trim()) {
      setMessage("Payment Method এবং Transaction ID দিতে হবে।");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          player_name: form.player_name,
          district: form.district,
          phone_number: form.phone_number,
          team_name: form.team_name,
          efootball_user_id: form.efootball_user_id,
          password: form.password,
          payment_method: form.payment_method,
          transaction_id: form.transaction_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || data.message || "Registration failed.");
        return;
      }

      setMessage(
        data.message ||
          "Registration successful! Admin approval-এর জন্য অপেক্ষা করো।"
      );

      setForm({
        player_name: "",
        district: "",
        phone_number: "",
        team_name: "",
        efootball_user_id: "",
        password: "",
        confirm_password: "",
        payment_method: "",
        transaction_id: "",
      });
    } catch (error) {
      setMessage("সমস্যা হয়েছে। আবার চেষ্টা করো।");
    } finally {
      setLoading(false);
    }
  }

  // HALL OF FAME DATA
  function getSeasonSetting(season) {
    return seasonSettings.find(
      (item) => Number(item.season) === season
    );
  }

  function getSeasonChampion(season) {
    const items = seasonAwards.filter(
      (item) => Number(item.season) === season
    );

    return (
      items.find((item) =>
        String(item.award_name || item.award_type || "")
          .toLowerCase()
          .includes("champion")
      ) ||
      items.find((item) =>
        String(item.title || "")
          .toLowerCase()
          .includes("champion")
      ) ||
      null
    );
  }

  function isSeasonCompleted(setting) {
    if (!setting) return false;

    const status = String(
      setting.status || setting.season_status || ""
    ).toLowerCase();

    return (
      setting.completed === true ||
      setting.is_completed === true ||
      status === "completed" ||
      status === "complete"
    );
  }

  function getChampionName(champion) {
    if (!champion) return "";

    return (
      champion.winner_name ||
      champion.player_name ||
      champion.champion_name ||
      champion.winner ||
      champion.name ||
      ""
    );
  }

  function getChampionPhoto(champion) {
    if (!champion) return "";

    return (
      champion.winner_photo ||
      champion.player_photo ||
      champion.champion_photo ||
      champion.photo_url ||
      champion.image_url ||
      ""
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#fff",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* HEADER */}
      <header
        style={{
          background: "#101010",
          borderBottom: `1px solid ${gold}`,
          padding: "15px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div>
          <div
            style={{
              color: gold,
              fontSize: "25px",
              fontWeight: "bold",
            }}
          >
            👑 BPL
          </div>
          <div style={{ color: "#aaa", fontSize: "10px" }}>
            BALIA PREMIER LEAGUE
          </div>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: "#191919",
            color: gold,
            border: `1px solid ${gold}`,
            borderRadius: "9px",
            padding: "12px 17px",
            fontSize: "17px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          ☰ MENU
        </button>
      </header>

      {/* HAMBURGER MENU */}
      {menuOpen && (
        <div
          style={{
            background: "#101010",
            padding: "15px",
            borderBottom: `2px solid ${gold}`,
          }}
        >
          {menuItems.map(([label, url]) => {
            if (url === "home") {
              return (
                <button
                  key={url}
                  onClick={openHome}
                  style={menuButtonStyle(gold)}
                >
                  {label}
                </button>
              );
            }

            if (url === "login") {
              return (
                <button
                  key={url}
                  onClick={() => scrollToSection("player-login")}
                  style={menuButtonStyle(gold)}
                >
                  {label}
                </button>
              );
            }

            if (url === "registration") {
              return (
                <button
                  key={url}
                  onClick={openRegistration}
                  style={menuButtonStyle(gold)}
                >
                  {label}
                </button>
              );
            }

            if (url === "hall-of-fame") {
              return (
                <div key={url}>
                  <button
                    onClick={() =>
                      setShowHallOfFame(!showHallOfFame)
                    }
                    style={menuButtonStyle(gold)}
                  >
                    {label} {showHallOfFame ? "▲" : "▼"}
                  </button>

                  {showHallOfFame && (
                    <div
                      style={{
                        background: "#080808",
                        border: "1px solid #514321",
                        borderRadius: "10px",
                        padding: "10px",
                        marginBottom: "12px",
                      }}
                    >
                      <h3
                        style={{
                          color: gold,
                          textAlign: "center",
                        }}
                      >
                        👑 SEASON HALL OF FAME
                      </h3>

                      {awardsLoading ? (
                        <p style={{ textAlign: "center" }}>
                          Loading...
                        </p>
                      ) : (
                        [1, 2, 3, 4, 5].map((season) => {
                          const setting = getSeasonSetting(season);
                          const champion = getSeasonChampion(season);
                          const completed = isSeasonCompleted(setting);
                          const championName =
                            getChampionName(champion);
                          const championPhoto =
                            getChampionPhoto(champion);

                          return (
                            <div
                              key={season}
                              style={{
                                background: "#191919",
                                border: "1px solid #514321",
                                borderRadius: "10px",
                                padding: "13px",
                                marginBottom: "10px",
                                textAlign: "center",
                              }}
                            >
                              <h3 style={{ color: gold }}>
                                👑 BPL SEASON {season}
                              </h3>

                              {completed && championName ? (
                                <>
                                  {championPhoto && (
                                    <img
                                      src={championPhoto}
                                      alt={championName}
                                      style={{
                                        width: "85px",
                                        height: "85px",
                                        objectFit: "cover",
                                        borderRadius: "50%",
                                        border: `2px solid ${gold}`,
                                      }}
                                    />
                                  )}

                                  <h3 style={{ color: gold }}>
                                    🏆 {championName}
                                  </h3>
                                  <p style={{ color: "#aaa" }}>
                                    SEASON {season} CHAMPION
                                  </p>
                                </>
                              ) : completed ? (
                                <p style={{ color: "#aaa" }}>
                                  Champion information not available
                                </p>
                              ) : (
                                <>
                                  <div style={{ fontSize: "40px" }}>
                                    🏆
                                  </div>
                                  <p style={{ color: "#aaa" }}>
                                    Champion will be announced
                                  </p>
                                </>
                              )}

                              <Link
                                href={`/season-awards/${season}`}
                                onClick={() => setMenuOpen(false)}
                                style={{
                                  display: "inline-block",
                                  color: gold,
                                  textDecoration: "none",
                                  border: `1px solid ${gold}`,
                                  padding: "8px 14px",
                                  borderRadius: "7px",
                                  fontSize: "13px",
                                }}
                              >
                                VIEW SEASON AWARDS
                              </Link>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={url}
                href={url}
                onClick={() => setMenuOpen(false)}
                style={{
                  ...menuButtonStyle(gold),
                  display: "block",
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                {label}
              </Link>
            );
          })}
        </div>
      )}

      {/* HOME PAGE */}
      {!menuOpen && (
        <main
          style={{
            maxWidth: "850px",
            margin: "auto",
            padding: "15px",
          }}
        >
          {/* TOURNAMENT BANNER */}
          <section
            style={{
              textAlign: "center",
              padding: "35px 18px",
              border: `2px solid ${gold}`,
              borderRadius: "18px",
              background:
                "radial-gradient(circle at center, #30250c 0%, #111 55%, #050505 100%)",
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                color: gold,
                fontSize: "15px",
                fontWeight: "bold",
                letterSpacing: "1px",
              }}
            >
              BALIA PREMIER LEAGUE PRESENTS
            </p>

            <h1
              style={{
                color: "#fff",
                fontSize: "clamp(27px, 7vw, 42px)",
                fontWeight: "900",
                lineHeight: "1.2",
                margin: "18px 0",
              }}
            >
              EFOOTBALL
              <br />
              TOURNAMENT
            </h1>

            <h2
              style={{
                color: gold,
                fontSize: "38px",
                margin: "15px 0",
              }}
            >
              SEASON 3
            </h2>

            <h3 style={{ color: gold }}>
              THE BATTLE FOR GLORY!
            </h3>

            <p
              style={{
                color: "#ddd",
                fontSize: "20px",
                marginTop: "25px",
              }}
            >
              ২৬ ডিসেম্বর থেকে শুরু
            </p>

            <div
              style={{
                display: "inline-block",
                background: gold,
                color: "#000",
                fontWeight: "bold",
                padding: "10px 22px",
                borderRadius: "7px",
                marginTop: "10px",
              }}
            >
              REGISTRATION OPEN
            </div>

            {/* PRIZE DETAILS BUTTON */}
            <button
              onClick={() => setShowPrizeDetails(!showPrizeDetails)}
              style={{
                width: "100%",
                marginTop: "28px",
                padding: "15px",
                background: "rgba(0,0,0,0.55)",
                color: gold,
                border: `1px solid ${gold}`,
                borderRadius: "10px",
                fontSize: "17px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              🏆 {showPrizeDetails ? "HIDE PRIZE DETAILS ▲" : "VIEW PRIZE DETAILS ▼"}
            </button>

            {/* PRIZE MONEY DETAILS */}
            {showPrizeDetails && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "17px 12px",
                  background: "rgba(0,0,0,0.55)",
                  border: "1px solid #806a2e",
                  borderRadius: "12px",
                  textAlign: "left",
                }}
              >
                <h2
                  style={{
                    color: gold,
                    textAlign: "center",
                    fontSize: "23px",
                    marginTop: "5px",
                    marginBottom: "18px",
                  }}
                >
                  🏆 SEASON 3 PRIZE MONEY
                </h2>

                {[
                  ["🥇 1st Place", "৳ 1,200"],
                  ["🥈 2nd Place", "৳ 500"],
                  ["🥉 3rd Place", "৳ 250"],
                  ["🏅 4th Place", "৳ 125"],
                  ["⚽ Top Scorer", "৳ 75"],
                  ["🧤 Best Gloves", "৳ 75"],
                ].map(([name, amount]) => (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      padding: "11px 4px",
                      borderBottom: "1px solid #4b4025",
                      fontSize: "15px",
                    }}
                  >
                    <span style={{ color: "#eee" }}>{name}</span>
                    <strong
                      style={{
                        color: gold,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {amount}
                    </strong>
                  </div>
                ))}

                <div
                  style={{
                    textAlign: "center",
                    color: gold,
                    fontWeight: "bold",
                    fontSize: "17px",
                    marginTop: "17px",
                  }}
                >
                  TOTAL PRIZE MONEY: ৳ 2,225
                </div>
              </div>
            )}
          </section>

          {/* PLAYER LOGIN */}
          <section id="player-login" style={cardStyle}>
            <h2
              style={{
                textAlign: "center",
                color: gold,
                marginTop: "0",
              }}
            >
              👤 PLAYER LOGIN
            </h2>

            <form onSubmit={handleLogin}>
              <label>Phone Number</label>
              <input
                style={inputStyle}
                type="tel"
                placeholder="Enter registered phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                style={inputStyle}
                type="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />

              {loginError && (
                <p style={{ color: "#ff5555", textAlign: "center" }}>
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: gold,
                  color: "#000",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {loginLoading ? "PLEASE WAIT..." : "PLAYER LOG IN"}
              </button>
            </form>

            <button
              onClick={openRegistration}
              style={{
                width: "100%",
                padding: "14px",
                marginTop: "12px",
                background: "transparent",
                color: gold,
                border: `2px solid ${gold}`,
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              📝 REGISTER NOW
            </button>
          </section>

          {/* REGISTRATION FORM - INITIALLY HIDDEN */}
          {showRegistration && (
            <section id="registration" style={cardStyle}>
              <h2
                style={{
                  textAlign: "center",
                  color: gold,
                  marginTop: "0",
                }}
              >
                📝 PLAYER REGISTRATION
              </h2>

              <p
                style={{
                  textAlign: "center",
                  color: gold,
                  fontSize: "18px",
                }}
              >
                Registration Fee: ৳60
              </p>

              <form onSubmit={handleSubmit}>
                <label>Player Name</label>
                <input
                  style={inputStyle}
                  value={form.player_name}
                  onChange={(e) => updateForm("player_name", e.target.value)}
                  placeholder="Your Name"
                  required
                />

                <label>District</label>
                <input
                  style={inputStyle}
                  value={form.district}
                  onChange={(e) => updateForm("district", e.target.value)}
                  placeholder="Your District"
                  required
                />

                <label>Phone Number</label>
                <input
                  style={inputStyle}
                  type="tel"
                  value={form.phone_number}
                  onChange={(e) => updateForm("phone_number", e.target.value)}
                  placeholder="Your Phone Number"
                  required
                />

                <label>Team Name</label>
                <input
                  style={inputStyle}
                  value={form.team_name}
                  onChange={(e) => updateForm("team_name", e.target.value)}
                  placeholder="Your Team Name"
                  required
                />

                <label>eFootball User ID</label>
                <input
                  style={inputStyle}
                  value={form.efootball_user_id}
                  onChange={(e) => updateForm("efootball_user_id", e.target.value)}
                  placeholder="Your eFootball User ID"
                  required
                />

                <label>Create Password</label>
                <input
                  style={inputStyle}
                  type="password"
                  value={form.password}
                  onChange={(e) => updateForm("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                />

                <label>Confirm Password</label>
                <input
                  style={inputStyle}
                  type="password"
                  value={form.confirm_password}
                  onChange={(e) => updateForm("confirm_password", e.target.value)}
                  placeholder="Confirm Password"
                  required
                />

                <div
                  style={{
                    background: "#080808",
                    border: "1px solid #514321",
                    borderRadius: "9px",
                    padding: "14px",
                    margin: "10px 0 15px",
                  }}
                >
                  <h3 style={{ color: gold, marginTop: "0" }}>
                    💳 PAYMENT INFORMATION
                  </h3>

                  <p>
                    bKash Personal:{" "}
                    <strong style={{ color: gold }}>01960419391</strong>
                  </p>

                  <p>
                    Nagad Personal:{" "}
                    <strong style={{ color: gold }}>01960419391</strong>
                  </p>

                  <p style={{ color: "#ccc", fontSize: "13px" }}>
                    Registration Fee ৳60 পাঠিয়ে Transaction ID দিন।
                  </p>
                </div>

                <label>Payment Method</label>
                <select
                  style={inputStyle}
                  value={form.payment_method}
                  onChange={(e) => updateForm("payment_method", e.target.value)}
                  required
                >
                  <option value="">Select Payment Method</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                </select>

                <label>Transaction ID</label>
                <input
                  style={inputStyle}
                  value={form.transaction_id}
                  onChange={(e) => updateForm("transaction_id", e.target.value)}
                  placeholder="Enter Transaction ID"
                  required
                />

                {message && (
                  <p
                    style={{
                      color: message.toLowerCase().includes("successful")
                        ? "#36d978"
                        : "#ff6666",
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: gold,
                    color: "#000",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {loading ? "SUBMITTING..." : "SUBMIT REGISTRATION"}
                </button>
              </form>
            </section>
          )}

          {/* CONTACT */}
          <section style={cardStyle}>
            <h2
              style={{
                textAlign: "center",
                color: gold,
                marginTop: "0",
              }}
            >
              📞 CONTACT US
            </h2>

            <p style={{ textAlign: "center" }}>
              WhatsApp:{" "}
              <a
                href="https://wa.me/8801648597702"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: gold,
                  textDecoration: "underline",
                }}
              >
                01648597702 - Chat Now
              </a>
            </p>

            <p style={{ textAlign: "center" }}>
              Facebook Page:{" "}
              <a
                href="https://www.facebook.com/balia.lal.sobuj.sporting.club"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: gold,
                  textDecoration: "underline",
                }}
              >
                Visit BPL Facebook Page
              </a>
            </p>
          </section>

          {/* FOOTER */}
          <footer
            style={{
              textAlign: "center",
              padding: "22px 10px",
              borderTop: "1px solid #514321",
              color: "#999",
              fontSize: "13px",
            }}
          >
            © 2026 BPL - Balia Premier League
            <p style={{ color: gold }}>
              THE BATTLE FOR GLORY!
            </p>
          </footer>
        </main>
      )}
    </div>
  );
}

function menuButtonStyle(color) {
  return {
    width: "100%",
    padding: "13px",
    marginBottom: "8px",
    background: "#191919",
    color: "#fff",
    border: `1px solid ${color}`,
    borderRadius: "8px",
    textAlign: "left",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer",
  };
}
