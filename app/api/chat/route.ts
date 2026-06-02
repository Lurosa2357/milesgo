import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt, TabId } from "@/lib/prompts";
import { generateReply, ChatMessage } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatRequestBody {
  tab: TabId;
  messages: ChatMessage[];
}

const VALID_TABS: TabId[] = [
  "rotas",
  "custo",
  "cotacao",
  "atendimento",
  "clube",
];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;

    if (!body || !VALID_TABS.includes(body.tab)) {
      return NextResponse.json(
        {
          error:
            "Aba inválida. Use: rotas, custo, cotacao, atendimento ou clube.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: "messages deve ser um array não vazio." },
        { status: 400 }
      );
    }

    const systemPrompt = buildSystemPrompt(body.tab);
    const result = await generateReply(systemPrompt, body.messages);

    return NextResponse.json({
      reply: result.reply,
      model: result.model,
      provider: result.provider,
      fallbackUsed: result.fallbackUsed,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido na API.";
    console.error("[/api/chat] erro:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
