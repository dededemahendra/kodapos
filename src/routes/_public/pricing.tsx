import { msg } from '@lingui/core/macro';
import { Trans } from '@lingui/react/macro';
import { createFileRoute, Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useLocale } from '~/components/locale-provider';
import { CtaBand } from '~/components/marketing/cta-band';
import { Faq } from '~/components/marketing/faq';
import { Section, SectionTitle } from '~/components/marketing/layout';
import { PageShell } from '~/components/marketing/page-shell';
import { Pricing } from '~/components/marketing/pricing';
import { FEATURES } from '~/content/marketing/features';
import { localized } from '~/lib/localized';
import { seo } from '~/lib/seo';
import { headTitle, usePageTitle } from '~/lib/use-page-title';

const TITLE = msg`Harga`;

export const Route = createFileRoute('/_public/pricing')({
  head: () =>
    seo({
      title: headTitle(TITLE),
      description: 'kodapos gratis dengan semua fitur, tanpa kartu kredit.',
      path: '/pricing',
    }),
  component: PricingPage,
});

function Cost({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="px-[24px] md:px-[32px] lg:border-l lg:first:border-l-0">
      <h3 className="text-[15px]/[24px] font-medium">{title}</h3>
      <p className="mt-[4px] max-w-[336px] text-[15px]/[24px] text-muted-foreground">{children}</p>
    </div>
  );
}

function PricingPage() {
  usePageTitle(TITLE);
  const { locale } = useLocale();
  return (
    <PageShell
      title={<Trans>Satu harga: gratis</Trans>}
      lede={<Trans>Tidak ada paket untuk dibandingkan. Semua kafe mendapat semua fitur.</Trans>}
    >
      <Pricing lead />
      <Section className="md:pb-0">
        <SectionTitle>
          <Trans>Yang sudah termasuk</Trans>
        </SectionTitle>
        <ul className="border-t md:mx-[30px]">
          {FEATURES.map((page) => (
            <li
              key={page.slug}
              className="grid gap-x-[24px] border-b px-[24px] py-[20px] text-[15px]/[24px] md:grid-cols-[240px_1fr] md:px-0"
            >
              <Link
                to="/features/$slug"
                params={{ slug: page.slug }}
                className="w-fit font-medium text-foreground transition-colors duration-150 hover:text-heading"
              >
                {localized(page.navLabel, locale)}
              </Link>
              <span className="text-muted-foreground">
                {localized(page.seoDescription, locale)}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="md:pb-0">
        <SectionTitle
          sub={<Trans>Hanya kalau Anda memakainya, dan dibayar langsung ke penyedianya.</Trans>}
        >
          <Trans>Biaya dari pihak lain.</Trans>
        </SectionTitle>
        <div className="grid gap-[40px] lg:grid-cols-3 lg:gap-0">
          <Cost title={<Trans>QRIS dinamis</Trans>}>
            <Trans>
              Kalau Anda menghubungkan akun Xendit, biaya transaksinya mengikuti tarif Xendit.
            </Trans>
          </Cost>
          <Cost title={<Trans>Asisten AI</Trans>}>
            <Trans>
              Anda memakai kunci API sendiri, jadi pemakaiannya ditagih oleh penyedia AI itu.
            </Trans>
          </Cost>
          <Cost title={<Trans>Struk WhatsApp</Trans>}>
            <Trans>Dikirim lewat penyedia WhatsApp pilihan Anda, dengan tarif mereka.</Trans>
          </Cost>
        </div>
      </Section>
      <Faq />
      <CtaBand />
    </PageShell>
  );
}
