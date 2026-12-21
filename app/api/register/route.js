import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request) {
  let supabase;
  let createdUserId = null;

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      throw new Error("Server configuration missing");
    }

    supabase = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const body = await request.json();

    const {
      player_name,
      district,
      phone_number,
      team_name,
      efootball_user_id,
      payment_method,
      transaction_id,
      password
    } = body;

    if (
      !player_name ||
      !district ||
      !phone_number ||
      !team_name ||
      !efootball_user_id ||
      !payment_method ||
      !transaction_id ||
      !password
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    if (!["bKash", "Nagad"].includes(payment_method)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 }
      );
    }

    // Normalize Bangladesh phone number
    let phone = phone_number.replace(/[\s-]/g, "");

    if (phone.startsWith("+880")) {
      phone = "0" + phone.slice(4);
    } else if (phone.startsWith("880")) {
      phone = "0" + phone.slice(3);
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "Enter a valid Bangladesh phone number" },
        { status: 400 }
      );
    }

    // Check existing registration
    const { data: existing } = await supabase
      .from("players")
      .select("id")
      .eq("phone_number", phone)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "This phone number is already registered" },
        { status: 409 }
      );
    }

    // Internal login email; no email verification required
    const loginEmail = `${phone}@bpl-player.com`;

    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email: loginEmail,
        password,
        email_confirm: true
      });

    if (authError) throw authError;

    createdUserId = authData.user.id;

    // Save player information
    const { error: insertError } = await supabase
      .from("players")
      .insert({
        auth_user_id: createdUserId,
        player_name: player_name.trim(),
        district: district.trim(),
        phone_number: phone,
        team_name: team_name.trim(),
        efootball_user_id: efootball_user_id.trim(),
        payment_method,
        transaction_id: transaction_id.trim(),
        payment_status: "pending",
        entry_fee: 60,
        status: "pending"
      });

    if (insertError) throw insertError;

    return NextResponse.json({
      success: true,
      message: "Registration submitted successfully. Waiting for admin approval."
    });

  } catch (error) {
    // Roll back Auth user if player registration fails
    if (supabase && createdUserId) {
      await supabase.auth.admin.deleteUser(createdUserId);
    }

    return NextResponse.json(
      {
        error: error.message || "Registration failed"
      },
      { status: 500 }
    );
  }
}
