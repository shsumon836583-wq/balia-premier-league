import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken = request.cookies.get("bpl_player_token")?.value;
    const refreshToken = request.cookies.get("bpl_player_refresh")?.value;

    const response = NextResponse.json({
      success: true,
      message: "Logout successful"
    });

    if (url && anonKey && refreshToken) {
      const supabase = createClient(url, anonKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      });

      try {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken || "",
          refresh_token: refreshToken
        });

        if (!error && data.session) {
          await supabase.auth.signOut();
        }
      } catch (error) {
        console.error("Logout session error:", error.message);
      }
    }

    response.cookies.set("bpl_player_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0
    });

    response.cookies.set("bpl_player_refresh", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0
    });

    return response;

  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Logout failed" },
      { status: 500 }
    );
  }
}
