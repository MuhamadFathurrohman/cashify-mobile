import { apiClient } from "@/lib/api/client";
import type { AppNotification, NotificationListResponse } from "@/types/api";
import {
    type InfiniteData,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { notificationKeys } from "./notificationKeys";

type NotificationPages = InfiniteData<
    NotificationListResponse,
    string | undefined
>;

interface MarkReadVariables {
    id: string;
}

async function markNotificationRead({
    id,
}: MarkReadVariables): Promise<AppNotification> {
    // Backend hanya memvalidasi params, body tidak dibaca.
    return apiClient.patch<AppNotification>(`/notifications/${id}/read`, {});
}

function withStatusRead(
    pages: NotificationPages | undefined,
    id: string,
): NotificationPages | undefined {
    if (!pages) return pages;
    return {
        ...pages,
        pages: pages.pages.map((page) => ({
            ...page,
            data: page.data.map((item) =>
                item.id === id ? { ...item, status: "read" as const } : item,
            ),
        })),
    };
}

// PATCH /notifications/{id}/read idempoten untuk `read`, tetapi `pending`/`failed`
// ditolak 409. Karena itu tidak ada retry otomatis: pengulangan tidak mengubah hasil.
export function useMarkNotificationRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: markNotificationRead,
        retry: 0,
        onMutate: async ({ id }) => {
            // Batalkan refetch yang sedang berjalan agar hasil optimistis tidak ditimpa
            // data lama yang terlanjur diminta sebelum PATCH selesai.
            await queryClient.cancelQueries({
                queryKey: notificationKeys.lists(),
            });

            const previous = queryClient.getQueriesData<NotificationPages>({
                queryKey: notificationKeys.lists(),
            });

            queryClient.setQueriesData<NotificationPages>(
                { queryKey: notificationKeys.lists() },
                (old) => withStatusRead(old, id),
            );

            return { previous };
        },
        // Gagal (409/404/jaringan) berarti status di layar tidak lagi benar:
        // kembalikan snapshot lalu segarkan dari server.
        onError: (_error, _variables, context) => {
            context?.previous.forEach(([key, data]) => {
                queryClient.setQueryData(key, data);
            });
        },
        onSettled: () => {
            // Daftar dan badge sama-sama berada di bawah `all`.
            void queryClient.invalidateQueries({
                queryKey: notificationKeys.all,
            });
        },
    });
}
