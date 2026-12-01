import { budgetKeys } from "@/features/budgets/budgetQueries";
import { dashboardKeys } from "@/features/dashboard/useDashboard";
import { reportKeys } from "@/features/reports/reportQueries";
import type { QueryClient } from "@tanstack/react-query";
import { transactionKeys } from "./transactionKeys";

// Progres anggaran, ringkasan Beranda, dan laporan dihitung backend dari
// transaksi. Karena itu setiap mutasi transaksi menyegarkan empat kelompok cache
// ini dari satu tempat. Tanpa await: layar boleh langsung ditutup sementara data
// menyegarkan diri di latar belakang.
const TRANSACTION_DERIVED_KEYS = [
    dashboardKeys.all,
    budgetKeys.all,
    reportKeys.all,
    transactionKeys.all,
] as const;

export function invalidateTransactionSideEffects(
    queryClient: QueryClient
): void {
    for (const queryKey of TRANSACTION_DERIVED_KEYS) {
        void queryClient.invalidateQueries({ queryKey });
    }
}

// Dipakai saat tab kembali fokus: hanya query turunan transaksi yang sudah
// punya data dan sudah stale yang diambil ulang. Query initial load dan query
// nonaktif tanpa data dilewati agar tidak ada request ganda atau request dari
// segmen yang sedang tidak dipakai.
export function refetchStaleTransactionSideEffects(
    queryClient: QueryClient
): void {
    for (const queryKey of TRANSACTION_DERIVED_KEYS) {
        void queryClient.refetchQueries({
            queryKey,
            stale: true,
            predicate: (query) =>
                query.state.data !== undefined &&
                query.state.fetchStatus !== "fetching",
        });
    }
}
