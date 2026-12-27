import { msg } from '@lingui/core/macro';
import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link } from '@tanstack/react-router';
import { CtaBand } from '~/components/marketing/cta-band';
import { Panel, PanelGrid, pill, Section } from '~/components/marketing/layout';
import { MarketingFooter } from '~/components/marketing/marketing-footer';
import { MarketingHeader } from '~/components/marketing/marketing-header';
import { StockPanel } from '~/components/marketing/scene-catalog';
import { AssistantPanel, ProfitReport } from '~/components/marketing/scene-insights';
import { GuestPhone } from '~/components/marketing/scene-operations';
import { GiftCardPanel, TeamPanel } from '~/components/marketing/scene-people';
import { SplitPay } from '~/components/marketing/scene-register';
import { seo } from '~/lib/seo';
import { headTitle, usePageTitle } from '~/lib/use-page-title';

const TITLE = msg`Semua fitur untuk kafe dan resto`;

export const Route = createFileRoute('/_public/features/')({
  head: () =>
    seo({
      title: headTitle(TITLE),
      description:
        'Kasir, pesanan, stok, laporan, pelanggan, dan tim. Lihat apa saja yang bisa kodapos lakukan untuk kafe dan resto Anda.',
      path: '/features',
    }),
  component: FiturIndex,
});

function FiturIndex() {
  usePageTitle(TITLE);
  return (
    <div id="top" data-marketing className="min-h-screen">
      <MarketingHeader />
      <main>
        <Section className="md:pt-[128px]">
          <h1 className="mb-[48px] max-w-[320px] px-[23px] text-[24px]/[32px] font-semibold tracking-[-0.012em] text-balance md:mb-[64px] md:max-w-[700px] md:px-[12px] md:text-[44px]/[44px] md:tracking-[-0.01em]">
            <Trans>Semua yang dibutuhkan kafe Anda</Trans>
          </h1>
          <PanelGrid columns="halves">
            <Panel
              height="medium"
              feature="orders"
              scene={<GuestPhone />}
              name={<Trans>Pesanan.</Trans>}
              caption={<Trans>Meja, pesan mandiri lewat QR, reservasi, dan layar dapur.</Trans>}
            />
            <Panel
              feature="register"
              height="medium"
              scene={<SplitPay />}
              name={<Trans>Pembayaran.</Trans>}
              caption={<Trans>Kasir cepat, QRIS, struk, printer, dan shift kas.</Trans>}
            />
            <Panel
              feature="stock"
              height="medium"
              scene={<StockPanel />}
              name={<Trans>Stok.</Trans>}
              caption={<Trans>Inventaris, resep dan HPP, limbah, pembelian, dan pemasok.</Trans>}
            />
            <Panel
              feature="reports"
              height="medium"
              scene={<ProfitReport />}
              name={<Trans>Laporan.</Trans>}
              caption={<Trans>Penjualan, margin, laba rugi, dan prakiraan.</Trans>}
            />
            <Panel
              feature="customers"
              height="medium"
              scene={<GiftCardPanel />}
              name={<Trans>Pelanggan.</Trans>}
              caption={<Trans>Pelanggan, poin dan hadiah, promo, dan kartu hadiah.</Trans>}
            />
            <Panel
              feature="team"
              height="medium"
              scene={<TeamPanel />}
              name={<Trans>Tim.</Trans>}
              caption={<Trans>Staf, peran, jam kerja, shift, dan banyak outlet.</Trans>}
            />
            <Panel
              feature="ai"
              height="medium"
              scene={<AssistantPanel />}
              name={<Trans>Asisten AI.</Trans>}
              caption={<Trans>Tanya soal penjualan, menu terlaris, atau belanja bahan.</Trans>}
            />
            <div className="flex h-[280px] flex-col items-start rounded-[10px] bg-card p-[24px] md:p-[32px] lg:h-auto">
              <h2 className="max-w-[420px] text-[20px]/[28px] font-semibold tracking-[-0.012em] text-balance md:text-[32px]/[40px]">
                <Trans>Semuanya gratis.</Trans>{' '}
                <span className="text-muted-foreground">
                  <Trans>Tidak ada fitur yang dikunci.</Trans>
                </span>
              </h2>
              <Link to="/pricing" className={`${pill('dark')} mt-auto`}>
                <Trans>Lihat harga</Trans>
              </Link>
            </div>
          </PanelGrid>
        </Section>
        <CtaBand />
      </main>
      <MarketingFooter />
    </div>
  );
}
