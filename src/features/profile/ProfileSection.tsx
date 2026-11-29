import { useTabBarClearance } from "@/components/ui/BottomTabBar";
import { SkeletonBlock } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/features/auth/authStore";
import { useBudgets, useBudgetDetail } from "@/features/budgets/budgetQueries";
import { pickDefaultMonth, toMonthOptions } from "@/features/budgets/budgetPeriods";
import { formatMemberSince } from "@/features/profile/memberSince";
import { useNotificationReminder } from "@/features/profile/useNotificationReminder";
import { useMonthlyReport } from "@/features/reports/reportQueries";
import {
    formatReportPercent,
    reportHealthLabel,
    savingsRatio,
} from "@/features/reports/reportInsights";
import { useLogout } from "@/features/auth/useAuth";
import { useWhatsAppStatus } from "@/features/whatsapp/useWhatsApp";
import { WhatsAppConnectedSheet } from "@/features/whatsapp/WhatsAppConnectedSheet";
import { WhatsAppLinkBanner } from "@/features/whatsapp/WhatsAppLinkBanner";
import { currentMonth } from "@/utils/jakartaDates";
import {
    DEFAULT_NOTIFICATION_PREFERENCES,
    loadNotificationPreferences,
    saveNotificationPreferences,
    type NotificationPreferences,
} from "@/lib/storage/notificationPreferences";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    Switch,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

const LOGO_ICON = require("@/assets/images/logo-icon-cashify.png");

const JAM_OPTIONS = [
    { value: "8" as const, label: "08.00" },
    { value: "12" as const, label: "12.00" },
    { value: "19" as const, label: "19.00" },
];

interface MenuRowProps {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    title: string;
    subtitle: string;
    onPress: () => void;
    trailing?: React.ReactNode;
    destructive?: boolean;
}

function MenuRow({ icon, title, subtitle, onPress, trailing }: MenuRowProps) {
    return (
        <Pressable
            onPress={onPress}
            android_ripple={{ color: "rgba(0,0,0,0.04)" }}
            className="flex-row items-center justify-between px-4 py-[14px]"
            accessibilityRole="button"
            accessibilityLabel={title}
        >
            <View className="flex-row items-center gap-3 flex-1">
                <View
                    className="h-10 w-10 items-center justify-center rounded-[12px] bg-[#eff4ff]"
                >
                    <Ionicons name={icon} size={19} color="#001d37" />
                </View>
                <View className="flex-1">
                    <Text className="font-sans text-base font-semibold leading-[22px] text-[#121c2a]">
                        {title}
                    </Text>
                    <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                        {subtitle}
                    </Text>
                </View>
            </View>
            {trailing ?? (
                <Ionicons name="chevron-forward" size={16} color="#74777e" />
            )}
        </Pressable>
    );
}

function SectionLabel({ children }: { children: string }) {
    return (
        <Text className="font-sans px-1 text-[12px] font-semibold uppercase tracking-[0.6px] leading-[16px] text-[#43474d]">
            {children}
        </Text>
    );
}

export function ProfileSection() {
    const tabBarSpace = useTabBarClearance();
    const insets = useSafeAreaInsets();
    const user = useAuthStore((s) => s.user);
    const { mutate: logout, isPending: isLoggingOut } = useLogout();

    const budgets = useBudgets();
    const monthOptions = useMemo(
        () => toMonthOptions(budgets.data ?? []),
        [budgets.data],
    );
    const activeId = useMemo(() => pickDefaultMonth(monthOptions), [monthOptions]);
    const budgetDetail = useBudgetDetail(activeId);
    const report = useMonthlyReport(currentMonth());
    const whatsapp = useWhatsAppStatus();

    const [preferences, setPreferences] = useState<NotificationPreferences>(
        DEFAULT_NOTIFICATION_PREFERENCES,
    );
    const [preferencesLoaded, setPreferencesLoaded] = useState(false);
    const [connectedSheetOpen, setConnectedSheetOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        void loadNotificationPreferences().then((value) => {
            if (cancelled) return;
            setPreferences(value);
            setPreferencesLoaded(true);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    useNotificationReminder(preferences, preferencesLoaded);

    const updatePreferences = (next: NotificationPreferences) => {
        setPreferences(next);
        void saveNotificationPreferences(next);
    };

    const toggleNotifications = () => {
        if (!preferencesLoaded) return;
        updatePreferences({ ...preferences, enabled: !preferences.enabled });
    };

    const ratio = report.data ? savingsRatio(report.data) : null;
    const memberSince = formatMemberSince(user?.created_at ?? null);

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <View
                className="flex-row items-center justify-between border-b border-[rgba(196,198,206,0.25)] bg-[rgba(248,249,255,0.95)] px-5 pb-[14px]"
                style={{ paddingTop: insets.top + 14 }}
            >
                <View className="flex-row items-center gap-3">
                    <Image
                        source={LOGO_ICON}
                        className="h-[45px] w-[49px]"
                        resizeMode="contain"
                    />
                    <View>
                        <Text className="font-sans text-xl font-bold leading-[26px] tracking-[-0.45px] text-[#0f172a]">
                            Profil Saya
                        </Text>
                        <Text className="font-sans text-xs font-semibold leading-4 text-[#43474d]">
                            Akun Cashify
                        </Text>
                    </View>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: tabBarSpace + 24 }}
            >
                <View className="gap-4">
                    <View className="rounded-[24px] border border-[rgba(196,198,206,0.3)] bg-white p-[21px]">
                        <View className="flex-row items-center gap-4">
                            {user?.avatar_url ? (
                                <Image
                                    source={{ uri: user.avatar_url }}
                                    className="h-16 w-16 rounded-full"
                                    resizeMode="cover"
                                />
                            ) : (
                                <View className="h-16 w-16 items-center justify-center rounded-full bg-[#dee9fc]">
                                    <Ionicons name="person" size={34} color="#001d37" />
                                </View>
                            )}
                            <View className="flex-1">
                                <Text
                                    className="font-sans text-[20px] font-bold leading-[25px] tracking-[-0.5px] text-[#001d37]"
                                    numberOfLines={1}
                                >
                                    {user?.full_name ?? "Pengguna"}
                                </Text>
                                <Text
                                    className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]"
                                    numberOfLines={1}
                                >
                                    {user?.email ?? ""}
                                </Text>
                                {memberSince ? (
                                    <View className="mt-2 self-start flex-row items-center gap-[6px] rounded-full bg-[rgba(127,249,204,0.3)] px-[11px] py-[5px]">
                                        <Ionicons name="time-outline" size={11} color="#006c50" />
                                        <Text className="font-sans text-[10px] font-semibold leading-[14px] text-[#006c50]">
                                            {memberSince}
                                        </Text>
                                    </View>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    <View className="rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white p-[13px]">
                        <View className="flex-row items-center justify-center">
                            <View className="flex-1 items-center px-1">
                                {budgetDetail.isPending ? (
                                    <SkeletonBlock className="h-5 w-10 rounded-md" />
                                ) : (
                                    <Text className="font-sans text-base font-semibold leading-[22px] text-[#001d37]">
                                        {budgetDetail.data?.categories.length ?? 0}
                                    </Text>
                                )}
                                <Text className="font-sans mt-[2px] text-[10px] font-semibold uppercase tracking-[0.4px] text-[#43474d]">
                                    Pos Anggaran
                                </Text>
                            </View>
                            <View className="w-px self-stretch bg-[rgba(196,198,206,0.25)]" />
                            <View className="flex-1 items-center px-1">
                                {report.isPending ? (
                                    <SkeletonBlock className="h-5 w-14 rounded-md" />
                                ) : ratio === null ? (
                                    <Text className="font-sans text-base font-semibold leading-[22px] text-[#74777e]">
                                        –
                                    </Text>
                                ) : (
                                    <Text
                                        className="font-sans text-base font-semibold leading-[22px]"
                                        style={{ color: ratio >= 20 ? "#006c50" : "#ed7658" }}
                                    >
                                        {formatReportPercent(ratio)}
                                    </Text>
                                )}
                                <Text className="font-sans mt-[2px] text-[10px] font-semibold uppercase tracking-[0.4px] text-[#43474d]">
                                    Rasio Tabungan
                                </Text>
                            </View>
                        </View>
                        {report.data ? (
                            <View className="mt-3 items-center border-t border-[rgba(196,198,206,0.25)] pt-2">
                                <Text className="font-sans text-[10px] leading-[14px] text-[#74777e]">
                                    {reportHealthLabel(report.data)} bulan ini
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    <WhatsAppLinkBanner
                        variant="card"
                        status={whatsapp.data?.status}
                        onPress={() => router.push("/whatsapp-link")}
                    />

                    <View className="gap-[6px]">
                        <SectionLabel>Akun & Preferensi</SectionLabel>
                        <View className="overflow-hidden rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white">
                            <MenuRow
                                icon="person-outline"
                                title="Edit Profil"
                                subtitle="Nama dan foto profil"
                                onPress={() => router.push("/profile/edit")}
                            />
                            <View className="border-t border-[rgba(196,198,206,0.2)]">
                                <Pressable
                                    onPress={toggleNotifications}
                                    disabled={!preferencesLoaded}
                                    android_ripple={{ color: "rgba(0,0,0,0.04)" }}
                                    className="flex-row items-center justify-between px-4 py-[14px]"
                                    accessibilityRole="switch"
                                    accessibilityState={{ checked: preferences.enabled }}
                                    accessibilityLabel="Pengingat harian mencatat transaksi"
                                >
                                    <View className="flex-row items-center gap-3 flex-1">
                                        <View className="h-10 w-10 items-center justify-center rounded-[12px] bg-[#eff4ff]">
                                            <Ionicons name="notifications-outline" size={19} color="#001d37" />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="font-sans text-base font-semibold leading-[22px] text-[#121c2a]">
                                                Pengaturan Notifikasi
                                            </Text>
                                            <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                                                Pengingat harian mencatat transaksi
                                            </Text>
                                        </View>
                                    </View>
                                    <View pointerEvents="none">
                                        <Switch
                                            value={preferences.enabled}
                                            disabled={!preferencesLoaded}
                                            trackColor={{ false: "#c4c6ce", true: "#006c50" }}
                                            thumbColor="#ffffff"
                                            accessible={false}
                                        />
                                    </View>
                                </Pressable>
                                {preferences.enabled ? (
                                    <View className="px-4 pb-4">
                                        <SegmentedControl
                                            options={JAM_OPTIONS}
                                            value={String(preferences.jam) as "8" | "12" | "19"}
                                            onChange={(value) =>
                                                updatePreferences({
                                                    ...preferences,
                                                    jam: Number(value) as 8 | 12 | 19,
                                                })
                                            }
                                        />
                                    </View>
                                ) : null}
                            </View>
                            {whatsapp.data?.status === "verified" ? (
                                <View className="border-t border-[rgba(196,198,206,0.2)]">
                                    <MenuRow
                                        icon="logo-whatsapp"
                                        title="WhatsApp Terhubung"
                                        subtitle={
                                            whatsapp.data.masked_phone ??
                                            "Nomor pencatatan otomatis aktif"
                                        }
                                        onPress={() => setConnectedSheetOpen(true)}
                                    />
                                </View>
                            ) : null}
                            <View className="border-t border-[rgba(196,198,206,0.2)]">
                                <MenuRow
                                    icon="information-circle-outline"
                                    title="Tentang Cashify"
                                    subtitle="Versi 1.0.0 dan informasi aplikasi"
                                    onPress={() => router.push("/profile/about")}
                                />
                            </View>
                            <View className="border-t border-[rgba(196,198,206,0.2)]">
                                <MenuRow
                                    icon="help-circle-outline"
                                    title="Bantuan & FAQ"
                                    subtitle="Panduan penggunaan"
                                    onPress={() => router.push("/profile/help")}
                                />
                            </View>
                        </View>
                    </View>

                    <View className="pt-2">
                        <Pressable
                            onPress={() => logout()}
                            disabled={isLoggingOut}
                            className="h-[50px] w-full flex-row items-center justify-center gap-2 rounded-[16px] border border-[rgba(237,118,88,0.3)] bg-[rgba(255,218,210,0.4)]"
                            accessibilityRole="button"
                            accessibilityLabel="Keluar dari akun"
                        >
                            {isLoggingOut ? (
                                <ActivityIndicator size="small" color="#ed7658" />
                            ) : (
                                <>
                                    <Ionicons name="log-out-outline" size={16} color="#ed7658" />
                                    <Text className="font-sans text-base font-semibold leading-[22px] text-[#ed7658]">
                                        Keluar dari Akun
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </View>

                    <View className="items-center gap-1 pb-2 pt-2">
                        <Text className="font-sans text-center text-[10px] font-semibold leading-[14px] tracking-[0.25px] text-[#74777e]">
                            Cashify v1.0.0 • Kelola Keuangan, Capai Tujuan.
                        </Text>
                        <Text className="font-sans text-center text-[10px] leading-[15px] text-[rgba(116,119,126,0.8)]">
                            Data tersimpan aman di akun Cashify Anda.
                        </Text>
                    </View>
                </View>
            </ScrollView>
            <WhatsAppConnectedSheet
                visible={connectedSheetOpen}
                onClose={() => setConnectedSheetOpen(false)}
                maskedPhone={whatsapp.data?.masked_phone}
            />
        </View>
    );
}
