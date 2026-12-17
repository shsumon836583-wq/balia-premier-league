"use client";

import { useState } from "react";

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    player_name: "",
    district: "",
    phone_number: "",
    team_name: "",
    efootball_user_id: ""
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!url || !key) {
        throw new Error("Supabase configuration missing");
      }

      const response = await fetch(`${url}/rest/v1/players`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`,
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          ...form,
          status: "pending"
        })
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Registration failed");
      }

      setSubmitted(true);
      setForm({
        player_name: "",
        district: "",
        phone_number: "",
        team_name: "",
        efootball_user_id: ""
      });
    } catch (err) {
      setError(err.message || "Connection error");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    ["player_name", "Player Name", "Enter your name"],
    ["district", "District", "Enter your district"],
    ["phone_number", "Phone Number", "Enter phone number"],
    ["team_name", "Team Name", "Enter team name"],
    ["efootball_user_id", "eFootball User ID", "Enter game ID"]
  ];

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial",
      padding: "20px"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        borderBottom: "1px solid #b89635",
        paddingBottom: "15px"
      }}>
        <h2 style={{color:"#d4af37"}}>🏆 BPL</h2>
        <span style={{color:"#d4af37"}}>☰ MENU</span>
      </header>

      <section style={{textAlign:"center", padding:"50px 5px"}}>
        <p style={{color:"#d4af37",letterSpacing:"4px"}}>
          WELCOME TO
        </p>
        <h1 style={{color:"#d4af37"}}>
          BALIA PREMIER LEAGUE
        </h1>
        <h2>eFOOTBALL TOURNAMENT</h2>
        <p style={{color:"#aaa"}}>
          Play With Passion. Compete With Pride.
          Become A Champion.
        </p>

        <button
          onClick={() => {
            setShowForm(true);
            setSubmitted(false);
            setError("");
          }}
          style={{
            width:"100%",
            background:"#d4af37",
            color:"#080808",
            padding:"16px",
            border:0,
            borderRadius:"8px",
            fontWeight:"bold",
            marginTop:"25px"
          }}>
          PLAYER REGISTRATION
        </button>
      </section>

      {showForm && (
        <section style={{
          border:"1px solid #d4af37",
          padding:"20px",
          borderRadius:"12px",
          marginBottom:"25px"
        }}>
          <h2 style={{color:"#d4af37"}}>
            PLAYER REGISTRATION
          </h2>

          {submitted ? (
            <p style={{color:"#d4af37"}}>
              Registration submitted successfully! Waiting for admin approval.
            </p>
          ) : (
            <form onSubmit={handleSubmit}>
              {fields.map(([name, label, placeholder]) => (
                <div key={name} style={{marginBottom:"15px"}}>
                  <label>{label}</label>
                  <input
                    required
                    value={form[name]}
                    onChange={e =>
                      setForm({...form, [name]: e.target.value})
                    }
                    placeholder={placeholder}
                    style={{
                      width:"100%",
                      boxSizing:"border-box",
                      padding:"13px",
                      marginTop:"7px",
                      background:"#171717",
                      color:"white",
                      border:"1px solid #80651e",
                      borderRadius:"6px"
                    }}
                  />
                </div>
              ))}

              {error && (
                <p style={{color:"red"}}>{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width:"100%",
                  padding:"14px",
                  background:"#d4af37",
                  border:0,
                  borderRadius:"6px",
                  fontWeight:"bold"
                }}>
                {loading ? "SUBMITTING..." : "SUBMIT REGISTRATION"}
              </button>
            </form>
          )}

          <button
            onClick={() => setShowForm(false)}
            style={{
              marginTop:"15px",
              padding:"12px",
              background:"#333",
              color:"white",
              border:0,
              borderRadius:"6px"
            }}>
            CLOSE
          </button>
        </section>
      )}

      <section style={{
        border:"1px solid #b89635",
        borderRadius:"12px",
        padding:"20px",
        textAlign:"center"
      }}>
        <h2 style={{color:"#d4af37"}}>🏆 TOURNAMENT</h2>
        <h3>SEASON 1 | SEASON 2</h3>
        <p>Fixtures • Results • Standings</p>
      </section>

      <section style={{
        display:"grid",
        gridTemplateColumns:"1fr 1fr",
        gap:"12px",
        marginTop:"15px"
      }}>
        {["PLAYERS","FIXTURES","MATCH RESULTS","CHAMPIONS"].map(item => (
          <div key={item} style={{
            border:"1px solid #80651e",
            padding:"22px 8px",
            textAlign:"center",
            borderRadius:"10px",
            color:"#d4af37"
          }}>
            {item}
          </div>
        ))}
      </section>

      <footer style={{
        textAlign:"center",
        marginTop:"50px",
        padding:"20px",
        color:"#888"
      }}>
        © 2026 BALIA PREMIER LEAGUE
        <p>Official eFootball Tournament</p>
      </footer>
    </main>
  );
  }
