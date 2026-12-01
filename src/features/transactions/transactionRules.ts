import type {
    CreateTransactionRequest,
    TransactionType,
    UpdateTransactionRequest,
} from "@/types/api";
import { parseRawAmount } from "@/utils/currency";
import {
    currentDay,
    currentMonth,
    formatJakartaTime,
    parseDate,
} from "@/utils/jakartaDates";

// Batas dari OpenAPI backend (📄 belum diuji dengan permintaan nyata ❓)
export const MAX_AMOUNT = 1_000_000_000;
export const MAX_DESCRIPTION_LENGTH = 255;

// `formatted` = isi kolom nominal berformat id-ID ("25.000"), bukan angka mentah
export function validateAmount(formatted: string): string | null {
    if (!formatted.trim()) return "Masukkan nominal";
    const amount = parseRawAmount(formatted);
    if (amount <= 0) return "Nominal harus lebih dari 0";
    if (amount > MAX_AMOUNT) return "Nominal maksimal Rp 1.000.000.000";
    return null;
}

// ── Tanggal & waktu ─────────────────────────────────────────────────────
// Tanggal berupa string "YYYY-MM-DD" (kalender), waktu berupa "HH:mm".
// Backend memakai Asia/Jakarta untuk aturan "tidak boleh di masa depan", jadi
// helper Jakarta di jakartaDates dipakai agar hasilnya tidak bergantung zona perangkat.

function pad(value: number, length = 2): string {
    return String(value).padStart(length, "0");
}

// Hari ini menurut Jakarta, format "YYYY-MM-DD"
export function todayDate(now: Date = new Date()): string {
    return `${currentMonth(now)}-${pad(currentDay(now))}`;
}

// Batas paling lama: tanggal yang sama setahun lalu (kalender).
// 29 Februari bergeser ke 1 Maret tahun sebelumnya, sisi yang lebih ketat,
// sehingga klien tidak pernah mengirim tanggal di luar batas "1 tahun" backend.
export function earliestAllowedDate(now: Date = new Date()): string {
    const today = todayDate(now);
    const parts = parseDate(today);
    if (!parts) return today;
    const back = new Date(Date.UTC(parts.year - 1, parts.month - 1, parts.day));
    return `${pad(back.getUTCFullYear(), 4)}-${pad(back.getUTCMonth() + 1)}-${pad(back.getUTCDate())}`;
}

export function validateTransactionDate(
    value: string,
    now: Date = new Date()
): string | null {
    if (!parseDate(value)) return "Pilih tanggal yang valid";
    // Format ISO yang seragam membuat perbandingan string setara perbandingan tanggal
    if (value > todayDate(now)) return "Tanggal tidak boleh melewati hari ini";
    if (value < earliestAllowedDate(now)) {
        return "Tanggal paling lama satu tahun ke belakang";
    }
    return null;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateTransactionTime(value: string): string | null {
    return TIME_PATTERN.test(value) ? null : "Format waktu harus HH:mm";
}

// Tanggal lampau selalu boleh; tanggal masa depan sudah ditolak oleh
// validateTransactionDate. Pemeriksaan di sini hanya untuk kombinasi tanggal
// hari ini + waktu setelah waktu sekarang WIB.
export function validateTransactionDateTime(
    date: string,
    time: string,
    now: Date = new Date()
): string | null {
    if (validateTransactionTime(time)) return null;
    if (date !== todayDate(now)) return null;

    const currentTime = formatJakartaTime(now.toISOString());
    if (!currentTime) return null;

    // Keduanya "HH:mm" berpadding nol, jadi perbandingan string setara jam.
    return time > currentTime
        ? "Waktu tidak boleh melebihi waktu sekarang"
        : null;
}

// ── Permintaan ──────────────────────────────────────────────────────────

export interface TransactionFormInput {
    type: TransactionType;
    amount: string; // berformat id-ID
    categoryId: string;
    accountId: string;
    date: string;
    time: string; // "HH:mm" WIB
    description: string;
}

// Catatan kosong tidak dikirim (backend menerima null atau tidak ada)
export function buildCreateRequest(
    input: TransactionFormInput
): CreateTransactionRequest {
    const description = input.description.trim();
    return {
        type: input.type,
        amount: parseRawAmount(input.amount),
        category_id: input.categoryId,
        account_id: input.accountId,
        date: input.date,
        // 00:00 adalah default backend; tidak perlu dikirim agar permintaan
        // tetap sama dengan perilaku sebelum pemilih waktu ada.
        ...(input.time && input.time !== "00:00" ? { time: input.time } : {}),
        ...(description ? { description } : {}),
    };
}

// ── PATCH ───────────────────────────────────────────────────────────────
// Hanya field yang berubah yang dikirim. Backend membangun patch dengan spread
// bersyarat (`input.x !== undefined`), jadi field yang tidak dikirim tidak disentuh.
// `updated_at` wajib untuk optimistic locking dan harus dikirim apa adanya (dibandingkan
// sampai milidetik). Field yang berubah tetapi tidak dikirim = tidak diubah server.
export function buildUpdateRequest(
    current: TransactionFormInput & { updatedAt: string },
    initial: TransactionFormInput
): UpdateTransactionRequest | null {
    const patch: UpdateTransactionRequest = { updated_at: current.updatedAt };

    if (current.type !== initial.type) patch.type = current.type;

    const amount = parseRawAmount(current.amount);
    if (amount !== parseRawAmount(initial.amount)) patch.amount = amount;

    if (current.categoryId !== initial.categoryId) {
        patch.category_id = current.categoryId;
    }
    if (current.accountId !== initial.accountId) {
        patch.account_id = current.accountId;
    }

    // Backend mengubah `date` tanpa `time` sebagai date-only dan mengembalikan
    // waktu ke 00:00 WIB. Karena itu waktu lama harus ikut dikirim saat tanggal
    // berubah, termasuk transaksi WhatsApp yang punya waktu selain 00:00.
    // Presisi yang bisa dipertahankan hanya menit; detik WhatsApp menjadi 00
    // karena body PATCH hanya menerima "HH:mm".
    if (current.date !== initial.date) {
        patch.date = current.date;
        patch.time = current.time;
    } else if (current.time !== initial.time) {
        patch.time = current.time;
    }

    // description null mengosongkan catatan; string kosong berarti "kosongkan juga"
    const description = current.description.trim();
    if (description !== initial.description.trim()) {
        patch.description = description ? description : null;
    }

    // Hanya updated_at = tidak ada perubahan; PATCH akan ditolak server
    return Object.keys(patch).length > 1 ? patch : null;
}