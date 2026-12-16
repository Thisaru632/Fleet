import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { getCompanyIdFromRequest } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const companyId = getCompanyIdFromRequest(req);
    await dbConnect();
    const body = await req.json();
    const { username, password, name, phone, role, status, driverLevel } = body;

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }

    // Check if driver already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json({ error: "Username already exists." }, { status: 400 });
    }

    const newUser = new User({
      username,
      password,
      name: name || '',
      phone: phone || '',
      role: role || 'driver',
      status: status || 'Active',
      driverLevel: driverLevel || '',
      companyId,
    });

    await newUser.save();

    return NextResponse.json({ success: true, user: newUser });
  } catch (error: any) {
    console.error("Error adding driver:", error);
    return NextResponse.json({ error: error.message || "Failed to add driver." }, { status: 500 });
  }
}
