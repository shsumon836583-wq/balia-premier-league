
import { createHmac, timingSafeEqual, randomUUID } from "crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const BUCKET = "season-awards";
const VALID_SEASONS = [1, 2, 3, 4, 5];

const allowedAwards = {
  1: ["champion", "runner_up", "top_scorer"],
  2: ["champion", "runner_up", "third_place", "fourth_place"],
  3: [
    "champion",
    "runner_up",
    "third_place",
    "fourth_place",
    "top_scorer",
    "best_gloves"
  ],
  4: [
    "champion",
    "runner_up",
    "third_place",
    "fourth_place",
    "top_clean_sheet",
    "top_5plus_goal_team"
  ],
  5: [
    "champion",
    "runner_up",
    "third_place",
    "fourth_place",
    "fifth_to_eighth",
    "top_scorer",
    "top_clean_sheet",
    "most_wins_team",
    "most_5plus_goal_team",
    "most_10plus_goal_team"
  ]
};

function verifyAdmin(request) {
  try {
    const cookie = request.headers.get("cookie") || "";
    const token = cookie
      .split(";")
      .map(item => item.trim())
      .find(item => item.startsWith("bpl_admin_session="))
      ?.split("=")[1];

    if (!token) return false;

    const parts = token.split(".");
    if (parts.length !== 2) return false;

    const [payload, signature] = parts;
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!secret || !process.env.ADMIN_USERNAME) return false;

    const expected = createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const receivedBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return (
      data.username === process.env.ADMIN_USERNAME &&
      data.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase environment variables missing");
  }

  return { url, key };
}

async function supabaseRequest(path, options = {}) {
  const { url, key } = getSupabaseConfig();

  return fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    cache: "no-store"
  });
}

async function uploadPhoto(file, season, awardKey) {
  const { url, key } = getSupabaseConfig();

  if (!file || file.size === 0) return "";

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("ছবির সাইজ সর্বোচ্চ 5MB হতে পারবে");
  }

  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };

  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error("শুধু JPG, PNG অথবা WEBP ছবি দেওয়া যাবে");
  }

  const filePath = `${season}/${awardKey}-${randomUUID()}.${extension}`;

  const uploadResponse = await fetch(
    `${url}/storage/v1/object/${BUCKET}/${filePath}`,
    {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": file.type,
        "x-upsert": "true"
      },
      body: await file.arrayBuffer()
    }
  );

  if (!uploadResponse.ok) {
    const error = await uploadResponse.text();
    throw new Error(`ছবি Upload হয়নি: ${error}`);
  }

  return `${url}/storage/v1/object/public/${BUCKET}/${filePath}`;
}

function getStoragePath(photoUrl) {
  if (!photoUrl) return null;

  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = photoUrl.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(photoUrl.substring(index + marker.length));
}

async function deletePhoto(photoUrl) {
  const path = getStoragePath(photoUrl);
  if (!path) return;

  const { url, key } = getSupabaseConfig();

  await fetch(`${url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prefixes: [path] })
  });
}

// GET: Admin-এর সব Season Settings এবং Awards
export async function GET(request) {
  try {
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const [settingsResponse, awardsResponse] = await Promise.all([
      supabaseRequest(
        "season_award_settings?select=*&order=season.asc"
      ),
      supabaseRequest(
        "season_awards?select=*&order=season.asc,display_order.asc"
      )
    ]);

    if (!settingsResponse.ok || !awardsResponse.ok) {
      throw new Error("Awards data load failed");
    }

    const settings = await settingsResponse.json();
    const awards = await awardsResponse.json();

    return NextResponse.json({
      success: true,
      settings,
      awards
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}

// POST: Award Save / Update
export async function POST(request) {
  let uploadedPhoto = "";

  try {
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const season = Number(formData.get("season"));
    const awardKey = String(formData.get("award_key") || "").trim();
    const awardTitle = String(formData.get("award_title") || "").trim();
    const winnerName = String(formData.get("winner_name") || "").trim();
    const district = String(formData.get("district") || "").trim();
    const teamName = String(formData.get("team_name") || "").trim();
    const details = String(formData.get("details") || "").trim();
    const displayOrder = Number(formData.get("display_order") || 0);
    const file = formData.get("file");

    if (
      !VALID_SEASONS.includes(season) ||
      !allowedAwards[season]?.includes(awardKey) ||
      !awardTitle ||
      !winnerName
    ) {
      return NextResponse.json(
        { error: "Award-এর প্রয়োজনীয় তথ্য সঠিকভাবে দাও" },
        { status: 400 }
      );
    }

    const existingResponse = await supabaseRequest(
      `season_awards?season=eq.${season}&award_key=eq.${encodeURIComponent(awardKey)}&select=*`
    );

    if (!existingResponse.ok) {
      throw new Error("আগের Award তথ্য পাওয়া যায়নি");
    }

    const existingRows = await existingResponse.json();
    const oldPhoto = existingRows[0]?.photo_url || "";

    let photoUrl = oldPhoto;

    if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
      uploadedPhoto = await uploadPhoto(file, season, awardKey);
      photoUrl = uploadedPhoto;
    }

    const awardData = {
      season,
      award_key: awardKey,
      award_title: awardTitle,
      winner_name: winnerName,
      district,
      team_name: teamName,
      details,
      photo_url: photoUrl,
      display_order: displayOrder,
      updated_at: new Date().toISOString()
    };

    const saveResponse = await supabaseRequest(
      "season_awards?on_conflict=season,award_key",
      {
        method: "POST",
        headers: {
          Prefer: "resolution=merge-duplicates,return=representation"
        },
        body: JSON.stringify(awardData)
      }
    );

    if (!saveResponse.ok) {
      const error = await saveResponse.text();
      throw new Error(`Award Save হয়নি: ${error}`);
    }

    const savedAward = await saveResponse.json();

    if (uploadedPhoto && oldPhoto && oldPhoto !== uploadedPhoto) {
      await deletePhoto(oldPhoto);
    }

    return NextResponse.json({
      success: true,
      message: "Award সফলভাবে Save হয়েছে",
      award: savedAward[0]
    });
  } catch (error) {
    if (uploadedPhoto) {
      await deletePhoto(uploadedPhoto);
    }

    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}

// PATCH: Season Complete / Incomplete
export async function PATCH(request) {
  try {
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const season = Number(body.season);

    if (
      !VALID_SEASONS.includes(season) ||
      typeof body.is_completed !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Season অথবা completion status সঠিক নয়" },
        { status: 400 }
      );
    }

    const response = await supabaseRequest(
      "season_award_settings?on_conflict=season",
      {
        method: "POST",
        headers: {
          Prefer: "resolution=merge-duplicates,return=representation"
        },
        body: JSON.stringify({
          season,
          is_completed: body.is_completed,
          updated_at: new Date().toISOString()
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error);
    }

    return NextResponse.json({
      success: true,
      message: "Season status updated"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}

// DELETE: Award এবং তার ছবি Delete
export async function DELETE(request) {
  try {
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const season = Number(body.season);
    const awardKey = String(body.award_key || "").trim();

    if (
      !VALID_SEASONS.includes(season) ||
      !allowedAwards[season]?.includes(awardKey)
    ) {
      return NextResponse.json(
        { error: "Season অথবা Award সঠিক নয়" },
        { status: 400 }
      );
    }

    const existingResponse = await supabaseRequest(
      `season_awards?season=eq.${season}&award_key=eq.${encodeURIComponent(awardKey)}&select=*`
    );

    if (!existingResponse.ok) {
      throw new Error("Award খুঁজে পাওয়া যায়নি");
    }

    const rows = await existingResponse.json();

    if (!rows.length) {
      return NextResponse.json(
        { error: "Award পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const deleteResponse = await supabaseRequest(
      `season_awards?season=eq.${season}&award_key=eq.${encodeURIComponent(awardKey)}`,
      { method: "DELETE" }
    );

    if (!deleteResponse.ok) {
      throw new Error("Award Delete করা যায়নি");
    }

    await deletePhoto(rows[0].photo_url);

    return NextResponse.json({
      success: true,
      message: "Award এবং ছবি Delete হয়েছে"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
