import { Stack } from "expo-router";

// Grup rute notifikasi. Header bawaan Stack dimatikan karena layar memakai
// NotificationsHeader (judul + subjudul sendiri).
export default function NotificationsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
