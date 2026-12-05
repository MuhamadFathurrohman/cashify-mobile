import {
  budgetStatusColor,
  formatPercent,
} from "@/features/budgets/budgetPeriods";
import {
  BUDGET_STATUS_LABEL,
  type BudgetSummary,
} from "@/features/reports/reportBudget";
import { formatBalance, formatPlainRupiah } from "@/utils/money";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";
import { ReportBudgetCategoryRow } from "./ReportBudgetCategoryRow";
import type { CategoryVisual } from "./ReportCategorySection";

const CARD = "rounded-2xl border border-[rgba(196,198,206,0.3)] bg-white p-5";

interface ReportBudgetCardProps {
  summary: BudgetSummary | null;
  // "November 2026" untuk 1 Bulan; "6 bulan terakhir" untuk jendela.
  periodLabel: string;
  isWindow: boolean;
  // true hanya untuk bulan berjalan pada tab 1 Bulan.
  isCurrentMonth: boolean;
  monthsInWindow: number;
  isError: boolean;
  partialError: boolean;
  onRetry: () => void;
  onOpenDetail: () => void;
  // Selalu dikirim saat parent menyediakan aksi; label menyesuaikan periode.
  onManageBudget?: () => void;
  visuals: Map<string, CategoryVisual>;
}

function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <View className={CARD}>
      <View className="flex-row items-center gap-3">
        <View
          className="h-10 w-10 items-center justify-center rounded-2xl"
          style={{ backgroundColor: "rgba(237,118,88,0.12)" }}
        >
          <Ionicons name="cloud-offline-outline" size={20} color="#ed7658" />
        </View>
        <View className="flex-1">
          <Text className="font-sans text-sm font-semibold leading-5 text-[#121c2a]">
            Data anggaran belum bisa dimuat
          </Text>
          <Text className="font-sans mt-[2px] text-[11px] leading-4 text-[#74777e]">
            Realisasi tidak dibandingkan sampai data tersedia.
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Coba lagi memuat data anggaran"
        android_ripple={{ color: "rgba(0,0,0,0.05)", borderless: true }}
        className="mt-4 self-start rounded-full bg-[rgba(0,108,80,0.1)] px-4 py-2 active:opacity-80"
      >
        <Text className="font-sans text-xs font-semibold text-[#006c50]">
          Coba lagi
        </Text>
      </Pressable>
    </View>
  );
}

function EmptyCard({
  periodLabel,
  isWindow,
  isCurrentMonth,
  onManageBudget,
}: {
  periodLabel: string;
  isWindow: boolean;
  isCurrentMonth: boolean;
  onManageBudget?: () => void;
}) {
  const actionLabel = isCurrentMonth
    ? "Buat Anggaran"
    : "Buat Anggaran Bulan Ini";
  const description = isCurrentMonth
    ? "Buat anggaran bulanan untuk melihat realisasi di laporan."
    : "Buat anggaran bulan berjalan agar pengeluaran tetap terpantau.";

  return (
    <View className={CARD}>
      <View className="flex-row items-center gap-3">
        <View
          className="h-10 w-10 items-center justify-center rounded-2xl"
          style={{ backgroundColor: "rgba(0,108,80,0.1)" }}
        >
          <Ionicons name="pie-chart-outline" size={20} color="#006c50" />
        </View>
        <View className="flex-1">
          <Text className="font-sans text-sm font-semibold leading-5 text-[#121c2a]">
            {isWindow
              ? `Belum ada anggaran pada ${periodLabel}`
              : `Belum ada anggaran untuk ${periodLabel}`}
          </Text>
          <Text className="font-sans mt-[2px] text-[11px] leading-4 text-[#74777e]">
            {description}
          </Text>
        </View>
      </View>
      {onManageBudget ? (
        <Pressable
          onPress={onManageBudget}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          android_ripple={{ color: "rgba(255,255,255,0.2)", borderless: false }}
          className="mt-4 self-center overflow-hidden rounded-full active:opacity-80"
        >
          {/* Latar di View: warna pada Pressable tidak dirender di aplikasi ini. */}
          <View
            className="min-w-[280px] h-[35px] items-center justify-center rounded-full px-6"
            style={{ backgroundColor: "#006c50" }}
          >
            <Text className="font-sans text-xs font-semibold text-white">
              {actionLabel}
            </Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

// Kartu "Anggaran & Realisasi" di bawah hero Laporan. Progres selalu berasal
// dari detail anggaran, bukan dari agregasi laporan, supaya angkanya sama dengan
// segmen Anggaran.
export function ReportBudgetCard({
  summary,
  periodLabel,
  isWindow,
  isCurrentMonth,
  monthsInWindow,
  isError,
  partialError,
  onRetry,
  onOpenDetail,
  onManageBudget,
  visuals,
}: ReportBudgetCardProps) {
  if (isError && !summary) return <ErrorCard onRetry={onRetry} />;
  if (!summary) {
    return (
      <EmptyCard
        periodLabel={periodLabel}
        isWindow={isWindow}
        isCurrentMonth={isCurrentMonth}
        onManageBudget={onManageBudget}
      />
    );
  }

  const accent = budgetStatusColor(summary.status);
  const badgeBackground = `${accent}1A`;
  const topCategories = summary.categories.slice(0, 3);

  return (
    <View className={CARD}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="font-sans text-sm font-semibold leading-5 text-[#121c2a]">
            Anggaran & Realisasi
          </Text>
          <Text className="font-sans mt-[2px] text-[11px] leading-4 text-[#74777e]">
            {isWindow
              ? `Anggaran ${summary.budgetCount} dari ${monthsInWindow} bulan`
              : periodLabel}
          </Text>
        </View>
        <View
          className="rounded-full px-3 py-1"
          style={{ backgroundColor: badgeBackground }}
        >
          <Text
            className="font-sans text-[11px] font-bold leading-4"
            style={{ color: accent }}
          >
            {BUDGET_STATUS_LABEL[summary.status]}
          </Text>
        </View>
      </View>

      <View className="mt-4">
        <Text className="font-sans text-[11px] font-semibold leading-4 tracking-[0.3px] text-[#74777e]">
          Terpakai dari anggaran
        </Text>
        <View className="mt-1 flex-row items-baseline gap-2">
          <Text
            className="font-sans text-[22px] font-bold leading-[28px] tracking-[-0.4px]"
            style={{ color: accent }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatPlainRupiah(summary.totalSpent)}
          </Text>
          <Text className="font-sans text-xs leading-4 text-[#74777e]">
            {`dari ${formatPlainRupiah(summary.totalAmount)}`}
          </Text>
        </View>
      </View>

      <View className="mt-3 h-2 overflow-hidden rounded-full bg-[#e6eeff]">
        <View
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, summary.percent))}%`,
            backgroundColor: accent,
          }}
        />
      </View>

      <View className="mt-[10px] flex-row items-center justify-between">
        <Text className="font-sans text-[11px] leading-4 text-[#74777e]">
          {`${formatPercent(summary.percent)}% terpakai`}
        </Text>
        <Text
          className="font-sans text-xs font-semibold leading-4"
          style={{ color: accent }}
        >
          {summary.remaining < 0
            ? `Lebih ${formatBalance(Math.abs(summary.remaining))}`
            : `Sisa ${formatBalance(summary.remaining)}`}
        </Text>
      </View>

      {partialError ? (
        <View className="mt-3 flex-row items-center justify-between gap-2 rounded-xl bg-[rgba(237,118,88,0.08)] px-3 py-2">
          <Text className="font-sans flex-1 text-[11px] leading-4 text-[#ed7658]">
            Sebagian data anggaran gagal dimuat.
          </Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Coba lagi memuat sebagian data anggaran"
            hitSlop={8}
          >
            <Text className="font-sans text-[11px] font-bold text-[#ed7658]">
              Coba lagi
            </Text>
          </Pressable>
        </View>
      ) : null}

      {topCategories.length > 0 ? (
        <View className="mt-5 gap-4 border-t border-[rgba(196,198,206,0.3)] pt-4">
          {topCategories.map((category) => (
            <ReportBudgetCategoryRow
              key={category.category_id}
              category={category}
              visual={visuals.get(category.category_id)}
              monthsInWindow={monthsInWindow}
              showMonths={isWindow}
            />
          ))}
        </View>
      ) : null}

      <View className="mt-4 flex-row items-center justify-between gap-3 border-t border-[rgba(196,198,206,0.3)] pt-3">
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={`Lihat semua ${summary.categories.length} kategori anggaran`}
          android_ripple={{ color: "rgba(0,0,0,0.05)", borderless: true }}
          className="flex-row items-center gap-1 active:opacity-70"
        >
          <Text className="font-sans text-xs font-semibold leading-4 text-[#006c50]">
            {`Lihat semua kategori (${summary.categories.length})`}
          </Text>
          <Ionicons name="chevron-forward" size={14} color="#006c50" />
        </Pressable>
        {onManageBudget ? (
          <Pressable
            onPress={onManageBudget}
            accessibilityRole="button"
            accessibilityLabel="Kelola anggaran bulan ini"
            android_ripple={{ color: "rgba(0,0,0,0.05)", borderless: true }}
            className="active:opacity-70"
          >
            <Text className="font-sans text-xs font-semibold leading-4 text-[#74777e]">
              Kelola
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
