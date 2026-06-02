"use client";

import { useEffect, useRef, useState } from "react";
import { TABS, TabId } from "@/lib/tabs";

interface ImageAttachment {
  /** base64 puro (sem prefixo) — enviado para a API */
  data: string;
  /** ex: image/png */
  mimeType: string;
  /** data URL completa, usada apenas para preview no front */
  preview: string;
  /** nome do arquivo, para mostrar */
  name: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: ImageAttachment[];
  fallbackUsed?: boolean;
}

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB por imagem

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("rotas");
  const [messagesByTab, setMessagesByTab] = useState<
    Record<TabId, ChatMessage[]>
  >({
    rotas: [],
    custo: [],
    cotacao: [],
    atendimento: [],
    clube: [],
  });
  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<
    ImageAttachment[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const messages = messagesByTab[activeTab];
  const tabConfig = TABS.find((t) => t.id === activeTab)!;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  function fileToAttachment(file: File): Promise<ImageAttachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        // dataUrl = "data:image/png;base64,XXXXX"
        const commaIdx = dataUrl.indexOf(",");
        const data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : "";
        resolve({
          data,
          mimeType: file.type,
          preview: dataUrl,
          name: file.name,
        });
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const newAttachments: ImageAttachment[] = [];
    for (const file of Array.from(fileList)) {
      if (!ALLOWED_MIME.includes(file.type)) {
        setError(
          `Formato não suportado: ${file.name}. Use PNG, JPG, WEBP ou GIF.`
        );
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(
          `${file.name} é maior que 8 MB. Reduza o tamanho da imagem antes de enviar.`
        );
        continue;
      }
      try {
        const att = await fileToAttachment(file);
        newAttachments.push(att);
      } catch (err) {
        console.error(err);
      }
    }

    if (newAttachments.length > 0) {
      setPendingAttachments((prev) => [...prev, ...newAttachments]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeAttachment(index: number) {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      const dt = new DataTransfer();
      files.forEach((f) => dt.items.add(f));
      handleFiles(dt.files);
    }
  }

  async function sendMessage() {
    const trimmed = input.trim();
    const hasAttachments = pendingAttachments.length > 0;
    if ((!trimmed && !hasAttachments) || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      role: "user",
      content: trimmed,
      attachments: hasAttachments ? pendingAttachments : undefined,
    };
    const newMessages = [...messages, userMsg];

    setMessagesByTab((prev) => ({ ...prev, [activeTab]: newMessages }));
    setInput("");
    setPendingAttachments([]);
    setLoading(true);

    try {
      // Para a API, mandamos só o necessário (data + mimeType)
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
        attachments: m.attachments?.map((a) => ({
          data: a.data,
          mimeType: a.mimeType,
        })),
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: activeTab,
          messages: apiMessages,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro na chamada da API.");
      }

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: data.reply || "(resposta vazia)",
        fallbackUsed: data.fallbackUsed,
      };

      setMessagesByTab((prev) => ({
        ...prev,
        [activeTab]: [...newMessages, assistantMsg],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido.");
      // remove a mensagem de usuário falha para o usuário poder reenviar
      setMessagesByTab((prev) => ({ ...prev, [activeTab]: messages }));
      setInput(trimmed);
      setPendingAttachments(userMsg.attachments || []);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function clearTab() {
    setMessagesByTab((prev) => ({ ...prev, [activeTab]: [] }));
    setPendingAttachments([]);
    setError(null);
  }

  const canSend =
    !loading && (input.trim().length > 0 || pendingAttachments.length > 0);

  return (
    <div className="flex flex-col h-screen max-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-lg">
              ✈️
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">MilesGO</h1>
              <p className="text-xs text-slate-500">
                Assistente do Time de Emissões
              </p>
            </div>
          </div>
          <button
            onClick={clearTab}
            className="text-xs text-slate-500 hover:text-slate-900 transition"
            title="Limpar conversa desta aba"
          >
            🗑️ Limpar
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-5xl mx-auto px-4 pb-3 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition border ${
                  isActive
                    ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="mr-1">{tab.emoji}</span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Tab description */}
      <div className="max-w-5xl mx-auto w-full px-4 pt-3">
        <p className="text-xs text-slate-500">
          <span className="font-medium text-slate-700">{tabConfig.label}:</span>{" "}
          {tabConfig.shortDescription}
        </p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto thin-scroll">
        <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-600">
              <p className="font-medium text-slate-900 mb-2">
                {tabConfig.emoji} {tabConfig.label}
              </p>
              <p>{tabConfig.shortDescription}</p>
              <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 whitespace-pre-line">
                <strong>Exemplo:</strong>
                {"\n"}
                {tabConfig.placeholder}
              </div>
              {activeTab === "cotacao" && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200 text-xs text-blue-800">
                  📎 <strong>Dica:</strong> nesta aba você pode anexar prints
                  do voo (📎 clipe abaixo, ou Ctrl+V) que o MilesGO lê a imagem
                  e gera a mensagem de cotação automaticamente.
                </div>
              )}
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm message-content ${
                  m.role === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                {m.attachments && m.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {m.attachments.map((att, idx) => (
                      <img
                        key={idx}
                        src={att.preview}
                        alt={att.name}
                        className="rounded-lg max-h-48 border border-white/20"
                      />
                    ))}
                  </div>
                )}
                {m.content && <div>{m.content}</div>}
                {m.role === "assistant" && m.fallbackUsed && (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                    ⚡ resposta gerada pelo modelo de fallback (Groq)
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
                <span className="inline-block w-2 h-2 rounded-full bg-slate-400 animate-pulse [animation-delay:150ms]" />
                <span className="inline-block w-2 h-2 rounded-full bg-slate-400 animate-pulse [animation-delay:300ms]" />
                <span className="ml-1">MilesGO pensando…</span>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <strong>Erro:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-3">
          {/* Preview de anexos pendentes */}
          {pendingAttachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {pendingAttachments.map((att, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-lg border border-slate-200 overflow-hidden bg-slate-50"
                >
                  <img
                    src={att.preview}
                    alt={att.name}
                    className="h-20 w-20 object-cover"
                  />
                  <button
                    onClick={() => removeAttachment(idx)}
                    className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 bg-slate-50 rounded-2xl border border-slate-200 px-3 py-2 focus-within:border-brand-500">
            {/* Botão de anexar */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="self-end p-2 text-slate-500 hover:text-brand-600 hover:bg-white rounded-lg transition disabled:opacity-50"
              title="Anexar imagem (PNG, JPG, WEBP, GIF — até 8 MB)"
              aria-label="Anexar imagem"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13"
                />
              </svg>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_MIME.join(",")}
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={tabConfig.placeholder}
              rows={2}
              className="flex-1 bg-transparent outline-none resize-none text-sm py-1 max-h-40"
              disabled={loading}
            />

            <button
              onClick={sendMessage}
              disabled={!canSend}
              className="self-end bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              Enviar
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Enter para enviar · Shift+Enter para quebrar linha · 📎 ou Ctrl+V
            para anexar imagem
          </p>
        </div>
      </div>
    </div>
  );
}
