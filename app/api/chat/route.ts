import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt, TabId } from "@/lib/prompts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  tab: TabId;
  messages: ChatMessage[];
}

const VALID_TABS: TabId[] = ["rotas", "custo", "cotacao", "atendimento"];

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GOOGLE_API_KEY não configurada. Adicione no arquivo .env.local ou nas variáveis de ambiente do deploy.",
        },
        { status: 500 }
      );
    }

    const body = (await req.json()) as ChatRequestBody;

    if (!body || !VALID_TABS.includes(body.tab)) {
      return NextResponse.json(
        { error: "Aba inválida. Use: rotas, custo, cotacao ou atendimento." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: "messages deve ser um array não vazio." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const systemPrompt = buildSystemPrompt(body.tab);

    // Mapeia mensagens para o formato do Gemini.
    // No Gemini, o papel do assistente se chama "model".
    const contents = body.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 2048,
        temperature: 0.4,
      },
    });

    const text = response.text || "(resposta vazia)";

    return NextResponse.json({
      reply: text,
      model,
      usage: response.usageMetadata,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido na API.";
    console.error("[/api/chat] erro:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
