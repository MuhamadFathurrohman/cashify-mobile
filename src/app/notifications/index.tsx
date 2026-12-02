import { ErrorState } from "@/components/ui/ErrorState";
import { RefreshErrorBanner } from "@/components/ui/RefreshErrorBanner";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { notify } from "@/components/ui/notify";
import { NotificationItem } from "@/features/notifications/NotificationItem";
import { NotificationsEmptyState } from "@/features/notifications/NotificationsEmptyState";
import { NotificationsFooter } from "@/features/notifications/NotificationsFooter";
import { NotificationsHeader } from "@/features/notifications/NotificationsHeader";
import { NotificationsSkeleton } from "@/features/notifications/NotificationsSkeleton";
import { notificationKeys } from "@/features/notifications/notificationKeys";
import { networkOrFallbackMessage } from "@/features/transactions/transactionErrorMessages";
import { useMarkNotificationRead } from "@/features/notifications/useMarkNotificationRead";
import { useNotifications } from "@/features/notifications/useNotifications";
import { useUnreadNotifications } from "@/features/notifications/useUnreadNotifications";
import { ApiRequestError } from "@/lib/api/client";
import type {
  AppNotification,
  NotificationListParams,
  NotificationListResponse,
  NotificationType,
} from "@/types/api";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type NotificationFilter = "all" | "unread";

const FILTER_OPTIONS = [
  { value: "all", label: "Semua", activeClassName: "bg-[#006c50]" },
  { value: "unread", label: "Belum dibaca", activeClassName: "bg-[#006c50]" },
] as const;

const FALLBACK_ERROR =
  "Notifikasi belum bisa dimuat. Coba lagi sebentar lagi.";

const keyExtractor = (item: AppNotification) => item.id;

function ItemSeparator() {
  return <View className="h-[10px]" />;
}

function errorMessage(error: unknown): string {
  return networkOrFallbackMessage(error, FALLBACK_ERROR);
}

export default function NotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [refreshing, setRefreshing] = useState(false);

  // `status=sent` = sudah terkirim tetapi belum dilihat; itu definisi "belum dibaca"
  // di backend. Filter "Semua" tidak mengirim status sama sekali.
  const listParams = useMemo<NotificationListParams>(
    () => (filter === "unread" ? { status: "sent" } : {}),
    [filter],
  );

  const list = useNotifications(listParams);
  const unread = useUnreadNotifications();
  const { mutate: markRead, isPending: isMarkingRead } =
    useMarkNotificationRead();

  const {
    data,
    error,
    isPending,
    isError,
    isRefetchError,
    isFetchNextPageError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = list;

  const notifications = list.notifications;
  const showRefreshError = isRefetchError && !!data && !isFetchNextPageError;

  const subtitle = unread.isSuccess
    ? unread.data
      ? "Ada yang belum dibaca"
      : "Semua sudah dibaca"
    : "Pemberitahuan terbaru";

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  // Navigasi hanya bisa berdasarkan `type`: API tidak mengirim payload/rujukan
  // item, jadi `budget_alert` membuka segmen Anggaran dan `daily_summary` Beranda.
  const openDestination = useCallback(
    (type: NotificationType) => {
      if (type === "budget_alert") {
        router.navigate({
          pathname: "/(tabs)/analysis",
          params: { tab: "budget" },
        });
        return;
      }
      router.navigate("/(tabs)");
    },
    [router],
  );

  const handlePress = useCallback(
    (notification: AppNotification) => {
      if (notification.status === "read") {
        openDestination(notification.type);
        return;
      }
      // pending/failed tidak mungkin ditandai dibaca (409); kartunya nonaktif.
      if (notification.status !== "sent" || isMarkingRead) return;

      markRead(
        { id: notification.id },
        {
          onSuccess: () => openDestination(notification.type),
          onError: (markError) => {
            if (
              markError instanceof ApiRequestError &&
              markError.status === 409
            ) {
              notify.warning(
                "Status notifikasi berubah",
                "Notifikasi ini belum terkirim sehingga belum bisa ditandai dibaca.",
              );
              return;
            }
            if (
              markError instanceof ApiRequestError &&
              markError.status === 404
            ) {
              notify.info(
                "Notifikasi tidak tersedia",
                "Notifikasi ini sudah tidak ada.",
              );
              return;
            }
            notify.error(
              "Gagal menandai dibaca",
              markError instanceof ApiRequestError
                ? markError.message
                : "Coba lagi sebentar lagi.",
            );
          },
        },
      );
    },
    [isMarkingRead, markRead, openDestination],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Buang halaman selain pertama agar refetch tidak mengulang semua halaman.
    queryClient.setQueryData<
      InfiniteData<NotificationListResponse, string | undefined>
    >(notificationKeys.list(listParams), (old) =>
      old
        ? {
            pages: old.pages.slice(0, 1),
            pageParams: old.pageParams.slice(0, 1),
          }
        : old,
    );
    try {
      await Promise.all([refetch(), unread.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, listParams, refetch, unread]);

  const renderItem = useCallback(
    ({ item }: { item: AppNotification }) => (
      <NotificationItem notification={item} onPress={handlePress} />
    ),
    [handlePress],
  );

  const emptyContent = useMemo(() => {
    if (isPending) return <NotificationsSkeleton />;
    if (isError) {
      return (
        <ErrorState
          message={errorMessage(error)}
          onRetry={() => void handleRefresh()}
          retrying={list.isRefetching}
        />
      );
    }
    return <NotificationsEmptyState filter={filter} />;
  }, [
    isPending,
    isError,
    error,
    handleRefresh,
    list.isRefetching,
    filter,
  ]);

  const listFooter = useMemo(
    () => (
      <NotificationsFooter
        isFetchingNextPage={isFetchingNextPage}
        isFetchNextPageError={isFetchNextPageError}
        onRetry={() => void fetchNextPage()}
      />
    ),
    [isFetchingNextPage, isFetchNextPageError, fetchNextPage],
  );

  return (
    <View className="flex-1 bg-[#f8f9ff]">
      <NotificationsHeader subtitle={subtitle} onBack={handleBack} />

      <View className="px-5 pb-3 pt-2">
        <SegmentedControl
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
          trackClassName="bg-[#eef2f7]"
          inactiveTextClassName="text-[#43474d]"
          inactiveIconColor="#43474d"
        />
      </View>

      {showRefreshError ? (
        <View className="px-5 pb-3">
          <RefreshErrorBanner
            onRetry={() => void handleRefresh()}
            retrying={refreshing}
          />
        </View>
      ) : null}

      <FlatList
        data={notifications}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={emptyContent}
        ListFooterComponent={notifications.length > 0 ? listFooter : undefined}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 4,
          paddingBottom: insets.bottom + 24,
        }}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            colors={["#006c50"]}
            tintColor="#006c50"
          />
        }
      />
    </View>
  );
}
