import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Check, Minus } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { useLocale } from '~/components/locale-provider';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion';
import type { FeaturePageContent, HeroScene, SceneId } from '~/content/marketing/types';
import { track } from '~/lib/analytics/track';
import { type Localized, localized } from '~/lib/localized';
import { cn } from '~/lib/utils';
import { CtaBand } from './cta-band';
import { HeroApp } from './hero-app';
import { CARD, FeatureRow, PanelGrid, pill, Section, SectionTitle, Stage } from './layout';
import { MarketingFooter } from './marketing-footer';
import { MarketingHeader } from './marketing-header';
import { MoreFeatures } from './more-features';
import { reveal, timing } from './motion';
import { LowStock, PurchaseOrder, RecipeCard, StockWindow } from './scene-catalog';
import {
  AssistantPanel,
  AssistantWindow,
  ForecastPanel,
  OutletSales,
  ProfitReport,
  ReportsWindow,
  ShoppingList,
} from './scene-insights';
import {
  GuestPhone,
  KitchenBoard,
  OrderQueue,
  ReservationList,
  TableFloor,
} from './scene-operations';
import {
  CustomersWindow,
  GiftCardPanel,
  LoyaltyPanel,
  PayrollPanel,
  PromoPanel,
  ScheduleWindow,
  TeamPanel,
} from './scene-people';
import { ReceiptScene, ShiftClose, SplitPay } from './scene-register';

const SCENES: Record<SceneId, ReactNode> = {
  // Only ever the app itself; see LIVE.
  register: null,
  split: <SplitPay />,
  receipt: <ReceiptScene />,
  shift: <ShiftClose />,
  stock: <StockWindow />,
  recipe: <RecipeCard />,
  purchase: <PurchaseOrder />,
  'low-stock': <LowStock />,
  reports: <ReportsWindow />,
  profit: <ProfitReport />,
  forecast: <ForecastPanel />,
  'outlet-sales': <OutletSales />,
  // A phone shows only the left of a window, where the questions are missing.
  assistant: (
    <>
      <div className="md:hidden">
        <AssistantPanel />
      </div>
      <div className="absolute inset-0 max-md:hidden">
        <AssistantWindow />
      </div>
    </>
  ),
  restock: <ShoppingList />,
  customers: <CustomersWindow />,
  loyalty: <LoyaltyPanel />,
  promo: <PromoPanel />,
  'gift-card': <GiftCardPanel />,
  schedule: <ScheduleWindow />,
  hours: <PayrollPanel />,
  outlets: <TeamPanel />,
  tables: <TableFloor />,
  'order-public': <GuestPhone />,
  'self-orders': <OrderQueue />,
  kitchen: <KitchenBoard />,
  reservations: <ReservationList />,
};

/** Each page opens on the screen of the app it is about, working. */
const LIVE: Record<HeroScene, string> = {
  register: '/sale',
  assistant: '/ai',
  tables: '/tables',
  stock: '/inventory',
  reports: '/reports',
  customers: '/customers',
  schedule: '/schedule',
};

/** Screens that fill their frame, and so need a margin around them. */
const FULL: SceneId[] = ['assistant', 'tables', 'stock', 'reports', 'customers', 'schedule'];

function Points({ items, icon }: { items: string[]; icon: 'yes' | 'no' }) {
  const Icon = icon === 'yes' ? Check : Minus;
  return (
    <ul className="space-y-[12px] text-[15px]/[24px]">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            'flex gap-[12px]',
            icon === 'yes' ? 'text-foreground' : 'text-muted-foreground'
          )}
        >
          <Icon
            aria-hidden="true"
            className="mt-[4px] size-[16px] shrink-0 text-muted-foreground"
            strokeWidth={1.75}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Renders a feature page from its content document, in the home page's style. */
export function FeaturePage({ content }: { content: FeaturePageContent }) {
  const { locale } = useLocale();
  const L = (value: Localized) => localized(value, locale);

  return (
    <div id="top" data-marketing className="min-h-screen">
      <MarketingHeader />
      <main>
        {content.sections.map((section) => {
          switch (section.kind) {
            case 'hero': {
              return (
                <section key="hero" className="overflow-clip md:pb-[32px]">
                  <div className="mx-auto max-w-[1440px] pt-[96px] md:px-[48px] md:pt-[128px]">
                    <div data-seen className="mk-list px-[23px] md:px-[12px]" style={timing(0, 90)}>
                      <h1 className="max-w-[320px] text-[24px]/[32px] font-semibold tracking-[-0.012em] text-balance md:max-w-[640px] md:text-[44px]/[44px] md:tracking-[-0.01em]">
                        {L(section.title)}
                      </h1>
                      <p className="mt-[16px] max-w-[520px] text-[15px]/[24px] text-muted-foreground md:mt-[24px] md:text-[18px]/[28px]">
                        {L(section.lede)}
                      </p>
                      <Link
                        to="/signup"
                        className={cn(pill('light', 'hero'), 'mt-[24px] md:mt-[32px]')}
                        onClick={() =>
                          track('marketing_cta_clicked', {
                            location: 'feature_page',
                            label: 'start_free',
                          })
                        }
                      >
                        <Trans>Mulai gratis</Trans>
                      </Link>
                    </div>
                  </div>
                  <HeroApp path={LIVE[section.scene]} locked alt={L(section.sceneAlt)} />
                </section>
              );
            }

            case 'flow':
              return (
                <div key="flow" className="pb-[40px] md:pb-[32px]">
                  <Section>
                    <SectionTitle>{L(section.heading)}</SectionTitle>
                    <ol
                      ref={reveal}
                      style={timing(0, 90)}
                      className="mk-list grid gap-[32px] px-[24px] md:grid-cols-2 md:px-[12px] lg:grid-cols-5 lg:gap-[24px]"
                    >
                      {section.steps.map((step, i) => (
                        <li key={step.title.id} className="border-t pt-[20px] text-[15px]/[24px]">
                          <span className="text-muted-foreground">{i + 1}</span>
                          <h3 className="mt-[12px] font-medium text-foreground">{L(step.title)}</h3>
                          <p className="mt-[4px] text-muted-foreground">{L(step.body)}</p>
                        </li>
                      ))}
                    </ol>
                  </Section>
                </div>
              );

            case 'capability':
              return (
                <FeatureRow
                  key={section.id}
                  id={section.id}
                  side={section.side}
                  title={L(section.heading)}
                  body={L(section.body)}
                  stage={
                    <Stage
                      alt={L(section.sceneAlt)}
                      inset={FULL.includes(section.scene)}
                      className="h-[520px] lg:h-[560px]"
                    >
                      {SCENES[section.scene]}
                    </Stage>
                  }
                >
                  <div className="mt-[24px]">
                    <Points icon="yes" items={section.bullets.map(L)} />
                  </div>
                </FeatureRow>
              );

            case 'truth':
              return (
                <Section key="truth">
                  <SectionTitle sub={L(section.lede)}>{L(section.heading)}</SectionTitle>
                  <PanelGrid columns="halves">
                    <div className={cn(CARD, 'p-[24px] md:p-[32px]')}>
                      <h3 className="mb-[20px] text-[15px]/[24px] font-medium">
                        <Trans>Yang sudah bisa</Trans>
                      </h3>
                      <Points icon="yes" items={section.does.map(L)} />
                    </div>
                    <div className={cn(CARD, 'p-[24px] md:p-[32px]')}>
                      <h3 className="mb-[20px] text-[15px]/[24px] font-medium">
                        <Trans>Yang belum</Trans>
                      </h3>
                      <Points icon="no" items={section.doesNot.map(L)} />
                    </div>
                  </PanelGrid>
                </Section>
              );

            case 'faq':
              return (
                <Section key="faq" id="fitur-faq" className="md:pb-0">
                  <div className="grid gap-[24px] lg:grid-cols-3 lg:gap-0">
                    <h2 className="px-[23px] text-[20px]/[28px] font-semibold tracking-[-0.005em] text-balance md:px-[12px] md:text-[32px]/[40px]">
                      {L(section.heading)}
                    </h2>
                    <Accordion
                      type="single"
                      collapsible
                      className="px-[24px] md:px-[32px] lg:col-span-2"
                    >
                      {section.items.map((item) => (
                        <AccordionItem key={item.q.id} value={item.q.id}>
                          <AccordionTrigger className="py-[18px] text-left text-[15px]/[24px] text-foreground hover:text-heading hover:no-underline">
                            {L(item.q)}
                          </AccordionTrigger>
                          <AccordionContent className="max-w-[640px] pb-[20px] text-[15px]/[24px] text-muted-foreground">
                            {L(item.a)}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                </Section>
              );

            case 'cta':
              return (
                <Fragment key="cta">
                  <MoreFeatures except={content.slug} />
                  <CtaBand heading={L(section.heading)} body={L(section.body)} />
                </Fragment>
              );

            default:
              return null;
          }
        })}
      </main>
      <MarketingFooter />
    </div>
  );
}
