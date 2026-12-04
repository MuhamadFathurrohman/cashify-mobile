import { useEffect } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { AmbientBlob } from "./AmbientBlob";

const LOGO_ICON = require("../../../assets/images/logo-icon-cashify.png");
const LOGO_WORDMARK = require("../../../assets/images/cashify-wordmark.png");

const LOCKUP_ICON_HEIGHT = 75;
const LOCKUP_GAP = 32;
const LOCKUP_WORDMARK_HEIGHT = 31;
const LOCKUP_HEIGHT =
  LOCKUP_ICON_HEIGHT + LOCKUP_GAP + LOCKUP_WORDMARK_HEIGHT;

// Samakan dengan durasi fade native splash di _layout.tsx. Extras baru muncul
// setelah native splash selesai agar badge, tagline, dan blob benar-benar terlihat.
const EXTRAS_FADE_DELAY_MS = 300;
const EXTRAS_FADE_DURATION_MS = 250;

export function SplashScreen({
  revealExtras = false,
}: {
  revealExtras?: boolean;
}) {
  const extrasOpacity = useSharedValue(0);

  useEffect(() => {
    if (revealExtras) {
      extrasOpacity.value = withDelay(
        EXTRAS_FADE_DELAY_MS,
        withTiming(1, { duration: EXTRAS_FADE_DURATION_MS }),
      );
    }
  }, [extrasOpacity, revealExtras]);

  const extrasStyle = useAnimatedStyle(() => ({
    opacity: extrasOpacity.value,
  }));

  return (
    <View className="flex-1 items-center justify-center bg-[#f8f9ff]">
      {/* Ambient blobs hanya muncul setelah native splash selesai. */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, extrasStyle]}
      >
        <AmbientBlob
          color="green"
          className="right-[-80px] top-[-96px] w-[288px] h-[288px]"
        />
        <AmbientBlob
          color="blue"
          className="left-[-80px] bottom-[-96px] w-[320px] h-[320px]"
        />
      </Animated.View>

      {/* Lockup sama dengan native splash: icon 80x75 + gap 32 + wordmark 99x31. */}
      <View className="items-center justify-center" style={styles.lockup}>
        <View style={styles.iconBox}>
          <Animated.View
            pointerEvents="none"
            style={[styles.badgeShadow, extrasStyle]}
          >
            <View style={styles.badge} />
          </Animated.View>
          <Image
            source={LOGO_ICON}
            style={styles.icon}
            resizeMode="contain"
          />
        </View>

        <View style={styles.lockupGap} />

        <Image
          source={LOGO_WORDMARK}
          style={styles.wordmark}
          resizeMode="contain"
        />

        <Animated.View
          pointerEvents="none"
          style={[styles.tagline, extrasStyle]}
        >
          <Text
            className="font-sans text-[#43474d] text-[14px] text-center font-normal"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Kelola Keuangan, Capai Tujuan.
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    width: 300,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  iconBox: {
    width: 80,
    height: LOCKUP_ICON_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  icon: {
    width: 80,
    height: LOCKUP_ICON_HEIGHT,
  },
  badgeShadow: {
    position: "absolute",
    width: 128,
    height: 128,
    left: -24,
    top: (LOCKUP_ICON_HEIGHT - 128) / 2,
    borderRadius: 32,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "rgba(25,50,77,0.1)",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  badge: {
    width: 112,
    height: 112,
    borderRadius: 28,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(196,198,206,0.3)",
    // elevation Android tidak ikut memudar bersama opacity parent, sehingga
    // shadow-nya sempat tertinggal di belakang layar login. boxShadow ikut
    // dilukis sebagai bagian dari view dan aman saat overlay di-fade-out.
    ...(Platform.OS === "android"
      ? { boxShadow: "0px 10px 15px rgba(0, 0, 0, 0.1)" }
      : {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.1,
          shadowRadius: 15,
        }),
  },
  lockupGap: {
    height: LOCKUP_GAP,
  },
  wordmark: {
    width: 99,
    height: LOCKUP_WORDMARK_HEIGHT,
  },
  tagline: {
    position: "absolute",
    top: LOCKUP_HEIGHT + 8,
    left: 0,
    width: 300,
    alignItems: "center",
  },
});
