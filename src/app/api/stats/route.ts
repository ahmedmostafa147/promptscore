import { NextResponse } from 'next/server';
import { toErrorResponse } from '@/server/http/api-error';
import { getStatsService } from '@/server/stats/stats.service';

/** Counters change on every optimization, so this must never be cached. */
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getStatsService().read());
  } catch (error) {
    return toErrorResponse(error);
  }
}
