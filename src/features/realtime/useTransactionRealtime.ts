import { useAuthStore } from "@/features/auth/authStore";
import { invalidateTransactionSideEffects } from "@/features/transactions/transactionInvalidation";
import { supabase } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState } from "react-native";

// Satu langganan Realtime untuk seluruh aplikasi. Channel hanya dibuat saat
// pengguna sudah selesai onboarding; event WhatsApp maupun perubahan lain pada
// tabel transactions akan menyegarkan cache turunan transaksi.
export function useTransactionRealtime() {
    const queryClient = useQueryClient();
    const status = useAuthStore((state) => state.status);
    const userId = useAuthStore((state) => state.user?.id);

    useEffect(() => {
        if (status !== "ready" || !userId || !supabase) return;
        const realtimeClient = supabase;

        let active = true;
        let channel: ReturnType<typeof realtimeClient.channel> | null = null;
        // Mencegah channel lama dibuat ulang setelah cleanup atau restart.
        let startId = 0;

        async function start() {
            const currentStart = ++startId;

            const previous = channel;
            channel = null;
            if (previous) {
                await realtimeClient.removeChannel(previous);
                if (!active || currentStart !== startId) return;
            }

            const next = realtimeClient
                .channel(`transactions:${userId}`)
                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "transactions",
                        filter: `user_id=eq.${userId}`,
                    },
                    () => {
                        // Payload mentah tidak memuat relasi kategori/akun.
                        // Invalidasi membuat query aktif mengambil ulang lewat REST.
                        invalidateTransactionSideEffects(queryClient);
                    },
                )
                .subscribe((subscribeStatus, error) => {
                    if (!__DEV__) return;

                    if (subscribeStatus === "SUBSCRIBED") {
                        console.info("[realtime] transactions channel aktif");
                    } else if (
                        subscribeStatus === "CHANNEL_ERROR" ||
                        subscribeStatus === "TIMED_OUT"
                    ) {
                        console.warn(
                            "[realtime] transactions channel",
                            subscribeStatus,
                            error,
                        );
                    }
                });

            if (!active || currentStart !== startId) {
                void realtimeClient.removeChannel(next);
                return;
            }

            channel = next;
        }

        void start();

        const appStateSubscription = AppState.addEventListener(
            "change",
            (state) => {
                if (state !== "active") return;

                // Event bisa terlewat saat app di background. Segarkan cache,
                // lalu buat ulang channel dengan token yang mungkin sudah
                // diperbarui oleh apiClient.
                invalidateTransactionSideEffects(queryClient);
                void start();
            },
        );

        return () => {
            active = false;
            startId += 1;
            appStateSubscription.remove();

            const current = channel;
            channel = null;
            if (current) void realtimeClient.removeChannel(current);
        };
    }, [queryClient, status, userId]);
}
