import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute, Link } from '@tanstack/react-router';
import { api } from 'convex/_generated/api';
import { useQuery } from 'convex/react';
import { MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AiResponse } from '~/components/ai-response';
import { Button } from '~/components/ui/button';
import { ChatInput } from '~/components/ui/chat-input';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Spinner } from '~/components/ui/spinner';
import { useAiStream } from '~/hooks/use-ai-stream';
import { cn } from '~/lib/utils';

export const Route = createFileRoute('/_pos/ai')({
  component: AiChatPage,
});

type ChatMsg = { role: 'user' | 'assistant'; content: string };

function AiChatPage() {
  const { t, i18n } = useLingui();
  // In chat the owner's own wording wins; this only breaks a tie.
  const locale = i18n.locale === 'en' ? 'en' : 'id';
  const settings = useQuery(api.settings.get);
  const cafe = useQuery(api.cafes.myCafe, {});
  const { text, streaming, send, stop } = useAiStream();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);

  const connected = settings?.integrations.some((i) => i.key === 'ai' && i.connected) ?? false;

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new turns
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, streaming]);

  async function submit(value: string) {
    const q = value.trim();
    // Single-flight via a ref (streaming state lags behind rapid clicks).
    if (!q || sendingRef.current) return;
    sendingRef.current = true;
    const next: ChatMsg[] = [...messages, { role: 'user', content: q }];
    setMessages(next);
    setInput('');
    const reply = await send({ kind: 'chat', locale, messages: next });
    if (reply) {
      setMessages([...next, { role: 'assistant', content: reply }]);
    } else {
      // Failed or stopped. `stopAndKeep` has already committed any partial answer,
      // so roll back only if the history still ends on our optimistic user turn —
      // two consecutive user turns are rejected upstream.
      setMessages((prev) => (prev[prev.length - 1]?.role === 'user' ? messages : prev));
    }
    sendingRef.current = false;
  }

  // `stop()` aborts, so `send` resolves null and the rollback in `submit` would
  // discard text the owner already read. Keep it instead.
  function stopAndKeep() {
    const partial = text;
    stop();
    if (partial.trim()) {
      setMessages((prev) =>
        prev[prev.length - 1]?.role === 'user'
          ? [...prev, { role: 'assistant', content: partial }]
          : prev
      );
      sendingRef.current = false;
    }
  }

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? t`Selamat pagi`
      : hour < 15
        ? t`Selamat siang`
        : hour < 18
          ? t`Selamat sore`
          : t`Selamat malam`;
  const suggestions = [
    t`Bagaimana penjualan 30 hari terakhir?`,
    t`Item apa yang paling laku?`,
    t`Bahan apa yang perlu segera diisi ulang?`,
  ];

  // --- Not connected: prompt to add a key -----------------------------------
  if (!connected) {
    return (
      <main className="flex h-[calc(100svh-44px)] md:h-full md:min-h-0 items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessageCircle />
            </EmptyMedia>
            <EmptyTitle>
              <Trans>Hubungkan asisten AI</Trans>
            </EmptyTitle>
            <EmptyDescription>
              <Trans>
                Tambahkan kunci API AI Anda (OpenAI atau Anthropic) untuk bertanya tentang data kafe
                Anda.
              </Trans>
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild size="sm">
              <Link to="/settings/integrations">
                <Trans>Buka Integrasi</Trans>
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    );
  }

  // --- Empty: centered greeting + composer ----------------------------------
  if (messages.length === 0) {
    return (
      <main className="flex h-[calc(100svh-44px)] md:h-full md:min-h-0 flex-col overflow-y-auto p-4">
        <div className="m-auto w-full max-w-2xl">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-secondary text-foreground">
              <MessageCircle className="size-6" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {greeting}
              {cafe?.name ? `, ${cafe.name}` : ''}
            </h1>
            <p className="mt-1.5 text-muted-foreground">
              <Trans>Tanya apa saja tentang data kafe Anda.</Trans>
            </p>
          </div>
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => void submit(input)}
            disabled={streaming}
            streaming={streaming}
            onStop={stopAndKeep}
            stopLabel={t`Hentikan`}
            placeholder={t`Tanya tentang penjualan, stok, pelanggan…`}
            sendLabel={t`Kirim`}
            autoFocus
          />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void submit(s)}
                className="rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Trans>AI bisa keliru. Periksa informasi penting.</Trans>
          </p>
        </div>
      </main>
    );
  }

  // --- Chat mode: history + pinned composer ---------------------------------
  return (
    <main className="flex h-[calc(100svh-44px)] md:h-full md:min-h-0 flex-col">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
          {messages.map((m, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: chat log is append-only
              key={i}
              className={cn('flex gap-3', m.role === 'user' && 'justify-end')}
            >
              {m.role === 'assistant' ? (
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                  <MessageCircle className="size-4" />
                </span>
              ) : null}
              <div
                className={cn(
                  'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                  m.role === 'user'
                    ? 'whitespace-pre-line bg-secondary text-secondary-foreground'
                    : 'bg-muted text-foreground'
                )}
              >
                {m.role === 'assistant' ? <AiResponse text={m.content} /> : m.content}
              </div>
            </div>
          ))}
          {streaming ? (
            <div className="flex gap-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                <MessageCircle className="size-4" />
              </span>
              <div className="max-w-[80%] rounded-2xl bg-muted px-3.5 py-2 text-sm leading-relaxed text-foreground">
                {text ? (
                  <AiResponse text={text} />
                ) : (
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Spinner className="size-4" />
                    <Trans>Menganalisis…</Trans>
                  </span>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-t p-4">
        <div className="mx-auto max-w-2xl">
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => void submit(input)}
            disabled={streaming}
            streaming={streaming}
            onStop={stopAndKeep}
            stopLabel={t`Hentikan`}
            placeholder={t`Tanya tentang penjualan, stok, pelanggan…`}
            sendLabel={t`Kirim`}
          />
        </div>
      </div>
    </main>
  );
}
