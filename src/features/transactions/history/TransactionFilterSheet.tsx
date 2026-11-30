import { FilterSheetBody } from "@/features/transactions/history/filter/FilterSheetBody";
import { useAccounts } from "@/features/transactions/useAccounts";
import { useCategories } from "@/features/transactions/useCategories";
import { useBottomSheetDismiss } from "@/hooks/useBottomSheetDismiss";
import type { TransactionListParams, TransactionType } from "@/types/api";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Filter aktif yang dikontrol layar History — tanpa type karena itu dikelola tab
export type ActiveFilters = Omit<TransactionListParams, "type" | "q">;

interface TransactionFilterSheetProps {
  visible: boolean;
  // Filter yang sedang aktif saat sheet dibuka — dipakai untuk mengisi draft awal
  activeFilters: ActiveFilters;
  // Tipe aktif dari tab — ditampilkan dan bisa diubah dari dalam sheet
  activeType: TransactionType | undefined;
  onApply: (filters: ActiveFilters, type: TransactionType | undefined) => void;
  // Menghapus filter yang berlaku saat ini (dipakai tombol Reset di sheet)
  onReset: () => void;
  onClose: () => void;
}

// Porsi maksimum tinggi jendela yang dipakai sheet; sisanya jadi area backdrop
const SHEET_MAX_RATIO = 0.72;
// Timing filter sheet dipertahankan seperti sebelum migrasi ke hook bersama.
const OPEN_DURATION = 280;
const CLOSE_DURATION = 220;

// 1 = sheet di luar layar (tertutup), 0 = sheet penuh terbuka.
// Animasi slide sheet, pemudaran backdrop, gestur handle, dan penutupan lewat
// backdrop/tombol back semuanya berasal dari hook bersama `useBottomSheetDismiss`.
//
// Sheet memakai Modal penuh supaya menutupi BottomTabBar yang dilukis navigator
// di atas subtree layar.
export function TransactionFilterSheet({
  visible,
  activeFilters,
  activeType,
  onApply,
  onReset,
  onClose,
}: TransactionFilterSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const sheetHeight = Math.round(windowHeight * SHEET_MAX_RATIO);

  // Kategori dan akun diambil sejak layar ini dipasang, bukan saat sheet dibuka,
  // supaya chip sudah siap ketika pengguna menekan tombol filter. Cache react-query
  // (stale 30 menit) membuat pembukaan berikutnya tidak memicu permintaan baru.
  const { data: incomeCategories, isPending: incomePending } =
    useCategories("income");
  const { data: expenseCategories, isPending: expensePending } =
    useCategories("expense");
  const { data: accountsData, isPending: accountsPending } = useAccounts();

  // Animasi masuk, animasi keluar, dan gestur handle ditangani hook bersama.
  const { translateY, backdropOpacity, panHandlers, requestClose } =
    useBottomSheetDismiss({
      visible,
      sheetHeight,
      onClose,
      openDuration: OPEN_DURATION,
      closeDuration: CLOSE_DURATION,
    });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={requestClose}
    >
      {/* Modal adalah root native terpisah: butuh provider sendiri agar
          useSafeAreaInsets() di FilterSheetBody menerima bottom inset yang benar */}
      <SafeAreaProvider style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
        {visible ? (
          <>
          {/* Backdrop — menutup sheet saat ditekan, ikut memudar */}
          <Pressable onPress={requestClose} style={StyleSheet.absoluteFill}>
            <Animated.View
              style={{
                flex: 1,
                backgroundColor: "rgba(0,0,0,0.4)",
                opacity: backdropOpacity,
              }}
            />
          </Pressable>

          {/* Sheet */}
          <Animated.View
            style={{
              transform: [{ translateY }],
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: sheetHeight,
              backgroundColor: "#ffffff",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              overflow: "hidden",
            }}
          >
            {/* Handle bar — area geser untuk menutup sheet (tutup juga lewat
                tombol, backdrop, dan tombol back Android) */}
            <View
              {...panHandlers}
              className="items-center justify-center"
              style={{ height: 32 }}
            >
              <View className="h-1 w-10 rounded-full bg-[rgba(196,198,206,0.8)]" />
            </View>

            {/* Body hanya terpasang selama sheet terbuka, sehingga draft selalu
                diisi ulang dari filter aktif saat dibuka tanpa effect sinkronisasi */}
            <FilterSheetBody
              activeFilters={activeFilters}
              activeType={activeType}
              expenseCategories={expenseCategories ?? []}
              incomeCategories={incomeCategories ?? []}
              accounts={accountsData ?? []}
              categoriesLoading={incomePending || expensePending}
              accountsLoading={accountsPending}
              onApply={onApply}
              onReset={onReset}
              onRequestClose={requestClose}
            />
            </Animated.View>
          </>
        ) : null}
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

