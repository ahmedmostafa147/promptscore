import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const promptType = body.type === 'image' || body.type === 'video' ? body.type : 'text';

  if (!body.prompt || body.prompt.trim().length < 10) {
    return NextResponse.json({ error: 'Prompt too short' }, { status: 400 });
  }

  if (!process.env.BACKEND_URL) {
    return NextResponse.json({ error: 'BACKEND_URL is not configured' }, { status: 500 });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    const res = await fetch(`${process.env.BACKEND_URL}/prompt/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: body.prompt, type: promptType }),
      cache: 'no-store',
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const raw = await res.text();
    let data: any = null;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || data?.error || `Backend error (${res.status})` },
        { status: res.status },
      );
    }

    if (!data) {
      return NextResponse.json({ error: 'Backend returned an invalid response' }, { status: 502 });
    }

    return NextResponse.json(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return NextResponse.json({ error: 'Backend request timed out' }, { status: 504 });
    }

    return NextResponse.json({ error: 'Could not reach backend service' }, { status: 502 });
  }
}
