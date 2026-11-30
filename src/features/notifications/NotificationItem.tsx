import type { AppNotification } from "@/types/api";
import { formatJakartaDateTime } from "@/utils/jakartaDates";
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import {
  NOTIFICATION_CHIP,
  NOTIFICATION_STATUS_LABEL,
  NOTIFICATION_TYPE_META,
} from "./notificationMeta";

interface NotificationItemProps {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
}

// Kartu notifikasi. `sent` = belum dibaca (titik oranye + judul tebal), `read` =
// sudah dibaca (tanpa penanda, judul regular). `pending`/`failed` tidak bisa
// ditandai dibaca (409), jadi kartunya nonaktif dan hanya menampilkan chip.
export const NotificationItem = memo(function NotificationItem({
  notification,
  onPress,
}: NotificationItemProps) {
  const meta = NOTIFICATION_TYPE_META[notification.type];
  const isUnread = notification.status === "sent";
  const isRead = notification.status === "read";
  const isMuted = isRead || notification.status === "pending" || notification.status === "failed";
  const actionable = isUnread || isRead;
  const chip =
    notification.status === "pending" || notification.status === "failed"
      ? NOTIFICATION_CHIP[notification.status]
      : null;
  // sent_at lebih tepat untuk waktu tampil; created_at cadangan saat belum terkirim.
  const time = formatJakartaDateTime(
    notification.sent_at ?? notification.created_at,
  );

  return (
    <Pressable
      onPress={() => onPress(notification)}
      disabled={!actionable}
      accessibilityRole={actionable ? "button" : "text"}
      accessibilityLabel={`${notification.title}, ${NOTIFICATION_STATUS_LABEL[notification.status]}${time ? `, ${time}` : ""}`}
      accessibilityState={{ disabled: !actionable }}
      android_ripple={
        actionable ? { color: "rgba(0,0,0,0.04)", borderless: false } : undefined
      }
      className="overflow-hidden rounded-2xl border border-[rgba(196,198,206,0.3)] bg-white px-[14px] py-[14px]"
    >
      <View className="flex-row">
        <View
          className="h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: meta.bubble }}
        >
          <Ionicons name={meta.icon} size={20} color={meta.color} />
        </View>

        <View className="ml-3 flex-1">
          <View className="flex-row items-start">
            <Text
              numberOfLines={1}
              className={`font-sans flex-1 pr-2 text-sm leading-5 ${
                isRead
                  ? "text-[#43474d]"
                  : "font-semibold text-[#121c2a]"
              }`}
            >
              {notification.title}
            </Text>
            {isUnread ? (
              <View className="mt-[6px] h-2 w-2 rounded-full bg-[#ed7658]" />
            ) : null}
          </View>

          <Text
            numberOfLines={3}
            className={`font-sans pt-[2px] text-xs leading-4 ${
              isMuted ? "text-[#74777e]" : "text-[#43474d]"
            }`}
          >
            {notification.body}
          </Text>

          <View className="flex-row items-center justify-between pt-[6px]">
            <Text className="font-sans text-[11px] leading-[14px] text-[#74777e]">
              {time}
            </Text>
            {chip ? (
              <View
                className="rounded-full px-2 py-[2px]"
                style={{ backgroundColor: chip.background }}
              >
                <Text
                  className="font-sans text-[10px] font-semibold leading-[14px]"
                  style={{ color: chip.color }}
                >
                  {chip.label}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
});
