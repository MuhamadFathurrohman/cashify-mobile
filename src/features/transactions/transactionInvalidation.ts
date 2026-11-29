import { budgetKeys } from "@/features/budgets/budgetQueries";
import { dashboardKeys } from "@/features/dashboard/useDashboard";
import { reportKeys } from "@/features/reports/reportQueries";
import type { QueryClient } from "@tanstack/react-query";
import { transactionKeys } from "./transactionKeys";

// Progres anggaran, ringkasan Beranda, dan laporan dihitung backend dari
// transaksi. Karena itu setiap mutasi transaksi menyegarkan empat kelompok cache
// ini dari satu tempat. Tanpa await: layar boleh langsung ditutup sementara data
// menyegarkan diri di latar belakang.
export function invalidateTransactionSideEffects(
    queryClient: QueryClient
): void {
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    void queryClient.invalidateQueries({ queryKey: budgetKeys.all });
    void queryClient.invalidateQueries({ queryKey: reportKeys.all });
    void queryClient.invalidateQueries({ queryKey: transactionKeys.all });
}
