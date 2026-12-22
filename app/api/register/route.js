
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(request) {
  let createdUserId = null;

  try {
    const body = await request.json();

    const {
      player_name,
      district,
      phone_number,
      team_name,
      efootball_user_id,
      payment_method,
      transaction_id,
      password,
    } = body;

    // Required field validation
    if (
      !player_name ||
      !district ||
      !phone_number ||
      !team_name ||
      !efootball_user_id ||
      !payment_method ||
      !transaction_id ||
      !password
    ) {
      return NextResponse.json(
        { error: "সব তথ্য পূরণ করুন।" },
        { status: 400 }
      );
    }

    // Password validation
    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    // Payment method validation
    if (!["bKash", "Nagad"].includes(payment_method)) {
      return NextResponse.json(
        { error: "সঠিক পেমেন্ট মাধ্যম নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    // Normalize Bangladesh phone number
    let phone = String(phone_number).trim().replace(/[\s-]/g, "");

    if (phone.startsWith("+880")) {
      phone = "0" + phone.slice(4);
    } else if (phone.startsWith("880")) {
      phone = "0" + phone.slice(3);
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।" },
        { status: 400 }
      );
    }

    // Check duplicate phone number
    const { data: existingPlayer, error: checkError } =
      await supabase
        .from("players")
        .select("id")
        .eq("phone_number", phone)
        .maybeSingle();

    if (checkError) {
      console.error("Phone check error:", checkError);
      return NextResponse.json(
        { error: "তথ্য যাচাই করা যায়নি। আবার চেষ্টা করুন।" },
        { status: 500 }
      );
    }

    if (existingPlayer) {
      return NextResponse.json(
        { error: "এই মোবাইল নম্বর দিয়ে ইতোমধ্যে রেজিস্ট্রেশন করা হয়েছে।" },
        { status: 409 }
      );
    }

    // Create Supabase Auth user
    const email = `${phone}@bpl-player.com`;

    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      console.error("Auth create error:", authError);
      return NextResponse.json(
        { error: "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।" },
        { status: 400 }
      );
    }

    createdUserId = authData.user.id;

    // Insert player information
    const { data: playerData, error: insertError } =
      await supabase
        .from("players")
        .insert({
          auth_user_id: createdUserId,
          player_name: String(player_name).trim(),
          district: String(district).trim(),
          phone_number: phone,
          team_name: String(team_name).trim(),
          efootball_user_id: String(efootball_user_id).trim(),
          payment_method,
          transaction_id: String(transaction_id).trim(),
          payment_status: "pending",
          entry_fee: 60,
          status: "pending",
        })
        .select()
        .single();

    if (insertError) {
      console.error("Player insert error:", insertError);

      // Rollback Auth user if player insert fails
      await supabase.auth.admin.deleteUser(createdUserId);
      createdUserId = null;

      return NextResponse.json(
        { error: "রেজিস্ট্রেশন সম্পন্ন হয়নি। আবার চেষ্টা করুন।" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "রেজিস্ট্রেশন সফল হয়েছে। অ্যাডমিন অনুমোদনের অপেক্ষায় থাকুন।",
        player: playerData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    if (createdUserId) {
      await supabase.auth.admin.deleteUser(createdUserId);
    }

    return NextResponse.json(
      { error: "সার্ভারে সমস্যা হয়েছে। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
