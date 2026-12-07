// Ekspor tabel ke berkas .xlsx di browser (tanpa server). Pustaka dimuat saat tombol diklik saja,
// jadi tidak menambah ukuran halaman yang dibuka.

export interface KolomExcel<T> {
  header: string;
  /** Lebar kolom dalam karakter. */
  width: number;
  /** Isi sel; angka dikirim sebagai angka agar bisa dijumlah di Excel. */
  value: (row: T, index: number) => string | number | null;
  /** Format angka Excel, mis. '#,##0'. */
  format?: string;
  /** Teks panjang/multi-baris dibungkus dalam sel. */
  wrap?: boolean;
}

const tanggalHariIni = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Nama berkas aman dipakai di semua sistem operasi: "Daftar Bidding" -> "Daftar_Bidding_2026-12-03.xlsx". */
export const namaBerkasExcel = (judul: string) =>
  `${judul.trim().replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '')}_${tanggalHariIni()}.xlsx`;

export async function unduhExcel<T>(judul: string, kolom: KolomExcel<T>[], rows: T[]): Promise<string> {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const kepala = kolom.map((k) => ({
    value: k.header,
    fontWeight: 'bold' as const,
    backgroundColor: '#e0e7ff',
    textColor: '#1e1b4b',
  }));
  const isi = rows.map((row, i) =>
    kolom.map((k) => {
      const v = k.value(row, i);
      if (v === null || v === '') return null;
      if (k.wrap) return { value: v, wrap: true };
      return k.format && typeof v === 'number' ? { value: v, format: k.format } : v;
    }),
  );
  const berkas = namaBerkasExcel(judul);
  await writeExcelFile([kepala, ...isi], {
    sheet: judul.slice(0, 31), // batas nama sheet Excel
    columns: kolom.map((k) => ({ width: k.width })),
    stickyRowsCount: 1,
  }).toFile(berkas);
  return berkas;
}
