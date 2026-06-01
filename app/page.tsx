"use client";

import { useEffect, useRef, useState } from "react";
import { TABS, TabId } from "@/lib/prompts";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("rotas");
  const [messagesByTab, setMessagesByTab] = useState<
    Record<TabId, ChatMessage[]>
  >({
    rotas: [],
    custo: [],
    cotacao: [],
    atendimento: [],
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = messagesByTab[activeTab];
  const tabConfig = TABS.find((t) => t.id === activeTab)!;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const newMessages = [...messages, userMsg];

    setMessagesByTab((prev) => ({ ...prev, [activeTab]: newMessages }));
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tab: activeTab,
          messages: newMessages,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro na chamada da API.");
      }

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: data.reply || "(resposta vazia)",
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
    setError(null);
  }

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
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto thin-scroll"
      >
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
                {m.content}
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
          <div className="flex items-end gap-2 bg-slate-50 rounded-2xl border border-slate-200 px-3 py-2 focus-within:border-brand-500">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={tabConfig.placeholder}
              rows={2}
              className="flex-1 bg-transparent outline-none resize-none text-sm py-1 max-h-40"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="self-end bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              Enviar
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Enter para enviar · Shift+Enter para quebrar linha
          </p>
        </div>
      </div>
    </div>
  );
}
