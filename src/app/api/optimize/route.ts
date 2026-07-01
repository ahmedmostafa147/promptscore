import { NextRequest, NextResponse } from "next/server";
import { promptService } from "@/lib/prompt/prompt.service";

export const maxDuration = 60;

export async function GET() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  return NextResponse.json({
    ok: true,
    geminiConfigured: !!geminiKey,
    openRouterConfigured: !!openRouterKey,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const promptType =
      body.type === "image" || body.type === "video" ? body.type : "text";

    if (!body.prompt || body.prompt.trim().length < 10) {
      return NextResponse.json({ error: "Prompt too short" }, { status: 400 });
    }

    const result = await promptService.optimize(body.prompt, promptType, {
      useCase: body.useCase,
      targetModel: body.targetModel,
      objective: body.objective,
      audience: body.audience,
      constraints: body.constraints,
      outputFormat: body.outputFormat,
      tone: body.tone,
      language: body.language,
      focusAreas: body.focusAreas,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[Optimize Route Error]:", err);
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json(
      { error: msg },
      { status: 500 }
    );
  }
}
