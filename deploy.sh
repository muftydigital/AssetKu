#!/usr/bin/env bash
# Deploy otomatis AssetKu di VPS (CloudPanel)
# Cara pakai:
#   cd /home/assetku/htdocs/assetku.online
#   chmod +x deploy.sh
#   ./deploy.sh

set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$APP_DIR"

echo "==> Folder: $APP_DIR"
echo "==> Port  : 3002"
echo "==> Domain: assetku.online"
echo ""

# Pastikan Node.js tersedia
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js belum terpasang. Install dulu:"
  echo "  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -"
  echo "  apt install -y nodejs"
  exit 1
fi

echo "==> [1/7] Menyiapkan .env"
cp -f .env.example .env
echo "    OK (.env siap, PORT=3002)"

echo "==> [2/7] Membersihkan instalasi lama (mencegah Prisma 7)"
rm -rf node_modules
rm -f package-lock.json.bak

echo "==> [3/7] Install dependency (Prisma 5.22.0 — jangan pakai Prisma 7)"
npm install --no-fund --no-audit

# Verifikasi versi Prisma wajib 5.x
PRISMA_VER=$(npx prisma -v 2>/dev/null | head -n 1 || true)
echo "    Prisma: $PRISMA_VER"
if ! npx prisma -v 2>/dev/null | grep -q "5\."; then
  echo "ERROR: Prisma bukan versi 5.x. Hentikan deploy."
  echo "Jalankan: npm install prisma@5.22.0 @prisma/client@5.22.0 --save-exact"
  exit 1
fi

echo "==> [4/7] Generate Prisma Client + buat database"
npx prisma generate
npx prisma db push --accept-data-loss
npm run db:seed

echo "==> [5/7] Build production"
npm run build

echo "==> [6/7] Install PM2 (jika belum ada)"
if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

echo "==> [7/7] Jalankan aplikasi di port 3002"
pm2 delete assetku >/dev/null 2>&1 || true
pm2 start ecosystem.config.js
pm2 save

echo ""
echo "========================================"
echo "  SELESAI!"
echo "  Cek lokal : curl http://127.0.0.1:3002"
echo "  Status    : pm2 status"
echo "  Domain    : https://assetku.online"
echo "========================================"
echo ""
echo "LANGKAH TERAKHIR (penting):"
echo "Di CloudPanel → Sites → assetku.online → Vhost"
echo "ganti isi location / agar proxy ke port 3002."
echo "Contoh ada di file: nginx-cloudpanel.conf"
echo ""
