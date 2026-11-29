import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "cashify_notification_preferences";

export interface NotificationPreferences {
    enabled: boolean;
    jam: 8 | 12 | 19;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
    enabled: false,
    jam: 19,
};

// Preferensi ini bukan rahasia, jadi AsyncStorage — bukan SecureStore.
export async function loadNotificationPreferences(): Promise<NotificationPreferences> {
    try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!raw) return DEFAULT_NOTIFICATION_PREFERENCES;
        const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
        const jam = parsed.jam === 8 || parsed.jam === 12 || parsed.jam === 19 ? parsed.jam : 19;
        return { enabled: parsed.enabled === true, jam };
    } catch {
        return DEFAULT_NOTIFICATION_PREFERENCES;
    }
}

export async function saveNotificationPreferences(
    value: NotificationPreferences,
): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
