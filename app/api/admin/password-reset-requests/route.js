
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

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

function getAdminClient(url, key) {
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

// ADMIN: VIEW PASSWORD RESET REQUESTS
export async function GET(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${url}/rest/v1/password_reset_requests?select=id,player_id,phone_number,status,created_at,reviewed_at,admin_note&order=created_at.desc`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const requests = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: "Could not load reset requests", details: requests },
        { status: response.status }
      );
    }

    return Response.json({
      success: true,
      requests: requests || []
    });

  } catch (error) {
    console.error("Password reset requests GET error:", error);

    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

// ADMIN: RESET PLAYER PASSWORD OR REJECT REQUEST
export async function PATCH(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const requestId = body.request_id;
    const action = body.action;
    const newPassword = body.new_password;

    if (!requestId) {
      return Response.json(
        { message: "Request ID is required" },
        { status: 400 }
      );
    }

    if (!["reset", "reject"].includes(action)) {
      return Response.json(
        { message: "Invalid action" },
        { status: 400 }
      );
    }

    if (
      action === "reset" &&
      (typeof newPassword !== "string" || newPassword.length < 8)
    ) {
      return Response.json(
        { message: "নতুন Password কমপক্ষে ৮ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    if (action === "reset" && newPassword.length > 72) {
      return Response.json(
        { message: "Password খুব বড়। সর্বোচ্চ ৭২ অক্ষর ব্যবহার করুন।" },
        { status: 400 }
      );
    }

    const { url, key } = getConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    // Find the pending reset request.
    const requestResponse = await fetch(
      `${url}/rest/v1/password_reset_requests?id=eq.${encodeURIComponent(requestId)}&status=eq.pending&select=*`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const requestData = await requestResponse.json();

    if (!requestResponse.ok) {
      return Response.json(
        { message: "Could not verify request" },
        { status: 500 }
      );
    }

    if (!requestData || requestData.length === 0) {
      return Response.json(
        { message: "Pending request not found or already processed" },
        { status: 404 }
      );
    }

    const resetRequest = requestData[0];

    if (action === "reject") {
      const rejectResponse = await fetch(
        `${url}/rest/v1/password_reset_requests?id=eq.${encodeURIComponent(requestId)}&status=eq.pending`,
        {
          method: "PATCH",
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            Prefer: "return=representation"
          },
          body: JSON.stringify({
            status: "rejected",
            reviewed_at: new Date().toISOString(),
            admin_note: "Rejected by admin"
          }),
          cache: "no-store"
        }
      );

      const rejectedData = await rejectResponse.json();

      if (!rejectResponse.ok || !rejectedData?.length) {
        return Response.json(
          { message: "Could not reject request" },
          { status: 500 }
        );
      }

      return Response.json({
        success: true,
        message: "Password reset request rejected."
      });
    }

    // Find the player's Auth user ID.
    const playerResponse = await fetch(
      `${url}/rest/v1/players?id=eq.${encodeURIComponent(resetRequest.player_id)}&select=id,phone_number,auth_user_id,status,payment_status`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const players = await playerResponse.json();

    if (!playerResponse.ok || !players?.length) {
      return Response.json(
        { message: "Player account not found" },
        { status: 404 }
      );
    }

    const player = players[0];

    if (
      !player.auth_user_id ||
      player.status !== "approved" ||
      player.payment_status !== "approved"
    ) {
      return Response.json(
        { message: "Player account is not eligible for password reset" },
        { status: 400 }
      );
    }

    // Update password securely through Supabase Auth Admin.
    const supabase = getAdminClient(url, key);

    const { error: passwordError } =
      await supabase.auth.admin.updateUserById(
        player.auth_user_id,
        { password: newPassword }
      );

    if (passwordError) {
      console.error("Password update error:", passwordError);

      return Response.json(
        { message: "Password update failed" },
        { status: 500 }
      );
    }

    // Mark request completed only after password update succeeds.
    const completeResponse = await fetch(
      `${url}/rest/v1/password_reset_requests?id=eq.${encodeURIComponent(requestId)}&status=eq.pending`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          status: "completed",
          reviewed_at: new Date().toISOString(),
          admin_note: "Password reset completed by admin"
        }),
        cache: "no-store"
      }
    );

    const completedData = await completeResponse.json();

    if (!completeResponse.ok || !completedData?.length) {
      console.error(
        "Password changed but request status update failed:",
        completedData
      );

      return Response.json(
        {
          success: true,
          warning: "Password changed, but request status could not be updated. Please check the request."
        },
        { status: 200 }
      );
    }

    return Response.json({
      success: true,
      message: "Player password reset successfully."
    });

  } catch (error) {
    console.error("Password reset admin PATCH error:", error);

    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
