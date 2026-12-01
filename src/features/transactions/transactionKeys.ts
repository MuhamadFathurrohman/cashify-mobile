import type { TransactionListParams, TransactionType } from "@/types/api";

// Kunci query domain transaksi. Dashboard punya kunci sendiri (dashboardKeys).
export const transactionKeys = {
    // Dipakai useCreateTransaction untuk invalidasi seluruh domain transaksi
    all: ["transactions"] as const,

    // Prefix untuk semua query daftar transaksi
    lists: () => ["transactions", "list"] as const,

    // Kunci spesifik per kombinasi filter aktif.
    // cursor dan limit sengaja tidak disertakan: keduanya adalah detail pagination,
    // bukan identitas filter. Perubahan filter menghasilkan key baru dan TanStack Query
    // otomatis me-reset infinite scroll.
    list: (params: TransactionListParams) =>
        ["transactions", "list", params] as const,

    // Prefix untuk semua query detail transaksi (GET /transactions/{id}).
    // Berada di bawah `all` supaya invalidasi transaksi ikut menyegarkan detail.
    details: () => ["transactions", "detail"] as const,

    detail: (id: string) => ["transactions", "detail", id] as const,

    // Ringkasan mengikuti filter daftar, tetapi tidak mengikuti tab jenis.
    // Berada di bawah `all` supaya invalidasi transaksi ikut menyegarkannya.
    summary: (params: Omit<TransactionListParams, "type">) =>
        ["transactions", "summary", params] as const,
};

export const categoryKeys = {
    all: ["categories"] as const,
    // userId disertakan agar cache tidak terpakai silang antar pengguna di perangkat
    // yang sama (logout lalu masuk dengan akun lain).
    byType: (type: TransactionType, userId: string) =>
        ["categories", userId, type] as const,
};

export const accountKeys = {
    all: ["accounts"] as const,
};