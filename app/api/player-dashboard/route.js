import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const token = request.cookies.get("bpl_player_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const supabase = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Invalid login session" },
        { status: 401 }
      );
    }

    const { data: player, error: playerError } = await supabase
      .from("players")
      .select(
        "id, auth_user_id, player_name, district, phone_number, team_name, efootball_user_id, status, payment_status"
      )
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    if (playerError || !player) {
      return NextResponse.json(
        { error: "Player account not found" },
        { status: 404 }
      );
    }

    if (
      player.status !== "approved" ||
      player.payment_status !== "approved"
    ) {
      return NextResponse.json(
        { error: "Your account is not approved" },
        { status: 403 }
      );
    }

    const { data: fixtures, error: fixtureError } = await supabase
      .from("fixtures")
      .select("*")
      .order("match_day", { ascending: true });

    if (fixtureError) throw fixtureError;

    const myMatches = (fixtures || []).filter((match) => {
      const name1 = (match.player1_name || "").trim().toLowerCase();
      const name2 = (match.player2_name || "").trim().toLowerCase();
      const myName = player.player_name.trim().toLowerCase();

      return name1 === myName || name2 === myName;
    });

    return NextResponse.json({
      success: true,
      player,
      matches: myMatches
    });

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Dashboard loading failed" },
      { status: 500 }
    );
  }
}
