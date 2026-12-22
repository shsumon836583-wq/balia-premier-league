
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      throw new Error("Supabase environment variables missing");
    }

    const supabase = createClient(url, key);

    const settingsResult = await supabase
      .from("season_award_settings")
      .select("season, is_completed")
      .order("season", { ascending: true });

    if (settingsResult.error) {
      throw settingsResult.error;
    }

    const settings = settingsResult.data || [];

    const completedSeasons = settings
      .filter(item => item.is_completed === true)
      .map(item => Number(item.season))
      .filter(season => [1, 2, 3, 4, 5].includes(season));

    let awards = [];

    if (completedSeasons.length > 0) {
      const awardsResult = await supabase
        .from("season_awards")
        .select(
          "id, season, award_key, award_title, winner_name, district, team_name, details, photo_url, display_order"
        )
        .in("season", completedSeasons)
        .order("season", { ascending: true })
        .order("display_order", { ascending: true });

      if (awardsResult.error) {
        throw awardsResult.error;
      }

      awards = awardsResult.data || [];
    }

    return NextResponse.json({
      success: true,
      settings,
      awards
    });
  } catch (error) {
    console.error("Public Season Awards Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Season Awards load করা যায়নি।"
      },
      { status: 500 }
    );
  }
}
