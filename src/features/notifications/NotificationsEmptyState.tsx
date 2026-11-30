import Ionicons from "@react-native-vector-icons/ionicons";
import { Text, View } from "react-native";

interface NotificationsEmptyStateProps {
  // "unread" = filter Belum dibaca aktif, jadi kosong berarti semua sudah dibaca —
  // bukan berarti pengguna tidak pernah menerima notifikasi.
  filter: "all" | "unread";
}

export function NotificationsEmptyState({
  filter,
}: NotificationsEmptyStateProps) {
  const unread = filter === "unread";

  return (
    <View className="items-center px-5 pt-16">
      <View className="h-24 w-24 items-center justify-center rounded-full bg-[#eef2f7]">
        <Ionicons
          name={unread ? "checkmark-done-outline" : "notifications-off-outline"}
          size={44}
          color="#829aba"
        />
      </View>
      <Text className="font-sans mt-5 text-base font-semibold leading-[22px] text-[#121c2a]">
        {unread ? "Semua sudah dibaca" : "Belum ada notifikasi"}
      </Text>
      <Text className="font-sans mt-2 max-w-[280px] text-center text-xs leading-4 text-[#74777e]">
        {unread
          ? "Notifikasi baru akan muncul di sini setelah dikirim lewat WhatsApp Cashify."
          : "Pengingat anggaran dan ringkasan harian dari WhatsApp Cashify akan muncul di sini."}
      </Text>
    </View>
  );
}
