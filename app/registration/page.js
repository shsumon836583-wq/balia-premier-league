"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegistrationPage() {
  const gold = "#d4af37";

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

  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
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

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#fff",
        fontFamily: "Arial, sans-serif",
        padding: "15px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "600px", margin: "auto" }}>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "12px 18px",
            background: "#191919",
            color: gold,
            border: `1px solid ${gold}`,
            borderRadius: "9px",
            textDecoration: "none",
            fontWeight: "bold",
            marginBottom: "20px",
          }}
        >
          ← BACK
        </Link>

        <section
          style={{
            background: "linear-gradient(145deg, #191919, #0b0b0b)",
            border: `1px solid ${gold}`,
            borderRadius: "14px",
            padding: "20px",
            boxShadow: "0 5px 18px rgba(0,0,0,0.35)",
          }}
        >
          <h1
            style={{
              textAlign: "center",
              color: gold,
              fontSize: "25px",
              marginTop: "5px",
            }}
          >
            👑 BPL
          </h1>

          <h2 style={{ textAlign: "center", color: gold }}>
            📝 PLAYER REGISTRATION
          </h2>

          <p
            style={{
              textAlign: "center",
              color: gold,
              fontSize: "19px",
              fontWeight: "bold",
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
              onChange={(e) =>
                updateForm("efootball_user_id", e.target.value)
              }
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
              onChange={(e) =>
                updateForm("confirm_password", e.target.value)
              }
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
              onChange={(e) =>
                updateForm("payment_method", e.target.value)
              }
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
              onChange={(e) =>
                updateForm("transaction_id", e.target.value)
              }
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

        <p style={{ textAlign: "center", color: "#999", fontSize: "12px" }}>
          © 2026 BPL - Balia Premier League
        </p>
      </div>
    </div>
  );
}
