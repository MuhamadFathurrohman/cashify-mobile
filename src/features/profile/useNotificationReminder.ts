import type { NotificationPreferences } from "@/lib/storage/notificationPreferences";
import * as Notifications from "expo-notifications";
import {
    AndroidImportance,
    IosAuthorizationStatus,
    SchedulableTriggerInputTypes,
} from "expo-notifications";
import { useEffect } from "react";
import { Platform } from "react-native";

const CHANNEL_ID = "cashify-daily-reminder";

// Notifikasi lokal dijadwalkan sepenuhnya di perangkat. Backend tidak berubah
// dan tidak ada push token yang dikirim ke server.
export function useNotificationReminder(
    preferences: NotificationPreferences,
    ready: boolean,
) {
    useEffect(() => {
        if (!ready) return;
        let cancelled = false;

        void (async () => {
            try {
                if (!preferences.enabled) {
                    await Notifications.cancelAllScheduledNotificationsAsync();
                    return;
                }

                const current = await Notifications.getPermissionsAsync();
                const granted =
                    current.granted ||
                    current.ios?.status ===
                        IosAuthorizationStatus.PROVISIONAL;
                if (!granted) {
                    const asked = await Notifications.requestPermissionsAsync();
                    const accepted =
                        asked.granted ||
                        asked.ios?.status ===
                            IosAuthorizationStatus.PROVISIONAL;
                    if (!accepted) return;
                }
                if (cancelled) return;

                if (Platform.OS === "android") {
                    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
                        name: "Pengingat Catat Transaksi",
                        importance: AndroidImportance.DEFAULT,
                        description:
                            "Pengingat harian untuk mencatat pemasukan dan pengeluaran.",
                    });
                }

                if (cancelled) return;
                await Notifications.cancelAllScheduledNotificationsAsync();
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: "Sudah catat transaksi hari ini?",
                        body: "Luangkan 1 menit untuk mencatat pengeluaran atau pemasukanmu.",
                        data: { url: "/transaction/add" },
                    },
                    trigger: {
                        type: SchedulableTriggerInputTypes.DAILY,
                        hour: preferences.jam,
                        minute: 0,
                        ...(Platform.OS === "android"
                            ? { channelId: CHANNEL_ID }
                            : {}),
                    },
                });
            } catch {
                // Izin ditolak atau perangkat tidak mendukung: preferensi tetap
                // tersimpan, pengingat tidak dijadwalkan.
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [preferences.enabled, preferences.jam, ready]);
}
