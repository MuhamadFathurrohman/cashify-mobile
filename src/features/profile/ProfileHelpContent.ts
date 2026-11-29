// Konten statis lokal, bukan data API. Setiap `question` ditulis sebagai
// pertanyaan karena tampil sebagai judul accordion.
export const PROFILE_HELP_ITEMS = [
    {
        question: "Bagaimana cara mencatat transaksi?",
        answer:
            "Ketuk tombol + di tengah bawah, pilih Pengeluaran atau Pemasukan, isi nominal, kategori, tanggal, lalu tekan Simpan.",
    },
    {
        question: "Bagaimana cara mengatur anggaran?",
        answer:
            "Buka tab Analisis → segmen Anggaran → Buat Anggaran. Tambahkan alokasi per kategori pengeluaran, lalu pantau realisasinya di segmen Laporan.",
    },
    {
        question: "Mengapa saldo saya berbeda dari total transaksi?",
        answer:
            "Saldo dihitung dari saldo awal ditambah seluruh pemasukan dikurangi seluruh pengeluaran. Periksa filter tanggal di halaman Riwayat.",
    },
    {
        question: "Bagaimana cara mencatat otomatis lewat WhatsApp?",
        answer:
            "Buka kartu Hubungkan WhatsApp di Beranda atau Profil, masukkan nomor dengan format +62, lalu verifikasi kode OTP 6 digit.",
    },
    {
        question: "Apakah data saya aman?",
        answer:
            "Token akses disimpan di penyimpanan aman perangkat, dan komunikasi dengan server memakai koneksi terenkripsi HTTPS.",
    },
    {
        question: "Apa yang harus dilakukan jika panduan ini belum membantu?",
        answer:
            "Periksa koneksi internet, lalu muat ulang aplikasi. Jika masalah berlanjut, coba keluar dan masuk kembali ke akun Cashify-mu.",
    },
] as const;
