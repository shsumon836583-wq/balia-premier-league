
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function SeasonAwardsPage() {
  const params = useParams();
  const season = Number(params.season);

  const [awards, setAwards] = useState([]);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const gold = "#d4af37";
  const validSeasons = [1, 2, 3, 4, 5];

  useEffect(() => {
    async function loadAwards() {
      try {
        const response = await fetch("/api/season-awards", {
          cache: "no-store"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Awards load করা যায়নি।");
        }

        setAwards(
          (data.awards || []).filter(
            item => Number(item.season) === season
          )
        );

        setSettings(data.settings || []);
      } catch (err) {
        setError(err.message || "সমস্যা হয়েছে।");
      } finally {
        setLoading(false);
      }
    }

    if (validSeasons.includes(season)) {
      loadAwards();
    } else {
      setError("Invalid Season.");
      setLoading(false);
    }
  }, [season]);

  const completed = settings.some(
    item =>
      Number(item.season) === season &&
      item.is_completed === true
  );

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "white",
        padding: "15px",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div style={{ maxWidth: "750px", margin: "auto" }}>
        <header
          style={{
            textAlign: "center",
            padding: "20px 5px",
            borderBottom: "1px solid #444"
          }}
        >
          <h1 style={{ color: gold, fontSize: "27px" }}>
            👑 BALIA PREMIER LEAGUE
          </h1>

          <h2 style={{ fontSize: "32px" }}>
            SEASON {season} AWARDS
          </h2>

          <p style={{ color: "#aaa" }}>
            SEASON HALL OF FAME
          </p>
        </header>

        {loading ? (
          <p style={{ textAlign: "center", padding: "40px" }}>
            Loading Awards...
          </p>
        ) : error ? (
          <p style={{ color: "#ff7777", textAlign: "center" }}>
            {error}
          </p>
        ) : !completed ? (
          <section
            style={{
              background: "#171717",
              border: `1px solid ${gold}`,
              borderRadius: "12px",
              padding: "25px",
              marginTop: "25px",
              textAlign: "center"
            }}
          >
            <h2 style={{ color: gold }}>
              🏆 SEASON NOT COMPLETED
            </h2>

            <p style={{ color: "#ccc" }}>
              এই Season-এর Awards এখনো প্রকাশ করা হয়নি।
            </p>
          </section>
        ) : awards.length === 0 ? (
          <p style={{ textAlign: "center", padding: "30px" }}>
            এই Season-এর Award তথ্য এখনো যোগ করা হয়নি।
          </p>
        ) : (
          <section style={{ marginTop: "25px" }}>
            {awards.map(award => (
              <article
                key={award.id || `${award.season}-${award.award_key}`}
                style={{
                  background: "linear-gradient(145deg, #211b0d, #151515)",
                  border: "1px solid #66521d",
                  borderRadius: "14px",
                  padding: "20px",
                  marginBottom: "18px",
                  textAlign: "center"
                }}
              >
                <h2 style={{ color: gold, marginTop: "0" }}>
                  🏆 {award.award_title}
                </h2>

                {award.photo_url ? (
                  <img
                    src={award.photo_url}
                    alt={award.winner_name || award.award_title}
                    style={{
                      width: "170px",
                      height: "170px",
                      objectFit: "cover",
                      borderRadius: "50%",
                      border: `3px solid ${gold}`,
                      margin: "15px auto",
                      display: "block"
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "170px",
                      height: "170px",
                      borderRadius: "50%",
                      border: `2px dashed ${gold}`,
                      margin: "15px auto",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "55px"
                    }}
                  >
                    🏆
                  </div>
                )}

                <h2 style={{ color: "white" }}>
                  {award.winner_name || "Winner Name"}
                </h2>

                {award.district && (
                  <p style={{ color: "#ddd" }}>
                    📍 District: {award.district}
                  </p>
                )}

                {award.team_name && (
                  <p style={{ color: "#ddd" }}>
                    ⚽ Team: {award.team_name}
                  </p>
                )}

                {award.details && (
                  <p
                    style={{
                      color: "#bbb",
                      lineHeight: "1.7",
                      whiteSpace: "pre-wrap"
                    }}
                  >
                    {award.details}
                  </p>
                )}
              </article>
            ))}
          </section>
        )}

        <Link
          href="/"
          style={{
            display: "block",
            background: gold,
            color: "#080808",
            textAlign: "center",
            padding: "15px",
            borderRadius: "9px",
            textDecoration: "none",
            fontWeight: "bold",
            marginTop: "25px",
            marginBottom: "25px"
          }}
        >
          🏠 BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
