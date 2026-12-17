import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data, error } = await supabase
      .from("fixtures")
      .select(
        "id, group_name, match_day, match_no, player1_name, player2_name, player1_score, player2_score, status, result_published"
      )
      .eq("status", "completed")
      .eq("result_published", true)
      .order("match_day", { ascending: true })
      .order("match_no", { ascending: true });

    if (error) {
      return Response.json(
        { message: "Could not load points table" },
        { status: 500 }
      );
    }

    return Response.json({ fixtures: data || [] });
  } catch (error) {
    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
