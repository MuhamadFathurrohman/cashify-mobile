import { KeyboardScreen } from "@/components/ui/KeyboardScreen";
import { notify } from "@/components/ui/notify";
import { SkeletonBlock, SkeletonPulse } from "@/components/ui/Skeleton";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import {
    useLinkWhatsApp,
    useWhatsAppStatus,
} from "@/features/whatsapp/useWhatsApp";
import { describeLinkError } from "@/features/whatsapp/whatsappErrors";
import { WhatsAppPhoneForm } from "@/features/whatsapp/WhatsAppPhoneForm";
import { normalizePhone } from "@/features/whatsapp/phoneInput";
import { useKeyboardAwareScreen } from "@/hooks/useKeyboardAwareScreen";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// Tombol "Lewati" dan StepDots sengaja tidak ada: ini bukan langkah onboarding.
export default function LinkWhatsAppScreen() {
    const router = useRouter();
    const { mutate: linkWhatsApp, isPending: isLinking } = useLinkWhatsApp();
    const { data: status, isPending: isChecking } = useWhatsAppStatus();

    const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
    const { scrollRef, keyboardVisible, onLayout } = useKeyboardAwareScreen({
        scrollTo: phoneRef,
        delay: 200,
    });

    const [phone, setPhone] = useState("");
    const [phoneError, setPhoneError] = useState<string | null>(null);
    const routedRef = useRef(false);

    useEffect(() => {
        if (!status || routedRef.current) return;
        routedRef.current = true;
        if (status.status === "pending" && status.masked_phone) {
            router.replace({
                pathname: "/whatsapp-link/verify",
                params: { maskedPhone: status.masked_phone, fresh: "0" },
            });
        }
    }, [status, router]);

    const handleChangePhone = useCallback((text: string) => {
        setPhone(text.replace(/\D/g, ""));
        setPhoneError(null);
    }, []);

    const handleLink = () => {
        const e164 = normalizePhone(phone);
        if (!e164) {
            setPhoneError(phone ? "Nomor tidak valid" : "Nomor WhatsApp wajib diisi");
            return;
        }
        Keyboard.dismiss();
        linkWhatsApp(
            { phone: e164 },
            {
                onSuccess: (data) => {
                    router.push({
                        pathname: "/whatsapp-link/verify",
                        params: { maskedPhone: data.masked_phone, fresh: "1" },
                    });
                },
                onError: (err) => {
                    notify.error("Gagal Menghubungkan", describeLinkError(err));
                },
            },
        );
    };

    const isBusy = isLinking;

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Hubungkan WhatsApp"
                subtitle="Catat transaksi otomatis lewat chat"
                onClose={() => router.back()}
                leadingIcon="back"
            />

            <KeyboardScreen
                scrollRef={scrollRef}
                contentContainerClassName="px-5 pb-6"
                keyboardDismissMode="on-drag"
                onLayout={onLayout}
                footer={
                    <View className="px-5 pt-2 pb-6">
                        {status?.status === "verified" ? (
                            <TouchableOpacity
                                className="h-[54px] w-full items-center justify-center rounded-[16px] bg-[#006c50]"
                                onPress={() => router.back()}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                            >
                                <Text className="font-sans text-white text-[15px] font-semibold leading-[22px]">
                                    Selesai
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                className="h-[54px] w-full items-center justify-center rounded-[16px] bg-[#006c50]"
                                onPress={handleLink}
                                disabled={isBusy || isChecking}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                            >
                                {isBusy ? (
                                    <ActivityIndicator size="small" color="#ffffff" />
                                ) : (
                                    <Text className="font-sans text-white text-[15px] font-semibold leading-[22px]">
                                        Hubungkan WhatsApp
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                        {status?.status !== "verified" ? (
                            <Text className="font-sans mt-3 text-center text-[11px] leading-[16px] text-[#74777e]">
                                Nomormu tidak akan dibagikan ke pihak ketiga.
                            </Text>
                        ) : null}
                    </View>
                }
            >
                {isChecking ? (
                    <SkeletonPulse accessibilityLabel="Memuat status WhatsApp">
                        <View className="mt-4 gap-4 rounded-[24px] bg-white px-[25px] py-[22px]">
                            <SkeletonBlock className="h-5 w-[180px] rounded-md" />
                            <SkeletonBlock className="h-3 w-full rounded-md" />
                            <SkeletonBlock className="h-[50px] w-full rounded-[16px]" />
                        </View>
                    </SkeletonPulse>
                ) : status?.status === "verified" ? (
                    <View className="mt-4 items-center gap-3 rounded-[24px] border border-[rgba(222,233,252,0.4)] bg-white px-[25px] py-[28px]">
                        <View className="h-16 w-16 items-center justify-center rounded-full bg-[#006c50]">
                            <Ionicons name="checkmark" size={32} color="#ffffff" />
                        </View>
                        <Text className="font-sans text-center text-[20px] font-bold leading-[25px] text-[#001d37]">
                            WhatsApp Sudah Terhubung
                        </Text>
                        {status.masked_phone ? (
                            <Text className="font-sans text-center text-[13px] leading-[21px] text-[#74777e]">
                                {status.masked_phone} sudah tertaut ke akunmu.
                            </Text>
                        ) : null}
                    </View>
                ) : (
                    <WhatsAppPhoneForm
                        phone={phone}
                        onChangePhone={handleChangePhone}
                        phoneError={phoneError}
                        isBusy={isBusy}
                        keyboardVisible={keyboardVisible}
                        inputRef={phoneRef}
                    />
                )}
            </KeyboardScreen>
        </View>
    );
}
