import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data, error } = await supabase
      .from("fixtures")
      .select(`
        id,
        season,
        group_name,
        match_day,
        match_no,
        player1_name,
        player2_name,
        player1_district,
        player2_district,
        player1_score,
        player2_score,
        match_time,
        status,
        result_published,
        fixture_banner_url,
        result_banner_url
      `)
      .eq("status", "completed")
      .eq("result_published", true)
      .order("season", { ascending: false })
      .order("match_day", { ascending: true })
      .order("match_no", { ascending: true });

    if (error) {
      console.error("Public Results Error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Failed to load match results"
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        total: data.length,
        results: data
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Public Results API Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong"
      },
      { status: 500 }
    );
  }
}
