import type { Href } from "expo-router";

// Rute notifikasi. Di-cast karena generator typed routes expo-router pada lingkungan
// ini (Windows, SDK 58.0.21) menulis ulang daftar rute tanpa folder `notifications`,
// sehingga literal "/notifications" ditolak meski rutenya ada dan bisa dibuka.
// Runtime memakai path yang sama; hapus cast bila generator sudah benar.
export const NOTIFICATIONS_HREF = "/notifications" as Href;
