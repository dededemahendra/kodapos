import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ArrowRight, ChevronDown, TriangleAlert } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { PageShell } from '~/components/marketing/page-shell';
import type { LegalBlock, LegalDoc, LegalSection } from '~/content/legal/types';
import { cn } from '~/lib/utils';

const EMAIL = 'contact@kodapos.app';
const LINK =
  'text-heading underline decoration-muted-foreground/60 underline-offset-4 transition-colors duration-150 hover:decoration-heading';

/** The other legal document, linked wherever this one names it. */
export interface LegalSibling {
  title: string;
  to: '/privacy' | '/terms';
}

/** Plain text with the address and the other document's name made into links. */
function Prose({ text, sibling }: { text: string; sibling: LegalSibling }) {
  const parts = text.split(new RegExp(`(${EMAIL.replaceAll('.', '\\.')}|${sibling.title})`));
  return parts.map((part, i) => {
    const key = i; // Static text, so the place in it is a stable key.
    if (part === EMAIL) {
      return (
        <a key={key} href={`mailto:${EMAIL}`} className={LINK}>
          {part}
        </a>
      );
    }
    if (part === sibling.title) {
      return (
        <Link key={key} to={sibling.to} className={LINK}>
          {part}
        </Link>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

/** Items such as "Account data: name, email" have their name picked out. */
function Item({ text, sibling }: { text: string; sibling: LegalSibling }) {
  const [, name, rest] = text.match(/^([^:,.]{1,48}:)(\s.+)$/s) ?? [];
  if (!name || !rest) return <Prose text={text} sibling={sibling} />;
  return (
    <>
      <span className="font-medium text-heading">{name}</span>
      <Prose text={rest} sibling={sibling} />
    </>
  );
}

function Block({ block, sibling }: { block: LegalBlock; sibling: LegalSibling }) {
  if (block.type === 'list') {
    return (
      <ul className="list-disc space-y-[10px] pl-[20px] marker:text-muted-foreground">
        {block.items.map((item) => (
          <li key={item} className="pl-[4px]">
            <Item text={item} sibling={sibling} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p>
      <Prose text={block.text} sibling={sibling} />
    </p>
  );
}

/** The section being read: the first one in the upper part of the window. */
function useCurrentSection(sections: LegalSection[]) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        const first = sections.find((section) => inView.has(section.id));
        // Between two sections the last one stays marked.
        if (first) setCurrent(first.id);
      },
      { rootMargin: '-104px 0px -65% 0px' }
    );
    for (const { id } of sections) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [sections]);
  return current;
}

function Contents({
  sections,
  current,
}: {
  sections: LegalSection[];
  current: string | undefined;
}) {
  return (
    <ol className="text-[14px]/[20px]">
      {sections.map((section, i) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={section.id === current ? 'location' : undefined}
            className={cn(
              'flex gap-[12px] py-[6px] transition-colors duration-150 hover:text-heading',
              section.id === current ? 'text-heading' : 'text-muted-foreground'
            )}
          >
            <span className="w-[18px] shrink-0 tabular-nums">{i + 1}</span>
            {section.heading}
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * Shared layout for the Terms and Privacy pages: a visible "draft, pending legal
 * review" notice, then the numbered sections beside a list of contents that follows
 * the reader. On small windows the list folds away above the text. The route picks
 * the document for the locale.
 */
export function LegalPage({ doc, sibling }: { doc: LegalDoc; sibling: LegalSibling }) {
  const { t } = useLingui();
  const current = useCurrentSection(doc.sections);
  return (
    <PageShell
      title={doc.title}
      lede={
        <>
          <Trans>Terakhir diperbarui</Trans>: {doc.effectiveDate}
        </>
      }
    >
      <div className="mx-auto grid max-w-[1440px] gap-[32px] px-[23px] pb-[96px] md:px-[60px] md:pb-[128px] lg:grid-cols-3 lg:gap-0">
        <nav
          aria-label={t`Daftar isi`}
          className="sticky top-[104px] hidden max-h-[calc(100dvh-128px)] self-start overflow-y-auto pr-[32px] lg:block"
        >
          <p className="mb-[10px] text-[14px]/[20px] font-medium text-heading">
            <Trans>Daftar isi</Trans>
          </p>
          <Contents sections={doc.sections} current={current} />
        </nav>

        <div className="max-w-[720px] text-[15px]/[26px] text-foreground md:text-[16px]/[28px] lg:col-span-2">
          {/* Honesty notice: this is an unreviewed template */}
          <div className="flex items-start gap-[12px] rounded-[10px] bg-card p-[16px] text-[14px]/[22px] text-muted-foreground md:p-[20px]">
            <TriangleAlert
              className="mt-[3px] size-[16px] shrink-0 text-warning"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p>
              <Trans>
                Dokumen ini adalah draf template dan belum ditinjau oleh penasihat hukum. Lengkapi
                rincian dalam tanda kurung dan tinjau bersama pengacara sebelum peluncuran resmi.
              </Trans>
            </p>
          </div>

          <details className="group mt-[8px] rounded-[10px] bg-card lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-[10px] p-[16px] text-[15px]/[24px] font-medium text-heading md:px-[20px] [&::-webkit-details-marker]:hidden">
              <Trans>Daftar isi</Trans>
              <ChevronDown
                aria-hidden="true"
                className="size-[16px] text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </summary>
            <nav aria-label={t`Daftar isi`} className="px-[16px] pb-[12px] md:px-[20px]">
              <Contents sections={doc.sections} current={current} />
            </nav>
          </details>

          <p className="mt-[32px] md:mt-[40px]">
            <Prose text={doc.intro} sibling={sibling} />
          </p>

          {doc.sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              className="mt-[40px] scroll-mt-[112px] border-t border-input pt-[32px] md:mt-[48px] md:pt-[40px]"
            >
              <h2 className="mb-[12px] text-[18px]/[26px] font-semibold tracking-[-0.012em] text-balance md:mb-[16px] md:text-[20px]/[28px]">
                <span className="mr-[10px] text-muted-foreground tabular-nums">{i + 1}</span>
                {section.heading}
              </h2>
              <div className="space-y-[16px]">
                {section.body.map((block, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static legal content
                  <Block key={j} block={block} sibling={sibling} />
                ))}
              </div>
            </section>
          ))}

          <Link
            to={sibling.to}
            className="group mt-[48px] flex items-center justify-between rounded-[10px] bg-card p-[20px] font-medium text-heading md:mt-[64px] md:p-[24px]"
          >
            {sibling.title}
            <ArrowRight
              aria-hidden="true"
              className="size-[16px] text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-[2px] group-hover:text-heading motion-reduce:transition-none"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
