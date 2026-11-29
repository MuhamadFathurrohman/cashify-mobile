import { formatCountdown } from "@/utils/duration";
import type { ComponentRef, RefObject } from "react";
import {
    ActivityIndicator,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN = 60;

interface OtpInputProps {
    value: string;
    onChange: (value: string) => void;
    hasError: boolean;
    editable: boolean;
    inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
}

function OtpInput({
    value,
    onChange,
    hasError,
    editable,
    inputRef,
}: OtpInputProps) {
    const digits = value.split("");

    return (
        <TouchableOpacity
            activeOpacity={1}
            onPress={() => inputRef.current?.focus()}
            accessibilityLabel="Kotak input kode OTP"
        >
            <View className="w-full flex-row justify-center gap-2">
                {Array.from({ length: OTP_LENGTH }).map((_, i) => {
                    const filled = digits[i] !== undefined;
                    const isActive = i === digits.length && editable;
                    return (
                        <View
                            key={i}
                            style={{
                                flex: 1,
                                maxWidth: 46,
                                height: 54,
                                borderRadius: 14,
                                borderWidth: 1.5,
                                borderColor: hasError
                                    ? "#f87171"
                                    : isActive
                                      ? "#006c50"
                                      : filled
                                        ? "#001d37"
                                        : "rgba(196,198,206,0.5)",
                                backgroundColor: "#fff",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Text
                                className="font-sans"
                                style={{
                                    fontSize: 22,
                                    fontWeight: "700",
                                    color: "#001d37",
                                    letterSpacing: -0.5,
                                }}
                            >
                                {digits[i] ?? ""}
                            </Text>
                        </View>
                    );
                })}
            </View>

            <TextInput
                className="font-sans"
                ref={inputRef}
                value={value}
                onChangeText={(text) => {
                    const clean = text.replace(/\D/g, "").slice(0, OTP_LENGTH);
                    onChange(clean);
                }}
                keyboardType="number-pad"
                maxLength={OTP_LENGTH}
                autoFocus
                caretHidden
                style={{
                    position: "absolute",
                    opacity: 0,
                    width: 1,
                    height: 1,
                }}
                editable={editable}
                accessibilityElementsHidden
                importantForAccessibility="no"
            />
        </TouchableOpacity>
    );
}

interface WhatsAppOtpFormProps {
    otp: string;
    onChangeOtp: (value: string) => void;
    otpError: string | null;
    maskedPhone: string;
    cooldown: number;
    isVerifying: boolean;
    isResending: boolean;
    isBusy: boolean;
    onResend: () => void;
    inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
}

// Kotak OTP, pesan galat, dan kirim ulang. Tidak menaruh logika onboarding,
// auto-submit, atau back handler — semuanya tetap di layar pemanggil.
export function WhatsAppOtpForm({
    otp,
    onChangeOtp,
    otpError,
    maskedPhone,
    cooldown,
    isVerifying,
    isResending,
    isBusy,
    onResend,
    inputRef,
}: WhatsAppOtpFormProps) {
    return (
        <View
            className="w-full rounded-[24px] bg-white px-[25px] py-[22px] mt-4 gap-5"
            style={{
                borderWidth: 1,
                borderColor: "rgba(222,233,252,0.4)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.04,
                shadowRadius: 20,
                elevation: 3,
            }}
        >
            <View className="items-center gap-[6px]">
                <Text className="font-sans text-[#001d37] text-[20px] font-bold tracking-[-0.5px] leading-[25px] text-center">
                    Masukkan Kode OTP
                </Text>
                <Text className="font-sans text-[#74777e] text-[13px] font-normal leading-[20px] text-center">
                    Kode 6 digit dikirim ke WhatsApp{"\n"}
                    <Text className="font-sans text-[#001d37] font-semibold">
                        {maskedPhone}
                    </Text>
                </Text>
            </View>

            <View style={{ height: 1, backgroundColor: "#dee9fc" }} />

            <OtpInput
                value={otp}
                onChange={onChangeOtp}
                hasError={!!otpError}
                editable={!isBusy}
                inputRef={inputRef}
            />

            <View className="min-h-[16px] justify-center">
                {otpError ? (
                    <Text className="font-sans text-red-500 text-[12px] leading-[16px] text-center">
                        {otpError}
                    </Text>
                ) : null}
            </View>

            <View className="items-center">
                <View className="h-[18px] justify-center">
                    {cooldown > 0 ? (
                        <Text className="font-sans text-[#74777e] text-[12px] font-normal leading-[18px]">
                            Kirim ulang dalam{" "}
                            <Text className="font-sans text-[#001d37] font-semibold">
                                {formatCountdown(cooldown)}
                            </Text>
                        </Text>
                    ) : (
                        <TouchableOpacity
                            onPress={onResend}
                            disabled={isResending || isVerifying}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            accessibilityRole="button"
                        >
                            {isResending ? (
                                <ActivityIndicator size="small" color="#006c50" />
                            ) : (
                                <Text className="font-sans text-[#006c50] text-[12px] font-semibold leading-[18px]">
                                    Kirim ulang kode
                                </Text>
                            )}
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}
