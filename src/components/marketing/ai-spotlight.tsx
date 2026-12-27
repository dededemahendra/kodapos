import { Trans } from '@lingui/react/macro';
import { FeatureRow, Stage } from './layout';
import { AssistantAnswer } from './scene-insights';

export function AiSpotlight() {
  return (
    <div className="md:pt-[80px]">
      <FeatureRow
        id="ai"
        side="right"
        feature="ai"
        title={<Trans>Tanya apa saja tentang kafe Anda.</Trans>}
        body={
          <Trans>
            Jawabannya dari data penjualan dan stok Anda sendiri. Pakai kunci API dari penyedia
            pilihan Anda.
          </Trans>
        }
        stage={
          <Stage className="h-[460px] lg:h-[560px]">
            <AssistantAnswer />
          </Stage>
        }
      />
    </div>
  );
}
