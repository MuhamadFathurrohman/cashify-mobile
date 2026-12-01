import { apiClient } from "@/lib/api/client";
import type { TransactionListParams, TransactionListResponse, TransactionType } from "@/types/api";
import { useQuery } from "@tanstack/react-query";
import { transactionKeys } from "../transactionKeys";

// Limit besar untuk meminimalkan jumlah request saat menelusuri semua halaman
const SUMMARY_LIMIT = 100;

export interface TransactionSummary {
    income: number;
    expense: number;
}

// Params ringkasan tidak menyertakan `type`: ringkasan selalu menghitung
// kedua jenis transaksi terlepas dari tab yang sedang aktif di daftar.
export type SummaryParams = Omit<TransactionListParams, "type">;

async function fetchPage(
    params: SummaryParams,
    cursor: string | undefined,
): Promise<TransactionListResponse> {
    const query = new URLSearchParams();

    if (params.from)        query.set("from", params.from);
    if (params.to)          query.set("to", params.to);
    if (params.category_id) query.set("category_id", params.category_id);
    if (params.account_id)  query.set("account_id", params.account_id);
    if (params.source)      query.set("source", params.source);
    if (params.q?.trim())   query.set("q", params.q.trim());
    if (cursor)             query.set("cursor", cursor);

    query.set("limit", String(SUMMARY_LIMIT));
    return apiClient.get<TransactionListResponse>(`/transactions?${query.toString()}`);
}

function sumPages(pages: TransactionListResponse[]): TransactionSummary {
    let income = 0;
    let expense = 0;
    for (const page of pages) {
        for (const tx of page.data) {
            if ((tx.type as TransactionType) === "income") {
                income += tx.amount;
            } else {
                expense += tx.amount;
            }
        }
    }
    return { income, expense };
}

// Hook ringkasan transaksi — menghitung Total Masuk dan Total Keluar dengan
// menelusuri seluruh halaman GET /transactions menggunakan limit=100.
//
// Status loading dan error independen dari useTransactions: kegagalan ringkasan
// tidak memengaruhi daftar, begitu pula sebaliknya. Query berada di bawah
// transactionKeys.all sehingga invalidasi transaksi ikut menandainya stale.
export function useTransactionSummary(params: SummaryParams) {
    const query = useQuery({
        queryKey: transactionKeys.summary(params),
        queryFn: async ({ signal }) => {
            const pages: TransactionListResponse[] = [];
            let cursor: string | undefined = undefined;

            while (true) {
                // Query dibatalkan saat filter berubah; hentikan traversal halaman.
                if (signal.aborted) {
                    throw new Error("Ringkasan transaksi dibatalkan.");
                }

                const page = await fetchPage(params, cursor);

                if (signal.aborted) {
                    throw new Error("Ringkasan transaksi dibatalkan.");
                }

                pages.push(page);

                if (!page.has_more || page.next_cursor == null) break;
                cursor = page.next_cursor;
            }

            return sumPages(pages);
        },
        // Ringkasan tidak menampilkan total parsial; satu percobaan cukup agar
        // pesan gagal tidak tertunda lama.
        retry: 0,
    });

    return {
        summary: query.data ?? null,
        // Tetap tampilkan skeleton saat percobaan ulang dari kondisi error,
        // tetapi jangan mengosongkan kartu saat refetch dengan data lama.
        isLoading: query.isPending || (query.isFetching && !query.data),
        isError: query.isError,
        retry: () => {
            void query.refetch();
        },
    };
}
