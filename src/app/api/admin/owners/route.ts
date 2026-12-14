import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Owner from "@/models/Owner";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    // Ensure VD0001 Super Admin record exists in owners collection
    const superExists = await Owner.findOne({ ownerCode: "VD0001" }).lean();
    if (!superExists) {
      const superUser = (await User.findOne({ username: "VD0001" }).lean()) as any;
      await Owner.create({
        ownerCode: "VD0001",
        companyName: "Senu Cabs (Main Fleet)",
        ownerName: superUser?.name || "Udara Sampath",
        username: "VD0001",
        phone: superUser?.phone || "",
        status: "Active",
        isSuperAdmin: true,
        createdBy: "SYSTEM",
      });
    }

    const owners = await Owner.find({}).sort({ isSuperAdmin: -1, createdAt: -1 }).lean();
    return NextResponse.json({ owners });
  } catch (error: any) {
    console.error("Error fetching owners:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch owners" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ownerCode = String(body.ownerCode || "").trim().toUpperCase();
    const companyName = String(body.companyName || "").trim();
    const ownerName = String(body.ownerName || "").trim();
    const username = String(body.username || ownerCode).trim();
    const password = String(body.password || "").trim();
    const phone = String(body.phone || "").trim();

    if (!ownerCode || !companyName || !ownerName || !username || !password) {
      return NextResponse.json(
        { error: "Owner Code, Company Name, Owner Name, Username, and Password are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const [existingOwner, existingUser] = await Promise.all([
      Owner.findOne({ $or: [{ ownerCode }, { username }] }).lean(),
      User.findOne({ username }).lean(),
    ]);

    if (existingOwner || existingUser) {
      return NextResponse.json(
        { error: "An owner or user with this Owner Code or Username already exists" },
        { status: 409 }
      );
    }

    const owner = await Owner.create({
      ownerCode,
      companyName,
      ownerName,
      username,
      phone,
      status: "Active",
      isSuperAdmin: false,
      createdBy: "VD0001",
    });

    await User.create({
      username,
      password,
      role: "Admin",
      driverId: ownerCode,
      name: ownerName,
      phone,
      status: "Active",
      companyId: ownerCode,
      rawValues: [username, password, "Admin", phone, ownerName],
    });

    return NextResponse.json({ success: true, owner });
  } catch (error: any) {
    console.error("Error creating owner:", error);
    return NextResponse.json({ error: error.message || "Failed to create owner" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const ownerCode = String(body.ownerCode || "").trim().toUpperCase();
    const status = body.status ? String(body.status).trim() : undefined;

    if (!ownerCode) {
      return NextResponse.json({ error: "Owner Code is required" }, { status: 400 });
    }
    if (ownerCode === "VD0001") {
      return NextResponse.json({ error: "Cannot modify Super Admin status" }, { status: 403 });
    }

    await dbConnect();
    const owner = (await Owner.findOne({ ownerCode })) as any;
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    if (status) {
      owner.status = status;
      await owner.save();
      await User.updateOne({ username: owner.username }, { $set: { status } });
    }

    return NextResponse.json({ success: true, owner });
  } catch (error: any) {
    console.error("Error updating owner:", error);
    return NextResponse.json({ error: error.message || "Failed to update owner" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerCode = String(searchParams.get("ownerCode") || "").trim().toUpperCase();

    if (!ownerCode) {
      return NextResponse.json({ error: "Owner Code is required" }, { status: 400 });
    }
    if (ownerCode === "VD0001") {
      return NextResponse.json({ error: "Cannot delete Super Admin" }, { status: 403 });
    }

    await dbConnect();
    const owner = (await Owner.findOne({ ownerCode }).lean()) as any;
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    await Promise.all([
      Owner.deleteOne({ ownerCode }),
      User.deleteOne({ username: owner.username }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting owner:", error);
    return NextResponse.json({ error: error.message || "Failed to delete owner" }, { status: 500 });
  }
}
