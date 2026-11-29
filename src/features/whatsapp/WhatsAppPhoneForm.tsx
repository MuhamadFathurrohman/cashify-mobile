import { formatPhoneDisplay } from "@/features/whatsapp/phoneInput";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { ComponentRef, RefObject } from "react";
import { Image, Text, TextInput, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

const iconWhatsapp = require("@/assets/icons/icon-whatsapp.png");

const FEATURES = [
    {
        icon: "chatbubble-outline" as const,
        label: "Catat transaksi cukup dengan chat WhatsApp",
    },
    {
        icon: "create-outline" as const,
        label: "Ketik pengeluaran, bot langsung mencatatnya",
    },
    {
        icon: "checkmark-circle-outline" as const,
        label: "Transaksi tersimpan otomatis tanpa buka app",
    },
] as const;

interface WhatsAppPhoneFormProps {
    phone: string;
    onChangePhone: (text: string) => void;
    phoneError: string | null;
    isBusy: boolean;
    keyboardVisible: boolean;
    inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
}

// Kartu input nomor, dipakai bersama oleh onboarding dan halaman tautan ulang
// pasca-onboarding. Tidak memuat StepDots, tombol Lewati, atau logika selesai
// onboarding — semuanya tetap menjadi tanggung jawab layar pemanggil.
export function WhatsAppPhoneForm({
    phone,
    onChangePhone,
    phoneError,
    isBusy,
    keyboardVisible,
    inputRef,
}: WhatsAppPhoneFormProps) {
    return (
        <Animated.View
            layout={LinearTransition.duration(180)}
            className="w-full rounded-[24px] bg-white px-[25px] py-[22px] mt-1 gap-4"
            style={{
                borderWidth: 1,
                borderColor: "rgba(222,233,252,0.4)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 1,
                elevation: 1,
            }}
        >
            <View className="gap-[5px]">
                <View className="flex-row items-center gap-2">
                    <Image
                        source={iconWhatsapp}
                        className="h-9 w-9"
                        resizeMode="contain"
                    />
                    <Text className="font-sans text-[#001d37] text-[20px] font-bold tracking-[-0.5px] leading-[25px]">
                        Hubungkan WhatsApp
                    </Text>
                </View>
                <Text className="font-sans text-[#74777e] text-[13px] font-normal leading-[21px]">
                    Catat pengeluaran dan pemasukan langsung dari WhatsApp-mu.
                </Text>
            </View>

            <View style={{ height: 1, backgroundColor: "#dee9fc" }} />

            {!keyboardVisible && (
                <Animated.View exiting={FadeOut.duration(120)}>
                    <View>
                        {FEATURES.map((feature) => (
                            <View
                                key={feature.label}
                                className="flex-row items-center gap-3 py-[9px]"
                            >
                                <Ionicons
                                    name={feature.icon}
                                    size={16}
                                    color="#006c50"
                                />
                                <Text className="font-sans text-[#43474d] text-[13px] font-normal leading-[18px] flex-1">
                                    {feature.label}
                                </Text>
                            </View>
                        ))}
                    </View>
                    <View style={{ height: 1, backgroundColor: "#dee9fc" }} />
                </Animated.View>
            )}

            <View className="gap-2">
                <Text className="font-sans text-[#001d37] text-[12px] font-semibold tracking-[-0.3px] leading-[18px]">
                    Nomor WhatsApp
                </Text>

                <View className="flex-row items-center gap-[10px]">
                    <View
                        className="h-[50px] px-[14px] items-center justify-center rounded-[12px]"
                        style={{ backgroundColor: "#dee9fc" }}
                    >
                        <Text className="font-sans text-[#001d37] text-[14px] font-medium leading-[21px]">
                            +62
                        </Text>
                    </View>

                    <View
                        className="flex-1 h-[50px] rounded-[16px] bg-white px-[16px] justify-center"
                        style={{
                            borderWidth: 1,
                            borderColor: phoneError ? "#f87171" : "#dee9fc",
                        }}
                    >
                        <TextInput
                            ref={inputRef}
                            value={formatPhoneDisplay(phone)}
                            onChangeText={onChangePhone}
                            keyboardType="phone-pad"
                            placeholder="812-3456-7890"
                            placeholderTextColor="rgba(116,119,126,0.7)"
                            className="font-sans text-[#001d37] text-[14px] font-normal leading-[21px]"
                            style={{ padding: 0 }}
                            underlineColorAndroid="transparent"
                            editable={!isBusy}
                            maxLength={16}
                            accessibilityLabel="Nomor WhatsApp tanpa kode negara"
                        />
                    </View>
                </View>

                {phoneError ? (
                    <Text className="font-sans text-red-500 text-[11px] leading-[14px] pl-[4px]">
                        {phoneError}
                    </Text>
                ) : (
                    <Text className="font-sans text-[#74777e] text-[11px] font-normal leading-[16.5px]">
                        Contoh: 812-3456-7890
                    </Text>
                )}
            </View>
        </Animated.View>
    );
}
