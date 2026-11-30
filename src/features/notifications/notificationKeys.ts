import type { NotificationListParams } from "@/types/api";

// Kunci query domain notifikasi. Badge "belum dibaca" punya kunci sendiri karena
// query-nya berbeda (status=sent, limit 1) dan tidak ikut ter-reset saat filter berubah.
export const notificationKeys = {
    // Dipakai invalidasi setelah PATCH read: daftar dan badge ikut segar.
    all: ["notifications"] as const,

    // Prefix semua query daftar notifikasi.
    lists: () => ["notifications", "list"] as const,

    // Kunci per filter aktif. cursor dan limit tidak disertakan karena keduanya
    // detail pagination, bukan identitas filter.
    list: (params: NotificationListParams) =>
        ["notifications", "list", params] as const,

    unread: () => ["notifications", "unread"] as const,
};
