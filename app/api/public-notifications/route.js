
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        {
          error: "Supabase Environment Variable Missing",
          details: "Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"
        },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, body, created_at, published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        {
          error: "Notifications load failed",
          details: error.message
        },
        { status: 500 }
      );
    }

    const notifications = (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      message: item.body,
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
    return NextResponse.json(
      {
        error: "Server error",
        details: error.message
      },
      { status: 500 }
    );
  }
}
