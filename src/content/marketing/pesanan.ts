import type { FeaturePageContent } from './types';

/**
 * Copy for /fitur/pesanan — tables, QR self-ordering, reservations, kitchen
 * display. Every factual claim below traces to a row in the "May be claimed"
 * table of docs/superpowers/specs/2026-08-23-marketing-feature-pages-design.md
 * (each row itself backed by a convex/ file:line citation). Nothing here
 * describes a feature from that spec's "Must NOT be claimed" list.
 */
export const PESANAN: FeaturePageContent = {
  slug: 'pesanan',
  seoTitle: {
    id: 'Pesanan: meja, QR, dan dapur',
    en: 'Orders: tables, QR, and kitchen',
  },
  seoDescription: {
    id: 'Meja, pesan mandiri lewat QR, reservasi, dan layar dapur dalam satu aplikasi.',
    en: 'Tables, QR self-ordering, reservations, and the kitchen display in one app.',
  },
  navLabel: { id: 'Pesanan', en: 'Orders' },
  sections: [
    {
      kind: 'hero',
      title: {
        id: 'Dari meja ke dapur, tanpa kertas.',
        en: 'From the table to the kitchen, no paper.',
      },
      lede: {
        id: 'Tamu memesan lewat kode QR di meja, staf menerimanya di kasir, dan dapur langsung melihatnya setelah dibayar.',
        en: 'Guests order from the QR code on their table, staff accept it at the register, and the kitchen sees it as soon as it is paid.',
      },
      scene: 'tables',
      sceneAlt: {
        id: 'Layar enam belas meja dengan total pesanan berjalan, dan kode QR untuk meja yang dipilih.',
        en: 'A screen of sixteen tables with their running totals, and the QR code for the chosen table.',
      },
    },
    {
      kind: 'flow',
      heading: {
        id: 'Bagaimana satu pesanan berjalan',
        en: 'How one order flows',
      },
      steps: [
        {
          title: { id: 'Tamu pindai QR di meja', en: 'Guest scans the table QR' },
          body: {
            id: 'Setiap meja punya kode sendiri. Cetak sekali, pakai terus.',
            en: 'Every table has its own code. Print it once and keep using it.',
          },
        },
        {
          title: { id: 'Pilih menu di ponsel', en: 'Pick items on the phone' },
          body: {
            id: 'Menunya sama dengan yang ada di kasir, lengkap dengan varian dan tambahan.',
            en: 'The same menu staff see at the register, with every variant and add-on.',
          },
        },
        {
          title: { id: 'Bayar sekarang atau nanti', en: 'Pay now or pay later' },
          body: {
            id: 'Lewat QRIS di ponsel, atau di kasir.',
            en: 'With QRIS on the phone, or at the register.',
          },
        },
        {
          title: { id: 'Staf menekan Terima', en: 'Staff tap Accept' },
          body: {
            id: 'Setiap pesanan menunggu staf dulu, sudah dibayar maupun belum.',
            en: 'Every order waits for staff first, paid or not.',
          },
        },
        {
          title: { id: 'Tiket sampai ke dapur', en: 'The ticket reaches the kitchen' },
          body: {
            id: 'Pesanan yang sudah diterima dan dibayar langsung muncul di layar dapur.',
            en: 'Once accepted and paid, the order shows up on the kitchen display right away.',
          },
        },
      ],
    },
    {
      kind: 'capability',
      id: 'self-order',
      heading: {
        id: 'Pemesanan mandiri lewat QR',
        en: 'QR self-ordering',
      },
      body: {
        id: 'Tamu memesan dari ponselnya sendiri, dengan menu dan harga yang sama seperti di kasir.',
        en: 'Guests order on their own phone, with the same menu and prices as the register.',
      },
      bullets: [
        {
          id: 'Harga selalu dihitung ulang oleh sistem, bukan oleh ponsel tamu.',
          en: "Prices are always worked out by the system, never by the guest's phone.",
        },
        {
          id: 'Pesanan yang terkirim dua kali karena koneksi lambat hanya dicatat sekali.',
          en: 'An order sent twice on a slow connection is recorded once.',
        },
        {
          id: 'Item yang habis ditandai dan tidak bisa dipesan.',
          en: 'Sold out items are marked and cannot be ordered.',
        },
        {
          id: 'Paling banyak 8 pesanan menunggu sekaligus, supaya kasir tidak kewalahan.',
          en: 'At most 8 orders wait at a time, so the register is never swamped.',
        },
      ],
      scene: 'order-public',
      sceneAlt: {
        id: 'Menu di ponsel tamu dengan harga, isi keranjang, dan satu item yang habis.',
        en: "The menu on a guest's phone with prices, the cart, and one sold out item.",
      },
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'queue',
      heading: {
        id: 'Antrean pesanan masuk',
        en: 'Incoming order queue',
      },
      body: {
        id: 'Pesanan QR langsung muncul di kasir. Staf memeriksanya, lalu menekan Terima.',
        en: 'QR orders appear at the register right away. Staff check them, then tap Accept.',
      },
      bullets: [
        {
          id: 'Pesanan baru muncul sendiri, tanpa memuat ulang halaman.',
          en: 'New orders appear by themselves, with no need to refresh.',
        },
        {
          id: 'Pesanan yang sudah dibayar lewat QRIS tidak bisa ditolak tanpa sengaja.',
          en: 'An order already paid with QRIS cannot be rejected by accident.',
        },
        {
          id: 'Kalau harga berubah setelah tamu membayar, sistem memberi tahu staf untuk menanganinya.',
          en: 'If a price changed after the guest paid, the system stops and asks staff to handle it.',
        },
      ],
      scene: 'self-orders',
      sceneAlt: {
        id: 'Dua pesanan QR yang menunggu diterima, salah satunya sudah lunas lewat QRIS.',
        en: 'Two QR orders waiting to be accepted, one of them already paid with QRIS.',
      },
      side: 'left',
    },
    {
      kind: 'capability',
      id: 'kitchen',
      heading: {
        id: 'Layar dapur yang selalu terbaru',
        en: 'A kitchen display that keeps up',
      },
      body: {
        id: 'Pesanan yang sudah dibayar langsung masuk, urut dari yang paling lama menunggu.',
        en: 'Paid orders come straight in, with the longest wait first.',
      },
      bullets: [
        {
          id: 'Tiket baru muncul sendiri, tanpa memuat ulang halaman.',
          en: 'New tickets appear by themselves, with no need to refresh.',
        },
        {
          id: 'Yang masuk lebih dulu tampil lebih dulu.',
          en: 'First in, first shown.',
        },
        {
          id: 'Setiap tambahan pilihan tamu tertulis di bawah itemnya.',
          en: 'Every add-on the guest chose is written under its item.',
        },
        {
          id: 'Tiket berpindah dari Siap ke Selesai dengan sekali sentuh.',
          en: 'A ticket moves from Ready to Done with a single tap.',
        },
      ],
      scene: 'kitchen',
      sceneAlt: {
        id: 'Layar dapur dengan tiga pesanan yang dimasak dan dua yang siap, lengkap dengan tambahannya.',
        en: 'The kitchen screen with three orders cooking and two ready, each listing its add-ons.',
      },
      side: 'right',
    },
    {
      kind: 'capability',
      id: 'tables-reservations',
      heading: {
        id: 'Meja dan reservasi dalam satu layar',
        en: 'Tables and reservations, one screen',
      },
      body: {
        id: 'Lihat meja mana yang terisi, berapa totalnya, dan siapa yang akan datang.',
        en: 'See which tables are taken, what they have spent, and who is coming.',
      },
      bullets: [
        {
          id: 'Setiap meja menampilkan total berjalan dan jumlah itemnya.',
          en: 'Every table shows its running total and item count.',
        },
        {
          id: 'Satu meja hanya punya satu pesanan terbuka, jadi tidak ada tagihan ganda.',
          en: 'A table has one open order at a time, so bills never double up.',
        },
        {
          id: 'Meja yang dipesan hari ini diberi tanda di kartunya.',
          en: 'Tables booked for today are marked on their card.',
        },
        {
          id: 'QR tiap meja dicetak sekali dan terus berfungsi selamanya.',
          en: "Each table's QR is printed once and keeps working indefinitely.",
        },
      ],
      scene: 'reservations',
      sceneAlt: {
        id: 'Enam reservasi hari ini dengan jam, jumlah tamu, meja, dan statusnya.',
        en: 'Six reservations today with their time, party size, table, and status.',
      },
      side: 'left',
    },
    {
      kind: 'truth',
      heading: {
        id: 'Yang belum bisa dilakukan.',
        en: 'What it does not do yet.',
      },
      lede: {
        id: 'Supaya Anda tahu sebelum mendaftar.',
        en: 'So you know before you sign up.',
      },
      does: [
        {
          id: 'Menghitung ulang setiap harga, jadi tamu tidak bisa mengubah totalnya.',
          en: 'Works out every price itself, so a guest cannot change their total.',
        },
        {
          id: 'Menahan setiap pesanan QR sampai staf menekan Terima.',
          en: 'Holds every QR order until staff tap Accept.',
        },
        {
          id: 'Menjaga satu meja hanya punya satu pesanan terbuka.',
          en: 'Keeps each table to one open order.',
        },
      ],
      doesNot: [
        {
          id: 'Pesanan yang belum dibayar belum tampil di layar dapur.',
          en: 'Orders that are not paid yet do not show on the kitchen display.',
        },
        {
          id: 'Belum ada denah meja visual, meja adalah daftar bernama, tanpa kapasitas kursi.',
          en: 'No visual floor plan yet, tables are a named list, with no seat capacity.',
        },
        {
          id: 'Belum bisa menggabung, memisah, atau memindahkan pesanan antar meja.',
          en: 'You cannot yet merge, split, or move an order between tables.',
        },
        {
          id: 'Reservasi tidak mengirim pengingat otomatis ke tamu.',
          en: 'Reservations do not send automatic reminders to guests.',
        },
        {
          id: 'Reservasi tidak memblokir jadwal bentrok pada meja yang sama.',
          en: 'Reservations do not block a double booking on the same table.',
        },
        {
          id: 'Dapur belum bisa dibagi per stasiun.',
          en: 'The kitchen cannot be split into stations yet.',
        },
        {
          id: 'Pelanggan melihat status diterima atau ditolak, bukan pantauan langsung dari dapur.',
          en: 'Customers see accepted or rejected, not live kitchen progress.',
        },
      ],
    },
    {
      kind: 'faq',
      heading: {
        id: 'Pertanyaan seputar pesanan',
        en: 'Questions about orders',
      },
      items: [
        {
          q: {
            id: 'Apakah pesanan QR bisa langsung sampai ke dapur tanpa sepengetahuan staf?',
            en: 'Can a QR order reach the kitchen without staff knowing?',
          },
          a: {
            id: 'Tidak. Setiap pesanan QR harus diterima staf dulu, termasuk yang sudah dibayar.',
            en: 'No. Staff must accept every QR order first, including ones already paid.',
          },
        },
        {
          q: {
            id: 'Bagaimana kalau tamu tidak sengaja mengirim pesanan yang sama dua kali?',
            en: 'What if a guest accidentally submits the same order twice?',
          },
          a: {
            id: 'Sistem mengenalinya dan hanya mencatat satu pesanan.',
            en: 'The system recognizes it and records one order.',
          },
        },
        {
          q: {
            id: 'Kalau tamu sudah bayar QRIS tapi harga menu berubah sebelum staf menerima, apa yang terjadi?',
            en: 'If a guest already paid via QRIS but a menu price changes before staff accept, what happens?',
          },
          a: {
            id: 'Sistem menghitung ulang totalnya. Kalau berbeda dari yang sudah dibayar, pesanan tidak diterima otomatis dan staf perlu menanganinya.',
            en: 'The system works out the total again. If it differs from what was paid, the order is not accepted automatically and staff need to handle it.',
          },
        },
        {
          q: {
            id: 'Apakah ada denah meja yang bisa diatur secara visual?',
            en: 'Is there a visual, drag-and-drop floor plan for tables?',
          },
          a: {
            id: 'Belum. Meja saat ini berupa daftar bernama, tanpa jumlah kursi atau tata letak.',
            en: 'Not yet. Tables are a named list for now, with no seat count or layout.',
          },
        },
        {
          q: {
            id: 'Apakah reservasi mengirim pengingat otomatis ke tamu?',
            en: 'Do reservations send automatic reminders to guests?',
          },
          a: {
            id: 'Belum. Reservasi tersimpan dan statusnya bisa diperbarui, tapi tidak ada pengingat otomatis.',
            en: 'Not yet. Bookings are saved and you can update their status, but no reminder is sent.',
          },
        },
      ],
    },
    {
      kind: 'cta',
      heading: {
        id: 'Terima pesanan QR pertama.',
        en: 'Take your first QR order.',
      },
      body: {
        id: 'Buat akun, tambahkan meja, lalu cetak kodenya.',
        en: 'Create an account, add your tables, and print their codes.',
      },
    },
  ],
};
