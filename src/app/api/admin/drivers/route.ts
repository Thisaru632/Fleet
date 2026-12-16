import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { companyQuery, getCompanyIdFromRequest } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    await dbConnect();
    const users = await User.find(
      companyQuery(companyId),
      { username: 1, name: 1, password: 1, phone: 1, role: 1, status: 1, driverLevel: 1 }
    )
      .sort({ username: 1 })
      .lean();

    const drivers = (users || []).map((u: any) => ({
      username: u.username,
      password: u.password,
      name: u.name || u.username,
      phone: u.phone || "",
      role: u.role || "Driver",
      status: u.status || "Active",
      driverLevel: u.driverLevel || "",
    }));

    return NextResponse.json({ drivers });
  } catch (error: any) {
    console.error("Error fetching drivers list:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch drivers" }, { status: 500 });
  }
}
