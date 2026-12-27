import { msg } from '@lingui/core/macro';
import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link } from '@tanstack/react-router';
import { CtaBand } from '~/components/marketing/cta-band';
import { PanelGrid, pill, Section } from '~/components/marketing/layout';
import { PageShell } from '~/components/marketing/page-shell';
import { seo } from '~/lib/seo';
import { headTitle, usePageTitle } from '~/lib/use-page-title';

const TITLE = msg`Kontak`;
const EMAIL = 'contact@kodapos.app';

export const Route = createFileRoute('/_public/contact')({
  head: () =>
    seo({
      title: headTitle(TITLE),
      description: 'Hubungi tim kodapos lewat email.',
      path: '/contact',
    }),
  component: ContactPage,
});

function ContactPage() {
  usePageTitle(TITLE);
  return (
    <PageShell
      title={<Trans>Ada yang ingin ditanyakan?</Trans>}
      lede={<Trans>Kirim email, dan ceritakan sedikit tentang kafe Anda.</Trans>}
    >
      <Section className="pt-0 md:py-0">
        <PanelGrid columns="halves">
          <div className="flex min-h-[260px] flex-col items-start rounded-[10px] bg-card p-[24px] md:min-h-[320px] md:p-[32px]">
            <h2 className="text-[20px]/[28px] font-semibold tracking-[-0.012em]">
              <Trans>Email</Trans>
            </h2>
            <p className="mt-[8px] max-w-[400px] text-[15px]/[24px] text-muted-foreground">
              <Trans>
                Untuk pertanyaan, bantuan pindah dari sistem lama, atau laporan masalah.
              </Trans>
            </p>
            <a href={`mailto:${EMAIL}`} className={`${pill('light')} mt-auto`}>
              {EMAIL}
            </a>
          </div>
          <div className="flex min-h-[260px] flex-col items-start rounded-[10px] bg-card p-[24px] md:min-h-[320px] md:p-[32px]">
            <h2 className="text-[20px]/[28px] font-semibold tracking-[-0.012em]">
              <Trans>Cari jawabannya dulu</Trans>
            </h2>
            <p className="mt-[8px] max-w-[400px] text-[15px]/[24px] text-muted-foreground">
              <Trans>
                Setiap halaman fitur menjelaskan apa yang bisa dan belum bisa dilakukan.
              </Trans>
            </p>
            <Link to="/features" className={`${pill('dark')} mt-auto`}>
              <Trans>Lihat fitur</Trans>
            </Link>
          </div>
        </PanelGrid>
      </Section>
      <CtaBand />
    </PageShell>
  );
}
