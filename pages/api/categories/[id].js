// pages/api/categories/[id].js
// ----------------------------------------------------------------------
// API Route dinamis untuk satu kategori spesifik berdasarkan ID:
//   PUT    /api/categories/:id  -> mengubah data kategori
//   DELETE /api/categories/:id  -> menghapus kategori
// ----------------------------------------------------------------------

import { prisma } from "@/lib/prisma";
import { mapPrismaError, parsePositiveId, validateCategoryInput } from "@/lib/validation";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "32kb",
    },
  },
};

export default async function handler(req, res) {
  const parsedId = parsePositiveId(req.query.id);
  if (!parsedId.ok) {
    return res.status(400).json({ message: "ID kategori tidak valid." });
  }
  const { id } = parsedId;

  if (req.method === "PUT") {
    try {
      const validated = validateCategoryInput(req.body);
      if (!validated.ok) {
        return res.status(400).json({ message: validated.message });
      }

      const category = await prisma.category.update({
        where: { id },
        data: validated.data,
      });

      return res.status(200).json(category);
    } catch (error) {
      console.error("Gagal mengubah kategori:", error);
      if (error?.code === "P2002") {
        return res.status(409).json({ message: "Nama kategori sudah digunakan." });
      }
      const mapped = mapPrismaError(error, "Gagal mengubah data kategori.");
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      // Cegah hapus kategori yang masih punya aset (jaga integritas data).
      const assetCount = await prisma.asset.count({ where: { categoryId: id } });
      if (assetCount > 0) {
        return res.status(409).json({
          message: `Kategori tidak dapat dihapus karena masih memiliki ${assetCount} aset terkait.`,
        });
      }

      await prisma.category.delete({ where: { id } });
      return res.status(200).json({ message: "Kategori berhasil dihapus." });
    } catch (error) {
      console.error("Gagal menghapus kategori:", error);
      const mapped = mapPrismaError(error, "Gagal menghapus kategori.");
      return res.status(mapped.status).json({ message: mapped.message });
    }
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  return res.status(405).json({ message: `Metode ${req.method} tidak diizinkan.` });
}
