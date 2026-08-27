'use client';

import { useEffect, useRef, useState } from 'react';

type Msg = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  'What tours do you have?',
  'Do you take M-Pesa?',
  'How does free cancellation work?',
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const next: Msg[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    setLoading(true);

    // placeholder assistant bubble to stream into
    setMessages((m) => [...m, { role: 'assistant', content: '' }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => '');
        throw new Error(detail || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: 'assistant', content: acc };
          return copy;
        });
      }

      if (!acc.trim()) {
        setMessages((m) => m.slice(0, -1));
        setError("Didn't get a reply — try again, or message us on WhatsApp.");
      }
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
      setError(
        e instanceof Error && e.message
          ? e.message
          : "Something went wrong — try again, or message us on WhatsApp."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open && (
        <div
          className="fixed bottom-40 right-5 z-50 w-[92vw] max-w-sm h-[70vh] max-h-[560px]
            bg-white border border-safari-sand/70 rounded-3xl shadow-elevated
            flex flex-col overflow-hidden animate-fade-in"
          role="dialog"
          aria-label="Chat with Blue Springs Tours"
        >
          <div className="flex items-center justify-between px-5 py-4 bg-safari-forest text-safari-ivory shrink-0">
            <div>
              <p className="font-display text-base leading-tight">Ask Blue Springs</p>
              <p className="text-xs text-safari-sand/80">Usually replies instantly</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-safari-cream/40">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-safari-olive">
                  Ask about tours, dates, pricing, or how booking works.
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="chip bg-white border-safari-sand text-safari-forest hover:border-safari-leaf/60 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-safari-forest text-safari-ivory rounded-2xl rounded-br-md'
                      : 'bg-white border border-safari-sand/70 text-safari-forest rounded-2xl rounded-bl-md'
                  }`}
                >
                  {m.content || (loading && i === messages.length - 1 ? '···' : '')}
                </div>
              </div>
            ))}

            {error && (
              <p className="text-xs text-safari-terracotta bg-safari-terracotta/10 border border-safari-terracotta/25 rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="shrink-0 flex items-center gap-2 p-3 border-t border-safari-sand/70 bg-white"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-full bg-safari-cream/60 border border-safari-sand text-sm text-safari-forest placeholder-safari-clay/60 focus:outline-none focus:border-safari-leaf focus:ring-2 focus:ring-safari-leaf/15 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="w-10 h-10 shrink-0 rounded-full bg-safari-forest text-safari-ivory flex items-center justify-center hover:bg-safari-moss disabled:opacity-40 disabled:hover:bg-safari-forest transition-colors"
            >
              →
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-safari-forest text-safari-ivory
          shadow-elevated flex items-center justify-center hover:bg-safari-moss
          transition-all duration-300 hover:scale-105 active:scale-95"
      >
        {open ? (
          <span className="text-xl">✕</span>
        ) : (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 12a8.5 8.5 0 01-8.5 8.5 8.4 8.4 0 01-3.8-.9L3 21l1.4-5.7A8.5 8.5 0 1121 12z"
            />
          </svg>
        )}
      </button>
    </>
  );
}
