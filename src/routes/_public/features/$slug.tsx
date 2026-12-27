// biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON.stringify of static, app-controlled JSON-LD objects for SEO
import { createFileRoute, notFound } from '@tanstack/react-router';
import { useLocale } from '~/components/locale-provider';
import { FeaturePage } from '~/components/marketing/feature-page';
import { FEATURES, featureBySlug } from '~/content/marketing/features';
import type { FaqBlock } from '~/content/marketing/types';
import { type Localized, localized } from '~/lib/localized';
import { breadcrumbJsonLd, faqJsonLd, seo } from '~/lib/seo';
import { headLocale, usePageTitle } from '~/lib/use-page-title';

export const Route = createFileRoute('/_public/features/$slug')({
  beforeLoad: ({ params }) => {
    if (!featureBySlug(params.slug)) throw notFound();
  },
  // The title comes from the content module and resolves the same way the body
  // does, so the <title> and the <h1> are never in different languages.
  head: ({ params }) => {
    const page = featureBySlug(params.slug);
    if (!page) return {};
    return seo({
      title: localized(page.seoTitle, headLocale()),
      description: localized(page.seoDescription, headLocale()),
      path: `/features/${page.slug}`,
    });
  },
  component: FeatureRoute,
});

const FEATURES_LABEL: Localized = { id: 'Fitur', en: 'Features' };

function FeatureRoute() {
  const { slug } = Route.useParams();
  const { locale } = useLocale();
  // beforeLoad has already turned unknown slugs away.
  const page = featureBySlug(slug) ?? FEATURES[0]!;
  usePageTitle(localized(page.seoTitle, locale));

  // Built from the page's own questions, so it can never differ from the text.
  const faq = page.sections.find((section): section is FaqBlock => section.kind === 'faq');
  const faqLd = faqJsonLd(
    (faq?.items ?? []).map((item) => ({
      q: localized(item.q, locale),
      a: localized(item.a, locale),
    }))
  );
  const breadcrumbLd = breadcrumbJsonLd([
    { name: localized(FEATURES_LABEL, locale), path: '/features' },
    { name: localized(page.navLabel, locale), path: `/features/${page.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {faqLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      ) : null}
      <FeaturePage key={page.slug} content={page} />
    </>
  );
}
