import { formatJakartaTime } from "@/utils/jakartaDates";
import "dayjs/locale/id";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DateTimePicker, { useDefaultStyles } from "react-native-ui-datepicker";

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

// Nilai `date`/`startDate`/`endDate` dari pustaka (Date, string ISO, angka, atau
// objek Dayjs) -> "YYYY-MM-DD". Dibaca dengan komponen tanggal LOKAL perangkat
// karena kalender menampilkan hari lokal; itu yang dipilih pengguna, apa pun zona
// waktu perangkat. String "YYYY-MM-DD" dikembalikan apa adanya agar tidak
// bergeser sehari (string tanggal saja dibaca sebagai UTC oleh Date).
function toDateString(value: unknown): string | null {
  if (typeof value === "string" && DATE_PATTERN.test(value)) {
    return value;
  }

  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string" || typeof value === "number") {
    date = new Date(value);
  } else if (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { toDate?: unknown }).toDate === "function"
  ) {
    date = (value as { toDate: () => Date }).toDate();
  }
  if (!date || Number.isNaN(date.getTime())) return null;

  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Nilai dari pemilih waktu -> "HH:mm" menurut Asia/Jakarta. Pustaka mengirim
// Date hasil konversi timeZone, jadi konversi akhir tetap memakai helper Jakarta.
function toTimeString(value: unknown): string | null {
  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string" || typeof value === "number") {
    date = new Date(value);
  } else if (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { toDate?: unknown }).toDate === "function"
  ) {
    date = (value as { toDate: () => Date }).toDate();
  }
  if (!date || Number.isNaN(date.getTime())) return null;

  return formatJakartaTime(date.toISOString()) || null;
}

// Tanggal acuan hanya membawa jam untuk pemilih waktu; tanggalnya tidak
// ditampilkan dan tidak dipakai untuk menyimpan transaksi.
function timeToPickerDate(value: string): Date {
  return new Date(`2000-01-01T${value || "00:00"}:00+07:00`);
}

function currentJakartaTime(): string {
  return formatJakartaTime(new Date().toISOString()) || "00:00";
}

interface DateTimePickerBaseProps {
  visible: boolean;
  // Batas bawah "YYYY-MM-DD". Kosongkan untuk pemakaian yang tidak membatasi
  // tanggal lama (mis. filter riwayat); form transaksi memakai aturan 1 tahun.
  minDate?: string;
  // Batas atas "YYYY-MM-DD"
  maxDate?: string;
  // Warna aksen hex untuk hari terpilih. Pustaka menerima objek `styles` (API-nya
  // sendiri), bukan kelas Tailwind, jadi warna ini diteruskan sebagai nilai.
  accentColor: string;
  onClose: () => void;
}

interface SingleDatePickerProps extends DateTimePickerBaseProps {
  mode?: "single";
  // "YYYY-MM-DD"
  value: string;
  onSelect: (date: string) => void;
}

interface RangeDatePickerProps extends DateTimePickerBaseProps {
  mode: "range";
  // Keduanya "YYYY-MM-DD" atau string kosong
  startDate: string;
  endDate: string;
  // Dipanggil setiap kali rentang berubah; salah satu bisa kosong saat pengguna
  // baru memilih tanggal awal
  onChangeRange: (range: { start: string; end: string }) => void;
}

interface TimePickerProps extends DateTimePickerBaseProps {
  mode: "time";
  // "HH:mm"
  value: string;
  onSelect: (time: string) => void;
}

type DateTimePickerModalProps =
  | SingleDatePickerProps
  | RangeDatePickerProps
  | TimePickerProps;

// Pemilih tanggal/waktu bersama untuk form transaksi (tanggal + waktu) dan filter
// riwayat (rentang tanggal). Mode tanggal/rentang tetap commit saat dipilih;
// mode waktu memakai draft, bisa diisi cepat lewat tombol Sekarang, dan baru
// commit lewat tombol Selesai.
export function DateTimePickerModal(props: DateTimePickerModalProps) {
  const { visible, minDate, maxDate, accentColor, onClose } = props;
  const insets = useSafeAreaInsets();
  const defaultStyles = useDefaultStyles();
  const timeValue = props.mode === "time" ? props.value : "";
  // Draft waktu hanya hidup selama modal terbuka. Pemanggil memberi `key` yang
  // berubah saat modal dibuka, sehingga nilai awal selalu diambil dari form dan
  // menutup tanpa Selesai otomatis membuang draft.
  const [draftTime, setDraftTime] = useState(timeValue || "00:00");

  const styles = {
    ...defaultStyles,
    today: { borderColor: accentColor, borderWidth: 1 },
    selected: { backgroundColor: accentColor },
    selected_label: { color: "#ffffff" },
    range_start: { backgroundColor: accentColor },
    range_start_label: { color: "#ffffff" },
    range_end: { backgroundColor: accentColor },
    range_end_label: { color: "#ffffff" },
  };

  const title =
    props.mode === "range"
      ? "Pilih Rentang Tanggal"
      : props.mode === "time"
        ? "Pilih Waktu (WIB)"
        : "Pilih Tanggal";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup pemilih"
          onPress={onClose}
          className="absolute inset-0"
        >
          <View className="flex-1 bg-[rgba(18,28,42,0.4)]" />
        </Pressable>
        {/* paddingBottom mengikuti inset layar (nilai runtime), jadi lewat style */}
        <View
          className="rounded-t-3xl bg-white px-5 pt-5"
          style={{ paddingBottom: insets.bottom + 20 }}
        >
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="font-sans text-base font-semibold leading-[22px] text-[#121c2a]">
              {title}
            </Text>
            {props.mode === "time" ? (
              <Pressable
                onPress={() => setDraftTime(currentJakartaTime())}
                accessibilityRole="button"
                accessibilityLabel="Gunakan waktu sekarang"
                hitSlop={8}
                className="active:opacity-70"
              >
                <Text
                  className="font-sans text-sm font-semibold leading-5"
                  style={{ color: accentColor }}
                >
                  Sekarang
                </Text>
              </Pressable>
            ) : null}
          </View>

          {props.mode === "range" ? (
            <DateTimePicker
              mode="range"
              // String kosong bukan nilai yang valid bagi pustaka
              startDate={props.startDate || null}
              endDate={props.endDate || null}
              minDate={minDate}
              maxDate={maxDate}
              locale="id"
              firstDayOfWeek={1}
              onChange={({ startDate, endDate }) => {
                const start = toDateString(startDate);
                const end = toDateString(endDate);
                // Urutan ketukan bisa terbalik; kirim selalu dari tanggal lebih awal
                const [from, to] =
                  start && end && start > end ? [end, start] : [start, end];

                props.onChangeRange({ start: from ?? "", end: to ?? "" });
                // Rentang dianggap selesai setelah tanggal akhir dipilih
                if (from && to) onClose();
              }}
              styles={styles}
            />
          ) : props.mode === "time" ? (
            <>
              <DateTimePicker
                mode="single"
                date={timeToPickerDate(draftTime)}
                timePicker
                initialView="time"
                hideHeader
                timeZone="Asia/Jakarta"
                locale="id"
                onChange={({ date }) => {
                  const picked = toTimeString(date);
                  if (picked) setDraftTime(picked);
                }}
                styles={styles}
              />
              <View className="mt-4 flex-row gap-3">
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Batal memilih waktu"
                  className="flex-1 active:opacity-80"
                >
                  <View className="h-11 items-center justify-center rounded-2xl border border-[rgba(196,198,206,0.5)] bg-white">
                    <Text className="font-sans text-sm font-semibold leading-5 text-[#43474d]">
                      Batal
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    props.onSelect(draftTime);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Simpan waktu"
                  className="flex-1 active:opacity-80"
                >
                  <View
                    className="h-11 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Text className="font-sans text-sm font-semibold leading-5 text-white">
                      Selesai
                    </Text>
                  </View>
                </Pressable>
              </View>
            </>
          ) : (
            <DateTimePicker
              mode="single"
              date={props.value}
              minDate={minDate}
              maxDate={maxDate}
              locale="id"
              firstDayOfWeek={1}
              onChange={({ date }) => {
                const picked = toDateString(date);
                if (picked) {
                  props.onSelect(picked);
                  onClose();
                }
              }}
              styles={styles}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
