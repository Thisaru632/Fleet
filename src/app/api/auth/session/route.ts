import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Owner from "@/models/Owner";
import { normalizeCompanyId, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/tenant";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    if (!username) {
      return NextResponse.json({ error: "Username required" }, { status: 400 });
    }

    await dbConnect();
    const user = (await User.findOne(
      password ? { username, password } : { username }
    ).lean()) as any;

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const companyId = normalizeCompanyId(user.companyId);
    let companyName = "Senu Cabs";
    if (companyId !== "SENU") {
      const ownerDoc = (await Owner.findOne({ ownerCode: companyId }).lean()) as any;
      if (ownerDoc?.companyName) companyName = ownerDoc.companyName;
    }

    const token = signSessionToken({
      username: user.username,
      role: user.role || "Driver",
      companyId,
    });

    const res = NextResponse.json({
      success: true,
      companyId,
      companyName,
      driverLevel: user.driverLevel || "",
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Session sync failed" }, { status: 500 });
  }
}
