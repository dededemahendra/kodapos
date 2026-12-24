import { type ReactNode, useState } from 'react';
import { pillClass } from '~/components/ui/pill';
import { cn } from '~/lib/utils';

type Tab = { id: string; label: ReactNode; content: ReactNode };

/** The row of pill tabs at the top of a side panel. */
export function PanelTabs({ tabs }: { tabs: [Tab, ...Tab[]] }) {
  const [active, setActive] = useState(tabs[0].id);

  return (
    <>
      <div role="tablist" className="mb-4 flex gap-[6px]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            onClick={() => setActive(tab.id)}
            className={cn(
              pillClass,
              'flex-1 justify-center',
              tab.id === active
                ? 'border-panel-pill-border bg-panel-pill-active text-heading'
                : 'bg-panel-pill text-pill-foreground hover:text-heading'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} role="tabpanel" hidden={tab.id !== active}>
          {tab.content}
        </div>
      ))}
    </>
  );
}
