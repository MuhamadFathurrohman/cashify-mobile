import { SplashScreen as CashifySplashScreen } from "@/components/ui/SplashScreen";
import {
  getRecoveryLink,
  startLinkCapture,
  subscribeRecoveryLink,
  type RecoveryLink,
} from "@/features/auth/recoveryLinkStore";
import { useAuthStore } from "@/features/auth/authStore";
import { useTransactionRealtime } from "@/features/realtime/useTransactionRealtime";
import { useSessionGuard } from "@/hooks/useSessionGuard";
import { APP_FONTS } from "@/lib/fonts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack, usePathname, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Toaster } from "sonner-native";
import "../../global.css";

// Tahan native splash screen agar tidak hilang otomatis
SplashScreen.preventAutoHideAsync();

// Native splash memakai lockup ringkas (icon + wordmark) agar aman di area
// mask Android 12. Setelah app siap, overlay React splash memperlihatkan badge,
// tagline, dan blob dengan fade-in sebelum Stack terlihat.
SplashScreen.setOptions({ duration: 300, fade: true });

// Native splash fade 300 ms -> extras fade-in 250 ms -> tahan 300 ms -> fade-out 200 ms.
// Overlay tidak boleh berhenti tepat saat native splash selesai, karena akan tertutup.
const NATIVE_FADE_MS = 300;
const EXTRAS_FADE_MS = 250;
const SPLASH_HOLD_MS = 300;
const SPLASH_FADE_OUT_MS = 200;
const SPLASH_REVEAL_MS = NATIVE_FADE_MS + EXTRAS_FADE_MS + SPLASH_HOLD_MS;

startLinkCapture();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 menit
      gcTime: 1000 * 60 * 10, // 10 menit
    },
    mutations: {
      retry: 0,
    },
  },
});

function RootLayoutNav() {
  const router = useRouter();
  const pathname = usePathname();
  useTransactionRealtime();
  const { isReady, redirectTo } = useSessionGuard();
  const status = useAuthStore((state) => state.status);
  const recoveryLink = useSyncExternalStore(
    subscribeRecoveryLink,
    getRecoveryLink,
  );
  const handledRecoveryLink = useRef<RecoveryLink | null>(null);
  const [fontsLoaded, fontError] = useFonts(APP_FONTS);
  const [splashTransitionDone, setSplashTransitionDone] = useState(false);
  const [splashOpacity] = useState(() => new Animated.Value(1));

  // Gagal memuat font tidak boleh memblokir aplikasi: lanjut dengan font sistem
  const appReady = isReady && (fontsLoaded || !!fontError);

  // expo-router SDK 58 hanya memberi Linking.getInitialURL() 150 ms saat cold start
  // (expo/expo#53333). Tautan reset yang datang sebelum Stack siap bisa jatuh ke
  // route default lalu diarahkan ke login oleh guard. Tokennya tetap ditangkap
  // recoveryLinkStore, jadi setelah navigator siap kita arahkan sendiri ke layar
  // reset. Navigasi hanya sekali per tautan agar tidak menarik pengguna kembali
  // setelah mereka meninggalkan layar reset.
  useEffect(() => {
    if (!appReady || !recoveryLink) return;
    if (handledRecoveryLink.current === recoveryLink) return;

    handledRecoveryLink.current = recoveryLink;
    if (pathname === "/reset-password") return;

    router.replace("/reset-password");
  }, [appReady, pathname, recoveryLink, router]);

  useEffect(() => {
    if (!appReady) {
      return;
    }

    SplashScreen.hide();

    const timeout = setTimeout(() => {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: SPLASH_FADE_OUT_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setSplashTransitionDone(true);
        }
      });
    }, SPLASH_REVEAL_MS);

    return () => clearTimeout(timeout);
  }, [appReady, splashOpacity]);

  // Stack selalu terpasang, termasuk saat splash masih tampil. Ini mengikuti pola
  // splash sebagai overlay di dokumentasi Expo Router, dan memberi navigator
  // kesempatan memproses deep link sejak awal. Saat status masih "loading",
  // grup (auth) tetap tersedia agar selalu ada rute yang valid di balik splash.
  //
  // Rute yang tidak lolos guard TIDAK terdaftar di navigator, sehingga layar pertama
  // yang tampil selalu layar yang sah untuk status saat ini. Ini menggantikan
  // router.replace berbasis effect yang sempat menampilkan login sekejap sebelum
  // Beranda (kilatan halaman login).
  //
  // redirectTo WAJIB diisi rute konkret: tanpa itu expo-router memakai path grup
  // sebagai fallback, dan grup (auth)/(onboarding) tidak punya index sehingga
  // hasilnya layar "Unmatched Route" saat logout atau cold start tanpa sesi.
  // Nilainya dihitung dari status terkini di useSessionGuard.
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === "ready"} redirectTo={redirectTo}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="transaction" />
          <Stack.Screen name="budget" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="whatsapp-link" />
          <Stack.Screen name="notifications" />
        </Stack.Protected>

        <Stack.Protected
          guard={status === "signedOut" || status === "loading"}
          redirectTo={redirectTo}
        >
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected
          guard={status === "needsOnboarding"}
          redirectTo={redirectTo}
        >
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>

        <Stack.Protected
          guard={status === "unavailable"}
          redirectTo={redirectTo}
        >
          <Stack.Screen name="unavailable" />
        </Stack.Protected>

        {/* Tautan pemulihan password dari email bisa dibuka pada status apa pun yang
            sudah resolve, termasuk saat sudah login. Tidak boleh diproteksi. */}
        <Stack.Screen name="reset-password" />
      </Stack>

      {!splashTransitionDone ? (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { zIndex: 10, elevation: 10, opacity: splashOpacity },
          ]}
        >
          <CashifySplashScreen revealExtras />
        </Animated.View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <RootLayoutNav />
        <Toaster position="top-center" offset={45} visibleToasts={1} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
