import { refetchStaleTransactionSideEffects } from "@/features/transactions/transactionInvalidation";
import { useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

// Menyegarkan data turunan transaksi yang sudah ditandai stale saat tab kembali
// fokus. Hanya query aktif yang sudah punya data yang di-refetch, sehingga tab
// lain dan segmen nonaktif tidak ikut dimuat.
// Dipakai Beranda, Riwayat, Analisis, dan Profil.
export function useRefreshOnFocus() {
    const queryClient = useQueryClient();

    useFocusEffect(
        useCallback(() => {
            refetchStaleTransactionSideEffects(queryClient);
        }, [queryClient])
    );
}
