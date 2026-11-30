import { apiClient } from "@/lib/api/client";
import type { NotificationListResponse } from "@/types/api";
import { useQuery } from "@tanstack/react-query";
import { notificationKeys } from "./notificationKeys";

// Tidak ada endpoint unread-count. `status=sent` berarti sudah terkirim tetapi
// belum dilihat di aplikasi, jadi satu baris saja sudah cukup menjawab
// "ada yang belum dibaca". limit=1 menjaga respons tetap kecil.
async function fetchHasUnread(): Promise<boolean> {
    const response = await apiClient.get<NotificationListResponse>(
        "/notifications?status=sent&limit=1",
    );
    return response.data.length > 0;
}

export function useUnreadNotifications() {
    return useQuery({
        queryKey: notificationKeys.unread(),
        queryFn: fetchHasUnread,
        // Badge tidak perlu diperbarui sesering daftar; invalidasi setelah PATCH
        // read tetap membuatnya akurat saat pengguna menandai notifikasi.
        staleTime: 1000 * 60 * 5,
    });
}
