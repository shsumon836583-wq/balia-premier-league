
"use client";

import { useState } from "react";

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
    transaction_id: ""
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
      if (form.password.length < 8) {
        throw new Error("Password must be at least 8 characters");
      }

      if (form.password !== form.confirm_password) {
        throw new Error("Passwords do not match");
      }

      if (!form.payment_method) {
        throw new Error("Please select a payment method");
      }

      if (!form.transaction_id.trim()) {
        throw new Error("Please enter your Transaction ID");
      }

      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          player_name: form.player_name,
          district: form.district,
          phone_number: form.phone_number,
          team_name: form.team_name,
          efootball_user_id: form.efootball_user_id,
          password: form.password,
          payment_method: form.payment_method,
          transaction_id: form.transaction_id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setMessage(
        "Registration successful! Your payment and registration are waiting for Admin approval."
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
        transaction_id: ""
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
        background: "#101010",
        textAlign: "center"
      }}>

        <h2 style={{ color: "#d4af37" }}>
          🚨 OFFICIAL ANNOUNCEMENT 🚨
        </h2>

        <h2>🏆 SEASON 3 IS COMING!</h2>

        <h3 style={{ color: "#d4af37" }}>
          📅 STARTING DATE: 26 DECEMBER
        </h3>

        <p style={{ color: "#ccc" }}>
          নতুন সিজন, নতুন লড়াই, নতুন স্বপ্ন!
        </p>

        <hr style={{ borderColor: "#80651e" }} />

        <h2 style={{ color: "#d4af37" }}>
          💰 PRIZE MONEY
        </h2>

        {[
          ["🥇 1st Place", "৳১,২০০"],
          ["🥈 2nd Place", "৳৫০০"],
          ["🥉 3rd Place", "৳২৫০"],
          ["🏅 4th Place", "৳১২৫"],
          ["⚽ Top Scorer", "৳৭৫"],
          ["🧤 Best Gloves", "৳৭৫"]
        ].map((item, index) => (
          <div key={index} style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "11px",
            marginBottom: "8px",
            background: "#211b0e",
            borderRadius: "7px"
          }}>
            <strong>{item[0]}</strong>
            <strong style={{ color: "#d4af37" }}>
              {item[1]}
            </strong>
          </div>
        ))}

      </section>

      {/* REGISTRATION + PAYMENT */}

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

          {/* PASSWORD */}

          <h3 style={{ color: "#d4af37" }}>
            🔐 CREATE LOGIN PASSWORD
          </h3>

          <label>Password</label>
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
            placeholder="Enter password again"
            minLength={8}
            required
          />

          {/* PAYMENT SECTION */}

          <div style={{
            marginTop: "12px",
            padding: "16px",
            background: "#211b0e",
            border: "1px solid #80651e",
            borderRadius: "10px"
          }}>

            <h2 style={{
              textAlign: "center",
              color: "#d4af37"
            }}>
              💰 PAYMENT DETAILS
            </h2>

            <h2 style={{
              textAlign: "center",
              color: "#fff"
            }}>
              Registration Fee: ৳৬০
            </h2>

            <p style={{ color: "#d4af37" }}>
              bKash Personal: 01960419391
            </p>

            <p style={{ color: "#d4af37" }}>
              Nagad Personal: 01960419391
            </p>

            <p style={{
              color: "#ccc",
              fontSize: "13px",
              lineHeight: "1.6"
            }}>
              Send Money করে ৬০ টাকা পেমেন্ট করুন।
              এরপর নিচে Payment Method এবং Transaction ID দিন।
            </p>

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
              placeholder="Enter your Transaction ID"
              required
            />

            <p style={{
              color: "#facc15",
              fontSize: "13px"
            }}>
              ⚠️ Payment verification will be done by Admin.
            </p>

          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "18px",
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
          Registration and payment will remain pending until admin approval.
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
