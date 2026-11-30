import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.SAAS_API_BASE || "https://www.app.wehoware.ca";
const CLIENT_ID = process.env.SAAS_CLIENT_ID || "035053d7-da03-4a53-ae55-1797306cd7ad";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    const res = await fetch(
      `${API_BASE}/api/public/services/${slug}/faqs?clientId=${CLIENT_ID}`,
      { next: { revalidate: 60 } }
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Failed to fetch service FAQs" }, { status: 502 });
  }
}
