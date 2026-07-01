export interface LLMRequestOptions {
  temperature: number;
  maxOutputTokens: number;
  jsonMode: boolean;
  timeoutMs: number;
}

const DEFAULT_OPTIONS: LLMRequestOptions = {
  temperature: 0.1,
  maxOutputTokens: 4096,
  jsonMode: true,
  timeoutMs: 45000,
};

/**
 * Unified LLM client: tries Groq first, then Gemini direct, and OpenRouter as fallback.
 */
export class GeminiClient {
  private readonly geminiKey: string;
  private readonly openRouterKey: string;
  private readonly groqKey: string;

  private readonly groqModels = ["llama-3.3-70b-specdec", "llama-3.1-8b-instant"];
  private readonly geminiModels = ["gemini-2.5-flash", "gemini-1.5-flash"];
  private readonly openRouterModels = [
    "google/gemini-2.5-flash",
    "google/gemini-2.0-flash-001",
    "deepseek/deepseek-chat-v3-0324:free",
  ];

  constructor() {
    this.geminiKey = process.env.GEMINI_API_KEY || "";
    this.openRouterKey = process.env.OPENROUTER_API_KEY || "";
    this.groqKey = process.env.GROQ_API_KEY || "";

    if (!this.geminiKey && !this.openRouterKey && !this.groqKey) {
      console.warn("⚠️  No API keys configured. Set GEMINI_API_KEY, OPENROUTER_API_KEY, or GROQ_API_KEY");
    }
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    opts: Partial<LLMRequestOptions> = {},
  ): Promise<string> {
    const options = { ...DEFAULT_OPTIONS, ...opts };

    // 1. Try Groq first (since it is fast and reliable on local environments)
    if (this.groqKey) {
      try {
        return await this.tryGroq(systemPrompt, userPrompt, options);
      } catch (error: any) {
        console.warn(`[LLM] Groq failed: ${error.message?.slice(0, 100)}. Trying Gemini...`);
      }
    }

    // 2. Try Gemini direct first
    if (this.geminiKey) {
      try {
        return await this.tryGeminiDirect(systemPrompt, userPrompt, options);
      } catch (error: any) {
        console.warn(`[LLM] Gemini direct failed: ${error.message?.slice(0, 100)}. Trying OpenRouter...`);
      }
    }

    // 3. Fallback to OpenRouter
    if (this.openRouterKey) {
      return await this.tryOpenRouter(systemPrompt, userPrompt, options);
    }

    throw new Error("All API providers exhausted");
  }

  // ── Groq ──

  private async tryGroq(
    systemPrompt: string,
    userPrompt: string,
    options: LLMRequestOptions,
  ): Promise<string> {
    for (const model of this.groqModels) {
      try {
        return await this.callGroq(model, systemPrompt, userPrompt, options);
      } catch (error: any) {
        console.warn(`[LLM] Groq ${model} failed: ${error.message?.slice(0, 100)}`);
      }
    }
    throw new Error("All Groq models failed");
  }

  private async callGroq(
    model: string,
    systemPrompt: string,
    userPrompt: string,
    options: LLMRequestOptions,
  ): Promise<string> {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.groqKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: options.temperature,
          max_tokens: options.maxOutputTokens,
          ...(options.jsonMode && {
            response_format: { type: "json_object" },
          }),
        }),
        signal: controller.signal,
      });
      clearTimeout(tid);

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Groq HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error("Groq returned empty response");
      return content;
    } catch (error: any) {
      clearTimeout(tid);
      if (error.name === "AbortError") throw new Error("GROQ_TIMEOUT");
      throw error;
    }
  }

  // ── Gemini Direct ──

  private async tryGeminiDirect(
    systemPrompt: string,
    userPrompt: string,
    options: LLMRequestOptions,
  ): Promise<string> {
    for (const model of this.geminiModels) {
      try {
        return await this.callGemini(model, systemPrompt, userPrompt, options);
      } catch (error: any) {
        const msg = error?.message || "";
        if (msg.includes("403") || msg.includes("401")) throw error;
        console.warn(`[LLM] Gemini ${model} failed: ${msg.slice(0, 80)}`);
      }
    }
    throw new Error("All Gemini models failed");
  }

  private async callGemini(
    model: string,
    systemPrompt: string,
    userPrompt: string,
    options: LLMRequestOptions,
  ): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.geminiKey}`;

    const generationConfig: Record<string, unknown> = {
      temperature: options.temperature,
      maxOutputTokens: options.maxOutputTokens,
    };
    if (options.jsonMode) {
      generationConfig.responseMimeType = "application/json";
    }

    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig,
        }),
        signal: controller.signal,
      });
      clearTimeout(tid);

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Gemini HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      const data = await res.json();
      return this.extractGeminiContent(data);
    } catch (error: any) {
      clearTimeout(tid);
      if (error.name === "AbortError") throw new Error("GEMINI_TIMEOUT");
      throw error;
    }
  }

  private extractGeminiContent(data: any): string {
    const candidate = data?.candidates?.[0];
    if (!candidate?.content?.parts?.length) {
      const reason = data?.promptFeedback?.blockReason;
      throw new Error(reason ? `Gemini blocked: ${reason}` : "Gemini empty response");
    }

    const text = candidate.content.parts
      .filter((p: any) => p.text && !p.thought)
      .map((p: any) => p.text)
      .join("")
      .trim();

    if (!text) throw new Error("Gemini returned only thinking content");
    return text;
  }

  // ── OpenRouter Fallback ──

  private async tryOpenRouter(
    systemPrompt: string,
    userPrompt: string,
    options: LLMRequestOptions,
  ): Promise<string> {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), options.timeoutMs);

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.openRouterKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://promptscore.app",
          "X-Title": "PromptScore",
        },
        body: JSON.stringify({
          models: this.openRouterModels,
          route: "fallback",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: options.temperature,
          max_tokens: options.maxOutputTokens,
          ...(options.jsonMode && {
            response_format: { type: "json_object" },
          }),
        }),
        signal: controller.signal,
      });
      clearTimeout(tid);

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`OpenRouter HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      const data = await res.json();
      if (data?.error) {
        throw new Error(data.error.message || `OpenRouter error: ${data.error.code}`);
      }

      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error("OpenRouter returned empty response");
      return content;
    } catch (error: any) {
      clearTimeout(tid);
      if (error.name === "AbortError") throw new Error("OPENROUTER_TIMEOUT");
      throw error;
    }
  }
}
