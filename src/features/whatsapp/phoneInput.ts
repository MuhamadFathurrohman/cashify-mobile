// Backend memvalidasi E.164 ketat dan tidak menormalisasi: +62, digit pertama
// 1-9, lalu 8-12 digit. Awalan 0 atau 62 yang diketik pengguna dibuang di sini.
export function normalizePhone(input: string): string | null {
    let national = input.replace(/\D/g, "");
    if (national.startsWith("62")) national = national.slice(2);
    else if (national.startsWith("0")) national = national.slice(1);
    return /^[1-9]\d{7,11}$/.test(national) ? `+62${national}` : null;
}

// Tampilan input memakai strip 3-4-sisa; permintaan ke backend tetap digits.
export function formatPhoneDisplay(digits: string): string {
    if (!digits) return "";
    if (digits.length <= 3) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}
