
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [showPrizeDetails, setShowPrizeDetails] = useState(false);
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
    async function loadSeasonAwards() {
      try {
        const response = await fetch("/api/season-awards", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setSeasonSettings(data.settings || []);
          setSeasonAwards(data.awards || []);
        }
      } catch (error) {
        console.error("Season Awards Error:", error);
      } finally {
        setAwardsLoading(false);
      }
    }

    loadSeasonAwards();
  }, []);

  const cardStyle = {
    background: "#171717",
    border: "1px solid #444",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "18px",
  };

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    marginBottom: "14px",
    borderRadius: "8px",
    border: "1px solid #80651e",
    background: "#171717",
    color: "white",
    boxSizing: "border-box",
    fontSize: "15px",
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
    ["🏆 Season Awards", "/season-awards"],
  ];

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function scrollToSection(id) {
    setMenuOpen(false);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  function openHome() {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (loginLoading) return;

    setLoginLoading(true);
    setLoginError("");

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
        throw new Error(data.error || "Login failed");
      }

      if (!data.success) {
        throw new Error("Login unsuccessful");
      }

      router.replace("/player-dashboard");
    } catch (err) {
      if (err.name === "AbortError") {
        setLoginError("Server response timeout. Please try again.");
      } else {
        setLoginError(err.message || "Something went wrong");
      }
    } finally {
      clearTimeout(timeout);
      setLoginLoading(false);
    }
  }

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

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(
        "Registration সফল হয়েছে! Admin Payment Verify করলে Account Approved হবে।"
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
      setMessage(error.message || "সমস্যা হয়েছে। আবার চেষ্টা করো।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "white",
        padding: "12px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "750px", margin: "auto" }}>

        {/* HEADER */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 5px",
            borderBottom: "1px solid #444",
          }}
        >
          <button
            onClick={openHome}
            style={{
              color: gold,
              fontSize: "23px",
              fontWeight: "bold",
              background: "transparent",
              border: "none",
            }}
          >
            👑 BPL
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: "#222",
              color: gold,
              border: `1px solid ${gold}`,
              borderRadius: "8px",
              padding: "10px 16px",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            {menuOpen ? "✕ CLOSE" : "☰ MENU"}
          </button>
        </header>

        {/* MENU */}
        {menuOpen && (
          <section
            style={{
              background: "#111",
              border: `1px solid ${gold}`,
              borderRadius: "12px",
              padding: "15px",
              marginTop: "15px",
            }}
          >
            <h2 style={{ color: gold, textAlign: "center" }}>
              👑 BPL MENU
            </h2>

            {menuItems.map(([name, url]) => {
              if (url === "home") {
                return (
                  <button
                    key={name}
                    onClick={openHome}
                    style={menuButtonStyle(gold)}
                  >
                    {name}
                  </button>
                );
              }

              if (url === "login") {
                return (
                  <button
                    key={name}
                    onClick={() => scrollToSection("player-login")}
                    style={menuButtonStyle("white")}
                  >
                    {name}
                  </button>
                );
              }

              if (url === "registration") {
                return (
                  <button
                    key={name}
                    onClick={() => scrollToSection("registration")}
                    style={menuButtonStyle("white")}
                  >
                    {name}
                  </button>
                );
              }

              if (url === "/season-awards") {
                return (
                  <button
                    key={name}
                    onClick={() => scrollToSection("hall-of-fame")}
                    style={menuButtonStyle("white")}
                  >
                    {name}
                  </button>
                );
              }

              return (
                <Link
                  key={name}
                  href={url}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    ...menuButtonStyle("white"),
                    textDecoration: "none",
                  }}
                >
                  {name}
                </Link>
              );
            })}
          </section>
        )}

        {!menuOpen && (
          <>

            {/* MAIN BANNER */}
            <section
              style={{
                background:
                  "linear-gradient(135deg, #302306, #111111, #3b2b08)",
                border: `2px solid ${gold}`,
                borderRadius: "16px",
                padding: "35px 15px",
                textAlign: "center",
                marginTop: "20px",
                marginBottom: "20px",
              }}
            >
              <p style={{ color: gold, fontWeight: "bold" }}>
                BALIA PREMIER LEAGUE PRESENTS
              </p>

              <h1
                style={{
                  color: "white",
                  fontSize: "32px",
                  margin: "10px 0",
                }}
              >
                EFOOTBALL TOURNAMENT
              </h1>

              <h2 style={{ color: gold, fontSize: "36px" }}>
                SEASON 3
              </h2>

              <h3 style={{ color: gold }}>
                THE BATTLE FOR GLORY!
              </h3>

              <p style={{ color: "#ddd" }}>
                ২৬ ডিসেম্বর থেকে শুরু
              </p>

              <p style={{ color: gold, fontWeight: "bold" }}>
                REGISTRATION OPEN
              </p>
            </section>

            {/* PLAYER LOGIN */}
            <section
              id="player-login"
              style={{
                ...cardStyle,
                border: `1px solid ${gold}`,
              }}
            >
              <h2 style={{ color: gold, textAlign: "center" }}>
                👤 PLAYER LOGIN
              </h2>

              <form onSubmit={handleLogin}>
                <label>Phone Number</label>
                <input
                  style={inputStyle}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter registered phone number"
                  required
                />

                <label>Password</label>
                <input
                  style={inputStyle}
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />

                {loginError && (
                  <p
                    style={{
                      color: "#ff5555",
                      background: "#252525",
                      padding: "12px",
                      borderRadius: "7px",
                    }}
                  >
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  style={{
                    width: "100%",
                    padding: "15px",
                    background: gold,
                    color: "black",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "17px",
                    fontWeight: "bold",
                  }}
                >
                  {loginLoading ? "LOGGING IN..." : "LOGIN"}
                </button>
              </form>

              <button
                onClick={() => scrollToSection("registration")}
                style={{
                  width: "100%",
                  padding: "13px",
                  marginTop: "12px",
                  background: "#242424",
                  color: gold,
                  border: `1px solid ${gold}`,
                  borderRadius: "8px",
                  fontWeight: "bold",
                  fontSize: "15px",
                }}
              >
                📝 REGISTER NOW
              </button>

              <p style={{ color: "#aaa", textAlign: "center", fontSize: "12px" }}>
                Registration and payment approval required before login.
              </p>
            </section>

            {/* HALL OF FAME */}
            <section
              id="hall-of-fame"
              style={{
                ...cardStyle,
                border: `1px solid ${gold}`,
                background: "linear-gradient(145deg, #17130a, #111)",
              }}
            >
              <h2 style={{ color: gold, textAlign: "center" }}>
                🏆 SEASON HALL OF FAME
              </h2>

              <p style={{ color: "#aaa", textAlign: "center", fontSize: "13px" }}>
                BPL LEGENDS & CHAMPIONS
              </p>

              {awardsLoading ? (
                <p style={{ textAlign: "center", color: "#ccc" }}>
                  Loading Season Awards...
                </p>
              ) : (
                [1, 2, 3, 4, 5].map((season) => {
                  const setting = seasonSettings.find(
                    (item) => Number(item.season) === season
                  );

                  const completed = setting?.is_completed === true;

                  const champion = seasonAwards.find(
                    (item) =>
                      Number(item.season) === season &&
                      item.award_key === "champion"
                  );

                  return (
                    <div
                      key={season}
                      style={{
                        background: "#202020",
                        border: "1px solid #55451b",
                        borderRadius: "12px",
                        padding: "16px",
                        marginBottom: "14px",
                        textAlign: "center",
                      }}
                    >
                      <h3 style={{ color: gold }}>
                        👑 BPL SEASON {season}
                      </h3>

                      {completed && champion?.winner_name ? (
                        <>
                          {champion.photo_url && (
                            <img
                              src={champion.photo_url}
                              alt={champion.winner_name}
                              style={{
                                width: "140px",
                                height: "140px",
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: `3px solid ${gold}`,
                                margin: "10px auto",
                                display: "block",
                              }}
                            />
                          )}

                          <h2>{champion.winner_name}</h2>

                          <p style={{ color: gold }}>
                            🥇 SEASON {season} CHAMPION
                          </p>
                        </>
                      ) : (
                        <div style={{ padding: "18px" }}>
                          <div style={{ fontSize: "40px" }}>🏆</div>
                          <p style={{ color: "#aaa" }}>
                            {completed
                              ? "Champion details not added yet"
                              : "Champion will be announced"}
                          </p>
                        </div>
                      )}

                      {completed && (
                        <Link
                          href={`/season-awards/${season}`}
                          style={{
                            display: "block",
                            background: gold,
                            color: "#080808",
                            padding: "12px",
                            borderRadius: "8px",
                            textDecoration: "none",
                            fontWeight: "bold",
                            marginTop: "12px",
                          }}
                        >
                          🏆 VIEW SEASON {season} DETAILS
                        </Link>
                      )}
                    </div>
                  );
                })
              )}
            </section>

            {/* PRIZE MONEY */}
            <section style={cardStyle}>
              <h2 style={{ color: gold, textAlign: "center" }}>
                🏆 PRIZE MONEY
              </h2>

              <h1 style={{ color: gold, textAlign: "center", fontSize: "38px" }}>
                ৳1,200
              </h1>

              <p style={{ color: "#aaa", textAlign: "center" }}>
                SEASON 3 CHAMPION PRIZE
              </p>

              <button
                onClick={() => setShowPrizeDetails(!showPrizeDetails)}
                style={{
                  width: "100%",
                  padding: "13px",
                  background: gold,
                  color: "black",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  fontSize: "16px",
                }}
              >
                {showPrizeDetails ? "HIDE DETAILS ▲" : "VIEW PRIZE DETAILS ▼"}
              </button>

              {showPrizeDetails && (
                <div style={{ marginTop: "15px" }}>
                  {[
                    ["🥇 1st Place", "৳1,200"],
                    ["🥈 2nd Place", "৳500"],
                    ["🥉 3rd Place", "৳250"],
                    ["4th Place", "৳125"],
                    ["⚽ Top Scorer", "৳75"],
                    ["🧤 Best Gloves", "৳75"],
                  ].map(([name, amount]) => (
                    <div
                      key={name}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "12px 3px",
                        borderBottom: "1px solid #444",
                      }}
                    >
                      <span>{name}</span>
                      <strong style={{ color: gold }}>{amount}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* REGISTRATION */}
            <section
              id="registration"
              style={{
                ...cardStyle,
                border: `1px solid ${gold}`,
              }}
            >
              <h2 style={{ color: gold, textAlign: "center" }}>
                📝 PLAYER REGISTRATION
              </h2>

              <p style={{ textAlign: "center", color: gold }}>
                Registration Fee: ৳60
              </p>

              <form onSubmit={handleSubmit}>
                <label>Player Name</label>
                <input style={inputStyle} name="player_name" value={form.player_name} onChange={handleChange} placeholder="Your Name" required />

                <label>District</label>
                <input style={inputStyle} name="district" value={form.district} onChange={handleChange} placeholder="Your District" required />

                <label>Phone Number</label>
                <input style={inputStyle} name="phone_number" value={form.phone_number} onChange={handleChange} placeholder="01XXXXXXXXX" required />

                <label>Team Name</label>
                <input style={inputStyle} name="team_name" value={form.team_name} onChange={handleChange} placeholder="Your Team Name" required />

                <label>eFootball User ID</label>
                <input style={inputStyle} name="efootball_user_id" value={form.efootball_user_id} onChange={handleChange} placeholder="Your eFootball ID" required />

                <label>Create Password</label>
                <input style={inputStyle} type="password" name="password" value={form.password} onChange={handleChange} placeholder="Minimum 8 characters" minLength={8} required />

                <label>Confirm Password</label>
                <input style={inputStyle} type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} placeholder="Confirm Password" required />

                <div
                  style={{
                    background: "#28200e",
                    border: `1px solid ${gold}`,
                    borderRadius: "10px",
                    padding: "15px",
                    marginBottom: "18px",
                  }}
                >
                  <h3 style={{ color: gold }}>💳 PAYMENT INFORMATION</h3>
                  <h2 style={{ color: gold }}>৳60</h2>
                  <p><strong>bKash Personal:</strong> 01960419391</p>
                  <p><strong>Nagad Personal:</strong> 01960419391</p>
                  <p style={{ color: "#ccc", fontSize: "13px" }}>
                    Send Money করে Payment Method নির্বাচন করো এবং Transaction ID দাও।
                  </p>
                </div>

                <label>Payment Method</label>
                <select style={inputStyle} name="payment_method" value={form.payment_method} onChange={handleChange} required>
                  <option value="">Select Payment Method</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                </select>

                <label>Transaction ID</label>
                <input style={inputStyle} name="transaction_id" value={form.transaction_id} onChange={handleChange} placeholder="Enter Transaction ID" required />

                {message && (
                  <p
                    style={{
                      color: message.includes("সফল") ? "#4ade80" : "#ff7777",
                      background: "#252525",
                      padding: "12px",
                      borderRadius: "7px",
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
                    padding: "15px",
                    background: gold,
                    color: "black",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "bold",
                  }}
                >
                  {loading ? "PLEASE WAIT..." : "SUBMIT REGISTRATION"}
                </button>
              </form>

              <p style={{ color: "#aaa", textAlign: "center", fontSize: "12px", marginTop: "15px" }}>
                Payment Admin Verify করার পর Account Approved হবে।
              </p>
            </section>

            {/* CONTACT */}
            <section style={cardStyle}>
              <h2 style={{ color: gold, textAlign: "center" }}>
                📞 BPL CONTACT
              </h2>

              <p style={{ textAlign: "center", color: "#ccc" }}>
                WhatsApp Contact
              </p>

              <h3 style={{ textAlign: "center" }}>01648597702</h3>

              <a
                href="https://wa.me/8801648597702"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  background: "#168b48",
                  color: "white",
                  padding: "13px",
                  borderRadius: "8px",
                  textAlign: "center",
                  textDecoration: "none",
                  fontWeight: "bold",
                }}
              >
                💬 CONTACT ON WHATSAPP
              </a>

              <a
                href="https://www.facebook.com/balia.lal.sobuj.sporting.club"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  background: "#1877f2",
                  color: "white",
                  padding: "13px",
                  borderRadius: "8px",
                  textAlign: "center",
                  textDecoration: "none",
                  fontWeight: "bold",
                  marginTop: "15px",
                }}
              >
                VISIT FACEBOOK PAGE
              </a>
            </section>

            {/* FOOTER */}
            <footer
              style={{
                textAlign: "center",
                padding: "25px 5px",
                borderTop: "1px solid #444",
                color: "#aaa",
              }}
            >
              <h2 style={{ color: gold }}>👑 BALIA PREMIER LEAGUE</h2>
              <p>Official eFootball Tournament Website</p>
              <p style={{ fontSize: "12px" }}>
                © 2026 BPL | All Rights Reserved
              </p>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}

function menuButtonStyle(color) {
  return {
    display: "block",
    width: "100%",
    padding: "15px",
    marginBottom: "8px",
    background: "#242424",
    color,
    border: "1px solid #444",
    borderRadius: "8px",
    textAlign: "left",
    fontSize: "16px",
    cursor: "pointer",
  };
}
