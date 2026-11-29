import { AmbientBlob } from "@/components/ui/AmbientBlob";
import { KeyboardScreen } from "@/components/ui/KeyboardScreen";
import { notify } from "@/components/ui/notify";
import { useCompleteOnboarding } from "@/features/profile/useProfile";
import { WhatsAppBotCard, WhatsAppOpenBotButton } from "@/features/whatsapp/WhatsAppBotCard";
import { OTP_LENGTH, RESEND_COOLDOWN, WhatsAppOtpForm } from "@/features/whatsapp/WhatsAppOtpForm";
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
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ComponentRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  BackHandler,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Komponen ─────────────────────────────────────────────────────────────────
type ScreenState = "input" | "success";

export default function WhatsAppVerifyScreen() {
  const router = useRouter();
  // maskedPhone dari server. fresh="1": OTP baru saja dikirim dari layar sebelumnya;
  // fresh="0": dilanjutkan dari OTP pending (waktu kirim tidak diketahui)
  const params = useLocalSearchParams<{
    maskedPhone?: string;
    fresh?: string;
  }>();
  const phoneDisplay = params.maskedPhone ?? "+62 xxx-xxxx-xxxx";

  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyWhatsApp();
  const { mutate: resendOtp, isPending: isResending } = useResendWhatsAppOtp();
  const { mutateAsync: completeOnboarding, isPending: isFinishing } =
    useCompleteOnboarding();

  const insets = useSafeAreaInsets();
  const otpInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { scrollRef, keyboardVisible, onLayout } = useKeyboardAwareScreen({
    scrollTo: otpInputRef,
    delay: 200,
  });

  const [screenState, setScreenState] = useState<ScreenState>("input");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  // Saat dilanjutkan dari OTP pending, jeda mulai dari 0; batas sebenarnya
  // dijaga backend (429) dan disinkronkan di handleResend
  const [cooldown, setCooldown] = useState(
    params.fresh === "1" ? RESEND_COOLDOWN : 0,
  );

  const isBusy = isVerifying || isResending;

  // Animasi sukses
  const iconScale = useSharedValue(0.85);
  const iconOpacity = useSharedValue(0);
  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
    transform: [{ scale: iconScale.value }],
  }));

  // Cooldown timer kirim ulang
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

  // Blokir hardware back saat state sukses
  useEffect(() => {
    if (screenState !== "success") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, [screenState]);

  // Animasi masuk saat sukses
  const triggerSuccessAnimation = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability
    iconScale.value = withTiming(1, { duration: 350 });
    // eslint-disable-next-line react-hooks/immutability
    iconOpacity.value = withTiming(1, { duration: 350 });
  }, [iconScale, iconOpacity]);

  const submitOtp = useCallback(
    (code: string) => {
      verifyOtp(
        { code },
        {
          onSuccess: () => {
            setScreenState("success");
            triggerSuccessAnimation();
          },
          onError: (err) => {
            // Reset OTP agar user tidak edit parsial — lebih mudah ketik ulang
            setOtp("");
            setOtpError(describeVerifyError(err));
          },
        },
      );
    },
    [verifyOtp, triggerSuccessAnimation],
  );

  const autoSubmittedRef = useRef(false);

  // Kirim otomatis setelah 6 digit terisi, tetapi tombol tetap tersedia
  useEffect(() => {
    if (otp.length < OTP_LENGTH) {
      autoSubmittedRef.current = false;
      return;
    }
    if (
      otp.length !== OTP_LENGTH ||
      isBusy ||
      screenState !== "input" ||
      autoSubmittedRef.current
    ) {
      return;
    }
    const timer = setTimeout(() => {
      autoSubmittedRef.current = true;
      submitOtp(otp);
    }, 500);
    return () => clearTimeout(timer);
  }, [otp, isBusy, screenState, submitOtp]);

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
        // Selaraskan hitung mundur dengan sisa jeda dari backend bila singkat;
        // batas harian yang panjang cukup ditampilkan lewat pesan
        const retryAfter = getRetryAfterSeconds(err);
        if (retryAfter && retryAfter <= RESEND_COOLDOWN) {
          setCooldown(retryAfter);
        }
        notify.error("Gagal Mengirim", describeResendError(err));
      },
    });
  };

  // Tandai onboarding selesai di server; setUser membuat guard memindahkan ke tabs,
  // jadi tidak ada router.replace di sini
  const handleFinish = async () => {
    try {
      await completeOnboarding(undefined);
    } catch {
      notify.error("Gagal Menyelesaikan", "Periksa koneksi, lalu coba lagi.");
    }
  };

  const footerPadding = keyboardVisible ? 12 : insets.bottom + 16;

  // ── State: sukses ────────────────────────────────────────────────────────────
  if (screenState === "success") {
    return (
      <View className="flex-1 bg-[#f8f9ff]">
        <AmbientBlob
          color="green"
          className="right-[-80px] top-[-96px] w-[288px] h-[288px]"
        />
        <AmbientBlob
          color="blue"
          className="left-[-80px] bottom-[-96px] w-[288px] h-[288px]"
        />

        {/* Header — tanpa tombol back. Setelah verifikasi berhasil, satu-satunya
            jalan keluar adalah tombol lanjut di bawah kartu. */}
        <View
          className="flex-row items-center justify-between px-5"
          style={{ paddingTop: insets.top + 16, paddingBottom: 8 }}
        >
          <View className="w-[22px]" />
          <Text className="font-sans text-[#001d37] text-[16px] font-semibold tracking-[-0.08px] leading-[24px]">
            Verifikasi WhatsApp
          </Text>
          <View className="w-[22px]" />
        </View>

        <View
          className="flex-1 px-5 justify-center"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <View
            className="w-full rounded-[28px] bg-white px-7 pt-7 pb-7 items-center"
            style={{
              shadowColor: "#001d37",
              shadowOffset: { width: 0, height: 14 },
              shadowOpacity: 0.06,
              shadowRadius: 20,
              elevation: 4,
            }}
          >
            {/* Ikon centang animasi */}
            <Animated.View
              style={iconStyle}
              className="h-[112px] w-[112px] items-center justify-center rounded-full bg-[rgba(127,249,204,0.25)]"
            >
              <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-[#006c50]">
                <Ionicons name="checkmark" size={40} color="#ffffff" />
              </View>
            </Animated.View>

            {/* Teks */}
            <View className="items-center pt-5 pb-2">
              <Text className="font-sans text-[#001d37] text-[22px] font-bold leading-[27.5px] text-center">
                WhatsApp Terhubung!
              </Text>
            </View>
            <Text className="font-sans text-[#43474d] text-[13px] font-normal leading-[21px] text-center pb-5">
              Mulai kirim pesan ke bot Cashify untuk mencatat transaksimu kapan
              saja.
            </Text>

            {/* Divider */}
            <View
              style={{ height: 1, backgroundColor: "#dee9fc", width: "100%" }}
              className="mb-5"
            />

            {/* Info nomor bot — ditekan untuk menyalin */}
            <WhatsAppBotCard />

            {/* Tombol buka WhatsApp */}
            <WhatsAppOpenBotButton />

            {/* Link sekunder ke dashboard */}
            <TouchableOpacity
              onPress={handleFinish}
              disabled={isFinishing}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="pt-4"
              accessibilityRole="button"
            >
              {isFinishing ? (
                <ActivityIndicator size="small" color="#74777e" />
              ) : (
                <Text className="font-sans text-[#74777e] text-[12px] font-normal leading-[18px] text-center">
                  Lanjut ke Beranda
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ── State: input OTP ─────────────────────────────────────────────────────────
  return (
    <View className="flex-1 bg-[#f8f9ff]">
      <AmbientBlob
        color="green"
        className="right-[-80px] top-[-64px] w-[288px] h-[288px]"
      />
      <AmbientBlob
        color="blue"
        className="left-[-80px] bottom-[-80px] w-[320px] h-[320px]"
      />

      {/* Header — hanya back + judul, tanpa Lewati. Tetap diam saat keyboard terbuka. */}
      <View
        className="flex-row items-center justify-between px-5"
        style={{ paddingTop: insets.top + 16, paddingBottom: 8 }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          disabled={isBusy}
        >
          <Ionicons name="arrow-back" size={22} color="#001d37" />
        </TouchableOpacity>
        <Text className="font-sans text-[#001d37] text-[16px] font-semibold tracking-[-0.08px] leading-[24px]">
          Verifikasi WhatsApp
        </Text>
        {/* Spacer agar judul tetap tengah */}
        <View style={{ width: 22 }} />
      </View>

      <KeyboardScreen
        className="bg-none"
        scrollRef={scrollRef}
        contentContainerClassName="px-5 pb-6"
        keyboardDismissMode="on-drag"
        onLayout={onLayout}
        footer={
          <View className="px-5 pt-2" style={{ paddingBottom: footerPadding }}>
            <TouchableOpacity
              className="h-[54px] w-full rounded-[16px] items-center justify-center bg-[#006c50]"
              style={{
                shadowColor: "#006c50",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.18,
                shadowRadius: 6,
                elevation: 3,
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
                <Text className="font-sans text-white text-[16px] font-semibold tracking-[-0.16px] leading-[24px]">
                  Verifikasi
                </Text>
              )}
            </TouchableOpacity>

            {/* Catatan keamanan */}
            <View className="flex-row items-center justify-center gap-[6px] pt-3">
              <Ionicons
                name="shield-checkmark-outline"
                size={12}
                color="rgba(116,119,126,0.8)"
              />
              <Text className="font-sans text-[rgba(116,119,126,0.8)] text-[11px] font-normal leading-[16.5px]">
                Kode hanya berlaku sekali dan akan kedaluwarsa
              </Text>
            </View>
          </View>
        }
      >
        <View>
          {/* ── Kartu konten ── */}
          <WhatsAppOtpForm
            otp={otp}
            onChangeOtp={(val) => {
              setOtp(val);
              if (otpError) setOtpError(null);
            }}
            otpError={otpError}
            maskedPhone={phoneDisplay}
            cooldown={cooldown}
            isVerifying={isVerifying}
            isResending={isResending}
            isBusy={isBusy}
            onResend={handleResend}
            inputRef={otpInputRef}
          />
        </View>
      </KeyboardScreen>
    </View>
  );
}
