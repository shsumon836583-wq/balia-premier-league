"use client";

import { useEffect, useState } from "react";
import SeasonAwardsPanel from "./SeasonAwardsPanel";

const emptyForm = {
  season: "1",
  group_name: "A",
  match_day: "",
  match_no: "",
  player1_name: "",
  player2_name: "",
  player1_district: "",
  player2_district: "",
  match_time: ""
};

const emptyResult = {
  fixture_id: "",
  player1_score: "",
  player2_score: ""
};

const groups = ["A", "B", "C", "D", "E", "F", "G", "H"];
const seasons = [1, 2, 3];
const playerSeasons = [3, 4, 5];

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "6px",
  marginBottom: "14px",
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

const goldButton = {
  padding: "12px",
  background: "#d4af37",
  color: "black",
  border: 0,
  borderRadius: "6px",
  fontWeight: "bold"
};

// PLAYER AUTOCOMPLETE
function PlayerAutocomplete({
  label,
  value,
  players,
  onChange,
  onSelect,
  placeholder
}) {
  const [open, setOpen] = useState(false);

  const filtered = players.filter(player =>
    (player.player_name || "")
      .toLowerCase()
      .includes((value || "").toLowerCase())
  );

  return (
    <div style={{ position: "relative" }}>
      <label style={{ color: "white" }}>{label}</label>

      <input
        style={inputStyle}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={e => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
      />

      {open && value.trim() && (
        <div style={{
          position: "absolute",
          top: "76px",
          left: 0,
          right: 0,
          zIndex: 1000,
          background: "#222",
          border: "1px solid #d4af37",
          borderRadius: "7px",
          maxHeight: "220px",
          overflowY: "auto"
        }}>
          {filtered.length === 0 ? (
            <p style={{ padding: "10px", color: "#aaa" }}>
              No approved player found
            </p>
          ) : filtered.map(player => (
            <button
              key={player.id}
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => {
                onSelect(player);
                setOpen(false);
              }}
              style={{
                display: "block",
                width: "100%",
                padding: "12px",
                textAlign: "left",
                background: "#222",
                color: "white",
                border: "none",
                borderBottom: "1px solid #555",
                cursor: "pointer"
              }}
            >
              <strong>{player.player_name}</strong>
              <br />
              <small style={{ color: "#d4af37" }}>
                District: {player.district || "N/A"} | Team: {player.team_name || "N/A"}
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const [active, setActive] = useState("dashboard");
  const [players, setPlayers] = useState([]);
  const [fixtures, setFixtures] = useState([]);

  // PASSWORD RESET STATES
  const [resetRequests, setResetRequests] = useState([]);
  const [resetPasswords, setResetPasswords] = useState({});
  const [resetLoading, setResetLoading] = useState(false);

  const [selectedSeason, setSelectedSeason] = useState("1");
  const [selectedGroup, setSelectedGroup] = useState("A");

  const [approvedSeason, setApprovedSeason] = useState(3);
  const [changingSeasonId, setChangingSeasonId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [fixtureForm, setFixtureForm] = useState(emptyForm);
  const [resultForm, setResultForm] = useState(emptyResult);

  const [resultPlayer1, setResultPlayer1] = useState("");
  const [resultPlayer2, setResultPlayer2] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [bannerLoading, setBannerLoading] = useState({});
  const [bannerMessage, setBannerMessage] = useState("");
  const [bannerError, setBannerError] = useState("");

  // NOTIFICATION STATES
  const [notifications, setNotifications] = useState([]);
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationContent, setNotificationContent] = useState("");
  const [notificationPublished, setNotificationPublished] = useState(true);
  const [notificationSaving, setNotificationSaving] = useState(false);

  const items = [
    ["player-approval", "PLAYER APPROVAL"],
    ["registered-players", "REGISTERED PLAYERS"],
    ["approved-players", "APPROVED PLAYERS"],
    ["rejected-players", "REJECTED PLAYERS"],
    ["fixtures-management", "FIXTURES MANAGEMENT"],
    ["match-results", "MATCH RESULTS"],
    ["points-table", "POINTS TABLE"],
    ["season-awards", "🏆 SEASON AWARDS"],
    ["tournament-settings", "TOURNAMENT SETTINGS"],
    ["notifications-management", "🔔 NOTIFICATIONS MANAGEMENT"],
    ["password-resets", "🔐 PASSWORD RESET REQUESTS"],
    ["payments", "PAYMENTS"]
  ];

  const current = items.find(item => item[0] === active);

  const seasonFixtures = fixtures.filter(
    fixture => Number(fixture.season || 1) === Number(selectedSeason)
  );

  const approvedPlayers = players.filter(
    player =>
      player.status === "approved" &&
      player.payment_status === "approved"
  );

  const pendingPlayers = players.filter(
    player => player.status === "pending"
  );

  const rejectedPlayers = players.filter(
    player => player.status === "rejected"
  );

  const approvedPlayersForSeason = players.filter(
    player =>
      player.status === "approved" &&
      Number(player.season || 3) === approvedSeason
  );

  function handleBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/admin";
    }
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        cache: "no-store"
      });

      if (!response.ok) throw new Error("Logout failed");
      window.location.replace("/admin");
    } catch {
      setLoggingOut(false);
      alert("Logout failed. Please try again.");
    }
  }

  async function loadPlayers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/players", {
        cache: "no-store"
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Players load failed");
      }

      setPlayers(data.players || []);
    } catch (err) {
      setError(err.message || "Connection error");
    } finally {
      setLoading(false);
    }
  }

  async function updatePlayerStatus(id, status) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/players/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Player update failed");
      }

      setMessage(
        status === "approved"
          ? "Player approved successfully!"
          : "Player rejected successfully!"
      );

      await loadPlayers();
    } catch (err) {
      setError(err.message || "Update failed");
    }
  }

  async function updatePaymentStatus(id, payment_status) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/players", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, payment_status })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Payment update failed");
      }

      setMessage("Payment status updated successfully!");
      await loadPlayers();
    } catch (err) {
      setError(err.message || "Payment update failed");
    }
  }

  async function updatePlayerSeason(id, season) {
    setChangingSeasonId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/players", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, season: Number(season) })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Season update failed");
      }

      setMessage(
        `${data.player?.player_name || "Player"} moved to Season ${season} successfully!`
      );

      await loadPlayers();
    } catch (err) {
      setError(err.message || "Season update failed");
    } finally {
      setChangingSeasonId(null);
    }
  }

  async function deletePlayer(id, playerName) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${playerName}?\n\nThis will remove the player's registration and payment details.`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/players", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Player delete failed");
      }

      setMessage(`${playerName} deleted successfully!`);
      await loadPlayers();
    } catch (err) {
      setError(err.message || "Player delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  async function loadFixtures() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/fixtures", {
        cache: "no-store"
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Fixtures load failed");
      }

      setFixtures(data.fixtures || []);
    } catch (err) {
      setError(err.message || "Fixtures load failed");
    } finally {
      setLoading(false);
    }
  }

  async function uploadMatchBanner(fixtureId, type, file) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setBannerError("Only JPG, PNG and WEBP images are allowed.");
      setBannerMessage("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setBannerError("Image size must be 5 MB or less.");
      setBannerMessage("");
      return;
    }

    const key = `${fixtureId}-${type}`;
    setBannerLoading(prev => ({ ...prev, [key]: true }));
    setBannerError("");
    setBannerMessage("");

    try {
      const formData = new FormData();
      formData.append("fixture_id", fixtureId);
      formData.append("type", type);
      formData.append("file", file);

      const response = await fetch("/api/admin/match-banner", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Banner upload failed");
      }

      setBannerMessage(
        type === "fixture"
          ? "Fixture banner uploaded successfully!"
          : "Result banner uploaded successfully!"
      );

      await loadFixtures();
    } catch (err) {
      setBannerError(err.message || "Banner upload failed");
    } finally {
      setBannerLoading(prev => ({ ...prev, [key]: false }));
    }
  }

  async function deleteMatchBanner(fixtureId, type) {
    const bannerName =
      type === "fixture" ? "Fixture Banner" : "Result Banner";

    if (!window.confirm(`Are you sure you want to delete this ${bannerName}?`)) {
      return;
    }

    const key = `${fixtureId}-${type}`;
    setBannerLoading(prev => ({ ...prev, [key]: true }));
    setBannerError("");
    setBannerMessage("");

    try {
      const response = await fetch("/api/admin/match-banner", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fixture_id: fixtureId, type })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || "Banner delete failed");
      }

      setBannerMessage(`${bannerName} deleted successfully!`);
      await loadFixtures();
    } catch (err) {
      setBannerError(err.message || "Banner delete failed");
    } finally {
      setBannerLoading(prev => ({ ...prev, [key]: false }));
    }
  }

  // PASSWORD RESET REQUEST FUNCTIONS

  async function loadPasswordResetRequests() {
    setResetLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/password-reset-requests", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset requests load failed");
      }

      setResetRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Password reset requests load failed");
    } finally {
      setResetLoading(false);
    }
  }

  async function reviewPasswordReset(requestId, action) {
    const newPassword = resetPasswords[requestId] || "";

    if (action === "reset") {
      if (newPassword.length < 8 || newPassword.length > 72) {
        setError("Password must be 8 to 72 characters.");
        return;
      }

      if (!window.confirm("এই খেলোয়াড়ের নতুন Password সেট করতে চাও?")) {
        return;
      }
    } else if (action === "reject") {
      if (!window.confirm("এই Password Reset Request Reject করতে চাও?")) {
        return;
      }
    } else {
      return;
    }

    setResetLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/password-reset-requests", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          request_id: requestId,
          action,
          ...(action === "reset" ? { new_password: newPassword } : {})
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request update failed");
      }

      setMessage(
        action === "reset"
          ? "Player password reset successfully!"
          : "Password reset request rejected!"
      );

      setResetPasswords(prev => ({
        ...prev,
        [requestId]: ""
      }));

      await loadPasswordResetRequests();

    } catch (err) {
      setError(err.message || "Request update failed");
    } finally {
      setResetLoading(false);
    }
  }

  // NOTIFICATION FUNCTIONS

  async function loadNotifications() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/notifications", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Notifications load failed");
      }

      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message || "Notifications load failed");
    } finally {
      setLoading(false);
    }
  }

  async function createNotification(e) {
    e.preventDefault();

    if (!notificationTitle.trim() || !notificationContent.trim()) {
      setError("Title and details are required");
      return;
    }

    const audience =
      active === "public-notifications" ? "public" : "players";

    setNotificationSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: notificationTitle.trim(),
          content: notificationContent.trim(),
          audience,
          is_published: notificationPublished
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Notification creation failed");
      }

      setMessage("Notification created successfully!");
      setNotificationTitle("");
      setNotificationContent("");
      setNotificationPublished(true);

      await loadNotifications();
    } catch (err) {
      setError(err.message || "Notification creation failed");
    } finally {
      setNotificationSaving(false);
    }
  }

  async function toggleNotification(id, published) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          is_published: !published
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Notification update failed");
      }

      setMessage(
        published
          ? "Notification unpublished!"
          : "Notification published successfully!"
      );

      await loadNotifications();
    } catch (err) {
      setError(err.message || "Notification update failed");
    }
  }

  async function deleteNotification(id) {
    if (!window.confirm("Are you sure you want to delete this notification?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Notification delete failed");
      }

      setMessage("Notification deleted successfully!");
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Notification delete failed");
    }
  }

  useEffect(() => {
    if ([
      "registered-players",
      "player-approval",
      "approved-players",
      "rejected-players",
      "payments",
      "fixtures-management",
      "match-results",
      "password-resets"
    ].includes(active)) {
      loadPlayers();
    }

    if (active === "password-resets") {
      loadPasswordResetRequests();
    }

    if ([
      "fixtures-management",
      "match-results",
      "points-table"
    ].includes(active)) {
      loadFixtures();
    }

    if ([
      "public-notifications",
      "player-notifications"
    ].includes(active)) {
      loadNotifications();
    }
  }, [active]);

  function changeFixtureField(e) {
    setFixtureForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  }

  function editFixture(fixture) {
    setEditingId(fixture.id);

    let localTime = "";
    if (fixture.match_time) {
      const date = new Date(fixture.match_time);
      localTime = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      ).toISOString().slice(0, 16);
    }

    setFixtureForm({
      season: String(fixture.season || 1),
      group_name: fixture.group_name || "A",
      match_day: String(fixture.match_day),
      match_no: String(fixture.match_no),
      player1_name: fixture.player1_name || "",
      player2_name: fixture.player2_name || "",
      player1_district: fixture.player1_district || "",
      player2_district: fixture.player2_district || "",
      match_time: localTime
    });

    setSelectedSeason(String(fixture.season || 1));
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetFixtureForm() {
    setFixtureForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
  }

  async function saveFixture(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...fixtureForm,
        season: Number(fixtureForm.season),
        match_day: Number(fixtureForm.match_day),
        match_no: Number(fixtureForm.match_no),
        match_time: fixtureForm.match_time
          ? new Date(fixtureForm.match_time).toISOString()
          : null
      };

      const response = await fetch("/api/admin/fixtures", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId ? { id: editingId, ...payload } : payload
        )
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.details?.message || data.message || "Could not save fixture"
        );
      }

      setMessage(
        editingId
          ? "Fixture updated successfully!"
          : "Fixture added successfully!"
      );

      setFixtureForm(emptyForm);
      setEditingId(null);
      await loadFixtures();
    } catch (err) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function deleteFixture(id) {
    if (!window.confirm("Are you sure you want to delete this fixture?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/fixtures", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Fixture deleted successfully!");
      await loadFixtures();
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  }

  function chooseResultPlayer(which, player) {
    const next1 = which === 1 ? player.player_name : resultPlayer1;
    const next2 = which === 2 ? player.player_name : resultPlayer2;

    if (which === 1) setResultPlayer1(player.player_name);
    if (which === 2) setResultPlayer2(player.player_name);

    if (!next1 || !next2) {
      setResultForm(emptyResult);
      return;
    }

    const fixture = seasonFixtures.find(item =>
      item.player1_name === next1 &&
      item.player2_name === next2
    );

    if (!fixture) {
      setResultForm(emptyResult);
      setError("এই দুই খেলোয়াড়ের মধ্যে এই Season-এ কোনো Fixture পাওয়া যায়নি।");
      return;
    }

    setResultForm({
      fixture_id: fixture.id,
      player1_score: fixture.player1_score ?? "",
      player2_score: fixture.player2_score ?? ""
    });

    setError("");
    setMessage("");
  }

  async function saveMatchResult(e) {
    e.preventDefault();

    if (!resultForm.fixture_id) {
      setError("Please select a match");
      return;
    }

    if (
      resultForm.player1_score === "" ||
      resultForm.player2_score === "" ||
      !Number.isInteger(Number(resultForm.player1_score)) ||
      !Number.isInteger(Number(resultForm.player2_score)) ||
      Number(resultForm.player1_score) < 0 ||
      Number(resultForm.player2_score) < 0
    ) {
      setError("Please enter valid whole-number scores");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/fixtures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: resultForm.fixture_id,
          player1_score: Number(resultForm.player1_score),
          player2_score: Number(resultForm.player2_score),
          status: "completed",
          result_published: false
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Result save failed");
      }

      setMessage("Match result saved successfully!");
      setResultForm(emptyResult);
      setResultPlayer1("");
      setResultPlayer2("");
      await loadFixtures();
    } catch (err) {
      setError(err.message || "Result save failed");
    } finally {
      setSaving(false);
    }
  }

  async function publishMatchResult(fixture) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/fixtures", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: fixture.id,
          result_published: !fixture.result_published
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Publish failed");
      }

      setMessage(
        fixture.result_published
          ? "Result unpublished!"
          : "Result published successfully!"
      );

      await loadFixtures();
    } catch (err) {
      setError(err.message || "Publish failed");
    }
  }

  function getWinner(fixture) {
    if (
      fixture.player1_score == null ||
      fixture.player2_score == null
    ) return "Result not entered";

    if (fixture.player1_score > fixture.player2_score) {
      return fixture.player1_name + " WINNER";
    }

    if (fixture.player2_score > fixture.player1_score) {
      return fixture.player2_name + " WINNER";
    }

    return "MATCH DRAW";
  }

  function getGroupStandings(group) {
    const groupFixtures = seasonFixtures.filter(
      fixture =>
        (fixture.group_name || "A") === group &&
        fixture.status === "completed" &&
        fixture.result_published === true &&
        fixture.player1_score != null &&
        fixture.player2_score != null
    );

    const table = {};

    function addPlayer(name) {
      if (!name) return;
      if (!table[name]) {
        table[name] = {
          name, P: 0, W: 0, D: 0, L: 0,
          GF: 0, GA: 0, GD: 0, PTS: 0
        };
      }
    }

    groupFixtures.forEach(fixture => {
      const p1 = fixture.player1_name;
      const p2 = fixture.player2_name;
      const s1 = Number(fixture.player1_score);
      const s2 = Number(fixture.player2_score);

      if (!p1 || !p2 || !Number.isFinite(s1) || !Number.isFinite(s2)) {
        return;
      }

      addPlayer(p1);
      addPlayer(p2);

      table[p1].P++;
      table[p2].P++;
      table[p1].GF += s1;
      table[p1].GA += s2;
      table[p2].GF += s2;
      table[p2].GA += s1;

      if (s1 > s2) {
        table[p1].W++;
        table[p2].L++;
        table[p1].PTS += 3;
      } else if (s2 > s1) {
        table[p2].W++;
        table[p1].L++;
        table[p2].PTS += 3;
      } else {
        table[p1].D++;
        table[p2].D++;
        table[p1].PTS++;
        table[p2].PTS++;
      }
    });

    return Object.values(table)
      .map(player => ({ ...player, GD: player.GF - player.GA }))
      .sort((a, b) =>
        b.PTS - a.PTS ||
        b.GD - a.GD ||
        b.GF - a.GF ||
        a.name.localeCompare(b.name)
      );
  }

  const standings = getGroupStandings(selectedGroup);

  function SeasonSelector() {
    return (
      <>
        <label style={{ color: "#d4af37", fontWeight: "bold" }}>
          SELECT SEASON
        </label>
        <select
          style={inputStyle}
          value={selectedSeason}
          onChange={e => {
            setSelectedSeason(e.target.value);
            setResultForm(emptyResult);
            setResultPlayer1("");
            setResultPlayer2("");
            setMessage("");
            setError("");
            setBannerMessage("");
            setBannerError("");
          }}
        >
          {seasons.map(season => (
            <option key={season} value={String(season)}>
              Season {season}
            </option>
          ))}
        </select>
      </>
    );
  }

  function BannerControls({ fixture, type }) {
    const isFixture = type === "fixture";
    const imageUrl = isFixture
      ? fixture.fixture_banner_url
      : fixture.result_banner_url;

    const key = `${fixture.id}-${type}`;
    const busy = Boolean(bannerLoading[key]);

    return (
      <div style={{
        marginTop: "15px",
        padding: "12px",
        border: "1px solid #80651e",
        borderRadius: "8px",
        background: "#101010"
      }}>
        <h4 style={{ color: "#d4af37", marginTop: 0 }}>
          {isFixture ? "🖼 FIXTURE BANNER" : "🏆 RESULT BANNER"}
        </h4>

        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Match banner"
            style={{
              width: "100%",
              maxHeight: "260px",
              objectFit: "contain",
              background: "#000",
              borderRadius: "7px",
              marginBottom: "12px"
            }}
          />
        ) : (
          <p style={{ color: "#aaa" }}>
            No {isFixture ? "fixture" : "result"} banner uploaded yet.
          </p>
        )}

        <label style={{
          display: "block",
          color: "#d4af37",
          fontWeight: "bold",
          marginBottom: "8px"
        }}>
          {imageUrl ? "CHANGE BANNER IMAGE" : "UPLOAD BANNER IMAGE"}
        </label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          style={{ ...inputStyle, background: "#171717" }}
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) uploadMatchBanner(fixture.id, type, file);
            e.target.value = "";
          }}
        />

        <p style={{ color: "#aaa", fontSize: "12px" }}>
          JPG, PNG or WEBP • Maximum 5 MB
        </p>

        {imageUrl && (
          <button
            type="button"
            disabled={busy}
            onClick={() => deleteMatchBanner(fixture.id, type)}
            style={{
              width: "100%",
              padding: "11px",
              background: "#b91c1c",
              color: "white",
              border: 0,
              borderRadius: "6px",
              fontWeight: "bold"
            }}
          >
            {busy ? "PLEASE WAIT..." : "🗑 DELETE THIS BANNER"}
          </button>
        )}

        {busy && (
          <p style={{ color: "#d4af37" }}>Uploading / processing...</p>
        )}
      </div>
    );
  }

  let displayedPlayers = players;

  if (active === "player-approval") displayedPlayers = pendingPlayers;
  if (active === "approved-players") displayedPlayers = approvedPlayersForSeason;
  if (active === "rejected-players") displayedPlayers = rejectedPlayers;

  const isPlayerSection = [
    "registered-players",
    "player-approval",
    "approved-players",
    "rejected-players"
  ].includes(active);

  const notificationAudience =
    active === "public-notifications" ? "public" : "players";

  const filteredNotifications = notifications.filter(
    item => item.audience === notificationAudience
  );

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      padding: "20px",
      fontFamily: "Arial"
    }}>

      <button
        type="button"
        onClick={handleBack}
        style={{
          display: "block",
          margin: "0 auto 15px",
          padding: "12px 25px",
          background: "linear-gradient(135deg, #d4af37, #f5df8b)",
          color: "#080808",
          border: 0,
          borderRadius: "7px",
          fontWeight: "bold"
        }}
      >
        ← BACK
      </button>

      <button
        onClick={handleLogout}
        disabled={loggingOut}
        style={{
          display: "block",
          margin: "0 auto 18px",
          padding: "12px 25px",
          background: "#b91c1c",
          color: "white",
          border: 0,
          borderRadius: "7px",
          fontWeight: "bold"
        }}
      >
        {loggingOut ? "LOGGING OUT..." : "LOGOUT"}
      </button>

      <h1 style={{ color: "#d4af37", textAlign: "center" }}>
        👑 BPL ADMIN PANEL
      </h1>

      <h2 style={{ color: "#d4af37" }}>
        {current ? current[1] : "ADMIN DASHBOARD"}
      </h2>

      <button onClick={() => setActive("dashboard")}>HOME</button>

      <section style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginTop: "20px"
      }}>
        {items.map(([id, name]) => (
          <button
            key={id}
            onClick={() => {
              setActive(id);
              setError("");
              setMessage("");
            }}
            style={{
              padding: "20px 8px",
              background: active === id ? "#d4af37" : "#151515",
              color: active === id ? "#000" : "#d4af37",
              border: "1px solid #d4af37",
              borderRadius: "10px",
              fontWeight: "bold"
            }}
          >
            {name}
          </button>
        ))}
      </section>
{/* NOTIFICATION MANAGEMENT MENU */}

      {active === "notifications-management" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{
            color: "#d4af37",
            textAlign: "center"
          }}>
            🔔 NOTIFICATIONS MANAGEMENT
          </h2>

          <p style={{ color: "#aaa", textAlign: "center" }}>
            Select which notification you want to manage.
          </p>

          <button
            type="button"
            onClick={() => setActive("public-notifications")}
            style={{
              ...goldButton,
              width: "100%",
              padding: "18px",
              marginTop: "15px"
            }}
          >
            🌍 PUBLIC NOTIFICATION MANAGEMENT
          </button>

          <button
            type="button"
            onClick={() => setActive("player-notifications")}
            style={{
              ...goldButton,
              width: "100%",
              padding: "18px",
              marginTop: "15px"
            }}
          >
            👤 PLAYER NOTIFICATION MANAGEMENT
          </button>
        </section>
      )}

      {/* PUBLIC AND PLAYER NOTIFICATION PAGES */}

      {(active === "public-notifications" ||
        active === "player-notifications") && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <button
            type="button"
            onClick={() => {
              setActive("notifications-management");
              setError("");
              setMessage("");
            }}
            style={{
              ...goldButton,
              width: "100%",
              marginBottom: "20px"
            }}
          >
            ← BACK TO NOTIFICATION MENU
          </button>

          <h2 style={{
            color: "#d4af37",
            textAlign: "center"
          }}>
            {active === "public-notifications"
              ? "🌍 PUBLIC NOTIFICATIONS"
              : "👤 PLAYER NOTIFICATIONS"}
          </h2>

          <p style={{
            color: "#aaa",
            textAlign: "center"
          }}>
            {active === "public-notifications"
              ? "These notifications will be visible to everyone."
              : "These notifications will be visible only in Player Dashboard."}
          </p>

          <form
            onSubmit={createNotification}
            style={cardStyle}
          >
            <h3 style={{ color: "#d4af37" }}>
              CREATE NEW NOTIFICATION
            </h3>

            <label>Notification Title</label>
            <input
              style={inputStyle}
              type="text"
              value={notificationTitle}
              onChange={e => setNotificationTitle(e.target.value)}
              placeholder="Enter notification title"
              required
            />

            <label>Notification Details</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "120px",
                resize: "vertical"
              }}
              value={notificationContent}
              onChange={e => setNotificationContent(e.target.value)}
              placeholder="Write notification details..."
              required
            />

            <p style={{
              color: "#d4af37",
              fontWeight: "bold"
            }}>
              Audience: {active === "public-notifications"
                ? "PUBLIC - EVERYONE"
                : "PLAYERS ONLY"}
            </p>

            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "18px"
            }}>
              <input
                type="checkbox"
                checked={notificationPublished}
                onChange={e => setNotificationPublished(e.target.checked)}
              />
              Publish immediately
            </label>

            <button
              type="submit"
              disabled={notificationSaving}
              style={{
                ...goldButton,
                width: "100%"
              }}
            >
              {notificationSaving
                ? "SAVING..."
                : "CREATE NOTIFICATION"}
            </button>
          </form>

          {message && (
            <p style={{ color: "#4ade80" }}>{message}</p>
          )}

          {error && (
            <p style={{ color: "#ff5555" }}>{error}</p>
          )}

          <hr style={{
            margin: "25px 0",
            borderColor: "#80651e"
          }} />

          <h3 style={{ color: "#d4af37" }}>
            {active === "public-notifications"
              ? "PUBLIC NOTIFICATION LIST"
              : "PLAYER NOTIFICATION LIST"}
          </h3>

          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading}
            style={{
              ...goldButton,
              width: "100%"
            }}
          >
            {loading ? "LOADING..." : "REFRESH NOTIFICATIONS"}
          </button>

          {loading && (
            <p>Loading notifications...</p>
          )}

          {!loading && filteredNotifications.length === 0 && (
            <p style={{ color: "#aaa" }}>
              No notifications found.
            </p>
          )}

          {filteredNotifications.map(notification => (
            <div
              key={notification.id}
              style={cardStyle}
            >
              <h3 style={{ color: "#d4af37" }}>
                {notification.title}
              </h3>

              <p style={{
                whiteSpace: "pre-wrap",
                lineHeight: "1.6"
              }}>
                {notification.content}
              </p>

              <p style={{
                color: "#aaa",
                fontSize: "12px"
              }}>
                Created: {notification.created_at
                  ? new Date(notification.created_at).toLocaleString()
                  : "N/A"}
              </p>

              <p style={{
                color: notification.is_published
                  ? "#4ade80"
                  : "#facc15",
                fontWeight: "bold"
              }}>
                {notification.is_published
                  ? "✓ PUBLISHED"
                  : "DRAFT"}
              </p>

              <button
                type="button"
                onClick={() => toggleNotification(
                  notification.id,
                  notification.is_published
                )}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginBottom: "10px",
                  background: notification.is_published
                    ? "#b45309"
                    : "#15803d",
                  color: "white",
                  border: 0,
                  borderRadius: "6px",
                  fontWeight: "bold"
                }}
              >
                {notification.is_published
                  ? "UNPUBLISH"
                  : "PUBLISH"}
              </button>

              <button
                type="button"
                onClick={() => deleteNotification(notification.id)}
                style={{
                  width: "100%",
                  padding: "12px",
                  background: "#b91c1c",
                  color: "white",
                  border: 0,
                  borderRadius: "6px",
                  fontWeight: "bold"
                }}
              >
                🗑 DELETE NOTIFICATION
              </button>
            </div>
          ))}
        </section>
      )}

      {/* PASSWORD RESET REQUEST MANAGEMENT */}

      {active === "password-resets" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>

          <h2 style={{
            color: "#d4af37",
            textAlign: "center"
          }}>
            🔐 PASSWORD RESET REQUESTS
          </h2>

          <p>
            Total Requests: {resetRequests.length}
          </p>

          <p style={{ color: "#facc15" }}>
            Pending Requests: {
              resetRequests.filter(item => item.status === "pending").length
            }
          </p>

          <button
            type="button"
            onClick={() => {
              loadPlayers();
              loadPasswordResetRequests();
            }}
            disabled={resetLoading}
            style={{
              ...goldButton,
              width: "100%"
            }}
          >
            {resetLoading ? "LOADING..." : "🔄 REFRESH REQUESTS"}
          </button>

          {message && (
            <p style={{ color: "#4ade80" }}>{message}</p>
          )}

          {error && (
            <p style={{ color: "#ff5555" }}>{error}</p>
          )}

          {resetLoading && (
            <p style={{ color: "#d4af37" }}>
              Loading password reset requests...
            </p>
          )}

          {!resetLoading && resetRequests.length === 0 && (
            <p style={{
              color: "#aaa",
              textAlign: "center",
              marginTop: "20px"
            }}>
              No password reset requests found.
            </p>
          )}

          {resetRequests.map(request => {
            const player = players.find(
              item => item.id === request.player_id
            );

            return (
              <div
                key={request.id}
                style={cardStyle}
              >

                <h3 style={{ color: "#d4af37" }}>
                  {player?.player_name || "Player"}
                </h3>

                <p>
                  📱 Phone: {request.phone_number || player?.phone_number || "N/A"}
                </p>

                <p>
                  📅 Request Date: {
                    request.created_at
                      ? new Date(request.created_at).toLocaleString()
                      : "N/A"
                  }
                </p>

                <p style={{
                  fontWeight: "bold",
                  color:
                    request.status === "pending"
                      ? "#facc15"
                      : request.status === "approved"
                      ? "#4ade80"
                      : "#ff5555"
                }}>
                  Status: {String(request.status || "pending").toUpperCase()}
                </p>

                {request.status === "pending" && (
                  <>

                    <label style={{
                      color: "#d4af37",
                      fontWeight: "bold"
                    }}>
                      SET NEW PASSWORD
                    </label>

                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      placeholder="Enter new password (8-72 characters)"
                      value={resetPasswords[request.id] || ""}
                      onChange={e => {
                        setResetPasswords(prev => ({
                          ...prev,
                          [request.id]: e.target.value
                        }));
                      }}
                      style={inputStyle}
                    />

                    <button
                      type="button"
                      disabled={resetLoading}
                      onClick={() => reviewPasswordReset(
                        request.id,
                        "reset"
                      )}
                      style={{
                        width: "100%",
                        padding: "13px",
                        background: "#15803d",
                        color: "white",
                        border: 0,
                        borderRadius: "6px",
                        fontWeight: "bold",
                        marginBottom: "10px"
                      }}
                    >
                      🔓 SET NEW PASSWORD
                    </button>

                    <button
                      type="button"
                      disabled={resetLoading}
                      onClick={() => reviewPasswordReset(
                        request.id,
                        "reject"
                      )}
                      style={{
                        width: "100%",
                        padding: "13px",
                        background: "#b91c1c",
                        color: "white",
                        border: 0,
                        borderRadius: "6px",
                        fontWeight: "bold"
                      }}
                    >
                      ✕ REJECT REQUEST
                    </button>

                  </>
                )}

                {request.status === "approved" && (
                  <p style={{
                    color: "#4ade80",
                    fontWeight: "bold"
                  }}>
                    ✓ PASSWORD RESET COMPLETED
                  </p>
                )}

                {request.status === "rejected" && (
                  <p style={{
                    color: "#ff5555",
                    fontWeight: "bold"
                  }}>
                    ✕ REQUEST REJECTED
                  </p>
                )}

              </div>
            );
          })}

        </section>
      )}

      {isPlayerSection && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>{current?.[1]}</h2>

          <p>Total Registered: {players.length}</p>
          <p>Pending: {pendingPlayers.length}</p>
          <p>Approved: {players.filter(p => p.status === "approved").length}</p>
          <p>Rejected: {rejectedPlayers.length}</p>

          <button onClick={loadPlayers} disabled={loading} style={goldButton}>
            {loading ? "LOADING..." : "REFRESH PLAYERS"}
          </button>

          {message && <p style={{ color: "#4ade80" }}>{message}</p>}
          {error && <p style={{ color: "#ff5555" }}>{error}</p>}
          {loading && <p>Loading players...</p>}

          {active === "approved-players" && (
            <div style={{
              marginTop: "20px",
              padding: "12px",
              background: "#101010",
              border: "1px solid #80651e",
              borderRadius: "10px"
            }}>
              <h3 style={{ color: "#d4af37", textAlign: "center" }}>
                SELECT APPROVED PLAYERS SEASON
              </h3>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "8px"
              }}>
                {playerSeasons.map(season => {
                  const count = players.filter(
                    p => p.status === "approved" &&
                      Number(p.season || 3) === season
                  ).length;

                  return (
                    <button
                      key={season}
                      type="button"
                      onClick={() => setApprovedSeason(season)}
                      style={{
                        padding: "13px 5px",
                        background: approvedSeason === season ? "#d4af37" : "#202020",
                        color: approvedSeason === season ? "#000" : "#d4af37",
                        border: "1px solid #d4af37",
                        borderRadius: "7px",
                        fontWeight: "bold"
                      }}
                    >
                      SEASON {season}<br />({count})
                    </button>
                  );
                })}
              </div>

              <h3 style={{ color: "#d4af37", textAlign: "center" }}>
                SEASON {approvedSeason} APPROVED PLAYERS
              </h3>

              <p style={{ textAlign: "center", color: "#aaa" }}>
                Total: {approvedPlayersForSeason.length} players
              </p>
            </div>
          )}

          {!loading && !error && displayedPlayers.length === 0 && (
            <p>No players found.</p>
          )}

          {displayedPlayers.map(player => (
            <div key={player.id} style={cardStyle}>
              <h3 style={{ color: "#d4af37" }}>{player.player_name}</h3>
              <p>District: {player.district}</p>
              <p>Phone: {player.phone_number}</p>
              <p>Team: {player.team_name}</p>
              <p>eFootball ID: {player.efootball_user_id}</p>
              <p>Status: {player.status || "pending"}</p>

              {player.status === "pending" && (
                <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                  <button
                    onClick={() => updatePlayerStatus(player.id, "approved")}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#15803d",
                      color: "white",
                      border: 0,
                      borderRadius: "6px",
                      fontWeight: "bold"
                    }}
                  >
                    APPROVE
                  </button>

                  <button
                    onClick={() => updatePlayerStatus(player.id, "rejected")}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#b91c1c",
                      color: "white",
                      border: 0,
                      borderRadius: "6px",
                      fontWeight: "bold"
                    }}
                  >
                    REJECT
                  </button>
                </div>
              )}

              {player.status === "approved" && (
                <>
                  <p style={{ color: "#4ade80", fontWeight: "bold" }}>
                    ✓ APPROVED
                  </p>

                  {active === "approved-players" && (
                    <>
                      <label style={{
                        display: "block",
                        color: "#d4af37",
                        fontWeight: "bold",
                        marginTop: "15px"
                      }}>
                        CHANGE PLAYER SEASON
                      </label>

                      <select
                        style={inputStyle}
                        value={String(player.season || 3)}
                        disabled={changingSeasonId === player.id}
                        onChange={e => updatePlayerSeason(player.id, e.target.value)}
                      >
                        {playerSeasons.map(season => (
                          <option key={season} value={String(season)}>
                            Season {season}
                          </option>
                        ))}
                      </select>

                      {changingSeasonId === player.id && (
                        <p style={{ color: "#d4af37" }}>Updating season...</p>
                      )}

                      <button
                        onClick={() => deletePlayer(player.id, player.player_name)}
                        disabled={deletingId === player.id}
                        style={{
                          width: "100%",
                          padding: "13px",
                          marginTop: "12px",
                          background: "#b91c1c",
                          color: "white",
                          border: 0,
                          borderRadius: "7px",
                          fontWeight: "bold"
                        }}
                      >
                        {deletingId === player.id ? "DELETING..." : "🗑 DELETE PLAYER"}
                      </button>
                    </>
                  )}
                </>
              )}

              {player.status === "rejected" && (
                <p style={{ color: "#ff5555", fontWeight: "bold" }}>
                  ✕ REJECTED
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {active === "fixtures-management" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>
            {editingId ? "EDIT FIXTURE" : "ADD NEW FIXTURE"}
          </h2>

          <form onSubmit={saveFixture}>
            <label>Select Season</label>
            <select
              style={inputStyle}
              name="season"
              value={fixtureForm.season}
              onChange={changeFixtureField}
              required
            >
              {seasons.map(season => (
                <option key={season} value={String(season)}>
                  Season {season}
                </option>
              ))}
            </select>

            <label>Select Group</label>
            <select
              style={inputStyle}
              name="group_name"
              value={fixtureForm.group_name}
              onChange={changeFixtureField}
              required
            >
              {groups.map(group => (
                <option key={group} value={group}>Group {group}</option>
              ))}
            </select>

            <label>Match Day</label>
            <input
              style={inputStyle}
              type="number"
              name="match_day"
              min="1"
              required
              value={fixtureForm.match_day}
              onChange={changeFixtureField}
              placeholder="Example: 1"
            />

            <label>Match Number</label>
            <input
              style={inputStyle}
              type="number"
              name="match_no"
              min="1"
              required
              value={fixtureForm.match_no}
              onChange={changeFixtureField}
              placeholder="Example: 1"
            />

            <PlayerAutocomplete
              label="Player 1 Name"
              value={fixtureForm.player1_name}
              players={approvedPlayers}
              placeholder="Search Player 1"
              onChange={value => setFixtureForm(prev => ({
                ...prev,
                player1_name: value,
                player1_district: ""
              }))}
              onSelect={player => setFixtureForm(prev => ({
                ...prev,
                player1_name: player.player_name,
                player1_district: player.district || ""
              }))}
            />

            <label>Player 1 District</label>
            <input
              style={inputStyle}
              name="player1_district"
              value={fixtureForm.player1_district}
              onChange={changeFixtureField}
              placeholder="Player 1 district"
            />

            <PlayerAutocomplete
              label="Player 2 Name"
              value={fixtureForm.player2_name}
              players={approvedPlayers}
              placeholder="Search Player 2"
              onChange={value => setFixtureForm(prev => ({
                ...prev,
                player2_name: value,
                player2_district: ""
              }))}
              onSelect={player => setFixtureForm(prev => ({
                ...prev,
                player2_name: player.player_name,
                player2_district: player.district || ""
              }))}
            />

            <label>Player 2 District</label>
            <input
              style={inputStyle}
              name="player2_district"
              value={fixtureForm.player2_district}
              onChange={changeFixtureField}
              placeholder="Player 2 district"
            />

            <label>Match Date & Time</label>
            <input
              style={inputStyle}
              type="datetime-local"
              name="match_time"
              value={fixtureForm.match_time}
              onChange={changeFixtureField}
            />

            <button type="submit" disabled={saving} style={{
              width: "100%",
              padding: "14px",
              background: "#d4af37",
              color: "black",
              border: 0,
              borderRadius: "7px",
              fontWeight: "bold"
            }}>
              {saving ? "SAVING..." : editingId ? "UPDATE FIXTURE" : "ADD FIXTURE"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetFixtureForm}
                style={{ width: "100%", padding: "12px", marginTop: "10px" }}
              >
                CANCEL EDIT
              </button>
            )}
          </form>

          {message && <p style={{ color: "#4ade80" }}>{message}</p>}
          {error && <p style={{ color: "#ff5555" }}>{error}</p>}

          <hr style={{ margin: "25px 0", borderColor: "#80651e" }} />

          <h2 style={{ color: "#d4af37" }}>
            FIXTURE LIST - SEASON {selectedSeason} ({seasonFixtures.length})
          </h2>

          <SeasonSelector />

          <button onClick={loadFixtures} disabled={loading} style={goldButton}>
            REFRESH FIXTURES
          </button>

          {bannerMessage && <p style={{ color: "#4ade80" }}>{bannerMessage}</p>}
          {bannerError && <p style={{ color: "#ff5555" }}>{bannerError}</p>}
          {loading && <p>Loading fixtures...</p>}

          {!loading && seasonFixtures.length === 0 && (
            <p>No fixtures added in Season {selectedSeason}.</p>
          )}

          {seasonFixtures.map(fixture => (
            <div key={fixture.id} style={cardStyle}>
              <h3 style={{ color: "#d4af37" }}>
                SEASON {fixture.season || 1} | GROUP {fixture.group_name || "A"} |
                MATCH DAY {fixture.match_day} - MATCH NO. {fixture.match_no}
              </h3>

              <h3>{fixture.player1_name} VS {fixture.player2_name}</h3>

              <p>
                {fixture.player1_district || "N/A"} VS{" "}
                {fixture.player2_district || "N/A"}
              </p>

              <p>
                Time: {fixture.match_time
                  ? new Date(fixture.match_time).toLocaleString()
                  : "Not set"}
              </p>

              <p>Status: {fixture.status}</p>

              <BannerControls fixture={fixture} type="fixture" />

              <button
                onClick={() => editFixture(fixture)}
                style={{
                  padding: "10px 15px",
                  marginTop: "12px",
                  marginRight: "8px",
                  background: "#d4af37",
                  border: 0,
                  borderRadius: "5px"
                }}
              >
                EDIT
              </button>

              <button
                onClick={() => deleteFixture(fixture.id)}
                style={{
                  padding: "10px 15px",
                  background: "#b91c1c",
                  color: "white",
                  border: 0,
                  borderRadius: "5px"
                }}
              >
                DELETE
              </button>
            </div>
          ))}
        </section>
      )}

      {active === "match-results" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>🏆 MATCH RESULT MANAGEMENT</h2>

          <SeasonSelector />

          <form onSubmit={saveMatchResult}>
            <h3 style={{ color: "#d4af37" }}>SEARCH PLAYERS TO SELECT MATCH</h3>

            <PlayerAutocomplete
              label="Player 1"
              value={resultPlayer1}
              players={approvedPlayers}
              placeholder="Search Player 1"
              onChange={value => {
                setResultPlayer1(value);
                setResultForm(emptyResult);
              }}
              onSelect={player => chooseResultPlayer(1, player)}
            />

            <PlayerAutocomplete
              label="Player 2"
              value={resultPlayer2}
              players={approvedPlayers}
              placeholder="Search Player 2"
              onChange={value => {
                setResultPlayer2(value);
                setResultForm(emptyResult);
              }}
              onSelect={player => chooseResultPlayer(2, player)}
            />

            <p style={{ color: "#aaa", fontSize: "12px" }}>
              দুই খেলোয়াড় নির্বাচন করলে তাদের Fixture স্বয়ংক্রিয়ভাবে খুঁজে নেওয়া হবে।
            </p>

            <label>Select Match - Season {selectedSeason}</label>

            <select
              style={inputStyle}
              required
              value={resultForm.fixture_id}
              onChange={e => {
                const fixture = seasonFixtures.find(
                  item => String(item.id) === e.target.value
                );

                setResultForm({
                  fixture_id: e.target.value,
                  player1_score: fixture?.player1_score ?? "",
                  player2_score: fixture?.player2_score ?? ""
                });

                setResultPlayer1(fixture?.player1_name || "");
                setResultPlayer2(fixture?.player2_name || "");
                setError("");
                setMessage("");
              }}
            >
              <option value="">-- Select Match --</option>

              {seasonFixtures.map(fixture => (
                <option key={fixture.id} value={fixture.id}>
                  Group {fixture.group_name || "A"} | MD {fixture.match_day} -
                  Match {fixture.match_no}: {fixture.player1_name} VS {fixture.player2_name}
                </option>
              ))}
            </select>

            {resultForm.fixture_id && (
              <>
                <label>Player 1 Score</label>
                <input
                  style={inputStyle}
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={resultForm.player1_score}
                  onChange={e => setResultForm(prev => ({
                    ...prev,
                    player1_score: e.target.value
                  }))}
                  placeholder="Player 1 goals"
                />

                <label>Player 2 Score</label>
                <input
                  style={inputStyle}
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={resultForm.player2_score}
                  onChange={e => setResultForm(prev => ({
                    ...prev,
                    player2_score: e.target.value
                  }))}
                  placeholder="Player 2 goals"
                />

                <button type="submit" disabled={saving} style={{
                  width: "100%",
                  padding: "14px",
                  background: "#d4af37",
                  color: "black",
                  border: 0,
                  borderRadius: "7px",
                  fontWeight: "bold"
                }}>
                  {saving ? "SAVING..." : "SAVE MATCH RESULT"}
                </button>
              </>
            )}
          </form>

          {message && <p style={{ color: "#4ade80" }}>{message}</p>}
          {error && <p style={{ color: "#ff5555" }}>{error}</p>}

          <hr style={{ margin: "25px 0", borderColor: "#80651e" }} />

          <h2 style={{ color: "#d4af37" }}>
            ALL MATCH RESULTS - SEASON {selectedSeason}
          </h2>

          <button onClick={loadFixtures} disabled={loading} style={goldButton}>
            REFRESH RESULTS
          </button>

          {bannerMessage && <p style={{ color: "#4ade80" }}>{bannerMessage}</p>}
          {bannerError && <p style={{ color: "#ff5555" }}>{bannerError}</p>}

          {seasonFixtures.filter(f => f.status === "completed").length === 0 && !loading && (
            <p>No results entered in Season {selectedSeason}.</p>
          )}

          {seasonFixtures.filter(f => f.status === "completed").map(fixture => (
            <div key={fixture.id} style={cardStyle}>
              <h3 style={{ color: "#d4af37" }}>
                SEASON {fixture.season || 1} | GROUP {fixture.group_name || "A"} |
                MATCH DAY {fixture.match_day} - MATCH {fixture.match_no}
              </h3>

              <h3>
                {fixture.player1_name} {fixture.player1_score} -{" "}
                {fixture.player2_score} {fixture.player2_name}
              </h3>

              <p style={{ color: "#4ade80", fontWeight: "bold" }}>
                {getWinner(fixture)}
              </p>

              <p>
                Result Status: {fixture.result_published ? "PUBLISHED" : "NOT PUBLISHED"}
              </p>

              <BannerControls fixture={fixture} type="result" />

              <button
                onClick={() => publishMatchResult(fixture)}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "12px",
                  background: fixture.result_published ? "#b91c1c" : "#15803d",
                  color: "white",
                  border: 0,
                  borderRadius: "6px",
                  fontWeight: "bold"
                }}
              >
                {fixture.result_published ? "UNPUBLISH RESULT" : "PUBLISH RESULT"}
              </button>
            </div>
          ))}
        </section>
      )}

      {active === "points-table" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37", textAlign: "center" }}>
            🏆 BPL POINTS TABLE
          </h2>

          <p style={{ textAlign: "center", color: "#aaa" }}>
            Published match results only
          </p>

          <SeasonSelector />

          <h3 style={{ color: "#d4af37", textAlign: "center" }}>
            SEASON {selectedSeason}
          </h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px",
            margin: "20px 0"
          }}>
            {groups.map(group => (
              <button
                key={group}
                onClick={() => setSelectedGroup(group)}
                style={{
                  padding: "12px 5px",
                  background: selectedGroup === group ? "#d4af37" : "#171717",
                  color: selectedGroup === group ? "#000" : "#d4af37",
                  border: "1px solid #d4af37",
                  borderRadius: "6px",
                  fontWeight: "bold"
                }}
              >
                GROUP {group}
              </button>
            ))}
          </div>

          <button
            onClick={loadFixtures}
            disabled={loading}
            style={{ ...goldButton, width: "100%" }}
          >
            {loading ? "REFRESHING..." : "REFRESH POINTS TABLE"}
          </button>

          <h3 style={{
            color: "#d4af37",
            textAlign: "center",
            marginTop: "20px"
          }}>
            SEASON {selectedSeason} - GROUP {selectedGroup} STANDINGS
          </h3>

          {standings.length === 0 ? (
            <p style={{ textAlign: "center", color: "#aaa" }}>
              এই Season-এর এই গ্রুপে এখনো কোনো Published Result নেই।
            </p>
          ) : (
            <div style={{ overflowX: "auto", marginTop: "15px" }}>
              <table style={{
                width: "100%",
                minWidth: "600px",
                borderCollapse: "collapse",
                textAlign: "center",
                fontSize: "13px"
              }}>
                <thead>
                  <tr style={{ background: "#d4af37", color: "#000" }}>
                    {["POS", "PLAYER", "P", "W", "D", "L", "GF", "GA", "GD", "PTS"].map(label => (
                      <th key={label} style={{
                        padding: "11px 7px",
                        border: "1px solid #80651e"
                      }}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {standings.map((player, index) => (
                    <tr key={player.name} style={{
                      background: index % 2 === 0 ? "#171717" : "#242424"
                    }}>
                      <td style={{ padding: "11px 7px" }}>{index + 1}</td>
                      <td style={{
                        padding: "11px 7px",
                        textAlign: "left",
                        fontWeight: "bold",
                        color: "#d4af37"
                      }}>
                        {player.name}
                      </td>
                      {["P", "W", "D", "L", "GF", "GA", "GD", "PTS"].map(key => (
                        <td key={key} style={{ padding: "11px 7px" }}>
                          {player[key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p style={{ color: "#aaa", fontSize: "12px", marginTop: "15px" }}>
            P = Played | W = Win | D = Draw | L = Loss | GF = Goals For |
            GA = Goals Against | GD = Goal Difference | PTS = Points
          </p>
        </section>
      )}

      {active === "season-awards" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <SeasonAwardsPanel />
        </section>
      )}

      {active === "payments" && (
        <section style={{
          marginTop: "25px",
          padding: "15px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>💳 PAYMENT MANAGEMENT</h2>

          <p>Total Registered Players: {players.length}</p>
          <p>Pending Payments: {players.filter(p => (p.payment_status || "pending") === "pending").length}</p>
          <p>Approved Payments: {players.filter(p => p.payment_status === "approved").length}</p>
          <p>Rejected Payments: {players.filter(p => p.payment_status === "rejected").length}</p>

          <button onClick={loadPlayers} disabled={loading} style={goldButton}>
            {loading ? "LOADING..." : "REFRESH PAYMENTS"}
          </button>

          {message && <p style={{ color: "#4ade80" }}>{message}</p>}
          {error && <p style={{ color: "#ff5555" }}>{error}</p>}
          {loading && <p>Loading payment records...</p>}

          {!loading && !error && players.length === 0 && (
            <p>No registered players found.</p>
          )}

          {players.map(player => (
            <div key={player.id} style={cardStyle}>
              <h3 style={{ color: "#d4af37" }}>
                {player.player_name || "Unnamed Player"}
              </h3>
              <p>Phone: {player.phone_number || "N/A"}</p>
              <p>District: {player.district || "N/A"}</p>
              <p>Entry Fee: ৳{player.entry_fee ?? 60}</p>
              <p>Payment Method: {player.payment_method || "Not submitted"}</p>
              <p>Transaction ID: {player.transaction_id || "Not submitted"}</p>
              <p>Registration Status: {player.status || "pending"}</p>
              <p>Payment Status: {player.payment_status || "pending"}</p>

              {(player.payment_status || "pending") === "pending" && (
                <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                  <button
                    onClick={() => updatePaymentStatus(player.id, "approved")}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#15803d",
                      color: "white",
                      border: 0,
                      borderRadius: "6px",
                      fontWeight: "bold"
                    }}
                  >
                    APPROVE PAYMENT
                  </button>

                  <button
                    onClick={() => updatePaymentStatus(player.id, "rejected")}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#b91c1c",
                      color: "white",
                      border: 0,
                      borderRadius: "6px",
                      fontWeight: "bold"
                    }}
                  >
                    REJECT PAYMENT
                  </button>
                </div>
              )}

              {player.payment_status === "approved" && (
                <p style={{ color: "#4ade80", fontWeight: "bold" }}>
                  ✓ PAYMENT APPROVED
                </p>
              )}

              {player.payment_status === "rejected" && (
                <p style={{ color: "#ff5555", fontWeight: "bold" }}>
                  ✕ PAYMENT REJECTED
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {active === "dashboard" && (
        <section style={{
          marginTop: "25px",
          padding: "20px",
          border: "1px solid #d4af37",
          borderRadius: "10px"
        }}>
          <h2 style={{ color: "#d4af37" }}>WELCOME ADMIN</h2>
          <p>Balia Premier League Management System</p>
        </section>
      )}

    </main>
  );
}
