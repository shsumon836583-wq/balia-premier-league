
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !serviceKey || !anonKey) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const body = await request.json();
    let { phone_number, password } = body;

    if (!phone_number || !password) {
      return NextResponse.json(
        { error: "Phone number and password are required" },
        { status: 400 }
      );
    }

    phone_number = phone_number.replace(/[\s-]/g, "");

    if (phone_number.startsWith("+880")) {
      phone_number = "0" + phone_number.slice(4);
    } else if (phone_number.startsWith("880")) {
      phone_number = "0" + phone_number.slice(3);
    }

    if (!/^01[3-9]\d{8}$/.test(phone_number)) {
      return NextResponse.json(
        { error: "Invalid phone number" },
        { status: 400 }
      );
    }

    const adminClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const loginClient = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Find registered player
    const { data: player, error: playerError } = await adminClient
      .from("players")
      .select("*")
      .eq("phone_number", phone_number)
      .maybeSingle();

    if (playerError || !player || !player.auth_user_id) {
      return NextResponse.json(
        { error: "Account not found. Please register first." },
        { status: 401 }
      );
    }

    // Check both admin approvals
    if (
      player.status !== "approved" ||
      player.payment_status !== "approved"
    ) {
      return NextResponse.json(
        {
          error: "Your registration and payment are not approved yet."
        },
        { status: 403 }
      );
    }

    // Authenticate with Supabase Auth
    const loginEmail = `${phone_number}@bpl-player.com`;

    const { data: authData, error: authError } =
      await loginClient.auth.signInWithPassword({
        email: loginEmail,
        password
      });

    if (authError || !authData.session) {
      return NextResponse.json(
        { error: "Incorrect phone number or password" },
        { status: 401 }
      );
    }

    // Verify authenticated user belongs to this player
    if (authData.user.id !== player.auth_user_id) {
      return NextResponse.json(
        { error: "Account verification failed" },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      player: {
        id: player.id,
        player_name: player.player_name,
        district: player.district,
        phone_number: player.phone_number,
        team_name: player.team_name,
        efootball_user_id: player.efootball_user_id
      }
    });

    // Store Supabase access token in an HTTP-only cookie
    response.cookies.set(
      "bpl_player_token",
      authData.session.access_token,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: authData.session.expires_in
      }
    );

    response.cookies.set(
      "bpl_player_refresh",
      authData.session.refresh_token,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30
      }
    );

    return response;

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Login failed" },
      { status: 500 }
    );
  }
}
