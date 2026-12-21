
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Home() {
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
  const [overview, setOverview] = useState(null);
  const [results, setResults] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [overviewRes, resultsRes] = await Promise.all([
          fetch("/api/tournament-overview"),
          fetch("/api/public-results"),
        ]);

        const overviewData = await overviewRes.json();
        const resultsData = await resultsRes.json();

        if (overviewData.success) {
          setOverview(overviewData.overview);
          setUpcoming(
            (overviewData.fixtures || [])
              .filter((m) => m.status !== "completed")
              .slice(0, 4)
          );
        }

        if (resultsData.success) {
          setResults((resultsData.results || []).slice(0, 4));
        }
      } catch (error) {
        console.error("Data loading error:", error);
      }
    }

    loadData();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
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
        headers: { "Content-Type": "application/json" },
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
        "Registration সফল হয়েছে! Admin Payment Verify করলে তোমার Account Approved হবে।"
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
    marginBottom: "16px",
  };

  const gold = "#d4af37";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "white",
        padding: "15px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "850px", margin: "auto" }}>
        {/* HEADER */}
        <header style={{ textAlign: "center", padding: "25px 0" }}>
          <h1 style={{ color: gold, fontSize: "32px", margin: "5px" }}>
            👑 BALIA PREMIER LEAGUE
          </h1>
          <p style={{ color: "#ccc" }}>OFFICIAL eFOOTBALL TOURNAMENT</p>
          <h2 style={{ color: gold }}>SEASON 3</h2>
        </header>

        {/* LOGIN BUTTONS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
            marginBottom: "25px",
          }}
        >
          <Link
            href="/player-login"
            style={{
              background: gold,
              color: "black",
              padding: "15px 5px",
              borderRadius: "9px",
              textAlign: "center",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            👤 PLAYER LOGIN
          </Link>

          <Link
            href="/admin/dashboard"
            style={{
              background: "#292929",
              color: gold,
              border: `1px solid ${gold}`,
              padding: "15px 5px",
              borderRadius: "9px",
              textAlign: "center",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            🔐 ADMIN LOGIN
          </Link>
        </div>

        {/* NAVIGATION */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "9px",
            marginBottom: "25px",
          }}
        >
          {[
            ["Results", "/results"],
            ["Fixtures", "/fixtures"],
            ["Points Table", "/points-table"],
            ["Players", "/players"],
            ["Tournament", "/tournament"],
          ].map(([name, url]) => (
            <Link
              key={url}
              href={url}
              style={{
                color: gold,
                border: "1px solid #666",
                padding: "9px 12px",
                borderRadius: "7px",
                textDecoration: "none",
                fontSize: "13px",
              }}
            >
              {name}
            </Link>
          ))}
        </div>

        {/* SEASON ANNOUNCEMENT */}
        <section style={{ ...cardStyle, textAlign: "center" }}>
          <h2 style={{ color: gold }}>🔥 SEASON 3 IS COMING!</h2>
          <h3>২৬ ডিসেম্বর থেকে শুরু</h3>
          <p style={{ color: "#ccc" }}>
            নতুন মৌসুম, নতুন চ্যালেঞ্জ, নতুন চ্যাম্পিয়ন!
          </p>
          <p style={{ color: gold, fontWeight: "bold" }}>
            Registration Fee: ৳60
          </p>
        </section>

        {/* TOURNAMENT STATS */}
        <h2 style={{ color: gold, textAlign: "center" }}>
          📊 TOURNAMENT OVERVIEW
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "10px",
            marginBottom: "25px",
          }}
        >
          {[
            ["Total Players", overview?.total_players ?? "—"],
            ["Total Matches", overview?.total_matches ?? "—"],
            ["Completed", overview?.completed_matches ?? "—"],
            ["Upcoming", overview?.upcoming_matches ?? "—"],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                ...cardStyle,
                textAlign: "center",
                marginBottom: 0,
              }}
            >
              <h2 style={{ color: gold, margin: "5px" }}>{value}</h2>
              <p style={{ color: "#ccc", margin: "5px" }}>{label}</p>
            </div>
          ))}
        </div>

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
                padding: "10px 3px",
                borderBottom: "1px solid #444",
              }}
            >
              <span>{name}</span>
              <strong style={{ color: gold }}>{amount}</strong>
            </div>
          ))}
        </section>

        {/* LATEST RESULTS */}
        <section style={cardStyle}>
          <h2 style={{ color: gold }}>⚽ LATEST MATCH RESULTS</h2>

          {results.length === 0 ? (
            <p style={{ color: "#aaa" }}>এখনো কোনো Result প্রকাশিত হয়নি।</p>
          ) : (
            results.map((match, index) => (
              <div
                key={match.id || index}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #444",
                }}
              >
                <strong>
                  {match.player1_name} {match.player1_score} -{" "}
                  {match.player2_score} {match.player2_name}
                </strong>
                <p style={{ color: "#aaa", fontSize: "13px" }}>
                  Match Day {match.match_day} | Match No. {match.match_no}
                </p>
              </div>
            ))
          )}

          <Link href="/results" style={{ color: gold }}>
            View All Results →
          </Link>
        </section>

        {/* UPCOMING MATCHES */}
        <section style={cardStyle}>
          <h2 style={{ color: gold }}>⏳ UPCOMING MATCHES</h2>

          {upcoming.length === 0 ? (
            <p style={{ color: "#aaa" }}>এখনো কোনো Upcoming Match নেই।</p>
          ) : (
            upcoming.map((match, index) => (
              <div
                key={match.id || index}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #444",
                }}
              >
                <strong>
                  {match.player1_name} VS {match.player2_name}
                </strong>
                <p style={{ color: "#aaa", fontSize: "13px" }}>
                  Match Day {match.match_day} | Match No. {match.match_no}
                </p>
                <p style={{ color: gold, fontSize: "13px" }}>
                  {match.match_time || "Time Not Announced"}
                </p>
              </div>
            ))
          )}

          <Link href="/fixtures" style={{ color: gold }}>
            View All Fixtures →
          </Link>
        </section>

        {/* REGISTRATION FORM */}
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
              required
              minLength={8}
            />

            <label>Confirm Password</label>
            <input
              style={inputStyle}
              type="password"
              name="confirm_password"
              value={form.confirm_password}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
            />

            {/* PAYMENT */}
            <div
              style={{
                background: "#242014",
                border: `1px solid ${gold}`,
                padding: "15px",
                borderRadius: "9px",
                margin: "10px 0 18px",
              }}
            >
              <h3 style={{ color: gold }}>💳 REGISTRATION PAYMENT</h3>
              <h2 style={{ color: gold }}>Registration Fee: ৳60</h2>

              <p>
                <strong>bKash Personal:</strong> 01960419391
              </p>
              <p>
                <strong>Nagad Personal:</strong> 01960419391
              </p>

              <p style={{ color: "#ddd", fontSize: "13px" }}>
                উপরের যেকোনো নম্বরে Send Money করে Payment Method নির্বাচন
                করো এবং Transaction ID দাও।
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
                fontWeight: "bold",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              {loading ? "PLEASE WAIT..." : "SUBMIT REGISTRATION"}
            </button>
          </form>

          <p style={{ color: "#aaa", fontSize: "12px", textAlign: "center" }}>
            Registration ও Payment Admin Verify করার পর Account Approved হবে।
          </p>
        </section>

        {/* FOOTER */}
        <footer
          style={{
            textAlign: "center",
            padding: "25px 5px",
            color: "#888",
            borderTop: "1px solid #333",
          }}
        >
          <h3 style={{ color: gold }}>👑 BALIA PREMIER LEAGUE</h3>
          <p>© 2026 BPL | All Rights Reserved</p>
        </footer>
      </div>
    </main>
  );
}
