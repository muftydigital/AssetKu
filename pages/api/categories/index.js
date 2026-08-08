// pages/api/categories/index.js
// ----------------------------------------------------------------------
// API Route untuk koleksi kategori (tanpa ID spesifik):
//   GET  /api/categories  -> mengambil semua kategori
//   POST /api/categories  -> membuat kategori baru
// ----------------------------------------------------------------------

import { prisma } from "@/lib/prisma";
import { mapPrismaError, validateCategoryInput } from "@/lib/validation";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "32kb",
    },
  },
};

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const categories = await prisma.category.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: { select: { assets: true } },
        },
        take: 200,
      });
      return res.status(200).json(categories);
    } catch (error) {
      console.error("Gagal mengambil kategori:", error);
      return res.status(500).json({ message: "Gagal mengambil data kategori." });
    }
  }

  if (req.method === "POST") {
    try {
      const validated = validateCategoryInput(req.body);
      if (!validated.ok) {
        return res.status(400).json({ message: validated.message });
      }

      const category = await prisma.category.create({
        data: validated.data,
      });

      return res.status(201).json(category);
    } catch (error) {
      console.error("Gagal membuat kategori:", error);
      const mapped = mapPrismaError(error, "Gagal membuat kategori baru.");
      if (error?.code === "P2002") {
        return res.status(409).json({ message: "Nama kategori sudah digunakan." });
      }
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ message: `Metode ${req.method} tidak diizinkan.` });
}
