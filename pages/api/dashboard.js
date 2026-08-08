// pages/api/dashboard.js
// ----------------------------------------------------------------------
// API Route khusus untuk menyediakan data ringkasan (statistik) yang
// ditampilkan di halaman Dashboard.
// ----------------------------------------------------------------------

import { prisma } from "@/lib/prisma";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ message: `Metode ${req.method} tidak diizinkan.` });
  }

  try {
    // Ambil field yang dibutuhkan saja (jangan select berlebih).
    const assets = await prisma.asset.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        quantity: true,
        unit: true,
        condition: true,
        price: true,
        createdAt: true,
        category: { select: { id: true, name: true } },
      },
      take: 5000,
    });
    const totalCategories = await prisma.category.count();

    const totalAssets = assets.reduce((sum, a) => sum + a.quantity, 0);
    const totalValue = assets.reduce((sum, a) => sum + a.quantity * a.price, 0);
    const damagedCount = assets.filter((a) => a.condition !== "Baik").length;
    const lowStockCount = assets.filter((a) => a.quantity <= 2).length;

    const perCategoryMap = {};
    for (const asset of assets) {
      const key = asset.category?.name || "Tanpa Kategori";
      perCategoryMap[key] = (perCategoryMap[key] || 0) + asset.quantity;
    }
    const perCategory = Object.entries(perCategoryMap).map(([name, total]) => ({
      name,
      total,
    }));

    const recentAssets = [...assets]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(({ id, code, name, quantity, unit, createdAt, category }) => ({
        id,
        code,
        name,
        quantity,
        unit,
        createdAt,
        category,
      }));

    return res.status(200).json({
      totalAssets,
      totalItems: assets.length,
      totalValue,
      totalCategories,
      damagedCount,
      lowStockCount,
      perCategory,
      recentAssets,
    });
  } catch (error) {
    console.error("Gagal mengambil statistik dashboard:", error);
    return res.status(500).json({ message: "Gagal mengambil statistik dashboard." });
  }
}
