import { apiClient } from "@/lib/api/client";
import type {
    NotificationListParams,
    NotificationListResponse,
} from "@/types/api";
import { useInfiniteQuery } from "@tanstack/react-query";
import { notificationKeys } from "./notificationKeys";

const LIST_LIMIT = 20;

async function fetchNotifications(
    params: NotificationListParams,
    cursor: string | undefined,
): Promise<NotificationListResponse> {
    const query = new URLSearchParams();

    if (params.status) query.set("status", params.status);
    if (cursor) query.set("cursor", cursor);

    query.set("limit", String(LIST_LIMIT));

    return apiClient.get<NotificationListResponse>(
        `/notifications?${query.toString()}`,
    );
}

// Hook daftar notifikasi dengan cursor pagination. Params tidak menyertakan
// cursor dan limit — keduanya dikelola hook. Perubahan filter menghasilkan
// queryKey baru sehingga TanStack Query memulai lagi dari halaman pertama.
export function useNotifications(params: NotificationListParams) {
    const query = useInfiniteQuery({
        queryKey: notificationKeys.list(params),
        queryFn: ({ pageParam }) =>
            fetchNotifications(params, pageParam as string | undefined),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) =>
            lastPage.has_more ? (lastPage.next_cursor ?? undefined) : undefined,
    });

    const notifications = query.data?.pages.flatMap((page) => page.data) ?? [];

    return {
        ...query,
        notifications,
    };
}
