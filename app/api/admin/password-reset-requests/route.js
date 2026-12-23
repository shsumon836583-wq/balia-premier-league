
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  createHmac,
  timingSafeEqual,
  createDecipheriv,
  createHash,
} from "crypto";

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
      persistSession: false,
    },
  });
}

function decryptPassword(encryptedValue, secret) {
  if (!encryptedValue || !secret) {
    throw new Error("Encrypted password or secret missing.");
  }

  const parts = encryptedValue.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted password format.");
  }

  const [ivText, tagText, encryptedText] = parts;

  const iv = Buffer.from(ivText, "base64url");
  const authTag = Buffer.from(tagText, "base64url");
  const encrypted = Buffer.from(encryptedText, "base64url");

  if (iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Invalid encrypted password data.");
  }

  const key = createHash("sha256").update(secret).digest();

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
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
      phone_number:
        item.phone_number || item.players?.phone_number || "",
      status: item.status,
      created_at: item.created_at,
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

// ADMIN: APPROVE OR REJECT PASSWORD RESET REQUEST
export async function PATCH(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { request_id, action } = body;

    if (!request_id || !["reset", "reject"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { data: resetRequest, error: requestError } =
      await supabase
        .from("password_reset_requests")
        .select(`
          id,
          player_id,
          status,
          pending_password_encrypted,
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

      let newPassword;

      try {
        newPassword = decryptPassword(
          resetRequest.pending_password_encrypted,
          process.env.PASSWORD_RESET_ENCRYPTION_SECRET
        );
      } catch (error) {
        console.error("Password decryption failed.");

        return NextResponse.json(
          {
            message:
              "নতুন Password পাওয়া যায়নি বা decrypt করা যাচ্ছে না। Player-কে আবার Reset Request পাঠাতে বলুন।",
          },
          { status: 400 }
        );
      }

      if (
        typeof newPassword !== "string" ||
        newPassword.length < 8 ||
        newPassword.length > 72
      ) {
        return NextResponse.json(
          { message: "Invalid pending password." },
          { status: 400 }
        );
      }

      const { error: passwordError } =
        await supabase.auth.admin.updateUserById(
          player.auth_user_id,
          { password: newPassword }
        );

      if (passwordError) {
        console.error("Password update error:", passwordError);

        return NextResponse.json(
          { message: "Could not update player password." },
          { status: 500 }
        );
      }
    }

    // Mark request reviewed and remove encrypted password.
    const { data: updatedRequest, error: updateError } =
      await supabase
        .from("password_reset_requests")
        .update({
          status: action === "reset" ? "approved" : "rejected",
          reviewed_at: new Date().toISOString(),
          reviewed_by: process.env.ADMIN_USERNAME || "admin",
          pending_password_encrypted: null,
        })
        .eq("id", request_id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

    if (updateError || !updatedRequest) {
      console.error("Reset request status update error:", updateError);

      return NextResponse.json(
        {
          message:
            action === "reset"
              ? "Password may have changed, but request status could not be updated. Please check this request."
              : "Could not update request status.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        action === "reset"
          ? "Player password updated successfully!"
          : "Password reset request rejected successfully.",
    });
  } catch (error) {
    console.error("Admin password reset PATCH error:", error);

    return NextResponse.json(
      { message: "Server error." },
      { status: 500 }
    );
  }
}
