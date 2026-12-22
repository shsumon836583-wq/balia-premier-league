
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, content, created_at, published_at")
      .eq("audience", "public")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error) {
      console.error("Public notifications error:", error);

      return NextResponse.json(
        { error: "Notifications load failed" },
        { status: 500 }
      );
    }

    const notifications = (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      message: item.content,
      created_at: item.published_at || item.created_at,
    }));

    return NextResponse.json(
      { notifications },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Notifications server error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
