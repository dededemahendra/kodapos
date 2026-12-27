import { Trans } from '@lingui/react/macro';
import { type LucideIcon, MonitorSmartphone, QrCode, Store } from 'lucide-react';
import type { ReactNode } from 'react';
import { Section, SectionTitle } from './layout';
import { reveal, timing } from './motion';

function Point({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="px-[24px] md:px-[12px]">
      <span className="flex size-[36px] items-center justify-center rounded-[8px] bg-card text-foreground inset-ring inset-ring-border">
        <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      </span>
      <h3 className="mt-[16px] text-[15px]/[24px] font-medium text-foreground">{title}</h3>
      <p className="mt-[4px] max-w-[336px] text-[15px]/[24px] text-muted-foreground">{children}</p>
    </div>
  );
}

export function Platform() {
  return (
    <Section>
      <SectionTitle>
        <Trans>Dibuat untuk cara kerja kafe di Indonesia</Trans>
      </SectionTitle>
      <div
        ref={reveal}
        style={timing(0, 90)}
        className="mk-list grid gap-[40px] lg:grid-cols-3 lg:gap-[24px]"
      >
        <Point icon={QrCode} title={<Trans>QRIS</Trans>}>
          <Trans>
            Pakai QRIS toko yang sudah ada, atau hubungkan akun Xendit supaya pembayaran
            terkonfirmasi sendiri.
          </Trans>
        </Point>
        <Point icon={MonitorSmartphone} title={<Trans>Perangkat apa saja</Trans>}>
          <Trans>
            Berjalan di browser tablet, HP, atau laptop yang sudah Anda punya. Tidak perlu mesin
            kasir khusus.
          </Trans>
        </Point>
        <Point icon={Store} title={<Trans>Banyak outlet</Trans>}>
          <Trans>
            Kelola semua cabang dari satu akun, dan beri tiap manajer akses ke outletnya sendiri.
          </Trans>
        </Point>
      </div>
    </Section>
  );
}
