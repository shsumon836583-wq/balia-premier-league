export async function middleware(request) {
  const path = request.nextUrl.pathname;

  if (path === "/api/admin/login") {
    return;
  }

  const cookie = request.cookies.get("bpl_admin_session")?.value;
  let valid = false;

  try {
    if (cookie) {
      const [payload, signature] = cookie.split(".");
      const secret = process.env.ADMIN_SESSION_SECRET;

      if (payload && signature && secret) {
        const key = await crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(secret),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["verify"]
        );

        const decode = (value) =>
          atob(
            value.replace(/-/g, "+").replace(/_/g, "/") +
            "=".repeat((4 - value.length % 4) % 4)
          );

        const signatureBytes = Uint8Array.from(
          decode(signature),
          c => c.charCodeAt(0)
        );

        const verified = await crypto.subtle.verify(
          "HMAC",
          key,
          signatureBytes,
          new TextEncoder().encode(payload)
        );

        const data = JSON.parse(decode(payload));

        valid =
          verified &&
          data.username === process.env.ADMIN_USERNAME &&
          data.exp > Date.now();
      }
    }
  } catch {
    valid = false;
  }

  if (!valid) {
    if (path.startsWith("/api/")) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return Response.redirect(
      new URL("/admin", request.url)
    );
  }
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/api/admin/:path*"
  ]
};
