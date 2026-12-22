
"use client";

import { useEffect, useState } from "react";

const awardDefinitions = {
  1: [
    ["champion", "🏆 CHAMPION"],
    ["runner_up", "🥈 RUNNER-UP"],
    ["top_scorer", "⚽ TOP SCORER"]
  ],
  2: [
    ["champion", "🏆 CHAMPION"],
    ["runner_up", "🥈 RUNNER-UP"],
    ["third_place", "🥉 3RD PLACE"],
    ["fourth_place", "4TH PLACE"]
  ],
  3: [
    ["champion", "🏆 CHAMPION"],
    ["runner_up", "🥈 RUNNER-UP"],
    ["third_place", "🥉 3RD PLACE"],
    ["fourth_place", "4TH PLACE"],
    ["top_scorer", "⚽ TOP SCORER"],
    ["best_gloves", "🧤 BEST GLOVES"]
  ],
  4: [
    ["champion", "🥇 1ST PLACE — ৳1,000"],
    ["runner_up", "🥈 2ND PLACE — ৳500"],
    ["third_place", "🥉 3RD PLACE — ৳250"],
    ["fourth_place", "4TH PLACE — ৳125"],
    ["top_clean_sheet", "🧤 TOP CLEAN SHEET — ৳75"],
    ["top_5plus_goal_team", "⚽ TOP 5+ GOAL SCORER TEAM — ৳75"]
  ],
  5: [
    ["champion", "🥇 1ST PLACE — ৳1,234"],
    ["runner_up", "🥈 2ND PLACE — ৳567"],
    ["third_place", "🥉 3RD PLACE — ৳246"],
    ["fourth_place", "4TH PLACE — ৳135"],
    ["fifth_to_eighth", "5TH–8TH PLACE — ৳69"],
    ["top_scorer", "⚽ TOP SCORER — ৳75"],
    ["top_clean_sheet", "🧤 TOP CLEAN SHEET — ৳74"],
    ["most_wins_team", "👑 MOST WINS TEAM — ৳73"],
    ["most_5plus_goal_team", "⚽ MOST 5+ GOAL TEAM — ৳72"],
    ["most_10plus_goal_team", "🔥 MOST 10+ GOAL TEAM — ৳71"]
  ]
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "6px",
  marginBottom: "12px",
  background: "#222",
  color: "white",
  border: "1px solid #80651e",
  borderRadius: "6px",
  boxSizing: "border-box"
};

const cardStyle = {
  marginTop: "15px",
  padding: "15px",
  background: "#171717",
  border: "1px solid #80651e",
  borderRadius: "8px"
};

function emptyAward(season, key, title) {
  return {
    season,
    award_key: key,
    award_title: title,
    winner_name: "",
    district: "",
    team_name: "",
    details: "",
    photo_url: "",
    display_order: awardDefinitions[season].findIndex(
      item => item[0] === key
    )
  };
}

export default function SeasonAwardsPanel() {
  const [season, setSeason] = useState(1);
  const [settings, setSettings] = useState([]);
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState("");
  const [deletingKey, setDeletingKey] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [files, setFiles] = useState({});

  const definitions = awardDefinitions[season] || [];

  const currentSettings = settings.find(
    item => Number(item.season) === season
  );

  const isCompleted = currentSettings?.is_completed === true;

  function getAward(key, title) {
    return (
      awards.find(
        item =>
          Number(item.season) === season &&
          item.award_key === key
      ) || emptyAward(season, key, title)
    );
  }

  async function loadAwards() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/season-awards", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Awards load failed");
      }

      setSettings(data.settings || []);
      setAwards(data.awards || []);
    } catch (err) {
      setError(err.message || "Awards load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAwards();
  }, []);

  async function saveAward(key, title) {
    const award = getAward(key, title);

    if (!award.winner_name.trim()) {
      setError(`${title}: Winner name দিতে হবে।`);
      setMessage("");
      return;
    }

    setSavingKey(key);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("season", String(season));
      formData.append("award_key", key);
      formData.append("award_title", title);
      formData.append("winner_name", award.winner_name);
      formData.append("district", award.district || "");
      formData.append("team_name", award.team_name || "");
      formData.append("details", award.details || "");
      formData.append("display_order", String(award.display_order || 0));

      if (files[key]) {
        formData.append("file", files[key]);
      }

      const response = await fetch("/api/admin/season-awards", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Award save failed");
      }

      setMessage(`${title} successfully saved!`);

      setFiles(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      await loadAwards();
    } catch (err) {
      setError(err.message || "Award save failed");
    } finally {
      setSavingKey("");
    }
  }

  async function deleteAward(key, title) {
    const confirmed = window.confirm(
      `Season ${season} - ${title} এবং তার ছবি Delete করতে চাও?`
    );

    if (!confirmed) return;

    setDeletingKey(key);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/season-awards", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          season,
          award_key: key
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Award delete failed");
      }

      setMessage(`${title} deleted successfully!`);
      await loadAwards();
    } catch (err) {
      setError(err.message || "Award delete failed");
    } finally {
      setDeletingKey("");
    }
  }

  async function changeCompletion() {
    const nextValue = !isCompleted;

    if (
      nextValue &&
      !getAward("champion", "CHAMPION").winner_name.trim()
    ) {
      setError("Season Complete করার আগে Champion-এর নাম Save করো।");
      setMessage("");
      return;
    }

    if (
      !window.confirm(
        nextValue
          ? `Season ${season} Complete করতে চাও?`
          : `Season ${season} আবার Incomplete করতে চাও?`
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/season-awards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          season,
          is_completed: nextValue
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Season status update failed");
      }

      setMessage(
        nextValue
          ? `Season ${season} marked as COMPLETE!`
          : `Season ${season} marked as INCOMPLETE!`
      );

      await loadAwards();
    } catch (err) {
      setError(err.message || "Status update failed");
    }
  }

  function updateAward(key, field, value) {
    setAwards(prev => {
      const existingIndex = prev.findIndex(
        item =>
          Number(item.season) === season &&
          item.award_key === key
      );

      if (existingIndex === -1) {
        const title =
          definitions.find(item => item[0] === key)?.[1] || key;

        return [
          ...prev,
          {
            ...emptyAward(season, key, title),
            [field]: value
          }
        ];
      }

      return prev.map((item, index) =>
        index === existingIndex
          ? { ...item, [field]: value }
          : item
      );
    });
  }

  return (
    <section style={{
      marginTop: "25px",
      padding: "15px",
      border: "1px solid #d4af37",
      borderRadius: "10px"
    }}>
      <h2 style={{ color: "#d4af37" }}>
        🏆 SEASON AWARDS MANAGEMENT
      </h2>

      <label style={{ color: "#d4af37", fontWeight: "bold" }}>
        SELECT SEASON
      </label>

      <select
        style={inputStyle}
        value={season}
        onChange={e => {
          setSeason(Number(e.target.value));
          setMessage("");
          setError("");
          setFiles({});
        }}
      >
        {[1, 2, 3, 4, 5].map(item => (
          <option key={item} value={item}>
            Season {item}
          </option>
        ))}
      </select>

      <div style={{
        ...cardStyle,
        borderColor: isCompleted ? "#15803d" : "#80651e"
      }}>
        <h3 style={{ color: "#d4af37" }}>
          SEASON {season} STATUS
        </h3>

        <p style={{
          color: isCompleted ? "#4ade80" : "#facc15",
          fontWeight: "bold"
        }}>
          {isCompleted ? "✓ SEASON COMPLETED" : "● SEASON INCOMPLETE"}
        </p>

        <button
          type="button"
          onClick={changeCompletion}
          style={{
            width: "100%",
            padding: "13px",
            background: isCompleted ? "#b91c1c" : "#15803d",
            color: "white",
            border: 0,
            borderRadius: "7px",
            fontWeight: "bold"
          }}
        >
          {isCompleted ? "MARK AS INCOMPLETE" : "✓ MARK SEASON COMPLETE"}
        </button>

        <p style={{ color: "#aaa", fontSize: "12px" }}>
          Complete করলে Public Page-এ এই Season-এর Awards প্রকাশ হবে।
        </p>
      </div>

      {message && (
        <p style={{ color: "#4ade80", fontWeight: "bold" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "#ff5555", fontWeight: "bold" }}>
          {error}
        </p>
      )}

      {loading && (
        <p style={{ color: "#d4af37" }}>Loading awards...</p>
      )}

      {definitions.map(([key, title]) => {
        const award = getAward(key, title);
        const busy = savingKey === key || deletingKey === key;

        return (
          <div key={`${season}-${key}`} style={cardStyle}>
            <h3 style={{ color: "#d4af37" }}>{title}</h3>

            {award.photo_url && (
              <img
                src={award.photo_url}
                alt={award.winner_name || title}
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: "240px",
                  maxHeight: "240px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  margin: "10px auto"
                }}
              />
            )}

            <label>Winner Name / Team Name</label>
            <input
              style={inputStyle}
              value={award.winner_name}
              onChange={e =>
                updateAward(key, "winner_name", e.target.value)
              }
              placeholder="Winner name or team name"
            />

            <label>District</label>
            <input
              style={inputStyle}
              value={award.district || ""}
              onChange={e =>
                updateAward(key, "district", e.target.value)
              }
              placeholder="District"
            />

            <label>Team Name</label>
            <input
              style={inputStyle}
              value={award.team_name || ""}
              onChange={e =>
                updateAward(key, "team_name", e.target.value)
              }
              placeholder="Team name"
            />

            <label>Details</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "90px",
                resize: "vertical"
              }}
              value={award.details || ""}
              onChange={e =>
                updateAward(key, "details", e.target.value)
              }
              placeholder="Award details..."
            />

            <label style={{
              display: "block",
              color: "#d4af37",
              fontWeight: "bold"
            }}>
              {award.photo_url ? "CHANGE WINNER PHOTO" : "UPLOAD WINNER PHOTO"}
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
              style={{ ...inputStyle, background: "#171717" }}
              onChange={e => {
                const file = e.target.files?.[0];

                if (file) {
                  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                    setError("Only JPG, PNG and WEBP images are allowed.");
                  } else if (file.size > 5 * 1024 * 1024) {
                    setError("Image size must be 5 MB or less.");
                  } else {
                    setError("");
                    setFiles(prev => ({ ...prev, [key]: file }));
                  }
                }

                e.target.value = "";
              }}
            />

            {files[key] && (
              <p style={{ color: "#4ade80", fontSize: "13px" }}>
                Selected: {files[key].name}
              </p>
            )}

            <p style={{ color: "#aaa", fontSize: "12px" }}>
              JPG, PNG or WEBP • Maximum 5 MB
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={() => saveAward(key, title)}
              style={{
                width: "100%",
                padding: "13px",
                background: "#d4af37",
                color: "black",
                border: 0,
                borderRadius: "7px",
                fontWeight: "bold"
              }}
            >
              {savingKey === key ? "SAVING..." : "💾 SAVE AWARD"}
            </button>

            {(award.winner_name || award.photo_url) && (
              <button
                type="button"
                disabled={busy}
                onClick={() => deleteAward(key, title)}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "10px",
                  background: "#b91c1c",
                  color: "white",
                  border: 0,
                  borderRadius: "7px",
                  fontWeight: "bold"
                }}
              >
                {deletingKey === key ? "DELETING..." : "🗑 DELETE AWARD"}
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={loadAwards}
        disabled={loading}
        style={{
          width: "100%",
          padding: "13px",
          marginTop: "18px",
          background: "#d4af37",
          color: "black",
          border: 0,
          borderRadius: "7px",
          fontWeight: "bold"
        }}
      >
        {loading ? "REFRESHING..." : "↻ REFRESH AWARDS"}
      </button>
    </section>
  );
}
