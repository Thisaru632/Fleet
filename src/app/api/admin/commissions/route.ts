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
    const comm2Key = scopedMetadataKey("vehicle_commissions_level2", companyId);
    await dbConnect();
    const [config, config2] = await Promise.all([
      SheetMetadata.findOne({ key: commKey }).lean() as Promise<any>,
      SheetMetadata.findOne({ key: comm2Key }).lean() as Promise<any>,
    ]);

    return NextResponse.json({
      commissions: config?.value || {},
      level2Commissions: config2?.value || {},
    });
  } catch (error: any) {
    console.error("Error fetching vehicle commissions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    const commKey = scopedMetadataKey("vehicle_commissions", companyId);
    const comm2Key = scopedMetadataKey("vehicle_commissions_level2", companyId);
    const { commissions, level2Commissions } = await request.json();
    
    if (!commissions || typeof commissions !== "object") {
      return NextResponse.json({ error: "Invalid commissions data" }, { status: 400 });
    }

    await dbConnect();

    const ops: Promise<any>[] = [
      SheetMetadata.findOneAndUpdate(
        { key: commKey },
        { value: commissions },
        { upsert: true, new: true }
      ),
    ];

    if (level2Commissions && typeof level2Commissions === "object") {
      ops.push(
        SheetMetadata.findOneAndUpdate(
          { key: comm2Key },
          { value: level2Commissions },
          { upsert: true, new: true }
        )
      );
    }

    await Promise.all(ops);

    return NextResponse.json({ success: true, commissions, level2Commissions: level2Commissions || {} });
  } catch (error: any) {
    console.error("Error saving vehicle commissions:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
