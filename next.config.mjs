/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Nonaktifkan pembuatan otomatis AGENTS.md/CLAUDE.md oleh Next.js,
  // karena tidak dibutuhkan untuk kebutuhan tugas ini.
  agentRules: false,

  // Izinkan preview CodeSandbox mengakses resource HMR Next.js (cross-origin).
  allowedDevOrigins: ["*.csb.app", "*.codesandbox.io"],

  // Jangan bocorkan versi Next.js lewat header "X-Powered-By" (praktik keamanan dasar).
  poweredByHeader: false,

  // Menambahkan header keamanan standar pada setiap response, berlaku untuk
  // semua environment (development & production) dan semua route.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Mencegah browser menebak-nebak tipe konten (mitigasi MIME sniffing).
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Catatan: X-Frame-Options sengaja tidak dipasang agar preview CodeSandbox
          // (yang menampilkan app di dalam iframe) tetap bisa berjalan.
          // Batasi informasi referrer yang dikirim saat pengguna berpindah ke situs lain.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nonaktifkan akses ke API sensor perangkat yang tidak dipakai aplikasi ini.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
