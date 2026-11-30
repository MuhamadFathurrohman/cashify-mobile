import { ActivityIndicator, Pressable, Text, View } from "react-native";

interface NotificationsFooterProps {
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  onRetry: () => void;
}

// Footer daftar: indikator halaman berikutnya, atau pesan gagal + coba lagi.
export function NotificationsFooter({
  isFetchingNextPage,
  isFetchNextPageError,
  onRetry,
}: NotificationsFooterProps) {
  if (isFetchingNextPage) {
    return (
      <View className="flex-row items-center justify-center py-4">
        <ActivityIndicator color="#006c50" />
        <Text className="font-sans ml-2 text-xs text-[#43474d]">
          Memuat notifikasi lainnya…
        </Text>
      </View>
    );
  }
  if (isFetchNextPageError) {
    return (
      <View className="items-center py-4">
        <Text className="font-sans text-xs text-[#43474d]">
          Gagal memuat notifikasi berikutnya.
        </Text>
        <Pressable
          onPress={onRetry}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Coba muat lagi"
          className="mt-2"
        >
          <Text className="font-sans text-xs font-semibold text-[#006c50]">
            Coba Lagi
          </Text>
        </Pressable>
      </View>
    );
  }
  return null;
}
