import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Phone, 
  Calendar, 
  Edit3, 
  Trash2, 
  Eye, 
  MessageCircle,
  ArrowUpDown,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { UMKMData, AdminUser } from '../types';
import { formatRupiah, getWhatsAppLink, getStaticCategoryColor } from '../utils/formatters';

interface UMKMTableProps {
  data: UMKMData[];
  adminUser?: AdminUser | null;
  onViewDetail: (item: UMKMData) => void;
  onEdit: (item: UMKMData) => void;
  onDelete: (item: UMKMData) => void;
}

type SortField = 'namaUMKM' | 'namaPemilik' | 'jenisUsaha' | 'omzetBulanan' | 'tahunBerdiri' | 'kecamatan';

export const UMKMTable: React.FC<UMKMTableProps> = ({
  data,
  onViewDetail,
  onEdit,
  onDelete,
}) => {
  const [sortField, setSortField] = useState<SortField>('namaUMKM');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    let valA = a[sortField] ?? '';
    let valB = b[sortField] ?? '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          
          {/* Table Header */}
          <thead className="bg-slate-900 text-slate-200 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4">No.</th>
              <th className="py-3.5 px-4">Foto Usaha</th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:bg-slate-800 transition"
                onClick={() => handleSort('namaUMKM')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Nama UMKM & Pemilik</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:bg-slate-800 transition"
                onClick={() => handleSort('jenisUsaha')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Kategori</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Produk Utama</th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:bg-slate-800 transition"
                onClick={() => handleSort('kecamatan')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Lokasi Wilayah</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th 
                className="py-3.5 px-4 cursor-pointer hover:bg-slate-800 transition text-right"
                onClick={() => handleSort('omzetBulanan')}
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Omzet Bulanan</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-center">Aksi & Kontak</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {sortedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-500 text-xs">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <p className="font-medium text-slate-600">Tidak ada data UMKM yang cocok dengan kriteria pencarian.</p>
                    <p className="text-[11px] text-slate-400">Silakan klik "+ Input UMKM" untuk menambah data baru atau bersihkan filter di atas.</p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.map((item, idx) => {
                const categoryStyles = getStaticCategoryColor(item.jenisUsaha);
                const waUrl = getWhatsAppLink(item.nomorHP, item.namaUMKM);

                return (
                  <tr 
                    key={item.id} 
                    className="hover:bg-slate-50/80 transition group"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">
                      {idx + 1}
                    </td>

                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex-shrink-0">
                        <img 
                          src={item.fotoUsaha} 
                          alt={item.namaUMKM} 
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
                          }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 group-hover:text-emerald-700 transition">
                        {item.namaUMKM}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{item.namaPemilik}</span>
                        {item.nik && <span className="font-mono text-[10px] text-slate-400">({item.nik})</span>}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${categoryStyles.badge}`}>
                        {item.jenisUsaha}
                      </span>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 bg-amber-50 border border-amber-200/90 px-3 py-1.5 rounded-xl line-clamp-2">
                        {item.produk}
                      </div>
                      {item.kisaranHarga && (
                        <div className="mt-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md inline-block font-mono border border-emerald-200">
                          Harga: {item.kisaranHarga}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-xs text-slate-800">
                        {item.desa ? `Desa ${item.desa} · ` : ''}RW {item.rw || item.rtRw?.match(/RW\s*([0-9]+)/i)?.[1] || '-'} · RT {item.rt || item.rtRw?.match(/RT\s*([0-9]+)/i)?.[1] || '-'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {item.alamat}, {item.kecamatan}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.omzetBulanan)}
                    </td>

                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1.5">
                        
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition"
                          title="Hubungi via WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        <button
                          onClick={() => onViewDetail(item)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                          title="Lihat Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onEdit(item)}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(item)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
};
