
"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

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

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    marginBottom: "14px",
    borderRadius: "8px",
    border: "1px solid #555",
    background: "#171717",
    color: "white",
    boxSizing: "border-box",
    fontSize: "15px",
  };

  const cardStyle = {
    background: "#171717",
    border: "1px solid #444",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "18px",
  };

  const menuItems = [
    ["🏠 Home", "/"],
    ["👤 Player Login", "/player-login"],
    ["🔐 Admin Login", "/admin/dashboard"],
    ["📝 Registration", "#registration"],
    ["⚽ Fixtures", "/fixtures"],
    ["🏆 Match Results", "/results"],
    ["📊 Points Table", "/points-table"],
    ["👥 Players Directory", "/players"],
    ["🌍 Tournament Overview", "/tournament"],
  ];

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openHome() {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openRegistration() {
    setMenuOpen(false);

    setTimeout(() => {
      document.getElementById("registration")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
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
              cursor: "pointer",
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
              fontSize: "17px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            {menuOpen ? "✕ CLOSE" : "☰ MENU"}
          </button>
        </header>

        {/* MENU VIEW */}
        {menuOpen && (
          <div
            style={{
              background: "#111",
              border: `1px solid ${gold}`,
              borderRadius: "12px",
              padding: "15px",
              marginTop: "15px",
            }}
          >
            <h2
              style={{
                color: gold,
                textAlign: "center",
                marginBottom: "20px",
              }}
            >
              👑 BPL MENU
            </h2>

            {menuItems.map(([name, url]) => {
              if (url === "/") {
                return (
                  <button
                    key={name}
                    onClick={openHome}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "15px",
                      marginBottom: "8px",
                      background: "#242424",
                      color: gold,
                      border: "1px solid #444",
                      borderRadius: "8px",
                      textAlign: "left",
                      fontSize: "16px",
                      cursor: "pointer",
                    }}
                  >
                    {name}
                  </button>
                );
              }

              if (url === "#registration") {
                return (
                  <button
                    key={name}
                    onClick={openRegistration}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "15px",
                      marginBottom: "8px",
                      background: "#242424",
                      color: "white",
                      border: "1px solid #444",
                      borderRadius: "8px",
                      textAlign: "left",
                      fontSize: "16px",
                      cursor: "pointer",
                    }}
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
                    display: "block",
                    padding: "15px",
                    marginBottom: "8px",
                    background: "#242424",
                    color: "white",
                    border: "1px solid #444",
                    borderRadius: "8px",
                    textDecoration: "none",
                    fontSize: "16px",
                  }}
                >
                  {name}
                </Link>
              );
            })}
          </div>
        )}

        {/* HOME PAGE */}
        {!menuOpen && (
          <>

            {/* SEASON 3 BANNER */}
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
              <h1 style={{ color: gold, fontSize: "30px", margin: "5px" }}>
                👑 BALIA PREMIER LEAGUE
              </h1>

              <h2 style={{ color: "white", fontSize: "36px" }}>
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
            <Link
              href="/player-login"
              style={{
                display: "block",
                background: gold,
                color: "black",
                textAlign: "center",
                padding: "16px",
                borderRadius: "10px",
                fontWeight: "bold",
                fontSize: "18px",
                textDecoration: "none",
                marginBottom: "25px",
              }}
            >
              👤 PLAYER LOGIN
            </Link>

            {/* PRIZE MONEY */}
            <section style={cardStyle}>
              <h2 style={{ color: gold, textAlign: "center" }}>
                🏆 PRIZE MONEY
              </h2>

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
                <input
                  style={inputStyle}
                  name="player_name"
                  value={form.player_name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  required
                />

                <label>District</label>
                <input
                  style={inputStyle}
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="Your District"
                  required
                />

                <label>Phone Number</label>
                <input
                  style={inputStyle}
                  name="phone_number"
                  value={form.phone_number}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  required
                />

                <label>Team Name</label>
                <input
                  style={inputStyle}
                  name="team_name"
                  value={form.team_name}
                  onChange={handleChange}
                  placeholder="Your Team Name"
                  required
                />

                <label>eFootball User ID</label>
                <input
                  style={inputStyle}
                  name="efootball_user_id"
                  value={form.efootball_user_id}
                  onChange={handleChange}
                  placeholder="Your eFootball ID"
                  required
                />

                <label>Create Password</label>
                <input
                  style={inputStyle}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                />

                <label>Confirm Password</label>
                <input
                  style={inputStyle}
                  type="password"
                  name="confirm_password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  placeholder="Confirm Password"
                  required
                />

                {/* PAYMENT */}
                <div
                  style={{
                    background: "#28200e",
                    border: `1px solid ${gold}`,
                    borderRadius: "10px",
                    padding: "15px",
                    marginBottom: "18px",
                  }}
                >
                  <h3 style={{ color: gold }}>
                    💳 PAYMENT INFORMATION
                  </h3>

                  <h2 style={{ color: gold }}>৳60</h2>

                  <p>
                    <strong>bKash Personal:</strong> 01960419391
                  </p>

                  <p>
                    <strong>Nagad Personal:</strong> 01960419391
                  </p>

                  <p style={{ color: "#ccc", fontSize: "13px" }}>
                    Send Money করে Payment Method নির্বাচন করো এবং Transaction ID দাও।
                  </p>
                </div>

                <label>Payment Method</label>
                <select
                  style={inputStyle}
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Payment Method</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                </select>

                <label>Transaction ID</label>
                <input
                  style={inputStyle}
                  name="transaction_id"
                  value={form.transaction_id}
                  onChange={handleChange}
                  placeholder="Enter Transaction ID"
                  required
                />

                {message && (
                  <p
                    style={{
                      color: message.includes("সফল")
                        ? "#4ade80"
                        : "#ff7777",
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
                    cursor: "pointer",
                  }}
                >
                  {loading ? "PLEASE WAIT..." : "SUBMIT REGISTRATION"}
                </button>
              </form>

              <p
                style={{
                  color: "#aaa",
                  textAlign: "center",
                  fontSize: "12px",
                  marginTop: "15px",
                }}
              >
                Payment Admin Verify করার পর Account Approved হবে।
              </p>
            </section>

            {/* CONTACT */}
            <section style={cardStyle}>
              <h2 style={{ color: gold, textAlign: "center" }}>
                📞 BPL CONTACT
              </h2>

              <div style={{ textAlign: "center", marginTop: "20px" }}>
                <p style={{ color: "#ccc" }}>WhatsApp Contact</p>

                <h3 style={{ color: "white" }}>
                  01648597702
                </h3>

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
                    textDecoration: "none",
                    fontWeight: "bold",
                  }}
                >
                  💬 CONTACT ON WHATSAPP
                </a>
              </div>

              <div style={{ textAlign: "center", marginTop: "22px" }}>
                <p style={{ color: "#ccc" }}>BPL Facebook Page</p>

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
                    textDecoration: "none",
                    fontWeight: "bold",
                  }}
                >
                  f VISIT FACEBOOK PAGE
                </a>
              </div>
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
              <h2 style={{ color: gold }}>
                👑 BALIA PREMIER LEAGUE
              </h2>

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
