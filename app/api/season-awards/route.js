import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.json(
        { error: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const headers = {
      apikey: key,
      Authorization: `Bearer ${key}`
    };

    const [settingsResponse, awardsResponse] = await Promise.all([
      fetch(
        `${url}/rest/v1/season_award_settings?select=season,is_completed&order=season.asc`,
        { headers, cache: "no-store" }
      ),
      fetch(
        `${url}/rest/v1/season_awards?select=id,season,award_key,award_title,winner_name,district,team_name,details,photo_url,display_order&order=season.asc,display_order.asc`,
        { headers, cache: "no-store" }
      )
    ]);

    if (!settingsResponse.ok || !awardsResponse.ok) {
      throw new Error("Season awards load failed");
    }

    const settings = await settingsResponse.json();
    const allAwards = await awardsResponse.json();

    const completedSeasons = settings.filter(
      item => item.is_completed === true
    );

    const publicAwards = allAwards.filter(award =>
      completedSeasons.some(
        season => season.season === award.season
      )
    );

    const seasons = completedSeasons.map(season => {
      const awards = publicAwards.filter(
        award => award.season === season.season
      );

      const champion = awards.find(
        award => award.award_key === "champion"
      ) || null;

      return {
        season: season.season,
        is_completed: true,
        champion,
        awards
      };
    });

    return NextResponse.json({
      success: true,
      seasons
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
