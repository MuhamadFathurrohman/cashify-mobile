import { useTabBarClearance } from "@/components/ui/BottomTabBar";
import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonBlock, SkeletonPulse } from "@/components/ui/Skeleton";
import { notify } from "@/components/ui/notify";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import {
    useUpdateWhatsAppPreferences,
    useWhatsAppStatus,
} from "@/features/whatsapp/useWhatsApp";
import { ApiRequestError } from "@/lib/api/client";
import type {
    UpdateWhatsAppPreferencesRequest,
    WhatsAppPreferences,
    WhatsappStatus,
} from "@/types/api";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";

const FALLBACK_ERROR =
    "Pengaturan notifikasi belum bisa dimuat. Coba lagi sebentar lagi.";

function SectionLabel({ children }: { children: string }) {
    return (
        <Text className="font-sans px-1 text-[12px] font-semibold uppercase tracking-[0.6px] leading-[16px] text-[#43474d]">
            {children}
        </Text>
    );
}

interface SwitchRowProps {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    title: string;
    subtitle: string;
    value: boolean;
    disabled: boolean;
    onToggle: () => void;
}

function SwitchRow({
    icon,
    title,
    subtitle,
    value,
    disabled,
    onToggle,
}: SwitchRowProps) {
    return (
        <Pressable
            onPress={onToggle}
            disabled={disabled}
            android_ripple={{ color: "rgba(0,0,0,0.04)" }}
            className="flex-row items-center justify-between px-4 py-[14px]"
            style={{ opacity: disabled ? 0.6 : 1 }}
            accessibilityRole="switch"
            accessibilityState={{ checked: value, disabled }}
            accessibilityLabel={`${title}, ${value ? "aktif" : "nonaktif"}`}
        >
            <View className="flex-1 flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-[12px] bg-[#eff4ff]">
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
            <View pointerEvents="none">
                <Switch
                    value={value}
                    disabled={disabled}
                    trackColor={{ false: "#c4c6ce", true: "#006c50" }}
                    thumbColor="#ffffff"
                    accessible={false}
                />
            </View>
        </Pressable>
    );
}

interface WhatsAppStatusCardProps {
    status?: WhatsappStatus;
    maskedPhone?: string | null;
    onConnect: () => void;
}

// Kartu status memakai palet yang sama dengan WhatsAppLinkBanner (hijau muda),
// tetapi teksnya khusus menjelaskan fungsi nomor untuk notifikasi.
function WhatsAppStatusCard({
    status,
    maskedPhone,
    onConnect,
}: WhatsAppStatusCardProps) {
    const verified = status === "verified";

    const cardClassName =
        "flex-row items-center gap-3 rounded-[16px] border border-[rgba(0,108,80,0.2)] bg-[rgba(127,249,204,0.18)] p-4";

    if (verified) {
        return (
            <View className={cardClassName}>
                <Ionicons name="logo-whatsapp" size={24} color="#006c50" />
                <View className="flex-1">
                    <Text className="font-sans text-[14px] font-semibold leading-[20px] text-[#001d37]">
                        WhatsApp terhubung
                    </Text>
                    <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                        {maskedPhone
                            ? `${maskedPhone} · Nomor tujuan notifikasi`
                            : "Nomor pencatatan otomatis aktif"}
                    </Text>
                </View>
                <Ionicons name="checkmark-circle" size={20} color="#006c50" />
            </View>
        );
    }

    return (
        <Pressable
            onPress={onConnect}
            android_ripple={{ color: "rgba(0,0,0,0.04)" }}
            className={cardClassName}
            accessibilityRole="button"
            accessibilityLabel={
                status === "pending" ? "Verifikasi WhatsApp" : "Hubungkan WhatsApp"
            }
        >
            <Ionicons name="logo-whatsapp" size={24} color="#006c50" />
            <View className="flex-1">
                <Text className="font-sans text-[14px] font-semibold leading-[20px] text-[#001d37]">
                    {status === "pending"
                        ? "Verifikasi WhatsApp"
                        : "Hubungkan WhatsApp"}
                </Text>
                <Text className="font-sans mt-[2px] text-xs leading-4 text-[#43474d]">
                    Notifikasi hanya dikirim ke nomor WhatsApp yang terverifikasi.
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#006c50" />
        </Pressable>
    );
}

function SettingsSkeleton() {
    return (
        <SkeletonPulse accessibilityLabel="Memuat pengaturan notifikasi">
            <SkeletonBlock className="h-[84px] rounded-[16px]" />
            <SkeletonBlock className="mt-5 h-4 w-32 rounded-[6px]" />
            <SkeletonBlock className="mt-[6px] h-[152px] rounded-[16px]" />
            <SkeletonBlock className="mt-2 h-3 w-3/4 rounded-[6px]" />
            <SkeletonBlock className="mt-5 h-[104px] rounded-[16px]" />
        </SkeletonPulse>
    );
}

export function NotificationSettingsScreen() {
    const router = useRouter();
    const tabBarSpace = useTabBarClearance();
    const status = useWhatsAppStatus();
    const update = useUpdateWhatsAppPreferences();

    const verified = status.data?.status === "verified";
    const preferences = status.data?.preferences;
    const busy = update.isPending;

    const handleToggle = (key: keyof WhatsAppPreferences) => {
        if (!verified || !preferences || busy) return;

        const patch: UpdateWhatsAppPreferencesRequest =
            key === "daily_summary_enabled"
                ? { daily_summary_enabled: !preferences.daily_summary_enabled }
                : { budget_alert_enabled: !preferences.budget_alert_enabled };

        update.mutate(patch, {
            onError: (error) => {
                // 404 = nomor belum verified, bukan kegagalan jaringan.
                if (error instanceof ApiRequestError && error.status === 404) {
                    notify.warning(
                        "WhatsApp belum terverifikasi",
                        "Hubungkan WhatsApp dulu untuk mengaktifkan notifikasi.",
                    );
                    void status.refetch();
                    return;
                }

                notify.error(
                    "Gagal menyimpan pengaturan",
                    error instanceof ApiRequestError
                        ? error.message
                        : "Coba lagi sebentar lagi.",
                );
            },
        });
    };

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Pengaturan Notifikasi"
                subtitle="Pesan WhatsApp"
                onClose={() => router.back()}
                leadingIcon="back"
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 16,
                    paddingBottom: tabBarSpace + 24,
                }}
            >
                {status.isPending ? (
                    <SettingsSkeleton />
                ) : status.isError && !status.data ? (
                    <ErrorState
                        title="Gagal memuat pengaturan"
                        message={
                            status.error instanceof ApiRequestError &&
                            status.error.code === "NETWORK_ERROR"
                                ? status.error.message
                                : FALLBACK_ERROR
                        }
                        onRetry={() => void status.refetch()}
                        retrying={status.isFetching}
                    />
                ) : (
                    <>
                        <WhatsAppStatusCard
                            status={status.data?.status}
                            maskedPhone={status.data?.masked_phone}
                            onConnect={() => router.push("/whatsapp-link")}
                        />

                        <View className="mt-5 gap-[6px]">
                            <SectionLabel>Notifikasi WhatsApp</SectionLabel>
                            <View className="overflow-hidden rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white">
                                <SwitchRow
                                    icon="notifications-outline"
                                    title="Ringkasan harian"
                                    subtitle="Dikirim lewat WhatsApp setiap hari sekitar pukul 20.00 WIB"
                                    value={preferences?.daily_summary_enabled ?? false}
                                    disabled={!verified || busy}
                                    onToggle={() =>
                                        handleToggle("daily_summary_enabled")
                                    }
                                />
                                <View className="border-t border-[rgba(196,198,206,0.2)]">
                                    <SwitchRow
                                        icon="pie-chart-outline"
                                        title="Peringatan anggaran"
                                        subtitle="Dikirim lewat WhatsApp saat pemakaian kategori melewati ambang"
                                        value={
                                            preferences?.budget_alert_enabled ?? false
                                        }
                                        disabled={!verified || busy}
                                        onToggle={() =>
                                            handleToggle("budget_alert_enabled")
                                        }
                                    />
                                </View>
                            </View>

                            <Text className="font-sans px-1 text-[11px] leading-[15px] text-[#74777e]">
                                {verified
                                    ? "Pesan ini juga tercatat di halaman Notifikasi aplikasi. Mematikan notifikasi tidak menghapus riwayat."
                                    : "Hubungkan WhatsApp dulu untuk mengaktifkan."}
                            </Text>
                        </View>

                        <View className="mt-5 rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white p-4">
                            <View className="flex-row items-center gap-3">
                                <View className="h-10 w-10 items-center justify-center rounded-[12px] bg-[#eff4ff]">
                                    <Ionicons
                                        name="time-outline"
                                        size={19}
                                        color="#001d37"
                                    />
                                </View>
                                <Text className="font-sans text-[14px] font-semibold leading-[20px] text-[#121c2a]">
                                    Kapan pesan dikirim
                                </Text>
                            </View>
                            <View className="mt-3 gap-2">
                                <Text className="font-sans text-xs leading-5 text-[#43474d]">
                                    • Ringkasan harian: setiap hari sekitar pukul
                                    20.00 WIB.
                                </Text>
                                <Text className="font-sans text-xs leading-5 text-[#43474d]">
                                    • Peringatan anggaran: antara pukul 07.00 dan
                                    22.00 WIB, saat pemakaian kategori melewati
                                    ambang.
                                </Text>
                            </View>
                        </View>
                    </>
                )}
            </ScrollView>
        </View>
    );
}
