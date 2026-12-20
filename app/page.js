
"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    player_name: "",
    district: "",
    phone_number: "",
    team_name: "",
    efootball_user_id: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const inputStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "7px",
    marginBottom: "16px",
    background: "#171717",
    color: "white",
    border: "1px solid #80651e",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "15px"
  };

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!url || !key) {
        throw new Error("Database configuration missing");
      }

      const response = await fetch(
        `${url}/rest/v1/players`,
        {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal"
          },
          body: JSON.stringify({
            player_name: form.player_name.trim(),
            district: form.district.trim(),
            phone_number: form.phone_number.trim(),
            team_name: form.team_name.trim(),
            efootball_user_id: form.efootball_user_id.trim(),
            status: "pending"
          })
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.message || data.details || "Registration failed"
        );
      }

      setMessage("Registration submitted successfully!");

      setForm({
        player_name: "",
        district: "",
        phone_number: "",
        team_name: "",
        efootball_user_id: ""
      });

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial, sans-serif",
      padding: "20px"
    }}>

      <header style={{
        textAlign: "center",
        padding: "25px 0"
      }}>
        <h1 style={{
          color: "#d4af37",
          fontSize: "27px"
        }}>
          🏆 BALIA PREMIER LEAGUE
        </h1>

        <h3 style={{ color: "#d4af37" }}>
          BPL SEASON 3
        </h3>

        <p style={{ color: "#aaa" }}>
          Official eFootball Tournament Website
        </p>
      </header>

      {/* SEASON 3 ANNOUNCEMENT */}

      <section style={{
        maxWidth: "500px",
        margin: "0 auto 25px",
        padding: "22px",
        border: "2px solid #d4af37",
        borderRadius: "12px",
        background: "linear-gradient(145deg, #17120a, #101010)",
        textAlign: "center"
      }}>

        <h2 style={{
          color: "#d4af37",
          marginTop: "0",
          fontSize: "23px"
        }}>
          🚨 OFFICIAL ANNOUNCEMENT 🚨
        </h2>

        <h2 style={{
          color: "#fff",
          fontSize: "22px"
        }}>
          🏆 SEASON 3 IS COMING!
        </h2>

        <p style={{
          color: "#d4af37",
          fontSize: "19px",
          fontWeight: "bold"
        }}>
          📅 STARTING DATE: 26 DECEMBER
        </p>

        <p style={{
          color: "#ccc",
          lineHeight: "1.6"
        }}>
          নতুন সিজন, নতুন লড়াই, নতুন স্বপ্ন!
          আবারও ফিরছে ইফুটবলের মহারণ।
        </p>

        <div style={{
          borderTop: "1px solid #80651e",
          marginTop: "20px",
          paddingTop: "15px"
        }}>

          <h2 style={{ color: "#d4af37" }}>
            💰 PRIZE MONEY 💰
          </h2>

          {[
            ["🥇 1st Place", "৳১,২০০"],
            ["🥈 2nd Place", "৳৫০০"],
            ["🥉 3rd Place", "৳২৫০"],
            ["🏅 4th Place", "৳১২৫"]
          ].map((item, index) => (
            <div key={index} style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "11px 12px",
              marginBottom: "8px",
              background: "#211b0e",
              borderRadius: "7px",
              border: "1px solid #57451a"
            }}>
              <strong>{item[0]}</strong>
              <strong style={{ color: "#d4af37" }}>
                {item[1]}
              </strong>
            </div>
          ))}

          <h3 style={{
            color: "#d4af37",
            marginTop: "22px"
          }}>
            ⚽ SPECIAL AWARDS
          </h3>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "11px 12px",
            background: "#211b0e",
            borderRadius: "7px",
            marginBottom: "8px"
          }}>
            <strong>🔥 Top Scorer</strong>
            <strong style={{ color: "#d4af37" }}>৳৭৫</strong>
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "11px 12px",
            background: "#211b0e",
            borderRadius: "7px"
          }}>
            <strong>🧤 Best Gloves</strong>
            <strong style={{ color: "#d4af37" }}>৳৭৫</strong>
          </div>

        </div>

        <h3 style={{
          color: "#d4af37",
          marginTop: "22px",
          marginBottom: "0"
        }}>
          THE BATTLE FOR GLORY! 🔥
        </h3>

      </section>

      {/* PLAYER REGISTRATION */}

      <section style={{
        maxWidth: "500px",
        margin: "auto",
        padding: "20px",
        border: "1px solid #d4af37",
        borderRadius: "12px",
        background: "#101010"
      }}>

        <h2 style={{
          textAlign: "center",
          color: "#d4af37"
        }}>
          PLAYER REGISTRATION
        </h2>

        <p style={{
          textAlign: "center",
          color: "#aaa"
        }}>
          Register for Balia Premier League Season 3
        </p>

        <form onSubmit={handleSubmit}>

          <label>Player Name</label>
          <input
            style={inputStyle}
            name="player_name"
            value={form.player_name}
            onChange={handleChange}
            placeholder="Enter your player name"
            required
          />

          <label>District</label>
          <input
            style={inputStyle}
            name="district"
            value={form.district}
            onChange={handleChange}
            placeholder="Enter your district"
            required
          />

          <label>Phone Number</label>
          <input
            style={inputStyle}
            type="tel"
            name="phone_number"
            value={form.phone_number}
            onChange={handleChange}
            placeholder="Enter your phone number"
            required
          />

          <label>Team Name</label>
          <input
            style={inputStyle}
            name="team_name"
            value={form.team_name}
            onChange={handleChange}
            placeholder="Enter your team name"
            required
          />

          <label>eFootball User ID</label>
          <input
            style={inputStyle}
            name="efootball_user_id"
            value={form.efootball_user_id}
            onChange={handleChange}
            placeholder="Enter your eFootball User ID"
            required
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              background: "#d4af37",
              color: "black",
              border: "none",
              borderRadius: "7px",
              fontWeight: "bold",
              fontSize: "16px",
              cursor: "pointer"
            }}
          >
            {loading ? "SUBMITTING..." : "SUBMIT REGISTRATION"}
          </button>

        </form>

        {message && (
          <p style={{
            color: "#4ade80",
            textAlign: "center",
            marginTop: "18px"
          }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{
            color: "#ff5555",
            textAlign: "center",
            marginTop: "18px"
          }}>
            {error}
          </p>
        )}

        <p style={{
          color: "#aaa",
          textAlign: "center",
          fontSize: "13px",
          marginTop: "18px"
        }}>
          Registration will remain pending until admin approval.
        </p>

      </section>

      <footer style={{
        textAlign: "center",
        marginTop: "40px",
        color: "#888",
        fontSize: "13px"
      }}>
        © 2026 BALIA PREMIER LEAGUE
      </footer>

    </main>
  );
}
