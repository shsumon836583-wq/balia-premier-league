
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const accessToken = request.cookies.get("bpl_player_token")?.value;

    if (!accessToken) {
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

    const { data: authData, error: authError } =
      await authClient.auth.getUser(accessToken);

    if (authError || !authData?.user) {
      return NextResponse.json(
        { error: "Login session expired. Please login again." },
        { status: 401 }
      );
    }

    const supabase = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("id, status, payment_status")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    if (playerError || !player) {
      return NextResponse.json(
        { error: "Player account not found" },
        { status: 404 }
      );
    }

    if (
      player.status !== "approved" ||
      player.payment_status !== "approved"
    ) {
      return NextResponse.json(
        { error: "Your account is not approved" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("avatar");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "Please select a picture" },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG and WEBP images are allowed" },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image size must be 2 MB or less" },
        { status: 400 }
      );
    }

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    }[file.type];

    const filePath = `${player.id}/${randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("player-avatars")
      .upload(filePath, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicData } = supabase.storage
      .from("player-avatars")
      .getPublicUrl(filePath);

    const avatarUrl = publicData.publicUrl;

    const { error: updateError } = await supabase
      .from("players")
      .update({ avatar_url: avatarUrl })
      .eq("id", player.id);

    if (updateError) {
      await supabase.storage
        .from("player-avatars")
        .remove([filePath]);

      throw updateError;
    }

    return NextResponse.json({
      success: true,
      message: "Profile picture uploaded successfully",
      avatar_url: avatarUrl
    });

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Photo upload failed" },
      { status: 500 }
    );
  }
}
