import { Stack } from "expo-router";

// Alur menautkan ulang WhatsApp setelah onboarding selesai. Berada di luar grup
// (onboarding) karena grup itu tidak terdaftar saat status auth === "ready".
export default function WhatsAppLinkLayout() {
    return (
        <Stack screenOptions={{ headerShown: false, animation: "slide_from_bottom" }} />
    );
}
