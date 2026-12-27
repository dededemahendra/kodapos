import { Trans } from '@lingui/react/macro';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion';
import { Section } from './layout';

const QA = [
  {
    value: 'item-1',
    q: <Trans>Apakah perlu perangkat khusus?</Trans>,
    a: (
      <Trans>
        Tidak. kodapos berjalan di browser, jadi bisa dipakai di tablet, HP, atau laptop yang sudah
        Anda punya.
      </Trans>
    ),
  },
  {
    value: 'item-2',
    q: <Trans>Bagaimana cara pindah dari sistem lama?</Trans>,
    a: (
      <Trans>
        Anda cukup membuat menu dan stok awal. Tim kami siap membantu proses perpindahan lewat
        WhatsApp.
      </Trans>
    ),
  },
  {
    value: 'item-3',
    q: <Trans>Apakah mendukung QRIS?</Trans>,
    a: (
      <Trans>
        Ya. kodapos mendukung QRIS statis dan dinamis, plus tunai, split, dan kartu hadiah.
      </Trans>
    ),
  },
  {
    value: 'item-4',
    q: <Trans>Apakah data saya aman?</Trans>,
    a: <Trans>Data tersimpan aman di cloud dan hanya bisa diakses oleh akun kafe Anda.</Trans>,
  },
  {
    value: 'item-5',
    q: <Trans>Bisakah dipakai banyak kasir?</Trans>,
    a: <Trans>Bisa. Atur staf, peran, dan shift, lalu pantau aktivitas tiap kasir.</Trans>,
  },
];

export function Faq() {
  return (
    <Section id="faq" className="md:pb-0">
      <div className="grid gap-[24px] lg:grid-cols-3 lg:gap-0">
        <h2 className="px-[23px] text-[20px]/[28px] font-semibold tracking-[-0.005em] md:px-[12px] md:text-[32px]/[40px]">
          <Trans>Pertanyaan umum</Trans>
        </h2>
        <Accordion type="single" collapsible className="px-[24px] md:px-[32px] lg:col-span-2">
          {QA.map((item) => (
            <AccordionItem key={item.value} value={item.value}>
              <AccordionTrigger className="py-[18px] text-left text-[15px]/[24px] text-foreground hover:text-heading hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="max-w-[640px] pb-[20px] text-[15px]/[24px] text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}
