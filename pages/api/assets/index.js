// pages/api/assets/index.js
// ----------------------------------------------------------------------
// API Route untuk koleksi aset (tanpa ID spesifik):
//   GET  /api/assets  -> mengambil daftar aset (bisa difilter & dicari)
//   POST /api/assets  -> menambah aset baru
// ----------------------------------------------------------------------

import { prisma } from "@/lib/prisma";
import {
  ASSET_CONDITIONS,
  mapPrismaError,
  parsePositiveId,
  sanitizeSearch,
  validateAssetInput,
} from "@/lib/validation";

// Batasi ukuran body agar tidak mudah disalahgunakan.
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "64kb",
    },
  },
};

// Fungsi bantu untuk membuat kode aset otomatis, contoh: AST-0001, AST-0002, dst.
async function generateAssetCode() {
  const lastAsset = await prisma.asset.findFirst({
    orderBy: { id: "desc" },
    select: { id: true },
  });
  const nextNumber = (lastAsset?.id ?? 0) + 1;
  return `AST-${String(nextNumber).padStart(4, "0")}`;
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const { search, categoryId, condition } = req.query;
      const where = {};

      const safeSearch = sanitizeSearch(search);
      if (safeSearch) {
        where.OR = [
          { name: { contains: safeSearch } },
          { code: { contains: safeSearch } },
          { location: { contains: safeSearch } },
        ];
      }

      if (categoryId) {
        const parsed = parsePositiveId(categoryId);
        if (!parsed.ok) {
          return res.status(400).json({ message: "Filter kategori tidak valid." });
        }
        where.categoryId = parsed.id;
      }

      if (condition) {
        const cond = String(condition);
        if (!ASSET_CONDITIONS.includes(cond)) {
          return res.status(400).json({ message: "Filter kondisi tidak valid." });
        }
        where.condition = cond;
      }

      const assets = await prisma.asset.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: 500, // batasi hasil agar response tetap terkendali
      });

      return res.status(200).json(assets);
    } catch (error) {
      console.error("Gagal mengambil aset:", error);
      return res.status(500).json({ message: "Gagal mengambil data aset." });
    }
  }

  if (req.method === "POST") {
    try {
      const validated = validateAssetInput(req.body);
      if (!validated.ok) {
        return res.status(400).json({ message: validated.message });
      }

      // Pastikan kategori benar-benar ada sebelum insert (hindari orphan/FK error mentah).
      const category = await prisma.category.findUnique({
        where: { id: validated.data.categoryId },
        select: { id: true },
      });
      if (!category) {
        return res.status(400).json({ message: "Kategori tidak ditemukan." });
      }

      const code = await generateAssetCode();
      const asset = await prisma.asset.create({
        data: {
          code,
          ...validated.data,
        },
        include: { category: true },
      });

      return res.status(201).json(asset);
    } catch (error) {
      console.error("Gagal membuat aset:", error);
      const mapped = mapPrismaError(error, "Gagal membuat aset baru.");
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ message: `Metode ${req.method} tidak diizinkan.` });
}
