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
    const res = await fetch(`${process.env.BACKEND_URL}/prompt/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: body.prompt, type: promptType }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json({ error: data.message || 'Backend error' }, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Could not reach backend' }, { status: 502 });
  }
}
