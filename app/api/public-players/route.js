
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const [playersResult, fixturesResult] = await Promise.all([
      supabase
        .from("players")
        .select("id, player_name, district, team_name, avatar_url")
        .eq("status", "approved")
        .eq("payment_status", "approved")
        .order("player_name", { ascending: true }),

      supabase
        .from("fixtures")
        .select(`
          id,
          season,
          group_name,
          match_day,
          match_no,
          player1_name,
          player2_name,
          player1_score,
          player2_score,
          status,
          result_published
        `)
        .eq("status", "completed")
        .eq("result_published", true)
    ]);

    if (playersResult.error) throw playersResult.error;
    if (fixturesResult.error) throw fixturesResult.error;

    const players = playersResult.data || [];
    const fixtures = fixturesResult.data || [];

    const profiles = players.map((player) => {
      const playerMatches = fixtures.filter(
        (match) =>
          match.player1_name?.trim().toLowerCase() ===
            player.player_name.trim().toLowerCase() ||
          match.player2_name?.trim().toLowerCase() ===
            player.player_name.trim().toLowerCase()
      );

      let wins = 0;
      let draws = 0;
      let losses = 0;
      let goalsFor = 0;
      let goalsAgainst = 0;

      playerMatches.forEach((match) => {
        const isPlayer1 =
          match.player1_name.trim().toLowerCase() ===
          player.player_name.trim().toLowerCase();

        const scored = Number(
          isPlayer1 ? match.player1_score : match.player2_score
        );

        const conceded = Number(
          isPlayer1 ? match.player2_score : match.player1_score
        );

        if (!Number.isFinite(scored) || !Number.isFinite(conceded)) {
          return;
        }

        goalsFor += scored;
        goalsAgainst += conceded;

        if (scored > conceded) wins++;
        else if (scored === conceded) draws++;
        else losses++;
      });

      return {
        id: player.id,
        player_name: player.player_name,
        district: player.district,
        team_name: player.team_name,
        avatar_url: player.avatar_url || null,
        approval_status: "APPROVED",
        total_matches: wins + draws + losses,
        wins,
        draws,
        losses,
        goals_for: goalsFor,
        goals_against: goalsAgainst,
        goal_difference: goalsFor - goalsAgainst,
        matches: playerMatches
      };
    });

    return NextResponse.json(
      {
        success: true,
        total_players: profiles.length,
        players: profiles
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Public Players API Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load player profiles"
      },
      { status: 500 }
    );
  }
}
