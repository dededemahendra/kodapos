import { Trans } from '@lingui/react/macro';
import { FeatureRow, Stage } from './layout';
import { ProfitReport } from './scene-insights';
import { KitchenBoard } from './scene-operations';

export function Service() {
  return (
    <>
      <FeatureRow
        side="left"
        feature="pesanan"
        title={<Trans>Dapur tahu apa yang dibuat.</Trans>}
        body={
          <Trans>Pesanan yang sudah dibayar langsung muncul, lengkap dengan tambahannya.</Trans>
        }
        stage={
          <Stage className="h-[460px] lg:h-[560px]">
            <KitchenBoard />
          </Stage>
        }
      />
      <FeatureRow
        side="right"
        feature="laporan"
        title={<Trans>Anda tahu berapa untungnya.</Trans>}
        body={<Trans>Penjualan, HPP, dan pengeluaran dalam satu laporan.</Trans>}
        stage={
          <Stage className="h-[460px] lg:h-[560px]">
            <ProfitReport />
          </Stage>
        }
      />
    </>
  );
}
