import { Trans } from '@lingui/react/macro';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '~/components/ui/badge';
import { StatusBadge } from '~/components/ui/status-badge';
import { formatIDR } from '~/lib/money';
import { AppPanel, List, ListBar, Still } from './scene-shell';

/** Customers, loyalty, promos, gift cards, schedule, pay and team. */

const active = (
  <StatusBadge variant="success">
    <Trans>Aktif</Trans>
  </StatusBadge>
);

export function LoyaltyPanel() {
  const rewards: [ReactNode, number, number][] = [
    [<Trans key="a">Potongan Rp 10.000</Trans>, 120, 10_000],
    [<Trans key="b">Potongan Rp 25.000</Trans>, 300, 25_000],
    [<Trans key="c">Potongan Rp 50.000</Trans>, 550, 50_000],
  ];
  return (
    <AppPanel width={640} title={<Trans>Loyalitas</Trans>}>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="rounded-[10px] border bg-card px-3 py-2.5">
          <p className="text-xs text-muted-foreground">
            <Trans>Anggota</Trans>
          </p>
          <p className="text-lg font-semibold tabular-nums">186</p>
        </div>
        <div className="rounded-[10px] border bg-card px-3 py-2.5">
          <p className="text-xs text-muted-foreground">
            <Trans>Poin beredar</Trans>
          </p>
          <p className="text-lg font-semibold tabular-nums">14.320</p>
        </div>
      </div>
      <div className="mb-2 flex items-end justify-between px-1">
        <p className="text-[13px] font-semibold">
          <Trans>Reward</Trans>
        </p>
        <Still variant="outline" size="sm">
          <Plus />
          <Trans>Tambah reward</Trans>
        </Still>
      </div>
      <List
        menu
        heads={[
          <Trans key="name">Nama</Trans>,
          <Trans key="points">Poin</Trans>,
          <Trans key="off">Diskon</Trans>,
        ]}
        rows={rewards.map(([name, points, off]) => ({
          id: String(points),
          cells: [name, <Trans key="p">{points} poin</Trans>, formatIDR(off)],
        }))}
      />
    </AppPanel>
  );
}

export function PromoPanel() {
  const percent = (
    <StatusBadge variant="success">
      <Trans>Persen</Trans>
    </StatusBadge>
  );
  const fixed = (
    <StatusBadge variant="muted">
      <Trans>Nominal</Trans>
    </StatusBadge>
  );
  const category = <Trans>Kategori</Trans>;
  const order = <Trans>Order</Trans>;
  const promos: [ReactNode, ReactNode, string, string, ReactNode][] = [
    [<Trans key="a">Diskon karyawan</Trans>, percent, '20%', 'STAF20', order],
    [<Trans key="b">Potongan makan siang</Trans>, fixed, 'Rp 5.000', 'SIANG', category],
    [<Trans key="c">Promo pagi</Trans>, percent, '10%', 'PAGI10', category],
  ];
  return (
    <AppPanel
      width={760}
      title={<Trans>Promo</Trans>}
      actions={
        <Still>
          <Plus />
          <Trans>Tambah Promo</Trans>
        </Still>
      }
    >
      <ListBar
        filters={[
          { label: <Trans>Aktif</Trans>, count: 3 },
          { label: <Trans>Arsip</Trans>, count: 1 },
        ]}
      />
      <List
        menu
        plain={[1, 3, 4]}
        heads={[
          <Trans key="name">Nama</Trans>,
          <Trans key="type">Tipe</Trans>,
          <Trans key="value">Nilai</Trans>,
          <Trans key="code">Kode</Trans>,
          <Trans key="status">Status</Trans>,
        ]}
        rows={promos.map(([name, type, value, code, scope]) => ({
          id: code,
          cells: [
            name,
            type,
            value,
            <span key="k" className="inline-flex items-center gap-2">
              {code}
              <Badge variant="secondary">{scope}</Badge>
            </span>,
            active,
          ],
        }))}
      />
    </AppPanel>
  );
}

export function GiftCardPanel() {
  const cards: [string, number][] = [
    ['RONA-0398', 75_000],
    ['RONA-0405', 100_000],
    ['RONA-0412', 150_000],
    ['RONA-0417', 200_000],
    ['RONA-0421', 50_000],
  ];
  return (
    <AppPanel
      width={640}
      title={<Trans>Kartu Hadiah</Trans>}
      actions={
        <Still>
          <Plus />
          <Trans>Terbitkan kartu</Trans>
        </Still>
      }
    >
      <ListBar
        filters={[
          { label: <Trans>Aktif</Trans>, count: 5 },
          { label: <Trans>Arsip</Trans>, count: 0 },
        ]}
      />
      <List
        menu
        plain={[2]}
        heads={[
          <Trans key="code">Kode kartu</Trans>,
          <Trans key="balance">Saldo</Trans>,
          <Trans key="status">Status</Trans>,
        ]}
        rows={cards.map(([code, balance]) => ({
          id: code,
          cells: [code, formatIDR(balance), active],
        }))}
      />
    </AppPanel>
  );
}

/** Every line is hours times rate; the four add up to 2.824.000. */
export function PayrollPanel() {
  const staff: [string, number, number][] = [
    ['Ayu', 24, 20_000],
    ['Bagas', 40, 22_000],
    ['Dimas', 32, 22_000],
    ['Sinta', 38, 20_000],
  ];
  return (
    <AppPanel fit width={620} title={<Trans>Jam Kerja</Trans>}>
      <List
        heads={[
          <Trans key="name">Nama</Trans>,
          <Trans key="hours">Jam</Trans>,
          <Trans key="rate">Tarif/jam</Trans>,
          <Trans key="pay">Bayar</Trans>,
        ]}
        rows={staff.map(([name, hours, rate]) => ({
          id: name,
          cells: [name, hours, formatIDR(rate), formatIDR(hours * rate)],
        }))}
      />
      <p className="mt-3 flex justify-between border-t px-4 pt-3 font-semibold">
        <Trans>Total</Trans>
        <span className="tabular-nums">Rp 2.824.000</span>
      </p>
    </AppPanel>
  );
}

export function TeamPanel() {
  const manager = (
    <Badge variant="secondary">
      <Trans>Manajer</Trans>
    </Badge>
  );
  const team: [string, ReactNode, ReactNode][] = [
    [
      'Rani',
      <Badge key="r">
        <Trans>Pemilik</Trans>
      </Badge>,
      <Trans key="o">Semua outlet</Trans>,
    ],
    ['Bagas', manager, 'Dago'],
    ['Dimas', manager, 'Braga'],
  ];
  return (
    <AppPanel
      width={620}
      title={<Trans>Tim</Trans>}
      actions={
        <Still>
          <Trans>Undang manajer</Trans>
        </Still>
      }
    >
      <p className="mb-2 font-semibold tracking-wide text-muted-foreground uppercase">
        <Trans>Anggota</Trans>
      </p>
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground uppercase">
              <th className="px-3 py-2">
                <Trans>Nama / Email</Trans>
              </th>
              <th className="w-32 px-3 py-2">
                <Trans>Peran</Trans>
              </th>
              <th className="px-3 py-2">Outlet</th>
            </tr>
          </thead>
          <tbody className="mk-list">
            {team.map(([name, role, outlets]) => (
              <tr key={name} className="border-b last:border-b-0">
                <td className="px-3 py-2">
                  <p className="font-medium">{name}</p>
                  <p className="text-xs text-muted-foreground">{name.toLowerCase()}@example.com</p>
                </td>
                <td className="px-3 py-2">{role}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{outlets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppPanel>
  );
}
