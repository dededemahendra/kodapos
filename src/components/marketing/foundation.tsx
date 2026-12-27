import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { ChartNoAxesColumn, ChefHat, type LucideIcon, QrCode, ShoppingBag } from 'lucide-react';
import type { ReactNode } from 'react';
import { RoundArrow, Section, SectionTitle } from './layout';
import { reveal, timing } from './motion';
import { MenuKeys, RecipeStack, StockTree } from './scene-foundation';

function Step({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex h-[64px] items-center gap-[12px] rounded-[8px] px-[28px] text-[15px]/[24px] font-medium text-foreground inset-ring inset-ring-border">
      <Icon className="size-[20px] text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
      {children}
    </li>
  );
}

/** One of the three things the rest is built on: a drawing with its caption underneath. */
function Source({
  name,
  caption,
  scene,
  feature,
}: {
  name: ReactNode;
  caption: ReactNode;
  scene: ReactNode;
  feature: string;
}) {
  return (
    <div className="group relative h-[440px] min-w-0 overflow-clip bg-background">
      <div
        aria-hidden="true"
        data-scene
        ref={reveal}
        className="mk-rise pointer-events-none absolute inset-x-0 top-0 bottom-[112px] overflow-clip select-none"
      >
        {scene}
      </div>
      <p className="absolute right-[76px] bottom-[32px] left-[24px] text-[15px]/[24px] text-muted-foreground md:right-[84px] md:left-[32px] md:text-[18px]/[28px]">
        <Link
          to="/features/$slug"
          params={{ slug: feature }}
          className="font-medium text-foreground after:absolute after:-inset-[600px] after:z-10"
        >
          {name}
        </Link>{' '}
        {caption}
      </p>
      <RoundArrow className="right-[24px] bottom-[32px]" />
    </div>
  );
}

/** Lines tying the four steps to the data below. Drawn on the 1344px column. */
function Connectors() {
  const drops = [391.5, 743.5, 1095.5];
  return (
    <svg
      viewBox="0 0 1344 240"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full text-muted-foreground"
    >
      {/* Solid lines faded as one, so a join is no brighter than the rest. */}
      <g opacity="0.3">
        <g className="mk-draw" stroke="currentColor">
          {[304, 656, 1008].map((x) => (
            <path key={x} pathLength={1} d={`M${x} 33.5h26`} />
          ))}
          <path pathLength={1} d="M39.5 214V90" />
          <path pathLength={1} d="M39.5 168.5a16 16 0 0 1 16-16H1079.5a16 16 0 0 0 16-16V90" />
          {drops.slice(0, -1).map((x) => (
            <path key={x} pathLength={1} d={`M${x - 16} 152.5a16 16 0 0 0 16-16V90`} />
          ))}
        </g>
      </g>
      <g className="mk-draw mk-draw-ends" fill="currentColor" fillOpacity="0.7">
        {[336, 688, 1040].map((x) => (
          <path key={x} d={`M${x} 33.5l-6-3.5v7z`} />
        ))}
        {[39.5, ...drops].map((x) => (
          <path key={x} d={`M${x} 84l-3.5 6h7z`} />
        ))}
        <path d="M39.5 220l-3.5-6h7z" />
      </g>
    </svg>
  );
}

export function Foundation() {
  return (
    <Section id="features">
      <SectionTitle sub={<Trans>Menu, resep, dan stok selalu sejalan.</Trans>}>
        <Trans>Semua berangkat dari satu data.</Trans>
      </SectionTitle>

      <div id="how-it-works" ref={reveal} className="relative hidden pb-[13.1%] lg:block">
        <ol className="mk-list grid grid-cols-4 gap-[4.76%]" style={timing(0, 110)}>
          <Step icon={ShoppingBag}>
            <Trans>Pesanan</Trans>
          </Step>
          <Step icon={QrCode}>
            <Trans>Bayar</Trans>
          </Step>
          <Step icon={ChefHat}>
            <Trans>Masak</Trans>
          </Step>
          <Step icon={ChartNoAxesColumn}>
            <Trans>Laporan</Trans>
          </Step>
        </ol>
        <Connectors />
      </div>

      <div className="grid gap-px overflow-clip border-y bg-border bg-clip-padding md:rounded-[8px] md:border-x lg:grid-cols-3">
        <Source
          feature="register"
          scene={<MenuKeys />}
          name={<Trans>Menu.</Trans>}
          caption={<Trans>Harga, varian, dan foto tiap item, diatur dari satu tempat.</Trans>}
        />
        <Source
          feature="stock"
          scene={<RecipeStack />}
          name={<Trans>Resep.</Trans>}
          caption={<Trans>HPP dan margin dihitung dari bahan yang terpakai.</Trans>}
        />
        <Source
          feature="stock"
          scene={<StockTree />}
          name={<Trans>Stok.</Trans>}
          caption={<Trans>Berkurang sendiri setiap kali pesanan dibayar.</Trans>}
        />
      </div>
    </Section>
  );
}
