import { NextResponse } from "next/server";
import { statsService } from "@/lib/stats/stats.service";

export const revalidate = 0; // Disable cache to get real stats

export async function GET() {
  try {
    const data = statsService.getStats();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[Stats Route Error]:", err);
    return NextResponse.json(
      { error: "Could not retrieve stats" },
      { status: 500 },
    );
  }
}
