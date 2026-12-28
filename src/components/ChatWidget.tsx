"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asistente experto de CompostaYa.com. Pregúntame qué tamaño de compostadora elegir según tu hogar, cómo equilibrar Carbono y Nitrógeno, cuidados de lombrices californianas o qué modelo conviene en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Qué compostadora elegir para un piso de 3 personas?",
  "¿Cómo eliminar las mosquitas de la fruta del compost?",
  "¿Diferencia entre Lomi, Reencle y Bokashi?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("cya-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      let vid = localStorage.getItem("cya_visitor_id");
      if (!vid) {
        vid = `cya-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("cya_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este momento. Inténtalo de nuevo en unos segundos o usa nuestra Calculadora Interactiva de Compostadora.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto puedes calcular los litros ideales de tu compostadora en nuestra Calculadora Interactiva.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 flex h-[480px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-[#ece0d8] shadow-2xl"
          role="dialog"
          aria-label="Asistente Técnico de Compostaje"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-4 py-3 text-[#ece0d8]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14532d] text-sm text-white">
                🌱
              </span>
              <div>
                <p className="text-sm font-black leading-none">Asesor CompostaYa</p>
                <p className="mt-0.5 font-mono text-[10px] text-[#d6c5b8]">
                  En línea · Compost, Lombrices y Bokashi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-[#c8101a] cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f5ede7] p-4 text-xs sm:text-[13px]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "border border-[#d6c5b8] bg-white text-[#100d0c]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#d6c5b8] bg-white px-3.5 py-2 text-xs text-[#6a5b52]">
                  Analizando tu compostaje...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#d6c5b8] bg-[#ece0d8] px-3 py-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/20 bg-white px-2.5 py-1 text-left text-[11px] font-semibold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a] cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#d6c5b8] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda de compostaje..."
              className="flex-1 rounded-full border border-[#d6c5b8] bg-[#f5ede7] px-3.5 py-2 text-xs text-[#100d0c] placeholder:text-[#7a6b62] focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2 text-xs font-bold text-white hover:bg-[#a90c15] disabled:opacity-40 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-[#100d0c] px-5 py-3 text-sm font-bold text-[#ece0d8] shadow-xl hover:bg-[#c8101a] transition-colors cursor-pointer"
      >
        <span>🌱</span>
        <span>{open ? "Ocultar asesor" : "Asesor Compostaje IA"}</span>
      </button>
    </div>
  );
}
