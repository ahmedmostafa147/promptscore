import { NextRequest, NextResponse } from "next/server";

// Force Vercel to allow up to 60 seconds (Hobby tier maximum) instead of the 15s default
export const maxDuration = 60;

function getBackendBaseUrl() {
  return process.env.BACKEND_URL?.trim().replace(/\/+$/, "") || "";
}

export async function GET() {
  const backendUrl = getBackendBaseUrl();

  if (!backendUrl) {
    return NextResponse.json(
      {
        ok: false,
        error: "BACKEND_URL is not configured",
      },
      { status: 500 },
    );
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${backendUrl}/`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const raw = await res.text();
    let data: any = null;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = raw || null;
    }

    return NextResponse.json({
      ok: res.ok,
      backendUrl,
      backendStatus: res.status,
      backendResponse: data,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json(
        {
          ok: false,
          backendUrl,
          error: "Backend health check timed out",
        },
        { status: 504 },
      );
    }

    return NextResponse.json(
      {
        ok: false,
        backendUrl,
        error: "Vercel could not reach backend service",
      },
      { status: 502 },
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const promptType =
    body.type === "image" || body.type === "video" ? body.type : "text";
  const backendUrl = getBackendBaseUrl();

  if (!body.prompt || body.prompt.trim().length < 10) {
    return NextResponse.json({ error: "Prompt too short" }, { status: 400 });
  }

  if (!backendUrl) {
    return NextResponse.json(
      { error: "BACKEND_URL is not configured" },
      { status: 500 },
    );
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000);

    const res = await fetch(`${backendUrl}/prompt/optimize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: body.prompt,
        type: promptType,
        useCase: body.useCase,
        targetModel: body.targetModel,
        objective: body.objective,
        audience: body.audience,
        constraints: body.constraints,
        outputFormat: body.outputFormat,
        tone: body.tone,
        language: body.language,
        focusAreas: body.focusAreas,
      }),
      cache: "no-store",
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
        {
          error:
            data?.message || data?.error || `Backend error (${res.status})`,
        },
        { status: res.status },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Backend returned an invalid response" },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json(
        { error: "Backend request timed out" },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { error: "Could not reach backend service" },
      { status: 502 },
    );
  }
}
