"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface ChatProductCard {
  id: string;
  asin: string | null;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean | null;
  isOutOfStock: boolean | null;
  urlES: string;
  urlUS: string;
  live: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatProductCard[];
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
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegionChange = (ev: Event) => {
      const next = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener("cya:region-change", onRegionChange);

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
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener("cya:region-change", onRegionChange);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(product: ChatProductCard, targetUrl: string) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: product.asin || product.id,
          article_title: product.title,
          category: "chat-amazon-card",
          target_url: targetUrl,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);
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
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: ChatProductCard[] = Array.isArray(
          data.recommended_products
        )
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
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
          className="mb-3 flex h-[540px] w-[370px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-[#ece0d8] shadow-2xl"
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
              <div key={i} className="space-y-2">
                <div
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                      m.role === "user"
                        ? "bg-[#100d0c] text-[#ece0d8]"
                        : "border border-[#d6c5b8] bg-white text-[#100d0c]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#6a5b52]">
                        {region === "ES"
                          ? "Recomendaciones en Amazon.es"
                          : "Recomendaciones en Amazon.com"}
                      </p>
                      {m.recommended_products.map((prod) => {
                        const isESLive = region === "ES" && Boolean(prod.live);
                        const href = region === "ES" ? prod.urlES : prod.urlUS;
                        const ctaText =
                          region === "ES"
                            ? isESLive && prod.priceDisplay
                              ? "Ver en Amazon.es"
                              : "Buscar en Amazon.es"
                            : "Ver en Amazon.com";

                        return (
                          <div
                            key={prod.id}
                            className="flex gap-2.5 rounded-2xl border border-[#d6c5b8] bg-white p-2.5 shadow-xs"
                          >
                            {prod.imageUrl && (
                              <a
                                href={href}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod, href)}
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#ece0d8] bg-white p-1"
                              >
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.title}
                                  loading="lazy"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold text-[#c8101a]">
                                  {prod.badge}
                                </span>
                                {isESLive && prod.inStock && !prod.isOutOfStock && (
                                  <span className="rounded-full bg-[#14532d]/12 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#14532d]">
                                    ✓ En stock
                                  </span>
                                )}
                                {isESLive && prod.isOutOfStock && (
                                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                    Sin stock
                                  </span>
                                )}
                              </div>

                              <p className="line-clamp-2 text-[11px] font-black leading-snug text-[#100d0c]">
                                {prod.title}
                              </p>

                              {isESLive && prod.priceDisplay && (
                                <div className="flex flex-wrap items-baseline gap-1.5">
                                  <span className="font-mono text-sm font-black text-[#100d0c]">
                                    {prod.priceDisplay}
                                  </span>
                                  {prod.listPriceDisplay &&
                                    prod.listPriceDisplay !== prod.priceDisplay && (
                                      <span className="font-mono text-[10px] text-[#6a5b52] line-through">
                                        {prod.listPriceDisplay}
                                      </span>
                                    )}
                                  {typeof prod.savingsPercentage === "number" &&
                                    prod.savingsPercentage > 0 && (
                                      <span className="rounded-full bg-[#14532d] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                        -{prod.savingsPercentage}%
                                      </span>
                                    )}
                                </div>
                              )}

                              <a
                                href={href}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod, href)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[10px] font-bold text-white hover:bg-[#a90c15] transition-colors"
                              >
                                <span>{ctaText}</span>
                                <span aria-hidden="true">→</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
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
