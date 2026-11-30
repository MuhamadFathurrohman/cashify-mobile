import type { NotificationType } from "@/types/api";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

interface NotificationTypeMeta {
  icon: IconName;
  // Warna bubble ikon; latar memakai warna yang sama dengan opacity rendah.
  bubble: string;
  color: string;
}

// Hanya dua jenis yang pernah dibuat sistem (cashify-be notifications.schema.ts),
// jadi pemetaan ikon boleh tertutup seperti ini.
export const NOTIFICATION_TYPE_META: Record<
  NotificationType,
  NotificationTypeMeta
> = {
  budget_alert: {
    icon: "pie-chart",
    bubble: "rgba(237,118,88,0.12)",
    color: "#ed7658",
  },
  daily_summary: {
    icon: "stats-chart",
    bubble: "rgba(0,108,80,0.10)",
    color: "#006c50",
  },
};

// Label untuk pembaca layar. Chip di kartu hanya memakai dua entri di bawah
// (lihat NOTIFICATION_CHIP): status `sent` ditandai titik oranye, `read` tanpa penanda.
export const NOTIFICATION_STATUS_LABEL = {
  pending: "Menunggu",
  sent: "Belum dibaca",
  failed: "Gagal",
  read: "Sudah dibaca",
} as const;

// Hanya status yang tidak bisa ditandai dibaca yang butuh chip.
export const NOTIFICATION_CHIP = {
  pending: { label: "Menunggu", background: "#eef2f7", color: "#74777e" },
  failed: {
    label: "Gagal",
    background: "rgba(186,26,26,0.10)",
    color: "#ba1a1a",
  },
} as const;
