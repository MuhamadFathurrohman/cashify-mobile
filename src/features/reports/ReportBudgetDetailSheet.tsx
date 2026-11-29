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
import { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import type { CategoryVisual } from "./ReportCategorySection";
import { ReportBudgetCategoryRow } from "./ReportBudgetCategoryRow";

interface ReportBudgetDetailSheetProps {
  visible: boolean;
  onClose: () => void;
  summary: BudgetSummary;
  // "November 2026" atau "6 bulan terakhir".
  label: string;
  isWindow: boolean;
  monthsInWindow: number;
  visuals: Map<string, CategoryVisual>;
}

const OPEN_DURATION = 260;
const CLOSE_DURATION = 200;
const MAX_RATIO = 0.85;

interface SheetBodyProps extends ReportBudgetDetailSheetProps {
  sheetHeight: number;
  requestClose: () => void;
}

function SummaryRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="font-sans text-xs leading-4 text-[#43474d]">{label}</Text>
      <Text
        className="font-sans text-xs font-semibold leading-4 text-[#121c2a]"
        style={color ? { color } : undefined}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

function SheetBody({
  summary,
  label,
  isWindow,
  monthsInWindow,
  visuals,
  sheetHeight,
  requestClose,
}: SheetBodyProps) {
  const insets = useSafeAreaInsets();
  const accent = budgetStatusColor(summary.status);

  return (
    <View
      className="bg-white"
      style={{
        height: sheetHeight,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: Math.max(insets.bottom, 16),
      }}
    >
      <View className="items-center justify-center" style={{ height: 24 }}>
        <View className="h-1 w-10 rounded-full bg-[rgba(196,198,206,0.8)]" />
      </View>

      <View className="flex-row items-center justify-between px-5 pb-2 pt-1">
        <View className="flex-1">
          <Text className="font-sans text-base font-semibold leading-[22px] text-[#121c2a]">
            Rincian Anggaran
          </Text>
          <Text className="font-sans mt-[2px] text-[11px] leading-4 text-[#74777e]">
            {isWindow
              ? `${label} · ${summary.budgetCount} dari ${monthsInWindow} bulan beranggaran`
              : label}
          </Text>
        </View>
        <Pressable
          onPress={requestClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Tutup rincian anggaran"
          className="h-9 w-9 items-center justify-center"
        >
          <Ionicons name="close" size={20} color="#43474d" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-2 gap-[10px] rounded-2xl bg-[#f8f9ff] p-4">
          <SummaryRow
            label="Total anggaran"
            value={formatPlainRupiah(summary.totalAmount)}
          />
          <SummaryRow
            label="Terpakai"
            value={formatPlainRupiah(summary.totalSpent)}
            color={accent}
          />
          <SummaryRow
            label={summary.remaining < 0 ? "Lebih" : "Sisa"}
            value={formatBalance(summary.remaining)}
            color={accent}
          />
          <View className="mt-1 h-2 overflow-hidden rounded-full bg-[#e6eeff]">
            <View
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, summary.percent))}%`,
                backgroundColor: accent,
              }}
            />
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-[11px] leading-4 text-[#74777e]">
              {BUDGET_STATUS_LABEL[summary.status]}
            </Text>
            <Text
              className="font-sans text-[11px] font-semibold leading-4"
              style={{ color: accent }}
            >
              {`${formatPercent(summary.percent)}%`}
            </Text>
          </View>
        </View>

        <View className="mb-3 mt-5 flex-row items-center justify-between">
          <Text className="font-sans text-sm font-semibold leading-5 text-[#121c2a]">
            Kategori
          </Text>
          <Text className="font-sans text-[11px] leading-4 text-[#74777e]">
            {`${summary.categories.length} alokasi`}
          </Text>
        </View>

        <View className="gap-5">
          {summary.categories.map((category) => (
            <ReportBudgetCategoryRow
              key={category.category_id}
              category={category}
              visual={visuals.get(category.category_id)}
              monthsInWindow={monthsInWindow}
              showMonths={isWindow}
              showRemaining
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// Bottom sheet berisi seluruh kategori anggaran. Pola animasi dan Modal
// mengikuti MonthPickerSheet supaya perilaku back Android dan safe area konsisten.
export function ReportBudgetDetailSheet({
  visible,
  onClose,
  summary,
  label,
  isWindow,
  monthsInWindow,
  visuals,
}: ReportBudgetDetailSheetProps) {
  const [progress] = useState(() => new Animated.Value(1));
  const { height: windowHeight } = useWindowDimensions();
  const sheetHeight = Math.min(
    Math.round(windowHeight * MAX_RATIO),
    230 + summary.categories.length * 78 + 24,
  );

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, sheetHeight],
  });
  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  useEffect(() => {
    if (!visible) return;
    progress.setValue(1);
    Animated.timing(progress, {
      toValue: 0,
      duration: OPEN_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, progress]);

  const requestClose = useCallback(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: CLOSE_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => onClose());
  }, [progress, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={requestClose}
    >
      <SafeAreaProvider style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
          {visible ? (
            <>
              <Pressable onPress={requestClose} style={StyleSheet.absoluteFill}>
                <Animated.View
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(0,0,0,0.4)",
                    opacity: backdropOpacity,
                  }}
                />
              </Pressable>

              <Animated.View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  transform: [{ translateY }],
                }}
              >
                <SheetBody
                  visible
                  summary={summary}
                  label={label}
                  isWindow={isWindow}
                  monthsInWindow={monthsInWindow}
                  visuals={visuals}
                  sheetHeight={sheetHeight}
                  requestClose={requestClose}
                  onClose={onClose}
                />
              </Animated.View>
            </>
          ) : null}
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}
