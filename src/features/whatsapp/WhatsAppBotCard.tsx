import { notify } from "@/components/ui/notify";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Clipboard from "expo-clipboard";
import { Linking, Text, TouchableOpacity, View } from "react-native";

const BOT_WA_NUMBER = "62895379035267";

function formatBotNumber(digits: string): string {
    const national = digits.replace(/^62/, "");
    return `+62 ${national.slice(0, 3)}-${national.slice(3, 7)}-${national.slice(7)}`;
}

export const BOT_DISPLAY = formatBotNumber(BOT_WA_NUMBER);
const BOT_COPY = `+62${BOT_WA_NUMBER.replace(/^62/, "")}`;

// Blok nomor bot dipakai ulang oleh layar sukses onboarding dan oleh alur
// tautan ulang pasca-onboarding.
export function WhatsAppBotCard() {
    const handleCopyBot = async () => {
        try {
            await Clipboard.setStringAsync(BOT_COPY);
            notify.success("Nomor Disalin", "Nomor bot Cashify siap ditempel.");
        } catch {
            notify.error("Gagal Menyalin", "Coba lagi.");
        }
    };

    return (
        <View className="w-full items-center gap-1 pb-5">
            <Text className="font-sans text-[#74777e] text-[11px] font-normal leading-[16px]">
                Nomor bot Cashify
            </Text>
            <TouchableOpacity
                onPress={handleCopyBot}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
                className="flex-row items-center gap-2 px-4 py-2 rounded-full"
                style={{ backgroundColor: "rgba(127,249,204,0.15)" }}
                accessibilityRole="button"
                accessibilityLabel={`Salin nomor bot ${BOT_DISPLAY}`}
            >
                <Ionicons name="logo-whatsapp" size={14} color="#006c50" />
                <Text className="font-sans text-[#006c50] text-[13px] font-semibold leading-[19px]">
                    {BOT_DISPLAY}
                </Text>
                <Ionicons name="copy-outline" size={13} color="#006c50" />
            </TouchableOpacity>
        </View>
    );
}

export function WhatsAppOpenBotButton() {
    return (
        <TouchableOpacity
            className="h-[54px] w-full rounded-[16px] flex-row gap-2 items-center justify-center bg-[#006c50]"
            style={{
                shadowColor: "#006c50",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.22,
                shadowRadius: 10,
                elevation: 4,
            }}
            onPress={() => void Linking.openURL(`https://wa.me/${BOT_WA_NUMBER}`)}
            activeOpacity={0.85}
            accessibilityRole="button"
        >
            <Ionicons name="logo-whatsapp" size={18} color="#ffffff" />
            <Text className="font-sans text-white text-[16px] font-semibold tracking-[-0.16px] leading-[22px]">
                Buka WhatsApp
            </Text>
        </TouchableOpacity>
    );
}
