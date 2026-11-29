import {
  budgetStatusColor,
  formatPercent,
} from "@/features/budgets/budgetPeriods";
import type { BudgetCategorySummary } from "@/features/reports/reportBudget";
import { categoryIconName, TYPE_THEME } from "@/utils/categoryIconTheme";
import { formatBalance, formatPlainRupiah } from "@/utils/money";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Text, View } from "react-native";
import type { CategoryVisual } from "./ReportCategorySection";

interface ReportBudgetCategoryRowProps {
  category: BudgetCategorySummary;
  visual: CategoryVisual | undefined;
  // Jumlah bulan pada jendela laporan (1, 6, atau 12).
  monthsInWindow: number;
  // Penanda cakupan hanya berguna saat jendela lebih dari satu bulan.
  showMonths?: boolean;
  showRemaining?: boolean;
}

function bubbleColor(color: string | null): string {
  return color && /^#[0-9a-f]{6}$/i.test(color)
    ? `${color}1A`
    : TYPE_THEME.expense.bubble;
}

export function ReportBudgetCategoryRow({
  category,
  visual,
  monthsInWindow,
  showMonths = false,
  showRemaining = false,
}: ReportBudgetCategoryRowProps) {
  const accent = budgetStatusColor(category.status);
  const iconColor = visual?.color ?? TYPE_THEME.expense.text;
  const width = `${Math.min(100, Math.max(0, category.percent))}%`;
  const partialMonths =
    showMonths && category.months < monthsInWindow
      ? `Alokasi ${category.months} dari ${monthsInWindow} bulan`
      : null;

  return (
    <View
      accessible
      accessibilityLabel={`${category.name}, terpakai ${formatPlainRupiah(category.spent)} dari ${formatPlainRupiah(category.amount)}, ${formatPercent(category.percent)} persen${partialMonths ? `, ${partialMonths}` : ""}`}
      className="gap-2"
    >
      <View className="flex-row items-center">
        <View
          className="h-10 w-10 items-center justify-center rounded-2xl"
          style={{ backgroundColor: bubbleColor(visual?.color ?? null) }}
        >
          <Ionicons
            name={categoryIconName(visual?.icon ?? category.slug, "expense")}
            size={19}
            color={iconColor}
          />
        </View>

        <View className="ml-3 flex-1">
          <Text
            className="font-sans text-sm font-semibold leading-5 text-[#121c2a]"
            numberOfLines={1}
          >
            {category.name}
          </Text>
          <Text className="font-sans mt-[1px] text-[11px] leading-4 text-[#74777e]">
            {`Terpakai ${formatPlainRupiah(category.spent)} / ${formatPlainRupiah(category.amount)}`}
          </Text>
          {partialMonths ? (
            <Text className="font-sans mt-[1px] text-[10px] leading-[14px] text-[#74777e]">
              {partialMonths}
            </Text>
          ) : null}
        </View>

        <View
          className="rounded-full px-[10px] py-1"
          style={{ backgroundColor: `${accent}1A` }}
        >
          <Text
            className="font-sans text-[11px] font-bold leading-4"
            style={{ color: accent }}
          >
            {`${formatPercent(category.percent)}%`}
          </Text>
        </View>
      </View>

      <View className="h-[6px] overflow-hidden rounded-full bg-[#eef2f7]">
        <View
          className="h-full rounded-full"
          style={{ width, backgroundColor: accent }}
        />
      </View>

      {showRemaining ? (
        <View className="flex-row items-center justify-between">
          <Text className="font-sans text-[11px] leading-4 text-[#74777e]">
            {category.remaining < 0 ? "Lebih" : "Sisa"}
          </Text>
          <Text
            className="font-sans text-[11px] font-semibold leading-4"
            style={{ color: accent }}
          >
            {formatBalance(Math.abs(category.remaining))}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
