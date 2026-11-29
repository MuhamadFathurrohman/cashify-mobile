import {
  budgetDetailQueryOptions,
  useBudgets,
  useBudgetDetail,
} from "@/features/budgets/budgetQueries";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import { monthsEndingAt } from "@/utils/monthOptions";
import {
  buildBudgetSummary,
  findMonthlyBudget,
  monthlyBudgetsInWindow,
  type BudgetSummary,
} from "./reportBudget";

// Keadaan kartu Anggaran & Realisasi. `summary = null` berarti memang belum
// ada anggaran yang bisa dibandingkan, bukan keadaan gagal/gemuat.
export interface ReportBudgetState {
  summary: BudgetSummary | null;
  // Dipakai skeleton terpadu: true saat ada permintaan anggaran yang masih jalan.
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean;
  // Sebagian detail 6/12 bulan gagal, tetapi sebagian masih tersedia.
  partialError: boolean;
  retry: () => void;
}

// Tab 1 Bulan: satu anggaran bulanan untuk bulan yang dipilih. Daftar dipakai
// untuk mencari id, progresnya hanya ada di detail.
export function useReportBudgetMonth(month: string): ReportBudgetState {
  const budgets = useBudgets();
  const budget = useMemo(
    () => (budgets.data ? findMonthlyBudget(budgets.data, month) : null),
    [budgets.data, month],
  );
  const detail = useBudgetDetail(budget?.id ?? null);

  return {
    summary: detail.data ? buildBudgetSummary([detail.data]) : null,
    isFetching: budgets.isFetching || (Boolean(budget) && detail.isFetching),
    isLoading: budgets.isPending || (Boolean(budget) && detail.isPending),
    isError: budgets.isError || (Boolean(budget) && detail.isError),
    partialError: false,
    retry: () => {
      void budgets.refetch();
      if (budget) void detail.refetch();
    },
  };
}

// Tab 6/12 Bulan: hanya mengambil detail bulan yang punya anggaran. Detail
// diambil paralel dan memakai query key yang sama dengan segmen Anggaran,
// sehingga cache bersama dan tidak ada request ekstra bila sudah terbuka.
export function useReportBudgetWindow(
  endMonth: string,
  count: number,
  enabled = true,
): ReportBudgetState {
  const budgets = useBudgets(enabled);
  const months = useMemo(
    () => (enabled && count > 0 ? monthsEndingAt(endMonth, count) : []),
    [enabled, endMonth, count],
  );
  const monthly = useMemo(
    () => (budgets.data ? monthlyBudgetsInWindow(budgets.data, months) : []),
    [budgets.data, months],
  );
  const queries = useQueries({
    queries: monthly.map((budget) => ({
      ...budgetDetailQueryOptions(budget.id),
      enabled,
    })),
  });

  const details = queries
    .map((query) => query.data)
    .filter((detail): detail is NonNullable<typeof detail> => Boolean(detail));
  const failed = queries.filter((query) => query.isError).length;

  return {
    summary: buildBudgetSummary(details),
    isFetching:
      enabled && (budgets.isFetching || queries.some((query) => query.isFetching)),
    isLoading:
      enabled && (budgets.isPending || queries.some((query) => query.isPending)),
    isError:
      enabled &&
      (budgets.isError ||
        (queries.length > 0 && queries.every((query) => query.isError))),
    partialError:
      enabled && !budgets.isError && failed > 0 && failed < queries.length,
    retry: () => {
      void budgets.refetch();
      for (const query of queries) void query.refetch();
    },
  };
}
