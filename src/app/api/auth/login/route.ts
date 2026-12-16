import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Owner from "@/models/Owner";
import { normalizeCompanyId, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/tenant";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    
    await dbConnect();

    const user = await User.findOne({ username, password }).lean() as any;

    if (user) {
      if (String(user.status || '').trim().toLowerCase() === 'inactive') {
        return NextResponse.json(
          { success: false, message: "Your account is inactive. Please contact admin." },
          { status: 403 }
        );
      }

      const companyId = normalizeCompanyId(user.companyId);
      let companyName = "Senu Cabs";
      if (companyId !== "SENU") {
        const ownerDoc = await Owner.findOne({ ownerCode: companyId }).lean() as any;
        if (ownerDoc) {
          if (String(ownerDoc.status || '').trim().toLowerCase() === 'inactive') {
            return NextResponse.json(
              { success: false, message: "Your company account is inactive. Please contact super admin." },
              { status: 403 }
            );
          }
          companyName = ownerDoc.companyName || companyName;
        }
      }

      // Return the user data in the format the frontend expects (array)
      let userData = user.rawValues;
      if (!userData || userData.length === 0) {
        userData = [
          user.username, 
          user.password, 
          user.role, 
          user.phone, 
          user.name
        ];
      }
      
      // Force admin role for SCD008
      if (user.username === 'SCD008' || userData[0] === 'SCD008') {
        userData[2] = 'Admin';
      }

      const token = signSessionToken({
        username: user.username,
        role: userData[2] || user.role || "Driver",
        companyId,
      });

      const response = NextResponse.json({
        success: true,
        user: userData,
        companyId,
        companyName,
        driverLevel: user.driverLevel || "",
      });
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    } else {
      return NextResponse.json({ success: false, message: "Invalid username or password" }, { status: 401 });
    }
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
