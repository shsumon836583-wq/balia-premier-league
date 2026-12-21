import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const [fixturesResult, playersResult] = await Promise.all([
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
          match_time,
          status,
          result_published,
          fixture_banner_url,
          result_banner_url
        `)
        .order("season", { ascending: false })
        .order("match_day", { ascending: true }),

      supabase
        .from("players")
        .select("id", {
          count: "exact",
          head: true
        })
        .eq("status", "approved")
        .eq("payment_status", "approved")
    ]);

    if (fixturesResult.error) {
      throw fixturesResult.error;
    }

    if (playersResult.error) {
      throw playersResult.error;
    }

    const fixtures = fixturesResult.data || [];

    const completedMatches = fixtures.filter(
      match =>
        match.status === "completed" &&
        match.result_published === true
    );

    const upcomingMatches = fixtures.filter(
      match => match.status !== "completed"
    );

    const seasons = [
      ...new Set(
        fixtures.map(match => Number(match.season))
      )
    ]
      .filter(Number.isFinite)
      .sort((a, b) => b - a);

    const groups = [
      ...new Set(
        fixtures.map(match => match.group_name).filter(Boolean)
      )
    ].sort();

    return NextResponse.json(
      {
        success: true,
        overview: {
          total_players: playersResult.count || 0,
          total_matches: fixtures.length,
          completed_matches: completedMatches.length,
          upcoming_matches: upcomingMatches.length,
          total_seasons: seasons.length,
          seasons,
          groups
        },
        fixtures
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Tournament Overview Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load tournament overview"
      },
      { status: 500 }
    );
  }
}
