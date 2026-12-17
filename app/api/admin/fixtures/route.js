import { createHmac, timingSafeEqual } from "crypto";

export const runtime = "nodejs";

function verifyAdmin(request) {
  const cookie = request.headers.get("cookie") || "";
  const token = cookie
    .split(";")
    .map(item => item.trim())
    .find(item => item.startsWith("bpl_admin_session="))
    ?.split("=")[1];

  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) return false;

  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    );

    return (
      data.username === process.env.ADMIN_USERNAME &&
      data.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function getConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY
  };
}

function validGroup(group) {
  return ["A", "B", "C", "D", "E", "F", "G", "H"].includes(group);
}

function validSeason(season) {
  return [1, 2, 3].includes(Number(season));
}

export async function GET(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();

    const response = await fetch(
      `${url}/rest/v1/fixtures?select=*&order=season.asc,match_day.asc,match_no.asc`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Could not load fixtures", details: data },
        { status: response.status }
      );
    }

    return Response.json({ fixtures: data });
  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();
    const body = await request.json();

    const {
      match_day,
      match_no,
      player1_name,
      player2_name,
      player1_district,
      player2_district,
      match_time,
      group_name,
      season
    } = body;

    const group = group_name || "A";
    const selectedSeason = season === undefined ? 1 : Number(season);

    if (
      !Number.isInteger(Number(match_day)) ||
      Number(match_day) < 1 ||
      !Number.isInteger(Number(match_no)) ||
      Number(match_no) < 1 ||
      !player1_name?.trim() ||
      !player2_name?.trim() ||
      !validGroup(group) ||
      !validSeason(selectedSeason)
    ) {
      return Response.json(
        { message: "Required fixture information missing or invalid" },
        { status: 400 }
      );
    }

    const fixture = {
      match_day: Number(match_day),
      match_no: Number(match_no),
      player1_name: player1_name.trim(),
      player2_name: player2_name.trim(),
      player1_district: player1_district || null,
      player2_district: player2_district || null,
      match_time: match_time || null,
      group_name: group,
      season: selectedSeason,
      status: "scheduled",
      result_published: false
    };

    const response = await fetch(
      `${url}/rest/v1/fixtures`,
      {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify(fixture)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Could not create fixture", details: data },
        { status: response.status }
      );
    }

    return Response.json({
      message: "Fixture created",
      fixture: data[0]
    });
  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return Response.json(
        { message: "Fixture ID required" },
        { status: 400 }
      );
    }

    const allowed = [
      "match_day",
      "match_no",
      "player1_name",
      "player2_name",
      "player1_district",
      "player2_district",
      "match_time",
      "group_name",
      "season",
      "status",
      "player1_score",
      "player2_score",
      "result_published"
    ];

    const cleanUpdates = {};

    for (const field of allowed) {
      if (updates[field] !== undefined) {
        cleanUpdates[field] = updates[field];
      }
    }

    if (
      cleanUpdates.group_name !== undefined &&
      !validGroup(cleanUpdates.group_name)
    ) {
      return Response.json(
        { message: "Invalid group. Choose A to H." },
        { status: 400 }
      );
    }

    if (
      cleanUpdates.season !== undefined &&
      !validSeason(cleanUpdates.season)
    ) {
      return Response.json(
        { message: "Invalid season. Choose 1, 2 or 3." },
        { status: 400 }
      );
    }

    if (Object.keys(cleanUpdates).length === 0) {
      return Response.json(
        { message: "No updates provided" },
        { status: 400 }
      );
    }

    if (cleanUpdates.season !== undefined) {
      cleanUpdates.season = Number(cleanUpdates.season);
    }

    const response = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify(cleanUpdates)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Could not update fixture", details: data },
        { status: response.status }
      );
    }

    return Response.json({
      message: "Fixture updated",
      fixture: data[0] || null
    });
  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();
    const body = await request.json();

    if (!body.id) {
      return Response.json(
        { message: "Fixture ID required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(body.id)}`,
      {
        method: "DELETE",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        }
      }
    );

    if (!response.ok) {
      const data = await response.json();

      return Response.json(
        { message: "Could not delete fixture", details: data },
        { status: response.status }
      );
    }

    return Response.json({ message: "Fixture deleted" });
  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
