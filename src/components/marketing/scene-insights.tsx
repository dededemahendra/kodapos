import { Trans, useLingui } from '@lingui/react/macro';
import { ArrowUp, CalendarDays, ChevronDown, MessageCircle } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { AiResponse } from '~/components/ai-response';
import { RenderDriver } from '~/components/forecast/render-driver';
import { ReportStats } from '~/components/reports/report-ui';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';
import { StatusBadge } from '~/components/ui/status-badge';
import { formatIDR } from '~/lib/money';
import { cn } from '~/lib/utils';
import { timing } from './motion';
import { AppPanel, AppWindow, Centered, List, ListBar, Still } from './scene-shell';

/** Reports, forecast, shopping list and the assistant. */

const DAILY = [
  42, 46, 40, 51, 62, 88, 80, 45, 48, 44, 55, 66, 93, 84, 47, 52, 49, 58, 70, 96, 88, 50, 54, 52,
  61, 74, 100, 91, 56, 49,
];

/** The last week is 11.250.000 over 225 orders, also 50.000 an order. */
type Period = 'month' | 'week';

function ReportBar({
  report,
  period,
  onPeriod,
}: {
  report: ReactNode;
  period: Period;
  onPeriod: (period: Period) => void;
}) {
  return (
    <div className="mb-4 flex justify-between gap-2">
      <div className="flex gap-2">
        <Still size="sm" variant="outline">
          {report}
          <ChevronDown />
        </Still>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onPeriod(period === 'month' ? 'week' : 'month')}
        >
          <CalendarDays />
          {period === 'month' ? <Trans>30 hari</Trans> : <Trans>7 hari</Trans>}
          <ChevronDown />
        </Button>
      </div>
      <div className="hidden gap-2 sm:flex">
        <Still size="sm" variant="outline">
          <Trans>Unduh CSV</Trans>
        </Still>
        <Still size="sm" variant="outline">
          <Trans>Unduh PDF</Trans>
        </Still>
      </div>
    </div>
  );
}

const LAST_WEEK = DAILY.slice(-7);

/** Bars that show their day's sales under the pointer, a finger or the arrow keys. */
function DailySales({ bars, revenue }: { bars: number[]; revenue: number }) {
  const { t } = useLingui();
  const [day, setDay] = useState<number>();
  const sum = bars.reduce((total, bar) => total + bar, 0);
  const sales = (i: number) =>
    formatIDR(Math.round((((bars[i] ?? 0) / sum) * revenue) / 1000) * 1000);
  const last = bars.length - 1;
  return (
    <div className="relative rounded-[10px] border bg-card p-4">
      <div className="mk-bars flex h-[260px] items-end gap-[6px]">
        {bars.map((height, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
            key={i}
            className={cn(
              'flex-1 rounded-[4px] bg-chart-1 transition-opacity',
              day !== undefined && day !== i && 'opacity-40'
            )}
            style={{ height: `${height}%`, '--n': i } as CSSProperties}
          />
        ))}
      </div>
      {day === undefined ? null : (
        <span
          className="pointer-events-none absolute top-3 -translate-x-1/2 rounded-[8px] border bg-popover px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-heading tabular-nums"
          style={{ left: `clamp(64px, ${((day + 0.5) / bars.length) * 100}%, calc(100% - 64px))` }}
        >
          {sales(day)}
        </span>
      )}
      <input
        type="range"
        min={0}
        max={last}
        value={day ?? last}
        aria-label={t`Penjualan`}
        aria-valuetext={sales(day ?? last)}
        className="absolute inset-0 size-full cursor-default opacity-0"
        onChange={(event) => setDay(Number(event.target.value))}
        onFocus={() => setDay((was) => was ?? last)}
        onBlur={() => setDay(undefined)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const at = Math.floor(((event.clientX - box.left - 16) / (box.width - 32)) * bars.length);
          setDay(Math.max(0, Math.min(last, at)));
        }}
        onPointerLeave={() => setDay(undefined)}
      />
    </div>
  );
}

/** 48.250.000 over 965 orders is 50.000 an order. */
export function ReportsWindow() {
  const [period, setPeriod] = useState<Period>('month');
  const month = period === 'month';
  const revenue = month ? 48_250_000 : 11_250_000;
  return (
    <AppWindow path="/settings/none" title={<Trans>Penjualan</Trans>}>
      <ReportBar report={<Trans>Penjualan</Trans>} period={period} onPeriod={setPeriod} />
      <div className="space-y-4">
        <ReportStats
          items={[
            { key: 'revenue', label: <Trans>Pendapatan</Trans>, value: formatIDR(revenue) },
            { key: 'orders', label: <Trans>Transaksi</Trans>, value: month ? 965 : 225 },
            { key: 'aov', label: <Trans>Rata-rata/transaksi</Trans>, value: 'Rp 50.000' },
          ]}
        />
        <DailySales key={period} bars={month ? DAILY : LAST_WEEK} revenue={revenue} />
      </div>
    </AppWindow>
  );
}

function Amount({
  value,
  tone = 'muted',
  children,
}: {
  value: string;
  tone?: 'plain' | 'muted' | 'sum' | 'total';
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4',
        tone === 'muted' && 'text-muted-foreground',
        tone === 'sum' && 'border-t pt-2 font-semibold',
        tone === 'total' && 'border-t pt-2 text-base font-semibold sm:text-lg'
      )}
    >
      <span className="flex items-center gap-2 whitespace-nowrap">{children}</span>
      <span className="whitespace-nowrap tabular-nums">{value}</span>
    </div>
  );
}

/**
 * 48.250.000 - 17.850.000 = 30.400.000, less 9.400.000 of expenses = 21.000.000.
 * The last week: 11.250.000 - 4.165.000 = 7.085.000, less 2.190.000 = 4.895.000.
 */
export function ProfitReport() {
  const [period, setPeriod] = useState<Period>('month');
  const of = (month: number, week: number) => formatIDR(period === 'month' ? month : week);
  return (
    <AppPanel fit width={640} title={<Trans>Laba/Rugi</Trans>}>
      <ReportBar report={<Trans>Laba/Rugi</Trans>} period={period} onPeriod={setPeriod} />
      <p className="mb-2 font-medium">
        <Trans>Ringkasan laba rugi</Trans>
      </p>
      <div
        className="mk-list space-y-2 rounded-[10px] border bg-card px-4 py-4 text-[13px]"
        style={timing(300, 110)}
      >
        <Amount tone="plain" value={of(48_250_000, 11_250_000)}>
          <Trans>Pendapatan</Trans>
        </Amount>
        <Amount value={`−${of(17_850_000, 4_165_000)}`}>
          <Trans>− HPP</Trans>
        </Amount>
        <Amount tone="sum" value={of(30_400_000, 7_085_000)}>
          <Trans>= Laba kotor</Trans>
          <Badge variant="secondary">63%</Badge>
        </Amount>
        <Amount value={`−${of(9_400_000, 2_190_000)}`}>
          <Trans>− Pengeluaran</Trans>
        </Amount>
        <Amount value="+Rp 0">
          <Trans>+ Pendapatan lain</Trans>
        </Amount>
        <Amount tone="total" value={of(21_000_000, 4_895_000)}>
          <Trans>= Laba bersih</Trans>
          <Badge variant="secondary">44%</Badge>
        </Amount>
      </div>
    </AppPanel>
  );
}

export function ForecastPanel() {
  const [range, setRange] = useState(0);
  const high = (
    <StatusBadge variant="success">
      <Trans>Tinggi</Trans>
    </StatusBadge>
  );
  const medium = (
    <StatusBadge variant="warn">
      <Trans>Sedang</Trans>
    </StatusBadge>
  );
  const items: [string, number, number, number, ReactNode][] = [
    ['Es Kopi Susu', 46, 268, 24, high],
    ['Cappuccino', 31, 189, 18, high],
    ['Croissant', 24, 150, 21, high],
    ['Nasi Goreng', 19, 118, 12, medium],
    ['Matcha Latte', 17, 104, 15, medium],
    ['Americano', 14, 88, 11, medium],
  ];
  return (
    <AppPanel width={760} title={<Trans>Prediksi</Trans>}>
      <ListBar
        search={<Trans>Cari item…</Trans>}
        filters={[{ label: <Trans>Besok</Trans> }, { label: <Trans>7 hari</Trans> }]}
        active={range}
        onPick={setRange}
      />
      <List
        plain={[2, 3]}
        heads={[
          <Trans key="item">Item</Trans>,
          <Trans key="qty">Perkiraan</Trans>,
          <Trans key="why">Alasan</Trans>,
          <Trans key="sure">Keyakinan</Trans>,
        ]}
        rows={items.map(([name, tomorrow, week, pct, level]) => ({
          id: name,
          cells: [
            name,
            <span key="q" className="font-semibold">
              ~{range === 0 ? tomorrow : week}
            </span>,
            <span key="w" className="text-xs text-muted-foreground">
              <RenderDriver driver={{ code: 'dow_busy', pct, dow: 6 }} />
            </span>,
            level,
          ],
        }))}
      />
    </AppPanel>
  );
}

function Buy({
  name,
  left,
  qty,
  unit,
}: {
  name: ReactNode;
  left: number;
  qty: number;
  unit: string;
}) {
  const { t } = useLingui();
  const [amount, setAmount] = useState(String(qty));
  return (
    <div className="flex items-center gap-3 border-b py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{name}</p>
        <p className="text-xs text-muted-foreground tabular-nums">
          <Trans>Stok kini</Trans> {left} {unit}
        </p>
      </div>
      <input
        className="h-8 w-20 rounded-[8px] border border-input bg-transparent px-[10px] text-right text-[12px] tabular-nums"
        inputMode="numeric"
        aria-label={t`Jumlah`}
        value={amount}
        onChange={(event) => setAmount(event.target.value.replace(/\D/g, '').slice(0, 6))}
      />
      <span className="w-10 text-xs text-muted-foreground">{unit}</span>
    </div>
  );
}

export function ShoppingList() {
  return (
    <Centered>
      <div
        data-app-scene
        data-app-panel
        className="w-[400px] max-w-full rounded-[12px] border bg-background p-4 text-[13px]"
      >
        <p className="mb-2 text-sm font-medium">
          <Trans>Daftar Belanja</Trans>
        </p>
        <div className="rounded-[10px] border bg-card px-4 py-1">
          <div className="mk-list" style={timing(300, 140)}>
            <Buy name={<Trans>Croissant beku</Trans>} left={6} qty={24} unit="piece" />
            <Buy name={<Trans>Gula aren</Trans>} left={2100} qty={1500} unit="ml" />
            <Buy name={<Trans>Susu segar</Trans>} left={1800} qty={12000} unit="ml" />
          </div>
          <div className="flex justify-end gap-2 py-3">
            <span className="flex h-[28px] flex-1 items-center justify-between rounded-[8px] border border-input px-[10px] text-[12px]">
              Pasar Segar
              <ChevronDown className="size-[14px] opacity-50" />
            </span>
            <Still>
              <Trans>Kirim ke WhatsApp</Trans>
            </Still>
          </div>
        </div>
      </div>
    </Centered>
  );
}

/** Two outlets that add up to the 48.250.000 in the sales report. */
export function OutletSales() {
  const outlets: [string, number, number, number][] = [
    ['Dago', 28_400_000, 568, 1204],
    ['Braga', 19_850_000, 397, 862],
  ];
  return (
    <AppPanel width={760} title={<Trans>Semua outlet</Trans>}>
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: <Trans>Pendapatan</Trans>, value: 'Rp 48.250.000' },
          { label: <Trans>Transaksi</Trans>, value: '965' },
          { label: <Trans>Rata-rata transaksi</Trans>, value: 'Rp 50.000' },
        ].map((tile) => (
          <div key={tile.value} className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">{tile.label}</p>
            <p className="mt-1 text-xl font-semibold">{tile.value}</p>
          </div>
        ))}
      </div>
      <List
        plain={[0, 1, 2, 3, 4]}
        heads={[
          'Outlet',
          <Trans key="r">Pendapatan</Trans>,
          <Trans key="o">Transaksi</Trans>,
          <Trans key="a">Rata-rata</Trans>,
          'Item',
        ]}
        rows={outlets.map(([name, revenue, orders, sold], i) => ({
          id: name,
          cells: [
            <span key="n" className="inline-flex items-center gap-2">
              {name}
              {i === 0 ? (
                <Badge variant="secondary">
                  <Trans>Teratas</Trans>
                </Badge>
              ) : null}
            </span>,
            formatIDR(revenue),
            orders,
            formatIDR(revenue / orders),
            sold,
          ],
        }))}
      />
    </AppPanel>
  );
}

function Asked({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 leading-relaxed text-secondary-foreground">
      {children}
    </p>
  );
}

function Answered({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary">
        <MessageCircle className="size-4" />
      </span>
      <div className="max-w-[80%] rounded-2xl bg-muted px-3.5 py-2 leading-relaxed">{children}</div>
    </div>
  );
}

function Composer() {
  return (
    <div className="relative mt-2 rounded-lg border bg-card py-4 pr-14 pl-4 text-[15px] text-muted-foreground">
      <Trans>Tanya tentang penjualan, stok, pelanggan…</Trans>
      <span className="absolute right-2.5 bottom-2.5 flex size-9 items-center justify-center rounded-full bg-secondary">
        <ArrowUp className="size-4" />
      </span>
    </div>
  );
}

type Question = 'sales' | 'best' | 'restock';
const QUESTIONS: Question[] = ['sales', 'best', 'restock'];
const THINKS = 900;

/** One question at a time; the others wait as suggestions, as in the app. */
function useAssistant(first: Question) {
  const [question, setQuestion] = useState(first);
  const [thinking, setThinking] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => setThinking(false), THINKS);
    return () => clearTimeout(timer);
  }, [thinking]);
  const ask = (next: Question) => {
    setQuestion(next);
    setTouched(true);
    setThinking(true);
  };
  return { question, thinking, touched, ask };
}

function Chat({ question, thinking, touched, ask }: ReturnType<typeof useAssistant>) {
  const { t } = useLingui();
  const asked: Record<Question, string> = {
    sales: t`Bagaimana penjualan 30 hari terakhir?`,
    best: t`Item apa yang paling laku?`,
    restock: t`Bahan apa yang perlu segera diisi ulang?`,
  };
  const answers: Record<Question, string[]> = {
    sales: [
      t`Penjualan 30 hari terakhir Rp 48.250.000.`,
      `- ${t`965 transaksi`}`,
      `- ${t`Rata-rata Rp 50.000 per transaksi`}`,
    ],
    best: [
      t`Es Kopi Susu paling laku minggu ini.`,
      `- ${t`Es Kopi Susu, 214 terjual`}`,
      `- ${t`Cappuccino, 131 terjual`}`,
    ],
    restock: [
      t`Dua bahan sudah di bawah batas.`,
      `- ${t`Susu segar, sisa 1.800 ml dari batas 5.000 ml`}`,
      `- ${t`Croissant beku, sisa 6 dari batas 12`}`,
    ],
  };
  return (
    <div className="mx-auto max-w-2xl">
      <div
        key={question}
        aria-live="polite"
        className="mk-list flex min-h-[164px] flex-col gap-4"
        style={touched ? timing(0, 0) : timing(400, 650)}
      >
        <Asked>{asked[question]}</Asked>
        <Answered>
          {thinking ? (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Spinner className="size-4" />
              <Trans>Menganalisis…</Trans>
            </span>
          ) : (
            <AiResponse text={answers[question].join('\n')} />
          )}
        </Answered>
      </div>
      <div className="flex flex-wrap gap-2 py-4">
        {QUESTIONS.filter((other) => other !== question).map((other) => (
          <button
            key={other}
            type="button"
            onClick={() => ask(other)}
            className="cursor-pointer rounded-full border px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {asked[other]}
          </button>
        ))}
      </div>
      <Composer />
    </div>
  );
}

export function AssistantWindow() {
  const chat = useAssistant('best');
  return (
    <AppWindow path="/ai" title={<Trans>Asisten AI</Trans>}>
      <Chat {...chat} />
    </AppWindow>
  );
}

export function AssistantPanel() {
  const chat = useAssistant('best');
  return (
    <AppPanel fit width={800} title={<Trans>Asisten AI</Trans>}>
      <Chat {...chat} />
    </AppPanel>
  );
}

/** A question, its answer, and the shopping list that a stock answer leads to. */
export function AssistantAnswer() {
  const chat = useAssistant('restock');
  return (
    <>
      <div
        data-app-scene
        className="mk-screen absolute overflow-hidden border bg-background p-4 text-sm md:p-8 xl:pr-[312px]"
      >
        <Chat {...chat} />
      </div>
      {chat.question === 'restock' && !chat.thinking ? (
        <div
          data-app-scene
          className="absolute top-[88px] right-[32px] hidden w-[248px] rounded-[12px] border bg-popover p-4 text-[13px] xl:block"
          style={timing(chat.touched ? 150 : 1700)}
        >
          <p className="mb-2 font-medium">
            <Trans>Daftar Belanja</Trans>
          </p>
          {[
            { name: <Trans>Susu segar</Trans>, amount: '12000 ml' },
            { name: <Trans>Croissant beku</Trans>, amount: '24 piece' },
          ].map((item) => (
            <p key={item.amount} className="flex justify-between border-t py-2">
              {item.name}
              <span className="text-muted-foreground tabular-nums">{item.amount}</span>
            </p>
          ))}
          <Still className="mt-2 w-full">
            <Trans>Kirim ke WhatsApp</Trans>
          </Still>
        </div>
      ) : null}
    </>
  );
}
