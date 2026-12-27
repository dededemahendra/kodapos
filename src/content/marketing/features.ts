import type { Localized } from '~/lib/localized';
import { PESANAN } from './pesanan';
import type { FeaturePageContent, FeatureSectionBlock, HeroScene } from './types';

/**
 * Copy for the feature pages. Every claim was read out of convex/ (the file is
 * named beside each page), and `truth` lists what the product does not do.
 */
const t = (id: string, en: string): Localized => ({ id, en });

const hero = (
  title: Localized,
  lede: Localized,
  scene: HeroScene,
  sceneAlt: Localized
): FeatureSectionBlock => ({ kind: 'hero', title, lede, scene, sceneAlt });

const START = t('Gratis, dengan semua fitur di dalamnya.', 'Free, with every feature included.');
const QUESTIONS = t('Pertanyaan umum', 'Common questions');
const LIMITS = t('Yang belum bisa dilakukan.', 'What it does not do yet.');
const LIMITS_SUB = t('Supaya Anda tahu sebelum mendaftar.', 'So you know before you sign up.');

/** convex/lib/sale.ts, shifts.ts, cashMovements.ts, refunds.ts, whatsapp.ts */
const KASIR: FeaturePageContent = {
  slug: 'kasir',
  seoTitle: t('Kasir dan pembayaran', 'Register and payments'),
  seoDescription: t(
    'Kasir di browser dengan tunai, QRIS, bagi bayar, struk, dan shift kas.',
    'A register in the browser with cash, QRIS, split payments, receipts, and cash shifts.'
  ),
  navLabel: t('Kasir', 'Register'),
  sections: [
    hero(
      t('Kasir yang cepat saat antrean panjang.', 'A register that keeps up with the line.'),
      t(
        'Ketuk itemnya, pilih cara bayar, selesai. Stok dan laporan ikut diperbarui.',
        'Tap the items, pick how to pay, done. Stock and reports update with it.'
      ),
      'register',
      t(
        'Layar kasir dengan menu yang bisa diketuk, pesanan beserta totalnya, dan tombol ke meja, pesanan masuk, dan dapur.',
        'The register, with menu items to tap, the order and its total, and buttons for tables, incoming orders, and the kitchen.'
      )
    ),
    {
      kind: 'capability',
      id: 'payments',
      heading: t('Tunai, QRIS, atau keduanya', 'Cash, QRIS, or both'),
      body: t(
        'Satu pesanan bisa dibayar dengan beberapa cara, dan totalnya selalu pas.',
        'One order can be paid several ways, and it always adds up.'
      ),
      bullets: [
        t('Kembalian tunai dihitung otomatis.', 'Change for cash is worked out for you.'),
        t(
          'Pakai QRIS toko yang sudah ada, atau hubungkan akun Xendit supaya pembayaran terkonfirmasi sendiri.',
          'Use the QRIS code your shop already has, or connect a Xendit account so payments confirm themselves.'
        ),
        t(
          'Bagi satu tagihan antara tunai, QRIS, dan kartu hadiah.',
          'Split one bill between cash, QRIS, and a gift card.'
        ),
      ],
      scene: 'split',
      sceneAlt: t(
        'Tagihan Rp 119.880 yang bisa dibagi antara tunai dan QRIS.',
        'A bill of Rp 119.880 that can be split between cash and QRIS.'
      ),
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'receipts',
      heading: t('Struk dan pengembalian dana', 'Receipts and refunds'),
      body: t(
        'Setiap transaksi tersimpan, jadi mudah dicari dan dikoreksi.',
        'Every sale is kept, so it is easy to find and correct.'
      ),
      bullets: [
        t(
          'Kirim struk lewat WhatsApp dengan penyedia pilihan Anda.',
          'Send receipts over WhatsApp through the provider you choose.'
        ),
        t(
          'Kembalikan seluruh pesanan atau sebagian itemnya saja.',
          'Refund a whole order, or only some of its items.'
        ),
        t(
          'Bahan dari item yang dikembalikan masuk lagi ke stok.',
          'Ingredients from refunded items go back into stock.'
        ),
      ],
      scene: 'receipt',
      sceneAlt: t(
        'Struk dengan tiga item, pajak, dan total Rp 119.880.',
        'A receipt with three items, tax, and a total of Rp 119.880.'
      ),
      side: 'left',
    },
    {
      kind: 'capability',
      id: 'shift',
      heading: t('Laci kas yang selalu cocok', 'A cash drawer that adds up'),
      body: t(
        'Hitung uang di laci saat tutup, dan selisihnya langsung terlihat.',
        'Count the drawer at closing and see the difference right away.'
      ),
      bullets: [
        t('Buka shift dengan mencatat modal awal.', 'Open a shift with a starting float.'),
        t(
          'Catat uang masuk dan keluar di tengah shift.',
          'Record cash going in or out during the shift.'
        ),
        t(
          'Jumlah yang seharusnya ada dihitung dari penjualan tunai.',
          'The expected amount is worked out from cash sales.'
        ),
      ],
      scene: 'shift',
      sceneAlt: t(
        'Layar tutup shift dengan uang yang seharusnya ada, uang yang dihitung, dan selisihnya.',
        'The close shift screen with the expected cash, the amount counted, and the difference.'
      ),
      side: 'right',
    },
    {
      kind: 'truth',
      heading: LIMITS,
      lede: LIMITS_SUB,
      does: [
        t('Menerima tunai, QRIS, dan kartu hadiah.', 'Takes cash, QRIS, and gift cards.'),
        t(
          'Mencatat penjualan yang sama hanya sekali, walau tombol ditekan dua kali.',
          'Records a sale once, even if the button is pressed twice.'
        ),
      ],
      doesNot: [
        t(
          'Kartu debit, kartu kredit, dan e-wallet belum bisa dicatat sebagai cara bayar sendiri.',
          'Debit cards, credit cards, and e-wallets cannot be recorded as their own payment method yet.'
        ),
        t('Kasir membutuhkan koneksi internet.', 'The register needs an internet connection.'),
      ],
    },
    {
      kind: 'cta',
      heading: t('Buka kasir hari ini.', 'Open your register today.'),
      body: START,
    },
  ],
};

/** convex/ingredients.ts, recipes.ts, purchaseOrders.ts, waste.ts, alerts.ts */
const STOK: FeaturePageContent = {
  slug: 'stok',
  seoTitle: t('Stok, resep, dan pembelian', 'Stock, recipes, and purchasing'),
  seoDescription: t(
    'Stok bahan yang berkurang dari setiap penjualan, resep dengan HPP, pembelian, dan peringatan stok menipis.',
    'Ingredient stock that follows every sale, recipes with cost, purchasing, and low stock alerts.'
  ),
  navLabel: t('Stok', 'Stock'),
  sections: [
    hero(
      t('Stok yang menghitung dirinya sendiri.', 'Stock that counts itself.'),
      t(
        'Setiap pesanan yang dibayar mengurangi bahan sesuai resepnya.',
        'Every paid order takes its ingredients out of stock, following the recipe.'
      ),
      'stock',
      t(
        'Layar stok dengan delapan bahan, sisa, batas isi ulang, dan dua yang ditandai rendah.',
        'The stock screen with eight ingredients, what is left, reorder levels, and two marked low.'
      )
    ),
    {
      kind: 'capability',
      id: 'recipes',
      heading: t('Tahu biaya setiap gelas', 'Know what every cup costs'),
      body: t(
        'Tulis resepnya sekali. Biaya dan marginnya dihitung dari harga beli terakhir.',
        'Write the recipe once. Cost and margin follow the latest purchase price.'
      ),
      bullets: [
        t(
          'Takaran dalam gram, mililiter, atau satuan.',
          'Measure in grams, millilitres, or pieces.'
        ),
        t(
          'Tambahkan perkiraan bahan terbuang pada tiap resep.',
          'Add expected wastage to each recipe.'
        ),
        t(
          'Mengubah resep tidak mengubah laporan penjualan lama.',
          'Changing a recipe does not change past sales.'
        ),
      ],
      scene: 'recipe',
      sceneAlt: t(
        'Resep Es Kopi Susu dengan takaran tiga bahannya, HPP Rp 8.900, dan margin 63%.',
        'The recipe for Es Kopi Susu with the amounts of its three ingredients, a cost of Rp 8.900, and a 63% margin.'
      ),
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'purchasing',
      heading: t('Dari pesan sampai diterima', 'From order to delivery'),
      body: t(
        'Pesan ke pemasok, lalu tandai yang sudah datang. Stok bertambah sesuai yang diterima.',
        'Order from a supplier, then mark what arrived. Stock goes up by what you received.'
      ),
      bullets: [
        t('Terima barang sebagian, sisanya menyusul.', 'Receive part now and the rest later.'),
        t(
          'Harga beli baru langsung dipakai untuk menghitung HPP.',
          'New purchase prices are used for cost right away.'
        ),
        t('Impor daftar bahan dari file CSV.', 'Import your ingredient list from a CSV file.'),
      ],
      scene: 'purchase',
      sceneAlt: t(
        'Pesanan beli dengan dua bahan yang sudah lengkap dan satu yang baru datang sebagian.',
        'A purchase order with two ingredients fully received and one partly delivered.'
      ),
      side: 'left',
    },
    {
      kind: 'capability',
      id: 'low-stock',
      heading: t('Diberi tahu sebelum habis', 'Told before you run out'),
      body: t(
        'Tentukan batas tiap bahan. Yang di bawah batas dikirim ke email Anda setiap pagi.',
        'Set a level for each ingredient. Anything below it goes to your email each morning.'
      ),
      bullets: [
        t('Email dikirim pukul 08.00 WIB.', 'The email goes out at 08.00 WIB.'),
        t(
          'Catat bahan yang rusak, basi, atau tumpah beserta alasannya.',
          'Record what was damaged, spoiled, or spilled, and why.'
        ),
        t(
          'Hitung stok fisik dan samakan angkanya sekaligus.',
          'Count your shelves and correct every number in one go.'
        ),
      ],
      scene: 'low-stock',
      sceneAlt: t(
        'Susu segar dan croissant beku yang sisanya di bawah batas.',
        'Fresh milk and frozen croissants, both below their reorder level.'
      ),
      side: 'right',
    },
    {
      kind: 'truth',
      heading: LIMITS,
      lede: LIMITS_SUB,
      does: [
        t(
          'Mengurangi stok hanya saat pesanan dibayar.',
          'Takes stock out only when an order is paid.'
        ),
        t('Menyimpan riwayat setiap perubahan stok.', 'Keeps a history of every stock change.'),
      ],
      doesNot: [
        t(
          'Belum ada tanggal kedaluwarsa atau nomor batch.',
          'No expiry dates or batch numbers yet.'
        ),
        t('Belum bisa memindahkan stok antar outlet.', 'No stock transfers between outlets yet.'),
        t(
          'HPP memakai harga beli terakhir, bukan rata-rata.',
          'Cost uses the latest purchase price, not an average.'
        ),
      ],
    },
    {
      kind: 'cta',
      heading: t('Mulai dari satu resep.', 'Start with one recipe.'),
      body: START,
    },
  ],
};

/** convex/reports.ts, accounting.ts, forecast.ts */
const LAPORAN: FeaturePageContent = {
  slug: 'laporan',
  seoTitle: t('Laporan dan prakiraan', 'Reports and forecast'),
  seoDescription: t(
    'Penjualan, margin, laba rugi, dan prakiraan permintaan untuk kafe dan resto.',
    'Sales, margin, profit and loss, and demand forecasts for cafes and restaurants.'
  ),
  navLabel: t('Laporan', 'Reports'),
  sections: [
    hero(
      t('Tahu hasil hari ini, hari ini juga.', 'Know how today went, today.'),
      t(
        'Angka diperbarui setiap kali ada pesanan. Tidak perlu menunggu akhir bulan.',
        'The numbers move with every order. No waiting for the end of the month.'
      ),
      'reports',
      t(
        'Penjualan 30 hari terakhir Rp 48.250.000, dengan grafik penjualan tiap hari.',
        'Sales of Rp 48.250.000 over the last 30 days, with a chart of each day.'
      )
    ),
    {
      kind: 'capability',
      id: 'profit',
      heading: t('Untung, bukan hanya omzet', 'Profit, not just sales'),
      body: t(
        'Penjualan dikurangi HPP dan pengeluaran, dalam satu laporan.',
        'Sales less cost of goods and expenses, in one report.'
      ),
      bullets: [
        t(
          'Lihat margin tiap item, bukan hanya jumlah terjual.',
          'See the margin on each item, not just how many sold.'
        ),
        t('Catat pengeluaran dan pendapatan lain.', 'Record expenses and other income.'),
        t(
          'Unduh buku besar dalam format CSV untuk akuntan Anda.',
          'Download the ledger as CSV for your accountant.'
        ),
      ],
      scene: 'profit',
      sceneAlt: t(
        'Laporan laba rugi dengan laba bersih Rp 21.000.000.',
        'A profit and loss report with a net profit of Rp 21.000.000.'
      ),
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'forecast',
      heading: t('Besok seramai apa', 'How busy tomorrow will be'),
      body: t(
        'Perkiraan penjualan tiap item untuk besok dan tujuh hari ke depan.',
        'Expected sales of each item for tomorrow and the next seven days.'
      ),
      bullets: [
        t(
          'Memperhitungkan pola hari, hari libur, dan cuaca.',
          'Takes weekday patterns, holidays, and weather into account.'
        ),
        t('Diperbarui setiap malam.', 'Updated every night.'),
        t(
          'Dilengkapi daftar bahan yang sebaiknya dibeli.',
          'Comes with a list of ingredients to buy.'
        ),
      ],
      scene: 'forecast',
      sceneAlt: t(
        'Perkiraan jumlah enam item untuk besok atau 7 hari ke depan, dengan alasannya.',
        'Expected quantity of six items for tomorrow or the next 7 days, with the reason.'
      ),
      side: 'left',
    },
    {
      kind: 'capability',
      id: 'outlets',
      heading: t('Semua outlet berdampingan', 'Every outlet side by side'),
      body: t(
        'Bandingkan cabang tanpa menggabungkan file sendiri.',
        'Compare branches without stitching files together.'
      ),
      bullets: [
        t(
          'Penjualan, jumlah pesanan, dan rata-rata per pesanan tiap outlet.',
          'Sales, order count, and average order for each outlet.'
        ),
        t(
          'Setiap orang hanya melihat outlet yang boleh dibukanya.',
          'People only see the outlets they have access to.'
        ),
      ],
      scene: 'outlet-sales',
      sceneAlt: t(
        'Penjualan dua outlet, Dago Rp 28.400.000 dan Braga Rp 19.850.000.',
        'Sales for two outlets, Dago at Rp 28.400.000 and Braga at Rp 19.850.000.'
      ),
      side: 'right',
    },
    {
      kind: 'truth',
      heading: LIMITS,
      lede: LIMITS_SUB,
      does: [
        t(
          'Mengurangi penjualan dengan pengembalian dana secara otomatis.',
          'Takes refunds out of sales automatically.'
        ),
        t('Melaporkan penjualan tiap kasir.', 'Reports sales for each cashier.'),
      ],
      doesNot: [
        t(
          'Prakiraan baru aktif setelah 14 hari data.',
          'The forecast only starts after 14 days of data.'
        ),
        t(
          'Belum terhubung langsung ke aplikasi akuntansi.',
          'No direct link to accounting software yet.'
        ),
      ],
    },
    {
      kind: 'cta',
      heading: t('Lihat angka kafe Anda.', 'See your own numbers.'),
      body: START,
    },
  ],
};

/** convex/ai.ts, forecast.ts, restock.ts */
const AI: FeaturePageContent = {
  slug: 'ai',
  seoTitle: t('Asisten AI untuk kafe', 'AI assistant for cafes'),
  seoDescription: t(
    'Tanya soal penjualan, menu terlaris, dan belanja bahan, dijawab dari data kafe Anda sendiri.',
    "Ask about sales, best sellers, and restocking, answered from your cafe's own data."
  ),
  navLabel: t('Asisten AI', 'AI assistant'),
  sections: [
    hero(
      t(
        'Tanya kafe Anda, seperti bertanya ke orang.',
        'Ask your cafe like you would ask a person.'
      ),
      t(
        'Asisten membaca data penjualan dan stok Anda, lalu menjawab dengan bahasa biasa.',
        'The assistant reads your sales and stock, then answers in plain words.'
      ),
      'assistant',
      t(
        'Asisten menjawab bahwa Es Kopi Susu adalah menu terlaris minggu ini dengan 214 terjual.',
        'The assistant answering that Es Kopi Susu is the best seller this week with 214 sold.'
      )
    ),
    {
      kind: 'capability',
      id: 'restock',
      heading: t('Belanja dengan alasan yang jelas', 'Shop with a clear reason'),
      body: t(
        'Daftar belanja dihitung dari prakiraan dan stok. Asisten menjelaskan alasannya.',
        'The shopping list comes from your forecast and stock. The assistant explains why.'
      ),
      bullets: [
        t('Jumlah yang disarankan untuk tiap bahan.', 'A suggested amount for each ingredient.'),
        t(
          'Penjelasan singkat, misalnya karena besok akhir pekan.',
          'A short reason, such as tomorrow being a weekend.'
        ),
      ],
      scene: 'restock',
      sceneAlt: t(
        'Daftar belanja berisi croissant beku, gula aren, dan susu segar, siap dikirim ke pemasok.',
        'A shopping list of frozen croissants, palm sugar, and fresh milk, ready to send to a supplier.'
      ),
      side: 'right',
    },
    {
      kind: 'truth',
      heading: t('Yang perlu Anda tahu.', 'What to know first.'),
      lede: LIMITS_SUB,
      does: [
        t(
          'Memakai kunci API Anda sendiri dari OpenAI, Anthropic, atau OpenRouter.',
          'Uses your own API key from OpenAI, Anthropic, or OpenRouter.'
        ),
        t(
          'Menghitung jumlah belanja dengan rumus tetap, bukan tebakan AI.',
          'Works out shopping amounts with a fixed formula, not an AI guess.'
        ),
      ],
      doesNot: [
        t(
          'Asisten tidak mengubah menu, harga, atau stok Anda.',
          'The assistant does not change your menu, prices, or stock.'
        ),
        t(
          'Biaya pemakaian AI dibayar langsung ke penyedianya.',
          'AI usage is billed to you directly by the provider.'
        ),
        t(
          'Jawaban AI bisa keliru, jadi periksa sebelum mengambil keputusan besar.',
          'AI answers can be wrong, so check before a big decision.'
        ),
      ],
    },
    {
      kind: 'faq',
      heading: QUESTIONS,
      items: [
        {
          q: t('Apakah saya wajib memakai asisten AI?', 'Do I have to use the AI assistant?'),
          a: t(
            'Tidak. Semua fitur lain berjalan tanpa kunci API.',
            'No. Everything else works without an API key.'
          ),
        },
        {
          q: t('Ke mana data saya dikirim?', 'Where does my data go?'),
          a: t(
            'Saat Anda bertanya, ringkasan data yang diperlukan dikirim ke penyedia AI yang Anda pilih.',
            'When you ask something, the summary it needs is sent to the AI provider you chose.'
          ),
        },
      ],
    },
    {
      kind: 'cta',
      heading: t('Tanyakan yang pertama.', 'Ask your first question.'),
      body: START,
    },
  ],
};

/** convex/customers.ts, loyalty.ts, loyaltyRewards.ts, promotions.ts, giftCards.ts */
const PELANGGAN: FeaturePageContent = {
  slug: 'pelanggan',
  seoTitle: t('Pelanggan dan loyalitas', 'Customers and loyalty'),
  seoDescription: t(
    'Poin, tingkatan anggota, promo, dan kartu hadiah untuk kafe dan resto.',
    'Points, member tiers, promos, and gift cards for cafes and restaurants.'
  ),
  navLabel: t('Pelanggan', 'Customers'),
  sections: [
    hero(
      t('Kenali yang sering datang.', 'Know who keeps coming back.'),
      t(
        'Kunjungan, belanja, dan poin tercatat setiap kali pelanggan dipilih di kasir.',
        'Visits, spending, and points are kept whenever a customer is picked at the register.'
      ),
      'customers',
      t(
        'Daftar tujuh pelanggan dengan poin, jumlah kunjungan, dan total belanjanya.',
        'A list of seven customers with their points, visits, and total spending.'
      )
    ),
    {
      kind: 'capability',
      id: 'points',
      heading: t('Poin yang terasa manfaatnya', 'Points worth collecting'),
      body: t(
        'Anda yang menentukan nilai poin dan hadiahnya.',
        'You decide what a point is worth and what it buys.'
      ),
      bullets: [
        t('Tukar poin langsung sebagai potongan harga.', 'Redeem points straight off the bill.'),
        t('Buat hadiah dengan jumlah poin tertentu.', 'Create rewards for a set number of points.'),
        t(
          'Tingkatan anggota berdasarkan total belanja, dengan poin lebih banyak.',
          'Member tiers based on spending, each earning more points.'
        ),
      ],
      scene: 'loyalty',
      sceneAlt: t(
        'Layar loyalitas dengan 186 anggota dan tiga reward beserta poinnya.',
        'The loyalty screen with 186 members and three rewards with their points.'
      ),
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'promos',
      heading: t('Promo untuk item yang tepat', 'Promos on the right items'),
      body: t(
        'Potongan persen atau rupiah, untuk seluruh pesanan atau sebagian menu.',
        'A percentage or a fixed amount, on the whole order or part of the menu.'
      ),
      bullets: [
        t('Batasi ke item atau kategori tertentu.', 'Limit it to certain items or categories.'),
        t('Beri kode promo kalau perlu.', 'Add a promo code if you want one.'),
      ],
      scene: 'promo',
      sceneAlt: t(
        'Daftar tiga promo dengan tipe, nilai potongan, dan kodenya.',
        'A list of three promos with their type, discount, and code.'
      ),
      side: 'left',
    },
    {
      kind: 'capability',
      id: 'gift-cards',
      heading: t('Kartu hadiah dengan saldo', 'Gift cards with a balance'),
      body: t(
        'Terbitkan dengan kode, isi ulang, dan pakai sebagai cara bayar.',
        'Issue one with a code, top it up, and use it to pay.'
      ),
      bullets: [
        t(
          'Pakai sebagian saldo, sisanya untuk kunjungan berikutnya.',
          'Spend part of the balance and keep the rest for next time.'
        ),
        t('Setiap pengisian dan pemakaian tercatat.', 'Every top-up and payment is recorded.'),
      ],
      scene: 'gift-card',
      sceneAlt: t(
        'Daftar lima kartu hadiah dengan kode dan saldonya.',
        'A list of five gift cards with their codes and balances.'
      ),
      side: 'right',
    },
    {
      kind: 'truth',
      heading: LIMITS,
      lede: LIMITS_SUB,
      does: [
        t(
          'Menyimpan pelanggan dengan nomor telepon yang tidak bisa ganda.',
          'Keeps each customer under one phone number, with no duplicates.'
        ),
        t('Memungkinkan Anda menyesuaikan poin secara manual.', 'Lets you adjust points by hand.'),
      ],
      doesNot: [
        t(
          'Promo belum bisa dijadwalkan untuk jam atau tanggal tertentu.',
          'Promos cannot be scheduled for certain hours or dates yet.'
        ),
        t(
          'Pesanan mandiri lewat QR belum mendapat poin.',
          'QR self-orders do not earn points yet.'
        ),
        t(
          'Belum ada pesan promosi otomatis ke pelanggan.',
          'No automatic marketing messages to customers yet.'
        ),
      ],
    },
    {
      kind: 'cta',
      heading: t('Beri alasan untuk kembali.', 'Give them a reason to return.'),
      body: START,
    },
  ],
};

/** convex/staff.ts, timeClock.ts, schedule.ts, invites.ts, reports.businessOverview */
const TIM: FeaturePageContent = {
  slug: 'tim',
  seoTitle: t('Tim dan outlet', 'Team and outlets'),
  seoDescription: t(
    'PIN staf, jadwal, jam kerja, perkiraan gaji, dan banyak outlet dalam satu akun.',
    'Staff PINs, schedules, hours, pay estimates, and multiple outlets in one account.'
  ),
  navLabel: t('Tim', 'Team'),
  sections: [
    hero(
      t('Satu tim, satu atau banyak outlet.', 'One team, one outlet or many.'),
      t(
        'Jadwal, jam kerja, dan akses setiap orang ada di tempat yang sama.',
        "Everyone's schedule, hours, and access live in the same place."
      ),
      'schedule',
      t(
        'Jadwal kerja per hari dengan nama staf, jam mulai, dan jam selesai.',
        'A work schedule by day with staff names, start times, and end times.'
      )
    ),
    {
      kind: 'capability',
      id: 'hours',
      heading: t('Jam kerja jadi perkiraan gaji', 'Hours become a pay estimate'),
      body: t(
        'Staf mencatat masuk dan pulang. Anda melihat jam dan upahnya.',
        'Staff clock in and out. You see the hours and what they earned.'
      ),
      bullets: [
        t('Tarif per jam untuk tiap orang.', 'An hourly rate for each person.'),
        t('Pilih rentang tanggal mana saja.', 'Pick any date range.'),
        t('Hanya pemilik yang bisa melihat laporan ini.', 'Only the owner can see this report.'),
      ],
      scene: 'hours',
      sceneAlt: t(
        'Jam kerja, tarif, dan bayaran empat staf dengan total Rp 2.824.000.',
        'Hours, rates, and pay for four staff, Rp 2.824.000 in total.'
      ),
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'access',
      heading: t('Setiap manajer di outletnya', 'Each manager in their own outlet'),
      body: t(
        'Undang manajer lewat email dan pilih outlet yang boleh dibuka.',
        'Invite managers by email and choose which outlets they can open.'
      ),
      bullets: [
        t(
          'Setiap staf punya PIN 4 digit sendiri.',
          'Every member of staff has their own 4 digit PIN.'
        ),
        t(
          'Penjualan tercatat atas nama kasir yang melayani.',
          'Sales are recorded under the cashier who rang them up.'
        ),
        t('Cabut akses kapan saja.', 'Take access away at any time.'),
      ],
      scene: 'outlets',
      sceneAlt: t(
        'Daftar tim dengan pemilik untuk semua outlet dan satu manajer di tiap outlet.',
        'The team list, with the owner for all outlets and a manager at each one.'
      ),
      side: 'left',
    },
    {
      kind: 'truth',
      heading: LIMITS,
      lede: LIMITS_SUB,
      does: [
        t('Menampilkan siapa yang sedang bekerja saat ini.', 'Shows who is clocked in right now.'),
        t('Membandingkan penjualan semua outlet.', 'Compares sales across all your outlets.'),
      ],
      doesNot: [
        t(
          'Perkiraan gaji belum menghitung lembur, pajak, atau BPJS.',
          'The pay estimate does not cover overtime, tax, or BPJS.'
        ),
        t('Gaji belum bisa dibayarkan dari aplikasi.', 'Pay cannot be sent from the app.'),
      ],
    },
    {
      kind: 'cta',
      heading: t('Ajak tim Anda.', 'Bring your team in.'),
      body: START,
    },
  ],
};

/** Order used by the hub, the footer, and the "more" links. */
export const FEATURES: readonly FeaturePageContent[] = [
  KASIR,
  PESANAN,
  STOK,
  LAPORAN,
  AI,
  PELANGGAN,
  TIM,
];

export function featureBySlug(slug: string): FeaturePageContent | undefined {
  return FEATURES.find((page) => page.slug === slug);
}
