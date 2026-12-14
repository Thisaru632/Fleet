import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Trip from "@/models/Trip";
import SheetMetadata from "@/models/SheetMetadata";
import { companyQuery, getCompanyIdFromRequest, isMainFleetCompany, scopedMetadataKey } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    const cFilter = companyQuery(companyId);
    const isMainSenu = isMainFleetCompany(companyId);
    await dbConnect();
    
    // Fetch unique vehicles and purposes in parallel using index-only distinct scans
    const [rawVehicles, addedVehiclesMeta, rawPurposes] = await Promise.all([
      Trip.distinct("vehicle", cFilter),
      SheetMetadata.findOne({ key: scopedMetadataKey("added_vehicles", companyId) }).lean() as Promise<any>,
      Trip.distinct("purpose", cFilter)
    ]);

    const dbVehicles = (rawVehicles || []).filter((v: any) => v !== null && v !== undefined && String(v).trim() !== "");
    const dbPurposes = (rawPurposes || []).filter((p: any) => p !== null && p !== undefined && String(p).trim() !== "");

    // Ensure default vehicles and purposes are always available
    const defaultVehicles = isMainSenu ? ["PK-3991"] : [];
    const vehicles = Array.from(new Set([...defaultVehicles, ...dbVehicles, ...(addedVehiclesMeta?.value || [])]));

    const defaultPurposes = ["Hire", "Repair", "Personal", "Fuel", "Office Use", "Pick Me"];
    const purposes = Array.from(new Set([...defaultPurposes, ...dbPurposes]));

    // Sort alphabetically
    vehicles.sort();
    purposes.sort();

    return NextResponse.json({ 
      vehicles: vehicles, 
      purposes: purposes
    });
  } catch (error: any) {
    console.error("Error fetching options:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
