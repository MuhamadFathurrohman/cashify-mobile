import { ApiRequestError } from "@/lib/api/client";

// Pesan jaringan/server dari apiClient sudah berbahasa Indonesia dan lebih
// spesifik daripada pesan fallback tiap layar. Galat lain memakai fallback
// milik konteks. Dipakai bersama oleh Beranda, transaksi, anggaran, dan laporan.
export function networkOrFallbackMessage(
    error: unknown,
    fallback: string,
): string {
    const isConnectivityOrServerError =
        error instanceof ApiRequestError &&
        (error.code === "NETWORK_ERROR" ||
            error.code === "SERVICE_UNAVAILABLE" ||
            error.code === "INTERNAL_ERROR" ||
            error.status >= 500);

    return isConnectivityOrServerError ? error.message : fallback;
}
