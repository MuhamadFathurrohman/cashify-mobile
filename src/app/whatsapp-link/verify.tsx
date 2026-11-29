import { KeyboardScreen } from "@/components/ui/KeyboardScreen";
import { notify } from "@/components/ui/notify";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import { WhatsAppBotCard, WhatsAppOpenBotButton } from "@/features/whatsapp/WhatsAppBotCard";
import {
    OTP_LENGTH,
    RESEND_COOLDOWN,
    WhatsAppOtpForm,
} from "@/features/whatsapp/WhatsAppOtpForm";
import {
    useResendWhatsAppOtp,
    useVerifyWhatsApp,
} from "@/features/whatsapp/useWhatsApp";
import {
    describeResendError,
    describeVerifyError,
    getRetryAfterSeconds,
} from "@/features/whatsapp/whatsappErrors";
import { useKeyboardAwareScreen } from "@/hooks/useKeyboardAwareScreen";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// Verifikasi OTP pasca-onboarding. Tidak memanggil useCompleteOnboarding dan
// tidak punya StepDots / Lewati: status onboarding sudah "ready".
export default function LinkWhatsAppVerifyScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useLocalSearchParams<{
        maskedPhone?: string;
        fresh?: string;
    }>();
    const phoneDisplay = params.maskedPhone ?? "+62 xxx-xxxx-xxxx";

    const { mutate: verifyOtp, isPending: isVerifying } = useVerifyWhatsApp();
    const { mutate: resendOtp, isPending: isResending } = useResendWhatsAppOtp();

    const otpRef = useRef<ComponentRef<typeof TextInput>>(null);
    const { scrollRef, onLayout } = useKeyboardAwareScreen({
        scrollTo: otpRef,
        delay: 200,
    });

    const [otp, setOtp] = useState("");
    const [otpError, setOtpError] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(
        params.fresh === "1" ? RESEND_COOLDOWN : 0,
    );
    const [verified, setVerified] = useState(false);

    const isBusy = isVerifying || isResending;

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const submitOtp = useCallback(
        (code: string) => {
            verifyOtp(
                { code },
                {
                    onSuccess: async () => {
                        setVerified(true);
                        await queryClient.invalidateQueries({
                            queryKey: ["whatsapp", "status"],
                        });
                        notify.success("WhatsApp Terhubung", "Sekarang kamu bisa mencatat lewat chat.");
                    },
                    onError: (err) => {
                        setOtp("");
                        setOtpError(describeVerifyError(err));
                    },
                },
            );
        },
        [verifyOtp, queryClient],
    );

    const autoSubmittedRef = useRef(false);
    useEffect(() => {
        if (otp.length < OTP_LENGTH) {
            autoSubmittedRef.current = false;
            return;
        }
        if (otp.length !== OTP_LENGTH || isBusy || verified || autoSubmittedRef.current) {
            return;
        }
        const timer = setTimeout(() => {
            autoSubmittedRef.current = true;
            submitOtp(otp);
        }, 500);
        return () => clearTimeout(timer);
    }, [otp, isBusy, verified, submitOtp]);

    const handleVerify = () => {
        if (otp.length < OTP_LENGTH) {
            setOtpError("Masukkan semua 6 digit kode");
            return;
        }
        setOtpError(null);
        autoSubmittedRef.current = true;
        submitOtp(otp);
    };

    const handleResend = () => {
        if (cooldown > 0 || isResending) return;
        resendOtp(undefined, {
            onSuccess: () => {
                setOtp("");
                setOtpError(null);
                setCooldown(RESEND_COOLDOWN);
                notify.success("Kode Terkirim", "Periksa WhatsApp-mu.");
            },
            onError: (err) => {
                const retryAfter = getRetryAfterSeconds(err);
                if (retryAfter && retryAfter <= RESEND_COOLDOWN) {
                    setCooldown(retryAfter);
                }
                notify.error("Gagal Mengirim", describeResendError(err));
            },
        });
    };

    if (verified) {
        return (
            <View className="flex-1 bg-[#f8f9ff]">
                <TransactionHeader
                    title="Verifikasi WhatsApp"
                    subtitle="Berhasil terhubung"
                    onClose={() => router.back()}
                    leadingIcon="back"
                />
                <View className="flex-1 items-center justify-center px-5" style={{ paddingBottom: 24 }}>
                    <View className="w-full items-center gap-3 rounded-[28px] bg-white px-7 py-7">
                        <View className="h-20 w-20 items-center justify-center rounded-full bg-[rgba(127,249,204,0.25)]">
                            <View className="h-16 w-16 items-center justify-center rounded-full bg-[#006c50]">
                                <Text className="font-sans text-white text-[32px]">✓</Text>
                            </View>
                        </View>
                        <Text className="font-sans text-center text-[22px] font-bold leading-[28px] text-[#001d37]">
                            WhatsApp Terhubung!
                        </Text>
                        <Text className="font-sans text-center text-[13px] leading-[21px] text-[#43474d]">
                            Mulai kirim pesan ke bot Cashify untuk mencatat transaksimu kapan saja.
                        </Text>
                        <WhatsAppBotCard />
                        <WhatsAppOpenBotButton />
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="py-3"
                            accessibilityRole="button"
                        >
                            <Text className="font-sans text-[12px] leading-[18px] text-[#74777e]">
                                Selesai
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Verifikasi WhatsApp"
                subtitle={phoneDisplay}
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
                        <TouchableOpacity
                            className="h-[54px] w-full items-center justify-center rounded-[16px] bg-[#006c50]"
                            style={{
                                opacity: otp.length < OTP_LENGTH && !isBusy ? 0.6 : 1,
                            }}
                            onPress={handleVerify}
                            disabled={isBusy || otp.length < OTP_LENGTH}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                        >
                            {isVerifying ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Text className="font-sans text-white text-[16px] font-semibold leading-[22px]">
                                    Verifikasi
                                </Text>
                            )}
                        </TouchableOpacity>
                        <Text className="font-sans mt-3 text-center text-[11px] leading-[16px] text-[#74777e]">
                            Kode hanya berlaku sekali dan akan kedaluwarsa
                        </Text>
                    </View>
                }
            >
                <WhatsAppOtpForm
                    otp={otp}
                    onChangeOtp={(val) => {
                        setOtp(val);
                        setOtpError(null);
                    }}
                    otpError={otpError}
                    maskedPhone={phoneDisplay}
                    cooldown={cooldown}
                    isVerifying={isVerifying}
                    isResending={isResending}
                    isBusy={isBusy}
                    onResend={handleResend}
                    inputRef={otpRef}
                />
            </KeyboardScreen>
        </View>
    );
}
