/**
 * Camada de providers de IA com fallback automático.
 *
 * Estratégia:
 * 1. Tenta o provider primário (Gemini — suporta imagens e tem 1.500 req/dia grátis no Flash 2.0).
 * 2. Se o Gemini falhar (rate limit, erro de quota, indisponibilidade), tenta o fallback (Groq Llama 3.3 70B — 1.000 req/dia grátis, ultra rápido).
 * 3. Se ambos falharem, devolve erro consolidado.
 *
 * O fallback Groq não suporta imagens — quando há anexo, só o Gemini é tentado.
 */

import { GoogleGenAI } from "@google/genai";

export interface ImageAttachment {
  data: string; // base64 puro
  mimeType: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: ImageAttachment[];
}

export interface ChatResponse {
  reply: string;
  model: string;
  provider: "gemini" | "groq";
  fallbackUsed?: boolean;
}

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// ============================================================
// GEMINI (provider primário)
// ============================================================

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  messages: ChatMessage[],
  modelName: string
): Promise<ChatResponse> {
  const ai = new GoogleGenAI({ apiKey });

  const contents = messages.map((m) => {
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (m.attachments && m.attachments.length > 0) {
      for (const att of m.attachments) {
        if (!ALLOWED_MIME.includes(att.mimeType)) continue;
        parts.push({
          inlineData: { mimeType: att.mimeType, data: att.data },
        });
      }
    }

    const text = m.content?.trim() || (m.role === "user" ? "(imagem)" : "");
    parts.push({ text });

    return {
      role: m.role === "assistant" ? "model" : "user",
      parts,
    };
  });

  const response = await ai.models.generateContent({
    model: modelName,
    contents,
    config: {
      systemInstruction: systemPrompt,
      maxOutputTokens: 2048,
      temperature: 0.4,
    },
  });

  return {
    reply: response.text || "(resposta vazia)",
    model: modelName,
    provider: "gemini",
  };
}

// ============================================================
// GROQ (fallback) - usa API compatível com OpenAI
// ============================================================

interface GroqChoice {
  message?: { content?: string };
}

interface GroqResponse {
  choices?: GroqChoice[];
  error?: { message?: string };
}

async function callGroq(
  apiKey: string,
  systemPrompt: string,
  messages: ChatMessage[],
  modelName: string
): Promise<ChatResponse> {
  // Groq não aceita imagens nesse modelo — converte tudo em texto.
  const groqMessages: Array<{ role: string; content: string }> = [
    { role: "system", content: systemPrompt },
  ];

  for (const m of messages) {
    let content = m.content?.trim() || "";
    if (m.attachments && m.attachments.length > 0) {
      content = `[O usuário enviou ${m.attachments.length} imagem(ns), mas este modelo não consegue processá-las. Peça gentilmente que o usuário descreva o que está na imagem em texto.]\n\n${content}`;
    }
    groqMessages.push({
      role: m.role === "assistant" ? "assistant" : "user",
      content: content || "(sem texto)",
    });
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages: groqMessages,
      max_tokens: 2048,
      temperature: 0.4,
    }),
  });

  const data = (await res.json()) as GroqResponse;

  if (!res.ok) {
    const msg = data?.error?.message || `Groq HTTP ${res.status}`;
    throw new Error(msg);
  }

  const reply = data.choices?.[0]?.message?.content || "(resposta vazia)";

  return {
    reply,
    model: modelName,
    provider: "groq",
  };
}

// ============================================================
// ORQUESTRADOR — tenta Gemini primeiro, cai pro Groq se falhar
// ============================================================

/**
 * Heurística: erros de quota/limite/indisponibilidade do Gemini que valem fallback.
 * Erros 4xx (ex.: chave inválida, request mal formado) NÃO devem cair pro Groq —
 * isso esconderia bugs reais.
 */
function shouldFallback(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("quota") ||
    msg.includes("rate") ||
    msg.includes("resource_exhausted") ||
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("500") ||
    msg.includes("internal")
  );
}

export async function generateReply(
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<ChatResponse> {
  const geminiKey = process.env.GOOGLE_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const groqKey = process.env.GROQ_API_KEY;
  const groqModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

  if (!geminiKey && !groqKey) {
    throw new Error(
      "Nenhuma chave de IA configurada. Defina GOOGLE_API_KEY (Gemini) e/ou GROQ_API_KEY (Groq) nas variáveis de ambiente."
    );
  }

  const hasImages = messages.some(
    (m) => m.attachments && m.attachments.length > 0
  );

  // 1) Tenta Gemini se tiver chave
  if (geminiKey) {
    try {
      return await callGemini(geminiKey, systemPrompt, messages, geminiModel);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn("[providers] Gemini falhou:", errMsg);

      // Se a request tem imagens, NÃO faz fallback (Groq não lê imagens).
      // Devolvemos o erro original do Gemini para o usuário entender.
      if (hasImages) {
        throw new Error(
          `Gemini falhou e o fallback Groq não suporta imagens. ${errMsg}`
        );
      }

      // Se não for erro de quota/disponibilidade, propaga (não esconde bug real).
      if (!shouldFallback(err)) throw err;

      // Sem chave de Groq configurada, propaga erro original do Gemini.
      if (!groqKey) throw err;

      // Tenta Groq como fallback
      try {
        const result = await callGroq(groqKey, systemPrompt, messages, groqModel);
        return { ...result, fallbackUsed: true };
      } catch (groqErr) {
        const groqMsg =
          groqErr instanceof Error ? groqErr.message : String(groqErr);
        throw new Error(
          `Gemini falhou (${errMsg}) e Groq também falhou (${groqMsg}).`
        );
      }
    }
  }

  // 2) Sem chave do Gemini, vai direto pro Groq (se tiver imagem, falhará)
  if (hasImages) {
    throw new Error(
      "Apenas o Groq está configurado, e o Groq não processa imagens. Configure GOOGLE_API_KEY para usar o Gemini com suporte a imagens."
    );
  }

  return await callGroq(groqKey!, systemPrompt, messages, groqModel);
}
