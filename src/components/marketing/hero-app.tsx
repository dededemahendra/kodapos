import { LiveApp } from './live-app';
import type { SCREENS } from './live-screens';

/**
 * The app at the top of a page, in its window on the painted dusk. Scrolling
 * pins it under the header and grows it to the whole screen.
 */
export function HeroApp({ screen, alt }: { screen: keyof typeof SCREENS; alt?: string }) {
  return (
    <div
      {...(alt ? { role: 'group', 'aria-label': alt } : {})}
      className="mk-expand mx-auto mt-[40px] max-w-[1440px] px-[8px] md:mt-[64px] md:px-[48px]"
    >
      <div className="mk-dusk relative h-[600px] overflow-clip rounded-[12px] md:h-[800px]">
        <div
          data-hero-app
          className="absolute inset-x-[12px] top-[24px] bottom-0 overflow-clip rounded-t-[12px] border border-b-0 bg-background md:inset-x-[48px] md:top-[56px]"
        >
          {/* The app ends above the dark edge, so its lowest buttons stay in sight. */}
          <div className="mk-app-fit absolute inset-x-0 top-0 bottom-[64px]">
            <LiveApp key={screen} screen={screen} />
          </div>
        </div>
      </div>
    </div>
  );
}
