import { FloatingInput } from "@/components/ui/FloatingInput";
import { KeyboardScreen } from "@/components/ui/KeyboardScreen";
import { notify } from "@/components/ui/notify";
import { useAuthStore } from "@/features/auth/authStore";
import { useUpdateProfile } from "@/features/profile/useProfile";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import { useKeyboardAwareScreen } from "@/hooks/useKeyboardAwareScreen";
import { ApiRequestError } from "@/lib/api/client";
import type { UpdateProfileRequest } from "@/types/api";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import {
    ActivityIndicator,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function EditProfileScreen() {
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const setUser = useAuthStore((s) => s.setUser);
    const { mutate: updateProfile, isPending } = useUpdateProfile();

    const nameRef = useRef<ComponentRef<typeof TextInput>>(null);
    const { scrollRef, onLayout } = useKeyboardAwareScreen({ scrollTo: nameRef });

    const [name, setName] = useState(user?.full_name ?? "");
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [nameError, setNameError] = useState<string | null>(null);

    const handleSave = () => {
        if (name.trim().length < 2 || name.trim().length > 100) {
            setNameError("Nama harus 2–100 karakter");
            return;
        }

        const body: UpdateProfileRequest = {};
        if (name.trim() !== user?.full_name) body.full_name = name.trim();
        if (removeAvatar && user?.avatar_url) body.avatar_url = null;

        if (Object.keys(body).length === 0) {
            router.back();
            return;
        }

        updateProfile(body, {
            onSuccess: (data) => {
                setUser(data);
                notify.success("Profil Diperbarui", "Perubahan sudah disimpan.");
                router.back();
            },
            onError: (err) => {
                if (err instanceof ApiRequestError && err.details) {
                    for (const detail of err.details) {
                        if (detail.field === "full_name") {
                            setNameError(detail.issue ?? "Nama tidak valid");
                        }
                    }
                }
                notify.error("Gagal Menyimpan", err.message);
            },
        });
    };

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Edit Profil"
                subtitle="Nama lengkap"
                onClose={() => router.back()}
                leadingIcon="back"
            />
            <KeyboardScreen
                scrollRef={scrollRef}
                contentContainerClassName="px-5 pb-6"
                onLayout={onLayout}
                footer={
                    <View className="px-5 pt-2 pb-6">
                        <TouchableOpacity
                            className="h-[52px] w-full items-center justify-center rounded-[16px] bg-[#006c50]"
                            onPress={handleSave}
                            disabled={isPending}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                        >
                            {isPending ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Text className="font-sans text-[15px] font-semibold leading-[22px] text-white">
                                    Simpan Perubahan
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                }
            >
                <View className="mt-4 gap-4 rounded-2xl border border-[rgba(196,198,206,0.3)] bg-white p-5">
                    <FloatingInput
                        ref={nameRef}
                        label="Nama Lengkap"
                        placeholder="Nama lengkap"
                        value={name}
                        onChangeText={(text) => {
                            setName(text);
                            setNameError(null);
                        }}
                        error={nameError ?? undefined}
                        autoCapitalize="words"
                        maxLength={100}
                    />

                    {/* Bukan input: email berasal dari JWT dan tidak bisa diubah. */}
                    <View
                        className="gap-1 border-t border-[rgba(222,233,252,1)] pt-4"
                        accessible
                        accessibilityLabel={`Email ${user?.email ?? ""}, tidak dapat diubah`}
                    >
                        <View className="flex-row items-center justify-between">
                            <Text className="font-sans text-[11px] font-semibold leading-[16px] text-[#74777e]">
                                Email
                            </Text>
                            <Ionicons name="lock-closed-outline" size={13} color="#74777e" />
                        </View>
                        <Text className="font-sans text-[13px] leading-[19px] text-[#121c2a]">
                            {user?.email ?? ""}
                        </Text>
                        <Text className="font-sans mt-[2px] text-[11px] leading-[16px] text-[#74777e]">
                            Email terhubung dengan akun dan tidak dapat diubah di aplikasi.
                        </Text>
                    </View>

                    {user?.avatar_url ? (
                        <TouchableOpacity
                            onPress={() => setRemoveAvatar(true)}
                            disabled={removeAvatar}
                            accessibilityRole="button"
                        >
                            <Text className="font-sans text-[13px] font-semibold text-[#ed7658]">
                                {removeAvatar ? "Foto akan dihapus" : "Hapus foto"}
                            </Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            </KeyboardScreen>
        </View>
    );
}
