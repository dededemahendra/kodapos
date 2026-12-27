import type { ReactNode } from 'react';
import { StockPanel } from './scene-catalog';
import { AssistantPanel, ProfitReport } from './scene-insights';
import { OrderQueue } from './scene-operations';
import { LoyaltyPanel, TeamPanel } from './scene-people';
import { MenuTiles } from './scene-register';

const PICTURES: Record<string, ReactNode> = {
  register: <MenuTiles />,
  orders: <OrderQueue />,
  stock: <StockPanel />,
  reports: <ProfitReport />,
  customers: <LoyaltyPanel />,
  team: <TeamPanel />,
  ai: <AssistantPanel />,
};

/** The app screen beside the large menu, drawn small. */
export default function MenuPicture({ slug }: { slug: string }) {
  return (
    <div className="mk-swap absolute top-0 left-0 size-[160%] origin-top-left scale-[0.625]">
      {PICTURES[slug]}
    </div>
  );
}
