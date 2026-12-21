
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    let accessToken = request.cookies.get("bpl_player_token")?.value;
    const refreshToken = request.cookies.get("bpl_player_refresh")?.value;

    if (!accessToken && !refreshToken) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const authClient = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    let authData;
    let authError;

    if (accessToken) {
      const result = await authClient.auth.getUser(accessToken);
      authData = result.data;
      authError = result.error;
    }

    let refreshedSession = null;

    if ((!authData?.user || authError) && refreshToken) {
      const refreshResult = await authClient.auth.refreshSession({
        refresh_token: refreshToken
      });

      if (
        !refreshResult.error &&
        refreshResult.data.session &&
        refreshResult.data.user
      ) {
        authData = { user: refreshResult.data.user };
        refreshedSession = refreshResult.data.session;
        authError = null;
      }
    }

    if (authError || !authData?.user) {
      const response = NextResponse.json(
        { error: "Login session expired. Please login again." },
        { status: 401 }
      );

      response.cookies.set("bpl_player_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0
      });

      response.cookies.set("bpl_player_refresh", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0
      });

      return response;
    }

    const supabase = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: player, error: playerError } = await supabase
      .from("players")
      .select(
        "id, auth_user_id, player_name, district, phone_number, team_name, efootball_user_id, status, payment_status, avatar_url"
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
      .select("*");

    if (fixtureError) throw fixtureError;

    const myName = player.player_name.trim().toLowerCase();

    const myMatches = (fixtures || [])
      .filter((match) => {
        const name1 = (match.player1_name || "").trim().toLowerCase();
        const name2 = (match.player2_name || "").trim().toLowerCase();

        return name1 === myName || name2 === myName;
      })
      .sort((a, b) =>
        Number(b.season || 0) - Number(a.season || 0) ||
        Number(a.match_day || 0) - Number(b.match_day || 0) ||
        Number(a.match_no || 0) - Number(b.match_no || 0)
      );

    const currentSeason = Number(myMatches[0]?.season || 3);
    const currentGroup = myMatches[0]?.group_name || null;

    const standingsPlayers = {};

    const completedMatches = (fixtures || []).filter((match) =>
      Number(match.season) === currentSeason &&
      match.group_name === currentGroup &&
      match.status === "completed" &&
      match.result_published === true &&
      match.player1_name &&
      match.player2_name &&
      match.player1_score !== null &&
      match.player1_score !== undefined &&
      match.player2_score !== null &&
      match.player2_score !== undefined
    );

    function createStanding(name) {
      if (!standingsPlayers[name]) {
        standingsPlayers[name] = {
          name,
          P: 0,
          W: 0,
          D: 0,
          L: 0,
          GF: 0,
          GA: 0,
          GD: 0,
          PTS: 0
        };
      }

      return standingsPlayers[name];
    }

    completedMatches.forEach((match) => {
      const name1 = match.player1_name.trim();
      const name2 = match.player2_name.trim();

      const score1 = Number(match.player1_score);
      const score2 = Number(match.player2_score);

      if (!Number.isFinite(score1) || !Number.isFinite(score2)) {
        return;
      }

      const p1 = createStanding(name1);
      const p2 = createStanding(name2);

      p1.P++;
      p2.P++;

      p1.GF += score1;
      p1.GA += score2;

      p2.GF += score2;
      p2.GA += score1;

      if (score1 > score2) {
        p1.W++;
        p1.PTS += 3;
        p2.L++;
      } else if (score2 > score1) {
        p2.W++;
        p2.PTS += 3;
        p1.L++;
      } else {
        p1.D++;
        p2.D++;
        p1.PTS++;
        p2.PTS++;
      }
    });

    const standings = Object.values(standingsPlayers)
      .map((p) => ({
        ...p,
        GD: p.GF - p.GA
      }))
      .sort((a, b) =>
        b.PTS - a.PTS ||
        b.GD - a.GD ||
        b.GF - a.GF ||
        a.name.localeCompare(b.name)
      )
      .map((p, index) => ({
        ...p,
        position: index + 1,
        qualification: index < 2 ? "qualified" : "fighting"
      }));

    const myStanding = standings.find(
      (p) => p.name.trim().toLowerCase() === myName
    ) || null;

    const response = NextResponse.json({
      success: true,
      player,
      matches: myMatches,
      season: currentSeason,
      group: currentGroup,
      standings,
      myStanding
    });

    if (refreshedSession) {
      response.cookies.set(
        "bpl_player_token",
        refreshedSession.access_token,
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: refreshedSession.expires_in
        }
      );

      response.cookies.set(
        "bpl_player_refresh",
        refreshedSession.refresh_token,
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30
        }
      );
    }

    return response;

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Dashboard loading failed" },
      { status: 500 }
    );
  }
}
