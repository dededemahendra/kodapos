import { Trans, useLingui } from '@lingui/react/macro';
import { CalendarClock, CalendarDays, ChevronDown, QrCode, Settings2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { type ReactNode, useState } from 'react';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { pressClass } from '~/components/ui/press';
import { StatusBadge } from '~/components/ui/status-badge';
import { formatIDR } from '~/lib/money';
import { cn } from '~/lib/utils';
import { timing } from './motion';
import { RegisterBar } from './scene-register';
import { AppPanel, Centered, FULL_SCREEN, List, Popup, Still } from './scene-shell';

/** Tables, incoming orders, kitchen, reservations and the guest's phone. */

/** A register-side screen: full width under the shared bar, no sidebar. */
function Screen({
  bar,
  waiting,
  title,
  actions,
  className,
  children,
}: {
  /** Its path in the app. */
  bar: string;
  waiting?: number;
  title: ReactNode;
  actions?: ReactNode;
  /** Without it the screen fills its frame. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-app-scene
      className={
        !className
          ? FULL_SCREEN
          : cn('absolute overflow-hidden border bg-background text-sm', className)
      }
    >
      <RegisterBar path={bar} {...(waiting === undefined ? {} : { waiting })} />
      <div className="p-4">
        <div className="mb-4 flex items-start justify-between">
          <p className="text-base font-semibold">{title}</p>
          {actions}
        </div>
        {children}
      </div>
    </div>
  );
}

const CROP =
  'mk-screen top-[40px] left-[16px] w-[760px] rounded-[12px] md:right-[40px] md:left-[40px] md:w-auto';

const TABLES: { no: number; total?: number; items?: number; booked?: string }[] = [
  { no: 1, total: 74_000, items: 3 },
  { no: 2, total: 68_000, items: 2 },
  { no: 3 },
  { no: 4, total: 108_000, items: 4 },
  { no: 5, booked: '19.00 · 4' },
  { no: 6, total: 52_000, items: 2 },
  { no: 7 },
  { no: 8, total: 143_000, items: 6 },
  { no: 9 },
  { no: 10, booked: '19.30 · 2' },
  { no: 11, total: 76_000, items: 2 },
  { no: 12 },
  { no: 13, total: 95_000, items: 3 },
  { no: 14 },
  { no: 15, total: 61_000, items: 2 },
  { no: 16 },
];

export function TableFloor() {
  const [open, setOpen] = useState<number>();
  return (
    <>
      <Screen
        bar="/tables"
        title={<Trans>Meja</Trans>}
        actions={
          <Still variant="outline">
            <Settings2 />
            <Trans>Kelola meja</Trans>
          </Still>
        }
      >
        <div className="mk-list grid grid-cols-4 gap-3">
          {TABLES.map(({ no, total, items, booked }) => (
            <button
              type="button"
              key={no}
              onClick={() => setOpen(no)}
              className={cn(
                'relative flex h-[128px] cursor-pointer flex-col gap-1 rounded-lg border bg-card p-4 pr-9 text-left transition-colors hover:bg-accent',
                !total && 'border-dashed'
              )}
            >
              <span className="flex items-center gap-1.5 font-medium">
                {total ? <span>●</span> : null}
                <Trans>Meja {no}</Trans>
              </span>
              {booked ? (
                <Badge variant="secondary" className="w-fit font-normal whitespace-nowrap">
                  <Trans>Reservasi {booked}</Trans>
                </Badge>
              ) : null}
              {total ? <span className="tabular-nums">{formatIDR(total)}</span> : null}
              <span className="text-xs text-muted-foreground">
                {items ? <Trans>{items} item</Trans> : <Trans>kosong</Trans>}
              </span>
              <QrCode className="absolute top-3.5 right-3.5 size-4 text-foreground" />
            </button>
          ))}
        </div>
      </Screen>
      {open ? (
        <Centered>
          <Popup
            className="w-[320px]"
            title={<Trans>Meja {open}</Trans>}
            description={
              <Trans>Cetak dan tempel di meja. Tamu pindai untuk memesan sendiri.</Trans>
            }
            onClose={() => setOpen(undefined)}
          >
            <div className="mx-auto rounded-md bg-white p-2">
              <QRCodeSVG value={`https://kodapos.app/?meja=${open}`} size={200} marginSize={4} />
            </div>
          </Popup>
        </Centered>
      ) : null}
    </>
  );
}

type TicketLine = { qty: number; name: ReactNode; extra?: ReactNode };

function Ticket({
  place,
  note,
  lines,
  children,
}: {
  place: ReactNode;
  note: ReactNode;
  lines: TicketLine[];
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-2 rounded-[10px] p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold">{place}</span>
        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">{note}</span>
      </div>
      <ul className="flex flex-col gap-1 text-[13px]">
        {lines.map((line, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed drawing
          <li key={i}>
            <span className="text-muted-foreground tabular-nums">{line.qty}×</span> {line.name}
            {line.extra ? (
              <span className="ml-5 block text-xs text-muted-foreground">{line.extra}</span>
            ) : null}
          </li>
        ))}
      </ul>
      {children}
    </Card>
  );
}

/** Shown once a board has been worked through. */
function Emptied({ children, onReset }: { children: ReactNode; onReset: () => void }) {
  return (
    <div className="flex h-[180px] flex-col items-center justify-center gap-3 text-muted-foreground">
      {children}
      <Button size="sm" variant="outline" onClick={onReset}>
        <Trans>Ulangi</Trans>
      </Button>
    </div>
  );
}

type Stage = 'cooking' | 'ready' | 'done';
const FIRST_TICKETS: Record<string, Stage> = {
  t8: 'cooking',
  away: 'cooking',
  t4: 'cooking',
  t2: 'ready',
  t6: 'ready',
};

/** Tickets move from cooking to ready, then leave. */
export function KitchenBoard() {
  const [stages, setStages] = useState(FIRST_TICKETS);
  const touched = stages !== FIRST_TICKETS;
  const tickets: { id: string; place: ReactNode; note: string; lines: TicketLine[] }[] = [
    {
      id: 't8',
      place: <Trans>Meja {8}</Trans>,
      note: '14.26',
      lines: [
        { qty: 2, name: 'Nasi Goreng', extra: <Trans>Pedas</Trans> },
        { qty: 1, name: 'Mie Goreng' },
        { qty: 3, name: 'Lemon Tea' },
      ],
    },
    {
      id: 'away',
      place: <Trans>Bawa pulang</Trans>,
      note: '14.29',
      lines: [{ qty: 1, name: 'Matcha Latte', extra: <Trans>Susu oat</Trans> }],
    },
    {
      id: 't4',
      place: <Trans>Meja {4}</Trans>,
      note: '14.32',
      lines: [
        { qty: 2, name: 'Es Kopi Susu', extra: <Trans>Sedikit</Trans> },
        { qty: 1, name: 'Croissant' },
        { qty: 1, name: 'Cappuccino' },
      ],
    },
    {
      id: 't2',
      place: <Trans>Meja {2}</Trans>,
      note: '14.18',
      lines: [{ qty: 2, name: 'Matcha Latte' }],
    },
    {
      id: 't6',
      place: <Trans>Meja {6}</Trans>,
      note: '14.21',
      lines: [{ qty: 2, name: 'Americano' }],
    },
  ];
  const at = (stage: Stage) => tickets.filter((ticket) => stages[ticket.id] === stage);
  const board = (stage: 'cooking' | 'ready', dot: string, label: ReactNode, delay: number) => (
    <>
      <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={cn('size-1.5 rounded-full', dot)} />
        {label}
        <span className="tabular-nums opacity-70">{at(stage).length}</span>
      </p>
      <div
        className="mk-list mb-5 grid min-h-[92px] grid-cols-3 gap-3"
        style={touched ? timing(0, 0) : timing(delay, 180)}
      >
        {at(stage).map(({ id, place, note, lines }) => (
          <Ticket key={id} place={place} note={note} lines={lines}>
            <Button
              size="sm"
              variant={stage === 'ready' ? 'outline' : 'default'}
              className="mt-auto h-9 min-w-24 self-end"
              onClick={() =>
                setStages((was) => ({ ...was, [id]: stage === 'cooking' ? 'ready' : 'done' }))
              }
            >
              {stage === 'cooking' ? <Trans>Siap</Trans> : <Trans>Selesai</Trans>}
            </Button>
          </Ticket>
        ))}
      </div>
    </>
  );
  return (
    <Screen bar="/kitchen" title={<Trans>Dapur</Trans>} className={CROP}>
      {at('done').length === tickets.length ? (
        <Emptied onReset={() => setStages(FIRST_TICKETS)}>
          <Trans>Semua pesanan sudah selesai.</Trans>
        </Emptied>
      ) : (
        <>
          {board('cooking', 'bg-warning', <Trans>Dimasak</Trans>, 300)}
          {board('ready', 'bg-success', <Trans>Siap</Trans>, 1000)}
        </>
      )}
    </Screen>
  );
}

function Incoming({
  table,
  age,
  total,
  paid,
  lines,
  onAnswer,
}: {
  table: number;
  age: ReactNode;
  total: number;
  paid?: boolean;
  lines: TicketLine[];
  /** Accepted or turned down. */
  onAnswer: () => void;
}) {
  return (
    <Ticket place={<Trans>Meja {table}</Trans>} note={age} lines={lines}>
      {paid ? (
        <StatusBadge variant="success">
          <Trans>Lunas (QRIS)</Trans>
        </StatusBadge>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="text-[13px] font-semibold whitespace-nowrap tabular-nums">
          {formatIDR(total)}
        </span>
        <div className="flex gap-1">
          {paid ? null : (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 text-muted-foreground"
              onClick={onAnswer}
            >
              <Trans>Tolak</Trans>
            </Button>
          )}
          <Button size="sm" className="h-8" onClick={onAnswer}>
            <Trans context="self-order action">Terima</Trans>
          </Button>
        </div>
      </div>
    </Ticket>
  );
}

export function OrderQueue() {
  const [waiting, setWaiting] = useState([7, 3]);
  const answer = (table: number) => setWaiting((was) => was.filter((no) => no !== table));
  return (
    <Screen
      bar="/self-orders"
      waiting={waiting.length}
      title={<Trans>Pesanan Masuk</Trans>}
      className={CROP}
    >
      {waiting.length === 0 ? (
        <Emptied onReset={() => setWaiting([7, 3])}>
          <Trans>Belum ada pesanan masuk.</Trans>
        </Emptied>
      ) : null}
      <div
        className="mk-list grid grid-cols-[280px_280px] gap-3 empty:hidden md:grid-cols-2"
        style={timing(400, 600)}
      >
        {waiting.includes(7) ? (
          <Incoming
            onAnswer={() => answer(7)}
            table={7}
            age={<Trans>1 menit lalu</Trans>}
            total={68_000}
            paid
            lines={[{ qty: 2, name: 'Matcha Latte', extra: <Trans>Susu oat</Trans> }]}
          />
        ) : null}
        {waiting.includes(3) ? (
          <Incoming
            onAnswer={() => answer(3)}
            table={3}
            age={<Trans>3 menit lalu</Trans>}
            total={76_000}
            lines={[
              { qty: 2, name: 'Es Kopi Susu', extra: <Trans>Sedikit</Trans> },
              { qty: 1, name: 'Croissant' },
            ]}
          />
        ) : null}
      </div>
    </Screen>
  );
}

export function ReservationList() {
  // 0 booked, 1 seated, 2 left. A click moves a party on.
  const [steps, setSteps] = useState([2, 1, 1, 0, 0, 0]);
  const booked = (
    <StatusBadge variant="muted">
      <Trans context="reservation status">Dipesan</Trans>
    </StatusBadge>
  );
  const seated = (
    <StatusBadge variant="warn">
      <Trans>Duduk</Trans>
    </StatusBadge>
  );
  const done = (
    <StatusBadge variant="success">
      <Trans>Selesai</Trans>
    </StatusBadge>
  );
  const statuses = [booked, seated, done];
  const guests: [string, string, number, number][] = [
    ['17.00', 'Putri', 2, 6],
    ['18.00', 'Yoga', 4, 8],
    ['18.30', 'Rani', 3, 2],
    ['19.00', 'Bagas', 4, 5],
    ['19.30', 'Dimas', 2, 10],
    ['20.00', 'Ayu', 6, 12],
  ];
  return (
    <AppPanel
      width={820}
      title={<Trans>Reservasi</Trans>}
      actions={
        <Still>
          <CalendarClock />
          <Trans>Buat reservasi</Trans>
        </Still>
      }
    >
      <div className="mb-4 flex gap-2">
        <Still size="sm" variant="outline" className="compact:rounded-[8px]">
          <CalendarDays />
          Sab, 26 Des 2026
        </Still>
        <Still size="sm" variant="outline" className="compact:rounded-[8px]">
          <Trans>Semua</Trans>
          <ChevronDown />
        </Still>
      </div>
      <List
        menu
        plain={[1, 3, 4]}
        heads={[
          <Trans key="at">Waktu</Trans>,
          <Trans key="guest">Tamu</Trans>,
          <Trans key="size">Jumlah</Trans>,
          <Trans key="table">Meja</Trans>,
          <Trans key="status">Status</Trans>,
        ]}
        rows={guests.map(([at, name, size, table], row) => ({
          id: at,
          cells: [
            at,
            name,
            size,
            <Trans key="t">Meja {table}</Trans>,
            <button
              key="s"
              type="button"
              className="cursor-pointer"
              onClick={() => setSteps((was) => was.map((n, i) => (i === row ? (n + 1) % 3 : n)))}
            >
              {statuses[steps[row] ?? 0]}
            </button>,
          ],
        }))}
      />
    </AppPanel>
  );
}

function Dish({
  name,
  price,
  soldOut,
  onAdd,
}: {
  name: string;
  price: number;
  soldOut?: boolean;
  onAdd?: () => void;
}) {
  const { t } = useLingui();
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-card p-3',
        soldOut && 'opacity-60'
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-medium">
          {name}
          {soldOut ? (
            <StatusBadge variant="danger">
              <Trans>Habis</Trans>
            </StatusBadge>
          ) : null}
        </p>
        <p className="text-muted-foreground tabular-nums">{formatIDR(price)}</p>
      </div>
      <button
        type="button"
        aria-label={t`Tambah ke keranjang`}
        disabled={soldOut}
        onClick={onAdd}
        className={cn(
          'flex size-8 items-center justify-center rounded-full bg-selected text-lg font-medium text-selected-foreground',
          pressClass
        )}
      >
        +
      </button>
    </div>
  );
}

/** What a guest sees after scanning the code on the table. */
export function GuestPhone() {
  const [cart, setCart] = useState({ count: 2, total: 56_000 });
  const add = (price: number) =>
    setCart((was) => ({ count: was.count + 1, total: was.total + price }));
  return (
    <div
      data-app-scene
      className="absolute top-[40px] left-1/2 w-[320px] -translate-x-1/2 overflow-hidden rounded-[36px] border-[6px] border-secondary bg-background text-sm"
    >
      <div className="border-b px-4 pt-6 pb-4">
        <p className="text-lg font-semibold text-heading">Rona Sore</p>
        <p className="text-muted-foreground">
          <Trans>Meja {7}</Trans>
        </p>
      </div>
      <div className="space-y-2 p-4">
        <p className="font-semibold tracking-wide text-muted-foreground uppercase">
          <Trans>Kopi</Trans>
        </p>
        <Dish name="Es Kopi Susu" price={24_000} onAdd={() => add(24_000)} />
        <Dish name="Cappuccino" price={32_000} onAdd={() => add(32_000)} />
        <p className="pt-3 font-semibold tracking-wide text-muted-foreground uppercase">
          <Trans>Makanan</Trans>
        </p>
        <Dish name="Roti Bakar" price={22_000} soldOut />
      </div>
      <div className="mk-rise border-t p-3" style={timing(800)}>
        <Still size="lg" className="w-full justify-between">
          <Trans>Lihat keranjang ({cart.count})</Trans>
          <span className="tabular-nums">{formatIDR(cart.total)}</span>
        </Still>
      </div>
    </div>
  );
}
