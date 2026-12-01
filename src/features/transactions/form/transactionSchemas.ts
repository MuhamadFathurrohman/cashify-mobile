import { z } from "zod";
import type { Transaction } from "@/types/api";
import { formatInputAmount } from "@/utils/currency";
import { formatJakartaTime } from "@/utils/jakartaDates";
import {
    MAX_DESCRIPTION_LENGTH,
    todayDate,
    validateAmount,
    validateTransactionDate,
    validateTransactionDateTime,
    validateTransactionTime,
} from "../transactionRules";

// Jenis transaksi (pengeluaran/pemasukan) tidak masuk skema: ia berasal dari toggle
// dan dikirim terpisah lewat buildCreateRequest. Semua nilai berupa string agar tipe
// input dan output skema sama (tanpa transform) di react-hook-form.
export const transactionFormSchema = z.object({
    amount: z.string().superRefine((value, ctx) => {
        const message = validateAmount(value);
        if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    }),
    categoryId: z.string().min(1, "Pilih kategori"),
    accountId: z.string().min(1, "Pilih dompet"),
    date: z.string().superRefine((value, ctx) => {
        const message = validateTransactionDate(value);
        if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    }),
    time: z.string().superRefine((value, ctx) => {
        const message = validateTransactionTime(value);
        if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    }),
    description: z
        .string()
        .trim()
        .max(MAX_DESCRIPTION_LENGTH, `Catatan maksimal ${MAX_DESCRIPTION_LENGTH} karakter`),
}).superRefine((values, ctx) => {
    const message = validateTransactionDateTime(values.date, values.time);
    if (message) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["time"],
            message,
        });
    }
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

// accountId diisi setelah GET /accounts selesai (dompet default); kategori dikosongkan
// dan harus dipilih pengguna. Tanggal dan waktu memakai satu `now` yang sama agar
// tidak terpisah di sekitar tengah malam; pengguna tetap bisa mengubah keduanya.
export function defaultTransactionValues(
    accountId = "",
    now: Date = new Date()
): TransactionFormValues {
    return {
        amount: "",
        categoryId: "",
        accountId,
        date: todayDate(now),
        time: formatJakartaTime(now.toISOString()) || "00:00",
        description: "",
    };
}

// Nilai awal mode ubah: kategori/dompet/tanggal dari transaksi, nominal diformat
// seperti isi kolom (mis. 25000 -> "25.000"), catatan null menjadi string kosong.
export function transactionValuesFromTransaction(
    item: Transaction
): TransactionFormValues {
    return {
        amount: formatInputAmount(String(item.amount)),
        categoryId: item.category.id,
        accountId: item.account.id,
        date: item.date.slice(0, 10),
        // Respons transaksi tidak punya `time`; waktu diturunkan dari occured_at.
        // occured_at opsional pada tipe demi kompatibilitas backend lama.
        time: item.occured_at
            ? formatJakartaTime(item.occured_at) || "00:00"
            : "00:00",
        description: item.description ?? "",
    };
}