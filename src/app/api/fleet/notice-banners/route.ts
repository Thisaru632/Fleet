import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import NoticeBanner from "@/models/NoticeBanner";
import SheetMetadata from "@/models/SheetMetadata";
import { companyQuery, getCompanyIdFromRequest, isMainFleetCompany, scopedMetadataKey } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isAuthorizedNoticeUser(userId?: string | null): boolean {
  const clean = String(userId || "").trim().toUpperCase();
  return clean === "VD0001" || clean === "SCD001";
}

async function ensureInitialBannerSeeded(companyId: string) {
  if (!isMainFleetCompany(companyId)) return;
  const seedKey = scopedMetadataKey("notice_banners_seeded", companyId);
  const seeded = await SheetMetadata.findOne({ key: seedKey }).lean();
  if (!seeded) {
    const count = await NoticeBanner.countDocuments(companyQuery(companyId));
    if (count === 0) {
      await NoticeBanner.create({
        title: "Notice Banner",
        imageUrl: "/notice/notice_banner.jpg",
        uploadedBy: "VD0001",
        companyId,
      });
    }
    await SheetMetadata.findOneAndUpdate(
      { key: seedKey },
      { key: seedKey, value: true },
      { upsert: true, new: true }
    );
  }
}

export async function GET(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    await dbConnect();
    await ensureInitialBannerSeeded(companyId);
    const banners = await NoticeBanner.find(companyQuery(companyId)).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ banners });
  } catch (error: any) {
    console.error("Error fetching notice banners:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const companyId = getCompanyIdFromRequest(request);
    await dbConnect();
    const { imageUrl, title, userId } = await request.json();

    if (!isAuthorizedNoticeUser(userId)) {
      return NextResponse.json({ error: "Unauthorized: Only VD0001 can manage notice board banners." }, { status: 403 });
    }

    if (!imageUrl) {
      return NextResponse.json({ error: "Banner image is required." }, { status: 400 });
    }

    await ensureInitialBannerSeeded(companyId);

    await NoticeBanner.create({
      title: String(title || "Notice Banner").trim() || "Notice Banner",
      imageUrl,
      uploadedBy: "VD0001",
      companyId,
    });

    const banners = await NoticeBanner.find(companyQuery(companyId)).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ success: true, banners });
  } catch (error: any) {
    console.error("Error adding notice banner:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");
    let userId = searchParams.get("userId");

    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
        userId = userId || body?.userId;
      } catch {}
    }

    if (!isAuthorizedNoticeUser(userId)) {
      return NextResponse.json({ error: "Unauthorized: Only VD0001 can manage notice board banners." }, { status: 403 });
    }

    if (!id) {
      return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
    }

    await NoticeBanner.findByIdAndDelete(id);
    const banners = await NoticeBanner.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json({ success: true, banners });
  } catch (error: any) {
    console.error("Error deleting notice banner:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

