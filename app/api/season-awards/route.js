import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const [settingsResult, awardsResult] = await Promise.all([
      supabase
        .from("season_award_settings")
        .select("season, is_completed")
        .order("season", { ascending: true }),

      supabase
        .from("season_awards")
        .select(
          "id, season, award_key, award_title, winner_name, district, team_name, details, photo_url, display_order"
        )
        .order("display_order", { ascending: true }),
    ]);

    if (settingsResult.error) {
      throw settingsResult.error;
    }

    if (awardsResult.error) {
      throw awardsResult.error;
    }

    return NextResponse.json({
      success: true,
      settings: settingsResult.data || [],
      awards: awardsResult.data || [],
    });
  } catch (error) {
    console.error("Public Season Awards Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Season Awards load করা যায়নি।",
      },
      { status: 500 }
    );
  }
}
