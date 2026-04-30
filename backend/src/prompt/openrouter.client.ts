import { ServiceUnavailableException } from "@nestjs/common";

export class OpenRouterClient {
  private readonly apiKey: string;
  private readonly endpoint = "https://openrouter.ai/api/v1/chat/completions";

  // High-performance free models for fallback routing
  private readonly models = [
    
    "liquid/lfm-2.5-1.2b-thinking:free",
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "openai/gpt-oss-120b:free"
  ];

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || "";
    if (!this.apiKey) {
      console.warn(
        "⚠️  No OpenRouter API key configured. Set OPENROUTER_API_KEY in .env",
      );
    }
  }

  async generateContent(prompt: string, timeoutMs: number): Promise<string> {
    if (!this.apiKey) {
      throw new ServiceUnavailableException("OPENROUTER_MISSING_KEY");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://promptscore.app", // Optional, for OpenRouter rankings
          "X-Title": "PromptScore Backend", // Optional, for OpenRouter rankings
        },
        body: JSON.stringify({
          models: this.models,
          route: "fallback",
          messages: [{ role: "user", content: prompt }],
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch {
          const text = await response.text();
          throw new Error(
            `OpenRouter HTTP ${response.status}: ${text.slice(0, 100)}`,
          );
        }

        throw new Error(
          errorData?.error?.message ||
            `OpenRouter API error: ${response.status}`,
        );
      }

      const data = await response.json();

      if (data?.error) {
        throw new Error(
          data.error.message || `OpenRouter error: ${data.error.code}`,
        );
      }

      const content = data?.choices?.[0]?.message?.content;
      const reasoning = data?.choices?.[0]?.message?.reasoning;

      if (!content && !reasoning) {
        console.error(
          "[OpenRouterClient] Malformed response body:",
          JSON.stringify(data, null, 2),
        );
        throw new Error("OpenRouter returned an empty or malformed response");
      }

      return content || reasoning || "";
    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === "AbortError") {
        throw new Error("OPENROUTER_TIMEOUT");
      }

      throw error;
    }
  }
}
