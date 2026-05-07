"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { sendChatMessage } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

export default function ChatPanel({ jobId }: { jobId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    // Boş asistan mesajı ekle, chunk'ları buraya yaz
    setMessages((prev) => [...prev, { role: "assistant", content: "", streaming: true }]);

    try {
      await sendChatMessage(
        jobId,
        text,
        (chunk) => {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last.role === "assistant") {
              updated[updated.length - 1] = { ...last, content: last.content + chunk };
            }
            return updated;
          });
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        },
        () => {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last.role === "assistant") {
              updated[updated.length - 1] = { ...last, streaming: false };
            }
            return updated;
          });
          setLoading(false);
        },
      );
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "Bir hata oluştu. Tekrar dene." },
      ]);
      setLoading(false);
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div
      className="rounded-xl flex flex-col"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        height: "520px",
      }}
    >
      {/* Başlık */}
      <div
        className="px-4 py-3 border-b flex items-center gap-2"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
          Araştırmayla Konuş
        </span>
        <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>
          3 raporu biliyor
        </span>
      </div>

      {/* Mesajlar */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Araştırma raporları hakkında soru sorabilirsin.
              </p>
              <div className="flex flex-col gap-2 text-left">
                {[
                  "Tarafsız Gözlemci'nin en önemli bulgusu neydi?",
                  "Hangi bias en baskın çıktı?",
                  "4 Kadran sentezini özetle.",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="text-left text-xs px-3 py-2 rounded-lg transition-all"
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--border)",
                      color: "var(--muted)",
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className="max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed"
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--bg)",
                color: msg.role === "user" ? "#fff" : "var(--text)",
                border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
              }}
            >
              {msg.role === "assistant" ? (
                <div className="prose">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                  {msg.streaming && (
                    <span
                      className="inline-block w-1.5 h-4 ml-0.5 animate-pulse rounded-sm align-middle"
                      style={{ background: "var(--accent)" }}
                    />
                  )}
                </div>
              ) : (
                <>
                  {msg.content}
                  {msg.streaming && (
                    <span
                      className="inline-block w-1.5 h-4 ml-0.5 animate-pulse rounded-sm align-middle"
                      style={{ background: "var(--accent)" }}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder="Araştırma hakkında bir şey sor... (Enter gönderir)"
            className="flex-1 rounded-lg px-3 py-2 text-sm resize-none outline-none"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            disabled={loading}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="px-4 rounded-lg text-sm font-medium transition-all disabled:opacity-40"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            {loading ? "..." : "→"}
          </button>
        </div>
      </div>
    </div>
  );
}
