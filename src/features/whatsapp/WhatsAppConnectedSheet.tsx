import { WhatsAppBotCard, WhatsAppOpenBotButton } from "@/features/whatsapp/WhatsAppBotCard";
import { useBottomSheetDismiss } from "@/hooks/useBottomSheetDismiss";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
    Animated,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

interface WhatsAppConnectedSheetProps {
    visible: boolean;
    onClose: () => void;
    maskedPhone?: string | null;
}

type PanHandlers = ReturnType<typeof useBottomSheetDismiss>["panHandlers"];

function SheetBody({
    maskedPhone,
    panHandlers,
}: {
    maskedPhone?: string | null;
    panHandlers: PanHandlers;
}) {
    const insets = useSafeAreaInsets();

    return (
        <View
            className="w-full rounded-t-[24px] bg-white"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
            {/* Handle dan judul bisa digeser ke bawah untuk menutup sheet. */}
            <View {...panHandlers} className="items-center justify-center py-3">
                <View className="h-1 w-10 rounded-full bg-[rgba(196,198,206,0.8)]" />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
            >
                <View className="items-center gap-3 pt-2">
                    <View className="h-16 w-16 items-center justify-center rounded-2xl bg-[#eff4ff]">
                        <Ionicons name="logo-whatsapp" size={32} color="#006c50" />
                    </View>
                    <Text className="font-sans text-base font-semibold leading-[22px] text-[#121c2a]">
                        WhatsApp Sudah Terhubung
                    </Text>
                    <Text className="font-sans text-xs leading-4 text-[#43474d]">
                        {maskedPhone
                            ? `${maskedPhone} terhubung ke akunmu.`
                            : "Nomor pencatatan otomatis aktif."}
                    </Text>
                    <Text className="font-sans mt-1 text-xs leading-4 text-[#74777e]">
                        Kirim pesan ke bot Cashify untuk mencatat transaksi tanpa
                        membuka aplikasi.
                    </Text>
                </View>

                <View className="mt-5">
                    <WhatsAppBotCard />
                    <WhatsAppOpenBotButton />
                </View>
            </ScrollView>
        </View>
    );
}

export function WhatsAppConnectedSheet({
    visible,
    onClose,
    maskedPhone,
}: WhatsAppConnectedSheetProps) {
    const { height: windowHeight } = useWindowDimensions();
    const sheetHeight = Math.round(windowHeight * 0.6);
    const { translateY, backdropOpacity, panHandlers, requestClose } =
        useBottomSheetDismiss({ visible, sheetHeight, onClose });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={requestClose}
        >
            <SafeAreaProvider style={StyleSheet.absoluteFill}>
                <View style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
                    <Pressable onPress={requestClose} style={StyleSheet.absoluteFill}>
                        <Animated.View
                            style={[
                                StyleSheet.absoluteFill,
                                { backgroundColor: "rgba(0,0,0,0.4)", opacity: backdropOpacity },
                            ]}
                        />
                    </Pressable>

                    <Animated.View
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            transform: [{ translateY }],
                        }}
                    >
                        <SheetBody maskedPhone={maskedPhone} panHandlers={panHandlers} />
                    </Animated.View>
                </View>
            </SafeAreaProvider>
        </Modal>
    );
}
