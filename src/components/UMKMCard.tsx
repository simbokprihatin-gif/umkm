import React from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Phone, 
  Calendar, 
  DollarSign, 
  Edit3, 
  Trash2, 
  Eye, 
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
  Tag
} from 'lucide-react';
import { UMKMData, AdminUser } from '../types';
import { formatRupiah, formatShortRupiah, getWhatsAppLink, getStaticCategoryColor } from '../utils/formatters';

interface UMKMCardProps {
  item: UMKMData;
  adminUser?: AdminUser | null;
  onViewDetail: (item: UMKMData) => void;
  onEdit: (item: UMKMData) => void;
  onDelete: (item: UMKMData) => void;
}

export const UMKMCard: React.FC<UMKMCardProps> = ({
  item,
  onViewDetail,
  onEdit,
  onDelete,
}) => {
  const categoryStyles = getStaticCategoryColor(item.jenisUsaha);
  const waUrl = getWhatsAppLink(item.nomorHP, item.namaUMKM);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden group">
      
      {/* Upper Photo & Badge Overlay */}
      <div>
        <div className="relative h-[280px] w-full bg-slate-900 overflow-hidden rounded-t-[15px]">
          <img
            src={item.fotoUsaha || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800'}
            alt={item.namaUMKM}
            className="w-full h-[280px] object-cover rounded-t-[15px] group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              // Fallback image if broken
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>

          {/* Top Category Badge */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${categoryStyles.badge}`}>
              {item.jenisUsaha}
            </span>
            {item.status === 'UMKM Binaan' && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full shadow-sm bg-amber-500 text-white flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Binaan</span>
              </span>
            )}
          </div>

          {/* Quick Action Overlay (View) */}
          <button
            onClick={() => onViewDetail(item)}
            className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white text-slate-800 rounded-full shadow-md backdrop-blur-sm transition"
            title="Lihat Detail Lengkap"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Bottom Title Overlay */}
          <div className="absolute bottom-3 left-3 right-3 text-white">
            <h3 className="text-lg font-bold leading-tight drop-shadow-sm line-clamp-1">
              {item.namaUMKM}
            </h3>
            <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span>Pemilik: <strong>{item.namaPemilik}</strong></span>
            </p>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-3">
          
          {/* Products Description - Prominent & Large Display */}
          <div className="bg-amber-50/90 border border-amber-200/90 rounded-xl p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-1.5 mb-1">
              <div className="flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wide">
                  Produk Utama:
                </span>
              </div>
              {item.kisaranHarga && (
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
                  <Tag className="w-3 h-3 text-emerald-700" />
                  <span>{item.kisaranHarga}</span>
                </span>
              )}
            </div>
            <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
              {item.produk}
            </p>
          </div>

          {/* Location & District */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">
              <MapPin className="w-3.5 h-3.5" /> Lokasi Wilayah
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {item.desa ? `Desa ${item.desa} · ` : ''}RW {item.rw || item.rtRw?.match(/RW\s*([0-9]+)/i)?.[1] || '-'} · RT {item.rt || item.rtRw?.match(/RT\s*([0-9]+)/i)?.[1] || '-'}
            </p>
          </div>
          <div className="flex items-start gap-2 text-xs text-slate-600">
            <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">
              {item.alamat}, <strong>{item.kecamatan}</strong>
            </span>
          </div>

          {/* Key Numbers (Omzet, Harga & Year) */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                Omzet Bulanan
              </span>
              <span className="text-xs font-bold text-slate-900 font-mono">
                {formatShortRupiah(item.omzetBulanan)}
              </span>
            </div>

            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                Harga Produk
              </span>
              <span className="text-xs font-bold text-emerald-700 font-mono truncate block">
                {item.kisaranHarga || '-'}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Footer Actions (WhatsApp & Admin Edits) */}
      <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
        
        {/* WhatsApp Button */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-sm transition flex items-center gap-1.5 flex-1 justify-center"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Hubungi WA</span>
        </a>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetail(item)}
          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition flex items-center gap-1"
        >
          <span>Detail</span>
        </button>

        {/* Action Controls (Edit & Delete) */}
        <div className="flex items-center space-x-1 pl-1 border-l border-slate-200">
          <button
            onClick={() => onEdit(item)}
            title="Edit Data UMKM"
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(item)}
            title="Hapus Data UMKM"
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
