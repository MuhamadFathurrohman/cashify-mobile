import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface NotificationsHeaderProps {
  // Subjudul mengikuti status badge: "Ada yang belum dibaca" / "Semua sudah dibaca".
  subtitle: string;
  onBack: () => void;
}

// Header layar notifikasi. Pola dan ukuran mengikuti TransactionHeader
// (ikon kiri 40×40, judul + subjudul di tengah, spacer kanan 40).
export function NotificationsHeader({
  subtitle,
  onBack,
}: NotificationsHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="bg-[#f8f9ff] px-5 pb-2"
      style={{ paddingTop: insets.top + 8 }}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          className="h-10 w-10 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={22} color="#121c2a" />
        </Pressable>

        <View className="items-center">
          <Text
            numberOfLines={1}
            className="font-sans text-base font-semibold leading-[22px] tracking-[-0.16px] text-[#121c2a]"
          >
            Notifikasi
          </Text>
          <Text
            numberOfLines={1}
            className="font-sans text-[10px] font-semibold leading-[14px] tracking-[0.4px] text-[#43474d]"
          >
            {subtitle}
          </Text>
        </View>

        <View className="h-10 w-10" />
      </View>
    </View>
  );
}
