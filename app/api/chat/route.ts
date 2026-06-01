import Anthropic from "@anthropic-ai/sdk";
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
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "ANTHROPIC_API_KEY não configurada. Adicione no arquivo .env.local ou nas variáveis de ambiente do deploy.",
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

    const client = new Anthropic({ apiKey });
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
    const system = buildSystemPrompt(body.tab);

    const response = await client.messages.create({
      model,
      max_tokens: 2048,
      system,
      messages: body.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((b) => b.text)
      .join("\n");

    return NextResponse.json({
      reply: text,
      usage: response.usage,
      model: response.model,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido na API.";
    console.error("[/api/chat] erro:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
