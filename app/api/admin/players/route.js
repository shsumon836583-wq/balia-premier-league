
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

function getSupabaseConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY
  };
}

export async function GET(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getSupabaseConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${url}/rest/v1/players?select=*&order=created_at.desc`,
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
        { message: "Could not load players", details: data },
        { status: response.status }
      );
    }

    return Response.json({ players: data });

  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

// UPDATE PAYMENT STATUS OR PLAYER SEASON
export async function PATCH(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, payment_status, season } = body;

    if (!id) {
      return Response.json(
        { message: "Player ID is required" },
        { status: 400 }
      );
    }

    const updates = {};

    if (payment_status !== undefined) {
      if (!["approved", "rejected", "pending"].includes(payment_status)) {
        return Response.json(
          { message: "Invalid payment status" },
          { status: 400 }
        );
      }

      updates.payment_status = payment_status;
    }

    if (season !== undefined) {
      if (![3, 4, 5].includes(Number(season))) {
        return Response.json(
          { message: "Season must be 3, 4 or 5" },
          { status: 400 }
        );
      }

      updates.season = Number(season);
    }

    if (Object.keys(updates).length === 0) {
      return Response.json(
        { message: "Nothing to update" },
        { status: 400 }
      );
    }

    const { url, key } = getSupabaseConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${url}/rest/v1/players?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify(updates),
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Player update failed", details: data },
        { status: response.status }
      );
    }

    if (!data || data.length === 0) {
      return Response.json(
        { message: "Player not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Player updated successfully",
      player: data[0]
    });

  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

// DELETE PLAYER
export async function DELETE(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await request.json();

    if (!id) {
      return Response.json(
        { message: "Player ID is required" },
        { status: 400 }
      );
    }

    const { url, key } = getSupabaseConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${url}/rest/v1/players?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          Prefer: "return=representation"
        },
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Player delete failed", details: data },
        { status: response.status }
      );
    }

    if (!data || data.length === 0) {
      return Response.json(
        { message: "Player not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Player deleted successfully"
    });

  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
