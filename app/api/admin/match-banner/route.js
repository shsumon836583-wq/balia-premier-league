import { createHmac, timingSafeEqual, randomUUID } from "crypto";

export const runtime = "nodejs";

const BUCKET = "match-banners";

function verifyAdmin(request) {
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

  if (!secret) return false;

  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return false;
  }

  try {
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

function getConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY
  };
}

function getColumn(type) {
  if (type === "fixture") return "fixture_banner_url";
  if (type === "result") return "result_banner_url";
  return null;
}

function getStoragePath(publicUrl) {
  if (!publicUrl) return null;

  try {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const index = publicUrl.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      publicUrl.substring(index + marker.length)
    );
  } catch {
    return null;
  }
}

async function removeStorageFile(url, key) {
  const path = getStoragePath(url);
  if (!path) return true;

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/${BUCKET}`,
    {
      method: "DELETE",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prefixes: [path]
      })
    }
  );

  return response.ok;
}

export async function POST(request) {
  let uploadedPath = null;

  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();

    if (!url || !key) {
      return Response.json(
        { message: "Supabase configuration missing" },
        { status: 500 }
      );
    }

    const formData = await request.formData();

    const fixtureId = formData.get("fixture_id");
    const type = formData.get("type");
    const file = formData.get("file");

    const column = getColumn(type);

    if (!fixtureId || !column || !file || typeof file === "string") {
      return Response.json(
        { message: "Fixture ID, banner type and image are required" },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { message: "Only JPG, PNG and WEBP images are allowed" },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      return Response.json(
        { message: "Image must be between 1 byte and 5 MB" },
        { status: 400 }
      );
    }

    const checkResponse = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(fixtureId)}&select=id,${column}`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const existingRows = await checkResponse.json();

    if (!checkResponse.ok) {
      return Response.json(
        { message: "Could not find fixture", details: existingRows },
        { status: 500 }
      );
    }

    if (!existingRows.length) {
      return Response.json(
        { message: "Fixture not found" },
        { status: 404 }
      );
    }

    const oldUrl = existingRows[0][column];

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    }[file.type];

    const fileName = `${type}-${randomUUID()}.${extension}`;
    uploadedPath = `${fixtureId}/${fileName}`;

    const uploadResponse = await fetch(
      `${url}/storage/v1/object/${BUCKET}/${uploadedPath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`,
      {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": file.type,
          "x-upsert": "false"
        },
        body: Buffer.from(await file.arrayBuffer())
      }
    );

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok) {
      return Response.json(
        { message: "Image upload failed", details: uploadData },
        { status: uploadResponse.status }
      );
    }

    const publicUrl =
      `${url}/storage/v1/object/public/${BUCKET}/${uploadedPath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;

    const updateResponse = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(fixtureId)}`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          [column]: publicUrl
        })
      }
    );

    const updatedRows = await updateResponse.json();

    if (!updateResponse.ok || !updatedRows.length) {
      await removeStorageFile(publicUrl, key);

      return Response.json(
        { message: "Could not save banner URL", details: updatedRows },
        { status: 500 }
      );
    }

    if (oldUrl) {
      await removeStorageFile(oldUrl, key);
    }

    return Response.json({
      success: true,
      message: "Banner uploaded successfully",
      banner_url: publicUrl,
      fixture: updatedRows[0]
    });

  } catch (error) {
    return Response.json(
      { message: "Server error", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    if (!verifyAdmin(request)) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { url, key } = getConfig();
    const body = await request.json();

    const { fixture_id, type } = body;
    const column = getColumn(type);

    if (!fixture_id || !column) {
      return Response.json(
        { message: "Fixture ID and valid banner type are required" },
        { status: 400 }
      );
    }

    const checkResponse = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(fixture_id)}&select=id,${column}`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        cache: "no-store"
      }
    );

    const rows = await checkResponse.json();

    if (!checkResponse.ok) {
      return Response.json(
        { message: "Could not load fixture" },
        { status: 500 }
      );
    }

    if (!rows.length) {
      return Response.json(
        { message: "Fixture not found" },
        { status: 404 }
      );
    }

    const oldUrl = rows[0][column];

    const updateResponse = await fetch(
      `${url}/rest/v1/fixtures?id=eq.${encodeURIComponent(fixture_id)}`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          [column]: null
        })
      }
    );

    const updatedRows = await updateResponse.json();

    if (!updateResponse.ok || !updatedRows.length) {
      return Response.json(
        { message: "Could not remove banner URL", details: updatedRows },
        { status: 500 }
      );
    }

    const storageRemoved = oldUrl
      ? await removeStorageFile(oldUrl, key)
      : true;

    return Response.json({
      success: true,
      message: storageRemoved
        ? "Banner deleted successfully"
        : "Banner URL cleared, but storage cleanup failed",
      fixture: updatedRows[0]
    });

  } catch (error) {
    return Response.json(
      { message: "Server error", details: error.message },
      { status: 500 }
    );
  }
}
