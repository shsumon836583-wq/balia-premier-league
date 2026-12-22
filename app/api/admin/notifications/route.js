import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHmac, timingSafeEqual } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyAdmin(request) {
  try {
    const token = request.cookies.get("bpl_admin_session")?.value;

    if (!token) return false;

    const [payload, signature] = token.split(".");
    if (!payload || !signature) return false;

    const expected = createHmac(
      "sha256",
      process.env.ADMIN_SESSION_SECRET
    ).update(payload).digest("hex");

    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    );

    return (
      data.username === process.env.ADMIN_USERNAME &&
      data.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

// GET: All notifications
export async function GET(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      notifications: data || []
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Notifications load failed" },
      { status: 500 }
    );
  }
}

// POST: Create notification
export async function POST(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const title = String(body.title || "").trim();
    const content = String(body.content || "").trim();
    const audience = body.audience;
    const isPublished = body.is_published === true;

    if (!title || !content) {
      return NextResponse.json(
        { message: "Title and details are required" },
        { status: 400 }
      );
    }

    if (!["public", "players"].includes(audience)) {
      return NextResponse.json(
        { message: "Invalid notification audience" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("announcements")
      .insert({
        title,
        content,
        audience,
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: "Notification created successfully",
      notification: data
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Notification creation failed" },
      { status: 500 }
    );
  }
}

// PATCH: Publish / Unpublish
export async function PATCH(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id, is_published } = await request.json();

    if (!id || typeof is_published !== "boolean") {
      return NextResponse.json(
        { message: "Invalid notification data" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("announcements")
      .update({
        is_published,
        published_at: is_published
          ? new Date().toISOString()
          : null
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: "Notification updated successfully",
      notification: data
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Notification update failed" },
      { status: 500 }
    );
  }
}

// DELETE: Delete notification
export async function DELETE(request) {
  if (!verifyAdmin(request)) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "Notification ID required" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({
      message: "Notification deleted successfully"
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Notification delete failed" },
      { status: 500 }
    );
  }
}
