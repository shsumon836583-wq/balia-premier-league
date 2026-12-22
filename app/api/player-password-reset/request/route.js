
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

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

export async function POST(request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("Password reset API: Supabase environment variables missing.");

      return NextResponse.json(
        { error: "Server configuration problem." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const phone = normalizePhone(body.phone_number);

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "সঠিক বাংলাদেশি ফোন নম্বর লিখুন।" },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Find registered player.
    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("id, phone_number, auth_user_id, status, payment_status")
      .eq("phone_number", phone)
      .maybeSingle();

    if (playerError) {
      console.error("Password reset player lookup error:", playerError);

      return NextResponse.json(
        { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
        { status: 500 }
      );
    }

    // Same response whether the account exists or not.
    if (
      player &&
      player.auth_user_id &&
      player.status === "approved" &&
      player.payment_status === "approved"
    ) {
      // Check for an existing pending request.
      const { data: existingRequest, error: existingError } =
        await supabase
          .from("password_reset_requests")
          .select("id")
          .eq("player_id", player.id)
          .eq("status", "pending")
          .maybeSingle();

      if (existingError) {
        console.error("Password reset request lookup error:", existingError);

        return NextResponse.json(
          { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
          { status: 500 }
        );
      }

      if (!existingRequest) {
        const { error: insertError } = await supabase
          .from("password_reset_requests")
          .insert({
            player_id: player.id,
            phone_number: phone,
            status: "pending",
          });

        // Ignore duplicate pending request error.
        if (insertError && insertError.code !== "23505") {
          console.error("Password reset request insert error:", insertError);

          return NextResponse.json(
            { error: "Request পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
            { status: 500 }
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      message:
        "আপনার Request গ্রহণ করা হয়েছে। অ্যাকাউন্টটি থাকলে Admin যাচাই করে ব্যবস্থা নেবেন।",
    });
  } catch (error) {
    console.error("Password reset request error:", error);

    return NextResponse.json(
      { error: "একটি সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
