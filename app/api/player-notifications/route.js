import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !serviceKey || !anonKey) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("bpl_player_token")?.value;

    if (!token) {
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

    const adminClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Verify player login token
    const { data: authData, error: authError } =
      await authClient.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Invalid player session" },
        { status: 401 }
      );
    }

    // Verify player account
    const { data: player, error: playerError } = await adminClient
      .from("players")
      .select("id, auth_user_id, status, payment_status")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    if (
      playerError ||
      !player ||
      player.status !== "approved" ||
      player.payment_status !== "approved"
    ) {
      return NextResponse.json(
        { error: "Player account verification failed" },
        { status: 403 }
      );
    }

    // Get published public and player notifications
    const { data, error } = await adminClient
      .from("announcements")
      .select("id, title, content, audience, created_at, published_at")
      .in("audience", ["public", "players"])
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error) {
      console.error("Player notifications error:", error);

      return NextResponse.json(
        { error: "Notifications load failed" },
        { status: 500 }
      );
    }

    const notifications = (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      message: item.content,
      audience: item.audience,
      created_at: item.published_at || item.created_at
    }));

    return NextResponse.json(
      { notifications },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0"
        }
      }
    );

  } catch (error) {
    console.error("Player notifications server error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
