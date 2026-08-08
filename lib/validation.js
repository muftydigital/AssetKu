// lib/validation.js
// ----------------------------------------------------------------------
// Validasi & sanitasi input API supaya data yang masuk ke database aman
// dan konsisten (panjang teks dibatasi, angka dicek, enum dikunci).
// ----------------------------------------------------------------------

export const ASSET_CONDITIONS = ["Baik", "Rusak Ringan", "Rusak Berat"];

const LIMITS = {
  name: 120,
  unit: 30,
  location: 120,
  notes: 1000,
  categoryName: 80,
  categoryDescription: 500,
  search: 100,
  quantityMax: 1_000_000,
  priceMax: 1_000_000_000_000, // 1 triliun
};

function asString(value) {
  if (value === undefined || value === null) return "";
  return String(value);
}

function trimOrEmpty(value) {
  return asString(value).trim();
}

function parseOptionalInt(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isInteger(n)) return NaN;
  return n;
}

function parseNonNegNumber(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return NaN;
  return n;
}

/** Pastikan body request berbentuk object biasa (bukan array/null). */
export function requireObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "Format data permintaan tidak valid." };
  }
  return { ok: true };
}

/** Sanitasi query pencarian aset. */
export function sanitizeSearch(search) {
  const value = trimOrEmpty(search);
  if (!value) return "";
  return value.slice(0, LIMITS.search);
}

/** Validasi ID numerik dari URL/query. */
export function parsePositiveId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, message: "ID tidak valid." };
  }
  return { ok: true, id };
}

/** Validasi payload kategori (create/update). */
export function validateCategoryInput(body) {
  const bodyCheck = requireObjectBody(body);
  if (!bodyCheck.ok) return bodyCheck;

  const name = trimOrEmpty(body.name);
  if (!name) {
    return { ok: false, message: "Nama kategori wajib diisi." };
  }
  if (name.length > LIMITS.categoryName) {
    return { ok: false, message: `Nama kategori maksimal ${LIMITS.categoryName} karakter.` };
  }

  const descriptionRaw = trimOrEmpty(body.description);
  if (descriptionRaw.length > LIMITS.categoryDescription) {
    return {
      ok: false,
      message: `Deskripsi kategori maksimal ${LIMITS.categoryDescription} karakter.`,
    };
  }

  return {
    ok: true,
    data: {
      name,
      description: descriptionRaw || null,
    },
  };
}

/** Validasi payload aset (create/update). */
export function validateAssetInput(body) {
  const bodyCheck = requireObjectBody(body);
  if (!bodyCheck.ok) return bodyCheck;

  const name = trimOrEmpty(body.name);
  if (!name) {
    return { ok: false, message: "Nama aset wajib diisi." };
  }
  if (name.length > LIMITS.name) {
    return { ok: false, message: `Nama aset maksimal ${LIMITS.name} karakter.` };
  }

  const categoryId = parseOptionalInt(body.categoryId);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { ok: false, message: "Kategori wajib dipilih." };
  }

  const quantity = parseNonNegNumber(body.quantity, 1);
  if (!Number.isFinite(quantity) || !Number.isInteger(quantity)) {
    return { ok: false, message: "Jumlah aset harus berupa bilangan bulat non-negatif." };
  }
  if (quantity > LIMITS.quantityMax) {
    return { ok: false, message: `Jumlah aset maksimal ${LIMITS.quantityMax}.` };
  }

  const unit = trimOrEmpty(body.unit) || "unit";
  if (unit.length > LIMITS.unit) {
    return { ok: false, message: `Satuan maksimal ${LIMITS.unit} karakter.` };
  }

  const location = trimOrEmpty(body.location);
  if (location.length > LIMITS.location) {
    return { ok: false, message: `Lokasi maksimal ${LIMITS.location} karakter.` };
  }

  const condition = trimOrEmpty(body.condition) || "Baik";
  if (!ASSET_CONDITIONS.includes(condition)) {
    return {
      ok: false,
      message: "Kondisi aset tidak valid. Pilih: Baik, Rusak Ringan, atau Rusak Berat.",
    };
  }

  const price = parseNonNegNumber(body.price, 0);
  if (!Number.isFinite(price)) {
    return { ok: false, message: "Harga aset tidak valid." };
  }
  if (price > LIMITS.priceMax) {
    return { ok: false, message: "Harga aset terlalu besar." };
  }

  const notes = trimOrEmpty(body.notes);
  if (notes.length > LIMITS.notes) {
    return { ok: false, message: `Catatan maksimal ${LIMITS.notes} karakter.` };
  }

  let purchaseDate = null;
  const purchaseRaw = trimOrEmpty(body.purchaseDate);
  if (purchaseRaw) {
    const parsed = new Date(purchaseRaw);
    if (Number.isNaN(parsed.getTime())) {
      return { ok: false, message: "Tanggal pembelian tidak valid." };
    }
    purchaseDate = parsed;
  }

  return {
    ok: true,
    data: {
      name,
      categoryId,
      quantity,
      unit,
      location: location || null,
      condition,
      price,
      purchaseDate,
      notes: notes || null,
    },
  };
}

/** Petakan error Prisma umum ke respons HTTP yang aman (tanpa detail internal). */
export function mapPrismaError(error, fallbackMessage) {
  if (error?.code === "P2002") {
    return { status: 409, message: "Data bentrok dengan data yang sudah ada (nilai unik)." };
  }
  if (error?.code === "P2003") {
    return { status: 400, message: "Referensi data tidak valid (misalnya kategori tidak ditemukan)." };
  }
  if (error?.code === "P2025") {
    return { status: 404, message: "Data tidak ditemukan." };
  }
  return { status: 500, message: fallbackMessage };
}
