import { NextResponse, type NextRequest } from 'next/server';

import { BadRequestError, toErrorResponse } from '@/server/http/api-error';
import { RATE_LIMIT, checkRateLimit, clientIdFrom } from '@/server/http/rate-limit';
import { getOptimizerService } from '@/server/optimizer/optimizer.service';
import { parseOptimizeRequest } from '@/server/optimizer/request';
import { getStatsService } from '@/server/stats/stats.service';

/** Four sequential-ish LLM calls; the platform default of 15s is not enough. */
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(clientIdFrom(request.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'Retry-After': String(limit.retryAfterSeconds),
          'X-RateLimit-Limit': String(RATE_LIMIT.limit),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  try {
    const body = await request.json().catch(() => {
      throw new BadRequestError('Request body is not valid JSON');
    });

    const { prompt, type, ...options } = parseOptimizeRequest(body);
    const result = await getOptimizerService().optimize(prompt, type, options);

    // Stats are advisory; a failure here must not fail the optimization.
    await getStatsService().recordOptimization(result.delta);

    return NextResponse.json(result, {
      headers: {
        'X-RateLimit-Limit': String(RATE_LIMIT.limit),
        'X-RateLimit-Remaining': String(limit.remaining),
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
