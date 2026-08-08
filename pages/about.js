// pages/about.js
// ----------------------------------------------------------------------
// Halaman "Tentang" ("/about"). Berisi penjelasan singkat tentang
// aplikasi AssetKu, teknologi yang digunakan, daftar fitur unggulan,
// serta video demonstrasi aplikasi yang disematkan (embed).
// ----------------------------------------------------------------------

// Link embed Google Drive (/preview). File ID diambil dari link share
// https://drive.google.com/file/d/1Ldu6EgRTlCsJCYXUHl0Zfh59HjHiUiUQ/view
const VIDEO_EMBED_URL =
  "https://drive.google.com/file/d/1Ldu6EgRTlCsJCYXUHl0Zfh59HjHiUiUQ/preview";

const TECH_STACK = [
  {
    name: "Next.js",
    desc: "Pages Router untuk navigasi antar halaman (Dashboard, Data Aset, Kategori, Tentang) sekaligus API routes sebagai backend.",
  },
  {
    name: "React Hooks",
    desc: "useState, useEffect, dan useMemo untuk logika antarmuka, plus custom hook useDebounce pada pencarian aset.",
  },
  {
    name: "Redux Toolkit",
    desc: "Mengelola state global untuk data aset, kategori, filter pencarian, dan notifikasi toast.",
  },
  {
    name: "Prisma ORM",
    desc: "Menghubungkan aplikasi ke database SQLite tanpa menulis query SQL secara manual.",
  },
  {
    name: "SQLite",
    desc: "Basis data berbasis file untuk menyimpan data kategori dan aset inventaris.",
  },
  {
    name: "Tailwind CSS",
    desc: "Membangun tampilan antarmuka yang rapi, konsisten, dan responsif di desktop maupun mobile.",
  },
];

const FEATURES = [
  "Empat halaman utama: Dashboard, Data Aset, Kategori, dan Tentang.",
  "Dashboard menampilkan total unit aset, total nilai aset (Rupiah), jumlah kategori, serta ringkasan aset rusak dan stok menipis (jumlah ≤ 2).",
  "Dashboard juga menampilkan distribusi aset per kategori dan daftar 5 aset terbaru.",
  "Manajemen aset lengkap (tambah, lihat, ubah, hapus) dengan kode otomatis berformat AST-0001, termasuk data jumlah, satuan, lokasi, kondisi, harga, tanggal beli, dan catatan.",
  "Pencarian aset berdasarkan nama, kode, atau lokasi, dengan debounce agar permintaan API lebih efisien.",
  "Filter aset berdasarkan kategori dan kondisi barang (Baik, Rusak Ringan, Rusak Berat), serta tombol reset filter.",
  "Manajemen kategori barang (tambah, ubah, hapus). Kategori yang masih memiliki aset tidak dapat dihapus.",
  "Dialog konfirmasi sebelum menghapus data, serta notifikasi toast untuk aksi berhasil maupun gagal.",
  "Tampilan responsif yang nyaman diakses melalui perangkat desktop maupun mobile.",
];

export default function AboutPage() {
  return (
    <div className="space-y-8 max-w-3xl mx-auto text-slate-800">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tentang AssetKu</h1>
        <p className="text-slate-700 text-sm mt-2 leading-relaxed">
          AssetKu adalah aplikasi inventaris barang berbasis web untuk mencatat, memantau, dan
          mengelola aset inventaris secara terpusat. Anda dapat melihat ringkasan di Dashboard,
          mengelola data aset, serta mengelompokkan barang lewat kategori.
        </p>
      </div>

      {/* ------------------------- VIDEO DEMO ------------------------- */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Video Demonstrasi Aplikasi</h2>
        <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
          <iframe
            src={VIDEO_EMBED_URL}
            title="Video Demonstrasi AssetKu"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </section>

      {/* ------------------------- TEKNOLOGI ------------------------- */}
      <section>
        <h2 className="font-semibold text-slate-900 mb-3">Teknologi yang Digunakan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TECH_STACK.map((tech) => (
            <div
              key={tech.name}
              className="bg-white rounded-lg border border-slate-200 shadow-sm p-4"
            >
              <p className="font-semibold text-indigo-800">{tech.name}</p>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------- DAFTAR FITUR ------------------------- */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Fitur Aplikasi</h2>
        <ul className="space-y-3">
          {FEATURES.map((feature, index) => (
            <li key={index} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
              <span className="text-indigo-700 font-bold shrink-0" aria-hidden="true">
                ✓
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
