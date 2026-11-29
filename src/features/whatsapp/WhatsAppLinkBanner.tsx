import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";

interface WhatsAppLinkBannerProps {
    // "banner" = ringkas di Beranda; "card" = kartu penuh di Profil.
    variant: "banner" | "card";
    status?: "unlinked" | "pending" | "verified";
    onPress: () => void;
    // Hanya dipakai varian banner: tutup untuk sesi ini.
    onDismiss?: () => void;
}

// Satu komponen untuk dua penempatan. Tidak menampilkan StepDots atau "Lewati":
// pengingat ini bukan langkah onboarding.
export function WhatsAppLinkBanner({
    variant,
    status,
    onPress,
    onDismiss,
}: WhatsAppLinkBannerProps) {
    if (status === "verified") return null;

    const title =
        status === "pending" ? "Verifikasi WhatsApp" : "Hubungkan WhatsApp";

    if (variant === "banner") {
        return (
            <View className="mt-3 flex-row items-center gap-3 rounded-2xl border border-[rgba(0,108,80,0.2)] bg-[rgba(127,249,204,0.18)] px-4 py-3">
                <Ionicons name="logo-whatsapp" size={22} color="#006c50" />
                <Pressable
                    onPress={onPress}
                    className="flex-1"
                    accessibilityRole="button"
                    accessibilityLabel={title}
                >
                    <Text className="font-sans text-sm font-semibold leading-[18px] text-[#001d37]">
                        {title}
                    </Text>
                    <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                        Catat transaksi otomatis lewat chat
                    </Text>
                </Pressable>
                {onDismiss ? (
                    <Pressable
                        onPress={onDismiss}
                        hitSlop={8}
                        className="h-7 w-7 items-center justify-center rounded-full"
                        accessibilityRole="button"
                        accessibilityLabel="Tutup pengingat"
                    >
                        <Ionicons name="close" size={16} color="#74777e" />
                    </Pressable>
                ) : null}
            </View>
        );
    }

    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center gap-3 rounded-[16px] border border-[rgba(0,108,80,0.2)] bg-[rgba(127,249,204,0.18)] p-4"
            android_ripple={{ color: "rgba(0,0,0,0.04)" }}
            accessibilityRole="button"
            accessibilityLabel={title}
        >
            <Ionicons name="logo-whatsapp" size={24} color="#006c50" />
            <View className="flex-1">
                <Text className="font-sans text-[14px] font-semibold leading-[20px] text-[#001d37]">
                    {title}
                </Text>
                <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                    Catat transaksi otomatis lewat chat
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#006c50" />
        </Pressable>
    );
}
