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

export async function PATCH(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, status } = await request.json();

    if (!id || !["approved", "rejected"].includes(status)) {
      return Response.json(
        { message: "Invalid player ID or status" },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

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
          "Content-Type": "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`,
          Prefer: "return=representation"
        },
        body: JSON.stringify({ status }),
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Update failed", details: data },
        { status: response.status }
      );
    }

    if (!data.length) {
      return Response.json(
        { message: "Player not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Player status updated",
      player: data[0]
    });

  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
         }
