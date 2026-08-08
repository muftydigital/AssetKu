// pages/api/assets/[id].js
// ----------------------------------------------------------------------
// API Route dinamis untuk satu aset spesifik berdasarkan ID:
//   GET    /api/assets/:id  -> mengambil detail satu aset
//   PUT    /api/assets/:id  -> mengubah data aset
//   DELETE /api/assets/:id  -> menghapus aset
// ----------------------------------------------------------------------

import { prisma } from "@/lib/prisma";
import { mapPrismaError, parsePositiveId, validateAssetInput } from "@/lib/validation";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "64kb",
    },
  },
};

export default async function handler(req, res) {
  const parsedId = parsePositiveId(req.query.id);
  if (!parsedId.ok) {
    return res.status(400).json({ message: "ID aset tidak valid." });
  }
  const { id } = parsedId;

  if (req.method === "GET") {
    try {
      const asset = await prisma.asset.findUnique({
        where: { id },
        include: { category: true },
      });
      if (!asset) {
        return res.status(404).json({ message: "Aset tidak ditemukan." });
      }
      return res.status(200).json(asset);
    } catch (error) {
      console.error("Gagal mengambil detail aset:", error);
      return res.status(500).json({ message: "Gagal mengambil detail aset." });
    }
  }

  if (req.method === "PUT") {
    try {
      const validated = validateAssetInput(req.body);
      if (!validated.ok) {
        return res.status(400).json({ message: validated.message });
      }

      const category = await prisma.category.findUnique({
        where: { id: validated.data.categoryId },
        select: { id: true },
      });
      if (!category) {
        return res.status(400).json({ message: "Kategori tidak ditemukan." });
      }

      const asset = await prisma.asset.update({
        where: { id },
        data: validated.data,
        include: { category: true },
      });

      return res.status(200).json(asset);
    } catch (error) {
      console.error("Gagal mengubah aset:", error);
      const mapped = mapPrismaError(error, "Gagal mengubah data aset.");
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      await prisma.asset.delete({ where: { id } });
      return res.status(200).json({ message: "Aset berhasil dihapus dari sistem." });
    } catch (error) {
      console.error("Gagal menghapus aset:", error);
      const mapped = mapPrismaError(error, "Gagal menghapus aset.");
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).json({ message: `Metode ${req.method} tidak diizinkan.` });
}
