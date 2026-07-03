export type AiProviderName = "groq" | "gemini" | "openai";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function getActiveAiProvider(): AiProviderName | null {
  if (process.env.GROQ_API_KEY?.trim()) return "groq";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  return null;
}

export function getAiProviderLabel(): string {
  const provider = getActiveAiProvider();
  if (provider === "groq") return "Groq (Llama)";
  if (provider === "gemini") return "Google Gemini";
  if (provider === "openai") return "OpenAI";
  return "None configured";
}

export function getAiSetupHint(): string {
  return (
    "Add a free API key in Vercel: GROQ_API_KEY (console.groq.com, no card) " +
    "or GEMINI_API_KEY (aistudio.google.com, no card)."
  );
}

export async function chatCompletion(options: {
  messages: ChatMessage[];
  jsonMode?: boolean;
  temperature?: number;
  model?: string;
}): Promise<string> {
  const provider = getActiveAiProvider();
  if (!provider) {
    throw new Error(`No AI provider configured. ${getAiSetupHint()}`);
  }

  if (provider === "gemini") {
    return geminiChat(options);
  }

  return openAiCompatibleChat(provider, options);
}

async function openAiCompatibleChat(
  provider: "groq" | "openai",
  options: {
    messages: ChatMessage[];
    jsonMode?: boolean;
    temperature?: number;
    model?: string;
  }
): Promise<string> {
  const OpenAI = (await import("openai")).default;

  const client =
    provider === "groq"
      ? new OpenAI({
          apiKey: process.env.GROQ_API_KEY,
          baseURL: "https://api.groq.com/openai/v1",
        })
      : new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const model =
    options.model ??
    (provider === "groq"
      ? (process.env.GROQ_CHAT_MODEL ??
        process.env.GROQ_MODEL ??
        "llama-3.1-8b-instant")
      : (process.env.OPENAI_MODEL ?? "gpt-4o-mini"));

  let lastError: Error | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages: options.messages,
        temperature: options.temperature ?? 0.1,
        ...(options.jsonMode && { response_format: { type: "json_object" } }),
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Empty response from AI provider");
      }
      return content;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown AI error";
      lastError = error instanceof Error ? error : new Error(message);

      if (message.includes("429") && attempt < 2) {
        const waitMs = 2000 * (attempt + 1);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      if (message.includes("429")) {
        throw new Error(
          "Rate limit reached on Groq free tier. Wait a minute and try again, or set GROQ_CHAT_MODEL to llama-3.1-8b-instant in Vercel."
        );
      }
      throw lastError;
    }
  }

  throw lastError ?? new Error("AI request failed");
}

async function geminiChat(options: {
  messages: ChatMessage[];
  jsonMode?: boolean;
  temperature?: number;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

  const systemParts = options.messages
    .filter((m) => m.role === "system")
    .map((m) => m.content);
  const conversation = options.messages.filter((m) => m.role !== "system");

  const contents = conversation.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: options.temperature ?? 0.1,
      ...(options.jsonMode && { responseMimeType: "application/json" }),
    },
  };

  if (systemParts.length > 0) {
    body.systemInstruction = { parts: [{ text: systemParts.join("\n\n") }] };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error: ${err.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Empty response from Gemini");
  }
  return text;
}
