
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

export const runtime = "nodejs";

function verifyAdmin(request) {
  try {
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

    if (!secret || !signature) return false;

    const expectedSignature = createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const expectedBuffer = Buffer.from(expectedSignature);
    const actualBuffer = Buffer.from(signature);

    if (
      expectedBuffer.length !== actualBuffer.length ||
      !timingSafeEqual(expectedBuffer, actualBuffer)
    ) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return (
      data.username === process.env.ADMIN_USERNAME &&
      data.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase environment variables missing.");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

// ADMIN: LOAD PASSWORD RESET REQUESTS
export async function GET(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("password_reset_requests")
      .select(`
        id,
        player_id,
        phone_number,
        status,
        created_at,
        players (
          player_name,
          phone_number,
          auth_user_id
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Password reset requests error:", error);

      return NextResponse.json(
        { message: "Could not load password reset requests." },
        { status: 500 }
      );
    }

    const requests = (data || []).map(item => ({
      id: item.id,
      player_id: item.player_id,
      player_name: item.players?.player_name || "Unknown Player",
      phone_number: item.phone_number || item.players?.phone_number || "",
      status: item.status,
      created_at: item.created_at
    }));

    return NextResponse.json({ requests });

  } catch (error) {
    console.error("Admin password reset GET error:", error);

    return NextResponse.json(
      { message: "Server error." },
      { status: 500 }
    );
  }
}

// ADMIN: RESET PASSWORD OR REJECT REQUEST
export async function PATCH(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const { request_id, action, new_password } = body;

    if (!request_id || !["reset", "reject"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    if (
      action === "reset" &&
      (
        typeof new_password !== "string" ||
        new_password.length < 8 ||
        new_password.length > 72
      )
    ) {
      return NextResponse.json(
        { message: "Password must be between 8 and 72 characters." },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { data: resetRequest, error: requestError } = await supabase
      .from("password_reset_requests")
      .select(`
        id,
        player_id,
        status,
        players (
          player_name,
          auth_user_id,
          status,
          payment_status
        )
      `)
      .eq("id", request_id)
      .maybeSingle();

    if (requestError || !resetRequest) {
      return NextResponse.json(
        { message: "Password reset request not found." },
        { status: 404 }
      );
    }

    if (resetRequest.status !== "pending") {
      return NextResponse.json(
        { message: "This request has already been reviewed." },
        { status: 400 }
      );
    }

    if (action === "reset") {
      const player = resetRequest.players;

      if (
        !player?.auth_user_id ||
        player.status !== "approved" ||
        player.payment_status !== "approved"
      ) {
        return NextResponse.json(
          { message: "Player is not eligible for password reset." },
          { status: 400 }
        );
      }

      // Update password through Supabase Auth.
      const { error: passwordError } =
        await supabase.auth.admin.updateUserById(
          player.auth_user_id,
          { password: new_password }
        );

      if (passwordError) {
        console.error("Password update error:", passwordError);

        return NextResponse.json(
          { message: "Could not update player password." },
          { status: 500 }
        );
      }
    }

    // Update request status.
    const { data: updatedRequest, error: updateError } = await supabase
      .from("password_reset_requests")
      .update({
        status: action === "reset" ? "approved" : "rejected",
        reviewed_at: new Date().toISOString(),
        reviewed_by: process.env.ADMIN_USERNAME || "admin"
      })
      .eq("id", request_id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError || !updatedRequest) {
      console.error("Reset request status update error:", updateError);

      return NextResponse.json(
        {
          message: action === "reset"
            ? "Password may have changed, but request status could not be updated. Please check this request."
            : "Could not update request status."
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: action === "reset"
        ? "Player password updated successfully!"
        : "Password reset request rejected successfully."
    });

  } catch (error) {
    console.error("Admin password reset PATCH error:", error);

    return NextResponse.json(
      { message: "Server error." },
      { status: 500 }
    );
  }
}
