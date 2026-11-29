import { formatDateLong, jakartaDatePart } from "@/utils/jakartaDates";

// created_at dari backend berupa ISO UTC. Tanggalnya dikonversi ke Asia/Jakarta
// sebelum ditampilkan, supaya tidak bergeser sehari di sekitar tengah malam.
export function formatMemberSince(iso: string | null): string | null {
    if (!iso) return null;
    const date = jakartaDatePart(iso);
    if (!date) return null;
    return `Bergabung sejak ${formatDateLong(date)}`;
}
