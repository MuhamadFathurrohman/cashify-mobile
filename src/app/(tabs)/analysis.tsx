import { MonthPicker } from "@/components/ui/MonthPicker";
import { NotificationButton } from "@/components/ui/NotificationButton";
import {
  SegmentedControl,
  type SegmentOption,
} from "@/components/ui/SegmentedControl";
import { BudgetSection } from "@/features/budgets/BudgetSection";
import { useBudgetMonthSelection } from "@/features/budgets/useBudgetMonthSelection";
import { useUnreadNotifications } from "@/features/notifications/useUnreadNotifications";
import { NOTIFICATIONS_HREF } from "@/features/notifications/notificationRoute";
import {
  PERIOD_MONTHS,
  ReportSection,
  type ReportPeriod,
} from "@/features/reports/ReportSection";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { currentMonth, formatMonthLabel } from "@/utils/jakartaDates";
import {
  monthRangeLabel,
  toRecentMonthOptions,
} from "@/utils/monthOptions";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type AnalysisTab = "budget" | "report";

const LOGO_ICON = require("@/assets/images/logo-icon-cashify.png");

const TABS: readonly SegmentOption<AnalysisTab>[] = [
  { value: "budget", label: "Anggaran", icon: "pie-chart" },
  { value: "report", label: "Laporan", icon: "bar-chart-outline" },
];

// Shell tab Analisis: header + pemilih segmen + pemilih bulan. Isi segmen tinggal
// di features/ supaya file ini tidak menjadi tempat logika anggaran atau laporan.
export default function AnalysisScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  useRefreshOnFocus();
  // Notifikasi `budget_alert` membuka segmen Anggaran lewat ?tab=budget.
  const params = useLocalSearchParams<{ tab?: string }>();
  const unreadNotifications = useUnreadNotifications();
  // Permintaan dari luar (notifikasi `budget_alert`) menang atas pilihan terakhir;
  // setelah pengguna memilih segmen sendiri, nilainya ikut ditulis ke parameter.
  const requestedTab =
    params.tab === "budget" || params.tab === "report" ? params.tab : null;
  const [selectedTab, setSelectedTab] = useState<AnalysisTab>("budget");
  const tab: AnalysisTab = requestedTab ?? selectedTab;

  const handleTabChange = (next: AnalysisTab) => {
    setSelectedTab(next);
    if (requestedTab) router.setParams({ tab: next });
  };

  const budgetMonth = useBudgetMonthSelection();
  // Pilihan bulan dan periode laporan berdiri sendiri dari bulan Anggaran.
  const [reportMonth, setReportMonth] = useState(currentMonth);
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>("1");
  const reportMonths = useMemo(() => toRecentMonthOptions(12), []);

  // Tombol bulan menampilkan bulan + tahun saja; tanggal lengkap ada di sheet.
  // Saat segmen Anggaran belum punya data, label bulan berjalan tampil nonaktif
  // agar SegmentedControl di bawahnya tidak bergeser.
  const monthPicker =
    tab === "budget"
      ? {
          months: budgetMonth.months,
          selectedId: budgetMonth.resolvedId,
          onSelect: budgetMonth.selectMonth,
          disabled: budgetMonth.months.length === 0,
          fallbackLabel:
            budgetMonth.selected?.monthLabel ??
            formatMonthLabel(currentMonth()),
          displayLabel: undefined,
          helperText: undefined,
        }
      : {
          months: reportMonths,
          selectedId: reportMonth,
          onSelect: setReportMonth,
          disabled: false,
          fallbackLabel: undefined,
          displayLabel:
            reportPeriod === "1"
              ? undefined
              : monthRangeLabel(reportMonth, PERIOD_MONTHS[reportPeriod]),
          helperText:
            reportPeriod === "1"
              ? undefined
              : `Bulan dipilih sebagai akhir periode ${PERIOD_MONTHS[reportPeriod]} bulan.`,
        };

  return (
    <View className="flex-1 bg-[#f8f9ff]">
      <View
        className="gap-4 border-b border-[rgba(196,198,206,0.25)] px-5 pb-[13px]"
        style={{ paddingTop: insets.top + 14 }}
      >
        <View className="flex-row items-start justify-between">
          {/* Logo aset proyek menggantikan bulatan inisial pada desain Figma.
              Bulan diletakkan di kolom yang sama dengan judul, bukan di bawah logo. */}
          <View className="flex-row items-start gap-3">
            <Image
              source={LOGO_ICON}
              className="h-[45px] w-[49px]"
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <View>
              <Text className="font-sans text-xl font-bold tracking-[-0.45px] text-[#0f172a]">
                Analisis Keuangan
              </Text>
              <View className="mt-1">
                {/* Reset state sheet saat berpindah segmen: state Anggaran dan
                    Laporan sengaja dipisah. MonthPicker tidak menyimpan pilihan. */}
                <MonthPicker key={tab} {...monthPicker} />
              </View>
            </View>
          </View>

          {/* Menandai belum dibaca dan membuka Notification Center */}
          <NotificationButton
            hasUnread={unreadNotifications.data === true}
            onPress={() => router.push(NOTIFICATIONS_HREF)}
          />
        </View>

        <SegmentedControl options={TABS} value={tab} onChange={handleTabChange} />
      </View>

      {tab === "budget" ? (
        <BudgetSection selection={budgetMonth} />
      ) : (
        <ReportSection
          month={reportMonth}
          period={reportPeriod}
          onPeriodChange={setReportPeriod}
          onManageBudget={(budgetId) => {
            // Kartu realisasi hanya menautkan ke Anggaran pada bulan berjalan.
            // Bila anggaran belum ada, cukup pindah segmen agar dibuat di sana.
            handleTabChange("budget");
            if (budgetId) budgetMonth.selectMonth(budgetId);
          }}
        />
      )}
    </View>
  );
}
