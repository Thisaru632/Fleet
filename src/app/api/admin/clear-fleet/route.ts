import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Trip from "@/models/Trip";
import { companyQuery, getCompanyIdFromRequest } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    await dbConnect();
    
    // Delete records only for the current company
    const result = await Trip.deleteMany(companyQuery(companyId));

    return NextResponse.json({ 
      success: true, 
      message: `Successfully deleted ${result.deletedCount} fleet records.`,
      deletedCount: result.deletedCount
    });
  } catch (error: any) {
    console.error("Error clearing fleet data:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
