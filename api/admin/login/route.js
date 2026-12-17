import { createHmac, timingSafeEqual } from "crypto";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    const adminUser = process.env.ADMIN_USERNAME;
    const adminPass = process.env.ADMIN_PASSWORD;
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!adminUser || !adminPass || !secret || secret.length < 32) {
      return Response.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    if (username !== adminUser || password !== adminPass) {
      return Response.json(
        { message: "Invalid username or password" },
        { status: 401 }
      );
    }

    const payload = Buffer.from(
      JSON.stringify({
        username: adminUser,
        exp: Date.now() + 24 * 60 * 60 * 1000
      })
    ).toString("base64url");

    const signature = createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const token = `${payload}.${signature}`;

    return Response.json(
      { success: true },
      {
        headers: {
          "Set-Cookie": `bpl_admin_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400`
        }
      }
    );
  } catch {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
