import { Trans } from '@lingui/react/macro';
import { Panel, PanelGrid, Section, SectionTitle } from './layout';
import { LowStock } from './scene-catalog';
import { ForecastPanel } from './scene-insights';

export function Automation() {
  return (
    <Section>
      <SectionTitle sub={<Trans>Stok dan permintaan besok, sudah dihitung.</Trans>}>
        <Trans>Siap sebelum toko buka.</Trans>
      </SectionTitle>
      <PanelGrid columns="halves">
        <Panel
          feature="stock"
          height="tall"
          scene={<LowStock all />}
          name={<Trans>Stok menipis.</Trans>}
          caption={<Trans>Email setiap pagi berisi bahan yang hampir habis.</Trans>}
        />
        <Panel
          feature="reports"
          height="tall"
          scene={<ForecastPanel />}
          name={<Trans>Prakiraan.</Trans>}
          caption={
            <Trans>
              Perkiraan penjualan dari pola hari, hari libur, dan cuaca. Aktif setelah 14 hari data.
            </Trans>
          }
        />
      </PanelGrid>
    </Section>
  );
}
