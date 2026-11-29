import type {
  Budget,
  BudgetDetail,
  BudgetStatus,
} from "@/types/api";

// Ambang backend selalu 80%: ok < 80, warning 80..100, over > 100.
const WARNING_PERCENT = 80;

export interface BudgetCategorySummary {
  category_id: string;
  name: string;
  slug: string;
  /** Jumlah alokasi seluruh bulan yang dibandingkan. */
  amount: number;
  /** Jumlah realisasi seluruh bulan yang dibandingkan. */
  spent: number;
  /** amount - spent; bisa negatif. */
  remaining: number;
  percent: number;
  status: BudgetStatus;
  /** Berapa bulan kategori ini punya alokasi (untuk cakupan 6/12 bulan). */
  months: number;
}

export interface BudgetSummary {
  /** Jumlah bulan yang punya anggaran pada jendela yang dibandingkan. */
  budgetCount: number;
  totalAmount: number;
  totalSpent: number;
  /** totalAmount - totalSpent; bisa negatif. */
  remaining: number;
  percent: number;
  status: BudgetStatus;
  /** Terurut persen menurun; kategori yang lewat anggaran berada di atas. */
  categories: BudgetCategorySummary[];
  /** ID anggaran yang ikut dijumlahkan, urut bulan menaik. */
  budgetIds: string[];
}

export function budgetStatusFor(percent: number): BudgetStatus {
  if (percent > 100) return "over";
  if (percent >= WARNING_PERCENT) return "warning";
  return "ok";
}

export const BUDGET_STATUS_LABEL: Record<BudgetStatus, string> = {
  ok: "Aman",
  warning: "Waspada",
  over: "Lewat anggaran",
};

// Warna status (hijau/coral) dipakai dari budgetPeriods supaya palet Anggaran
// dan Laporan tetap satu sumber.

export function budgetMonthOf(budget: Budget): string {
  return budget.period_start.slice(0, 7);
}

// Hanya anggaran bulanan yang bisa dibandingkan dengan laporan bulanan. Anggaran
// mingguan punya rentang yang tidak sama dengan bulan kalender.
export function findMonthlyBudget(
  budgets: readonly Budget[],
  month: string,
): Budget | null {
  return (
    budgets.find(
      (budget) =>
        budget.period_type === "monthly" && budgetMonthOf(budget) === month,
    ) ?? null
  );
}

export function monthlyBudgetsInWindow(
  budgets: readonly Budget[],
  months: readonly string[],
): Budget[] {
  const wanted = new Set(months);
  return budgets
    .filter(
      (budget) =>
        budget.period_type === "monthly" && wanted.has(budgetMonthOf(budget)),
    )
    .sort((a, b) => a.period_start.localeCompare(b.period_start));
}

// Menggabungkan detail anggaran (satu per bulan) menjadi satu ringkasan.
// `details` boleh kosong saat belum ada anggaran; hasilnya null.
export function buildBudgetSummary(
  details: readonly BudgetDetail[],
): BudgetSummary | null {
  const unique = new Map<string, BudgetDetail>();
  for (const detail of details) {
    unique.set(detail.id, detail);
  }
  // Urut kronologis supaya `budgetIds` tidak bergantung urutan query pemanggil.
  const rows = [...unique.values()].sort((a, b) =>
    a.period_start.localeCompare(b.period_start),
  );
  if (rows.length === 0) return null;

  let totalAmount = 0;
  let totalSpent = 0;
  const categories = new Map<string, BudgetCategorySummary>();

  for (const detail of rows) {
    totalAmount += detail.total_amount;
    totalSpent += detail.spent_total;

    for (const category of detail.categories) {
      const existing = categories.get(category.category_id);
      if (existing) {
        existing.amount += category.amount;
        existing.spent += category.spent;
        existing.months += 1;
      } else {
        categories.set(category.category_id, {
          category_id: category.category_id,
          name: category.name,
          slug: category.slug,
          amount: category.amount,
          spent: category.spent,
          remaining: 0,
          percent: 0,
          status: "ok",
          months: 1,
        });
      }
    }
  }

  const categoryRows = [...categories.values()]
    .map((category) => {
      const percent =
        category.amount > 0 ? (category.spent / category.amount) * 100 : 0;
      return {
        ...category,
        remaining: category.amount - category.spent,
        percent,
        status: budgetStatusFor(percent),
      };
    })
    .sort((a, b) => b.percent - a.percent || b.amount - a.amount);

  const percent = totalAmount > 0 ? (totalSpent / totalAmount) * 100 : 0;

  return {
    budgetCount: rows.length,
    totalAmount,
    totalSpent,
    remaining: totalAmount - totalSpent,
    percent,
    status: budgetStatusFor(percent),
    categories: categoryRows,
    budgetIds: rows.map((detail) => detail.id),
  };
}
