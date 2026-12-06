import { AmbientBlob } from "@/components/ui/AmbientBlob";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { KeyboardScreen } from "@/components/ui/KeyboardScreen";
import { notify } from "@/components/ui/notify";
import { useGoogleAuth, useLogin } from "@/features/auth/useAuth";
import {
  resolveGoogleAuthError,
  resolveGoogleSignInError,
} from "@/features/auth/googleAuthErrors";
import { requestGoogleIdToken } from "@/features/auth/googleSignIn";
import { useKeyboardAwareScreen } from "@/hooks/useKeyboardAwareScreen";
import { ApiRequestError } from "@/lib/api/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";

// ─── Skema Validasi ────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(1, "Password wajib diisi")
    .min(8, "Password minimal 8 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;

// ─── Aset lokal ───────────────────────────────────────────────────────────────
const logoIcon = require("@/assets/images/logo-icon-cashify.png");
const logoText = require("@/assets/images/logo-text-cashify.png");
const iconGoogle = require("@/assets/icons/icon-google.png");

function formatRetryAfter(seconds: number): string {
  return `${Math.max(1, Math.ceil(seconds / 60))} menit`;
}

// ─── Helper: terjemahkan ApiRequestError ke pesan pengguna ───────────────────
function resolveErrorMessage(error: Error): string {
  if (error instanceof ApiRequestError) {
    switch (error.code) {
      case "UNAUTHORIZED":
        return "Email atau password salah.";
      case "RATE_LIMITED": {
        const retryAfter = (error.details ?? []).find(
          (d) => typeof d.retry_after_seconds === "number",
        )?.retry_after_seconds;
        return retryAfter
          ? `Terlalu banyak percobaan masuk. Coba lagi dalam ${formatRetryAfter(retryAfter)}.`
          : "Terlalu banyak percobaan masuk. Coba lagi nanti.";
      }
      case "VALIDATION_ERROR":
        return error.message;
      default:
        return error.message ?? "Terjadi kesalahan. Coba lagi.";
    }
  }
  return "Tidak dapat terhubung ke server. Periksa koneksi kamu.";
}

// ─── Komponen ─────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();
  const { mutate: googleAuth, isPending: isGooglePending } = useGoogleAuth();
  const [isGoogleSigningIn, setGoogleSigningIn] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginForm) => {
    if (isPending || isGooglePending || isGoogleSigningIn) return;

    login(
      { email: data.email, password: data.password },
      {
        onError: (error) => {
          notify.error("Gagal Masuk", resolveErrorMessage(error));
        },
      },
    );
  };

  const handleGoogleLogin = async () => {
    if (isPending || isGooglePending || isGoogleSigningIn) return;

    setGoogleSigningIn(true);
    try {
      const idToken = await requestGoogleIdToken();
      if (!idToken) return; // pengguna menutup dialog Google

      googleAuth(
        { id_token: idToken },
        {
          onError: (error) => {
            notify.error("Gagal Masuk", resolveGoogleAuthError(error));
          },
        },
      );
    } catch (error) {
      const message = resolveGoogleSignInError(error);
      if (message) notify.error("Gagal Masuk", message);
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const googleRef = useRef<ComponentRef<typeof TouchableOpacity>>(null);
  const insets = useSafeAreaInsets();
  const { scrollRef, keyboardVisible, viewportHeight, onLayout } =
    useKeyboardAwareScreen({ scrollTo: googleRef });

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

      <KeyboardScreen
        className="bg-none"
        scrollRef={scrollRef}
        contentContainerClassName="grow"
        keyboardDismissMode="on-drag"
        onLayout={onLayout}
      >
        <View
          className="grow px-5 pt-20 gap-[75px] justify-between"
          style={viewportHeight > 0 ? { minHeight: viewportHeight } : undefined}
        >
          {/* ── Branding + Form ── */}
          <View className="w-full items-center">
            {/* Saat keyboard terbuka branding diringkas: ikon + wordmark
                berdampingan dan lebih kecil, supaya tombol Masuk & Google
                tetap terlihat di atas keyboard. */}
            <Animated.View
              layout={LinearTransition.duration(180)}
              style={{ width: "100%" }}
            >
              <View
                className={
                  keyboardVisible
                    ? "w-full flex-row items-center justify-center gap-[5px] pb-3"
                    : "w-full items-center"
                }
              >
                <Image
                  source={logoIcon}
                  className={
                    keyboardVisible ? "w-[60px] h-[60px]" : "w-[86px] h-[79px]"
                  }
                  resizeMode="contain"
                />

                <View
                  className={
                    keyboardVisible
                      ? "items-center"
                      : "w-full items-center pt-3 pb-6"
                  }
                >
                  <Image
                    source={logoText}
                    className={
                      keyboardVisible
                        ? "w-[77px] h-[24px] mt-3"
                        : "w-[87px] h-[27px]"
                    }
                    resizeMode="contain"
                  />
                </View>
              </View>
            </Animated.View>

            {/* Welcome section */}
            {!keyboardVisible && (
              <Animated.View
                exiting={FadeOut.duration(120)}
                style={{ width: "100%" }}
              >
                <View className="w-full items-center gap-1 pb-5">
                  <Text className="w-full font-sans text-[#001d37] text-[20px] font-semibold tracking-[-0.3px] text-center">
                    Selamat Datang Kembali
                  </Text>
                  <Text className="w-full font-sans text-[#43474d] text-[12px] font-normal text-center">
                    Masuk untuk melanjutkan pengelolaan keuanganmu.
                  </Text>
                </View>
              </Animated.View>
            )}

            {/* Form Card */}
            <Animated.View
              layout={LinearTransition.duration(180)}
              style={{ width: "100%" }}
            >
              <View
                className="w-full rounded-[28px] bg-white border border-[rgba(196,198,206,0.3)] p-[25px] gap-4"
                style={{
                  shadowColor: "#19324d",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.05,
                  shadowRadius: 20,
                  elevation: 3,
                }}
              >
                {/* Form fields */}
                <View className="w-full gap-3">
                  {/* Input Email */}
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <FloatingInput
                        label="Email"
                        placeholder="Masukkan email kamu"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        error={errors.email?.message}
                        editable={!isPending}
                      />
                    )}
                  />

                  {/* Input Password */}
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <FloatingInput
                        label="Password"
                        placeholder="Masukkan password kamu"
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="go"
                        onSubmitEditing={() => handleSubmit(onSubmit)()}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        error={errors.password?.message}
                        editable={!isPending}
                      />
                    )}
                  />

                  {/* Lupa password */}
                  <View className="w-full items-end">
                    <TouchableOpacity
                      className="w-full"
                      onPress={() => router.push("/(auth)/forgot-password")}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text className="w-full text-right font-sans text-[#006c50] text-[12px] font-semibold tracking-[0.24px]">
                        Lupa password?
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Tombol Masuk */}
                  <TouchableOpacity
                    className="mt-5 h-[54px] rounded-[16px] items-center justify-center bg-[#006c50]"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.05,
                      shadowRadius: 1,
                      elevation: 1,
                    }}
                    onPress={() => handleSubmit(onSubmit)()}
                    disabled={isPending || isGooglePending || isGoogleSigningIn}
                    activeOpacity={0.85}
                  >
                    {isPending ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text className="w-full text-center font-sans text-white text-[16px] font-semibold tracking-[-0.16px]">
                        Masuk
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Divider ATAU */}
                <View className="w-full items-center justify-center">
                  <View className="w-full h-px bg-[rgba(196,198,206,0.4)]" />
                  <View className="absolute w-[88px] items-center bg-white">
                    <Text className="w-full text-center font-sans text-[#74777e] text-[10px] font-semibold tracking-[0.5px] uppercase">
                      ATAU
                    </Text>
                  </View>
                </View>

                {/* Tombol Google */}
                <TouchableOpacity
                  ref={googleRef}
                  className="min-h-[50px] w-full rounded-[16px] border border-[rgba(196,198,206,0.5)] bg-white flex-row items-center justify-center px-4 py-3"
                  onPress={handleGoogleLogin}
                  activeOpacity={0.8}
                  disabled={isPending || isGooglePending || isGoogleSigningIn}
                >
                  <View className="w-full max-w-[220px] flex-row items-center gap-3">
                    <Image
                      source={iconGoogle}
                      className="w-5 h-5"
                      resizeMode="contain"
                    />
                    <Text className="flex-1 text-left font-sans text-[#001d37] text-[14px] font-medium tracking-[-0.16px]">
                      Lanjutkan dengan Google
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* Daftar akun */}
                <Text className="w-full px-2 pt-1 text-center font-sans text-[#43474d] text-[12px] font-normal">
                  Belum punya akun?{" "}
                  <Text
                    className="font-semibold text-[#006c50] tracking-[0.24px]"
                    onPress={() => router.push("/(auth)/register")}
                    accessibilityRole="link"
                    suppressHighlighting
                  >
                    Daftar sekarang
                  </Text>
                </Text>
              </View>
            </Animated.View>
          </View>

          {/* ── Footer ── */}
          {/* Menempel di dasar layar saat konten lebih pendek dari viewport; ikut
              tergulir saat keyboard terbuka. paddingBottom memakai safe area agar
              tidak tertutup navigation bar 3 tombol maupun area gesture. */}
          <View
            className="w-full pt-8 gap-3 items-center"
            style={{ paddingBottom: insets.bottom + 16 }}
          >
            <Text className="w-full px-4 text-center font-sans text-[#74777e] text-[10px] font-semibold opacity-60">
              <Text className="tracking-[0.4px]">Kebijakan Privasi</Text>
              {"   •   "}
              <Text className="tracking-[0.4px]">Syarat & Ketentuan</Text>
            </Text>
          </View>
        </View>
      </KeyboardScreen>
    </View>
  );
}
