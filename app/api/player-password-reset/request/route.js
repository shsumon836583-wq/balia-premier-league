
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  createCipheriv,
  createHash,
  randomBytes,
} from "crypto";

export const runtime = "nodejs";

function normalizePhone(value) {
  let phone = String(value || "").replace(/[\s-]/g, "");

  if (phone.startsWith("+880")) {
    phone = "0" + phone.slice(4);
  } else if (phone.startsWith("880")) {
    phone = "0" + phone.slice(3);
  }

  return phone;
}

function encryptPassword(password, secret) {
  const key = createHash("sha256").update(secret).digest();
  const iv = randomBytes(12);

  const cipher = createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export async function POST(request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const encryptionSecret =
      process.env.PASSWORD_RESET_ENCRYPTION_SECRET;

    if (!supabaseUrl || !serviceKey || !encryptionSecret) {
      console.error("Password reset configuration missing.");

      return NextResponse.json(
        { error: "Server configuration problem." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const phone = normalizePhone(body.phone_number);
    const password = body.new_password;

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "সঠিক বাংলাদেশি ফোন নম্বর লিখুন।" },
        { status: 400 }
      );
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return NextResponse.json(
        { error: "Password ৮ থেকে ৭২ অক্ষরের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const encryptedPassword = encryptPassword(
      password,
      encryptionSecret
    );

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("id, auth_user_id, status, payment_status")
      .eq("phone_number", phone)
      .maybeSingle();

    if (playerError) {
      console.error("Player lookup error:", playerError);

      return NextResponse.json(
        { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
        { status: 500 }
      );
    }

    // একই response দিয়ে account existence গোপন রাখা হচ্ছে।
    if (
      player?.auth_user_id &&
      player.status === "approved" &&
      player.payment_status === "approved"
    ) {
      const { data: existingRequest, error: existingError } =
        await supabase
          .from("password_reset_requests")
          .select("id")
          .eq("player_id", player.id)
          .eq("status", "pending")
          .maybeSingle();

      if (existingError) {
        console.error("Existing request lookup error:", existingError);

        return NextResponse.json(
          { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
          { status: 500 }
        );
      }

      if (existingRequest) {
        // Pending request থাকলে নতুন password encrypted অবস্থায় replace হবে।
        const { error: updateError } = await supabase
          .from("password_reset_requests")
          .update({
            pending_password_encrypted: encryptedPassword,
            phone_number: phone,
          })
          .eq("id", existingRequest.id)
          .eq("status", "pending");

        if (updateError) {
          console.error("Pending request update error:", updateError);

          return NextResponse.json(
            { error: "Request আপডেট করা যায়নি। আবার চেষ্টা করুন।" },
            { status: 500 }
          );
        }
      } else {
        const { error: insertError } = await supabase
          .from("password_reset_requests")
          .insert({
            player_id: player.id,
            phone_number: phone,
            status: "pending",
            pending_password_encrypted: encryptedPassword,
          });

        if (insertError && insertError.code !== "23505") {
          console.error("Request insert error:", insertError);

          return NextResponse.json(
            { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
            { status: 500 }
          );
        }

        // Duplicate request race হলে আগের pending request update করা।
        if (insertError?.code === "23505") {
          const { error: retryError } = await supabase
            .from("password_reset_requests")
            .update({
              pending_password_encrypted: encryptedPassword,
              phone_number: phone,
            })
            .eq("player_id", player.id)
            .eq("status", "pending");

          if (retryError) {
            console.error("Duplicate request update error:", retryError);

            return NextResponse.json(
              { error: "Request পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।" },
              { status: 500 }
            );
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      message:
        "আপনার Password Reset Request গ্রহণ করা হয়েছে। Admin যাচাই করে Approve করলে নতুন Password কার্যকর হবে।",
    });
  } catch (error) {
    console.error("Password reset request error:", error);

    return NextResponse.json(
      { error: "একটি সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
