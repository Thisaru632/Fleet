import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import SheetMetadata from "@/models/SheetMetadata";
import { getCompanyIdFromRequest, scopedMetadataKey } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    const commKey = scopedMetadataKey("vehicle_commissions", companyId);
    await dbConnect();
    const config = await SheetMetadata.findOne({ key: commKey });
    
    // If it doesn't exist, return empty object
    if (!config || !config.value) {
      return NextResponse.json({ commissions: {} });
    }

    return NextResponse.json({ commissions: config.value });
  } catch (error: any) {
    console.error("Error fetching vehicle commissions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    const commKey = scopedMetadataKey("vehicle_commissions", companyId);
    const { commissions } = await request.json();
    
    if (!commissions || typeof commissions !== "object") {
      return NextResponse.json({ error: "Invalid commissions data" }, { status: 400 });
    }

    await dbConnect();

    // Upsert the document
    await SheetMetadata.findOneAndUpdate(
      { key: commKey },
      { value: commissions },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, commissions });
  } catch (error: any) {
    console.error("Error saving vehicle commissions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
