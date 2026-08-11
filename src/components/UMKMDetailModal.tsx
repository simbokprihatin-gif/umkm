import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Phone, 
  Calendar, 
  DollarSign, 
  X, 
  MessageCircle, 
  ExternalLink, 
  Printer, 
  ShieldCheck,
  CheckCircle2,
  FileText,
  Tag,
  Edit3,
  Trash2,
  Camera,
  Upload,
  Image as ImageIcon,
  Check,
  Sparkles,
  RefreshCw,
  Link as LinkIcon
} from 'lucide-react';
import { UMKMData, AdminUser } from '../types';
import { formatRupiah, getWhatsAppLink, getStaticCategoryColor, formatDate, compressImage } from '../utils/formatters';
import { PRESET_PHOTOS } from '../data/initialUMKM';

interface UMKMDetailModalProps {
  item: UMKMData | null;
  isOpen: boolean;
  onClose: () => void;
  adminUser?: AdminUser | null;
  onEdit?: (item: UMKMData) => void;
  onDelete?: (item: UMKMData) => void;
  onUpdatePhoto?: (item: UMKMData, newPhotoUrl: string) => Promise<void> | void;
}

export const UMKMDetailModal: React.FC<UMKMDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  adminUser,
  onEdit,
  onDelete,
  onUpdatePhoto,
}) => {
  const [isChangingPhoto, setIsChangingPhoto] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<'upload' | 'preset' | 'url'>('upload');
  const [customUrl, setCustomUrl] = useState('');
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  if (!isOpen || !item) return null;

  const currentPhoto = selectedPhoto || item.fotoUsaha;
  const categoryStyles = getStaticCategoryColor(item.jenisUsaha);
  const waUrl = getWhatsAppLink(item.nomorHP, item.namaUMKM);
  const googleMapsUrl = item.lokasi?.googleMapsUrl || `https://maps.google.com/?q=${item.lokasi?.lat || -6.9175},${item.lokasi?.lng || 107.6191}`;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const raw = reader.result as string;
        const compressed = await compressImage(raw, 800, 0.7);
        setSelectedPhoto(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhoto = async () => {
    let finalPhoto = selectedPhoto;
    if (photoMode === 'url' && customUrl.trim()) {
      finalPhoto = customUrl.trim();
    }
    if (!finalPhoto) return;

    setIsSavingPhoto(true);
    try {
      if (onUpdatePhoto) {
        await onUpdatePhoto(item, finalPhoto);
      }
      setIsChangingPhoto(false);
    } catch (err) {
      console.error('Failed to update photo:', err);
    } finally {
      setIsSavingPhoto(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header Photo Banner */}
        <div className="relative h-72 sm:h-80 md:h-96 bg-slate-900 overflow-hidden flex-shrink-0 group">
          <img
            src={currentPhoto}
            alt={item.namaUMKM}
            className="w-full h-full object-cover opacity-95 transition duration-300 group-hover:scale-102"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-md transition shadow-md z-10"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Ganti / Ubah Foto Button (Right on top of banner) */}
          <button
            onClick={() => {
              setSelectedPhoto(item.fotoUsaha);
              setCustomUrl('');
              setIsChangingPhoto(true);
            }}
            className="absolute top-4 right-16 px-3 py-1.5 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-full backdrop-blur-md text-xs font-bold transition flex items-center gap-1.5 shadow-lg border border-white/20 z-10"
            title="Ganti atau Unggah Foto Baru untuk UMKM ini"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-300" />
            <span>Ganti Foto</span>
          </button>

          {/* Overlay Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
            <span className={`text-xs font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-md ${categoryStyles.badge}`}>
              {item.jenisUsaha}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full shadow-md bg-emerald-600 text-white flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{item.status}</span>
            </span>
          </div>

          {/* Bottom Title Info */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight drop-shadow">
                  {item.namaUMKM}
                </h2>
                <p className="text-sm text-slate-300 mt-1 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-400" />
                  <span>Pemilik: <strong>{item.namaPemilik}</strong></span>
                  {item.nik && <span className="font-mono text-xs text-slate-400"> (NIK: {item.nik})</span>}
                </p>
                <p className="text-sm text-slate-300 mt-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span>{item.alamat}{item.rtRw ? ` • ${item.rtRw}` : ''}{item.desa ? ` • Desa ${item.desa}` : ''}</span>
                </p>
              </div>

              {/* Small Ganti Foto Pill on banner bottom */}
              <button
                onClick={() => {
                  setSelectedPhoto(item.fotoUsaha);
                  setCustomUrl('');
                  setIsChangingPhoto(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold rounded-xl backdrop-blur-md transition border border-white/30"
              >
                <ImageIcon className="w-3.5 h-3.5 text-emerald-300" />
                <span>Ubah Foto</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Photo Selector Popup / Overlay */}
        {isChangingPhoto && (
          <div className="bg-slate-900 text-white p-5 border-b border-slate-700 shadow-inner animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Ganti Foto Produk & Usaha UMKM</h3>
              </div>
              <button
                onClick={() => setIsChangingPhoto(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Photo Mode Tabs */}
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={() => setPhotoMode('upload')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
                  photoMode === 'upload' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload dari HP / Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => setPhotoMode('preset')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
                  photoMode === 'preset' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pilih Galeri Presets</span>
              </button>
              <button
                type="button"
                onClick={() => setPhotoMode('url')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
                  photoMode === 'url' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Link URL Foto</span>
              </button>
            </div>

            {/* Tab 1: Upload File */}
            {photoMode === 'upload' && (
              <div className="border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl p-5 text-center transition bg-slate-800/60">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="detail-modal-photo-upload"
                />
                <label htmlFor="detail-modal-photo-upload" className="cursor-pointer flex flex-col items-center">
                  <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-full mb-2">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-white">
                    Klik untuk Pilih Foto dari Galeri / Kamera HP
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    Mendukung JPG, PNG, WebP (Otomatis dikompresi agar optimal)
                  </span>
                </label>
              </div>
            )}

            {/* Tab 2: Preset Gallery */}
            {photoMode === 'preset' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                {PRESET_PHOTOS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPhoto(preset.url)}
                    className={`p-1 rounded-xl border text-left transition relative overflow-hidden group ${
                      selectedPhoto === preset.url
                        ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-950/60'
                        : 'border-slate-700 hover:border-slate-500 bg-slate-800'
                    }`}
                  >
                    <div className="h-16 w-full rounded-lg overflow-hidden bg-slate-900">
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[10px] font-medium text-slate-200 mt-1 truncate">
                      {preset.label}
                    </p>
                    {selectedPhoto === preset.url && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-md">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Tab 3: URL Direct */}
            {photoMode === 'url' && (
              <div className="space-y-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    if (e.target.value) setSelectedPhoto(e.target.value);
                  }}
                  placeholder="Tempel URL gambar (https://images.unsplash.com/...)"
                  className="w-full px-3.5 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
            )}

            {/* Photo Action Footer */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <img
                  src={selectedPhoto || item.fotoUsaha}
                  alt="Pratinjau"
                  className="w-10 h-10 rounded-lg object-cover border border-slate-600"
                />
                <span className="text-[11px] text-slate-300">Pratinjau Foto Terpilih</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsChangingPhoto(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isSavingPhoto || !selectedPhoto}
                  onClick={handleSavePhoto}
                  className="px-4 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  {isSavingPhoto ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Simpan & Terapkan Foto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Details Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-slate-700">
          
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Omzet Bulanan
              </span>
              <span className="text-sm sm:text-base font-bold text-slate-900 font-mono mt-0.5 block">
                {formatRupiah(item.omzetBulanan)}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Harga Produk
              </span>
              <span className="text-sm sm:text-base font-bold text-emerald-700 font-mono mt-0.5 block">
                {item.kisaranHarga || '-'}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Tahun Berdiri
              </span>
              <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 block flex items-center gap-1">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>{item.tahunBerdiri}</span>
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Kecamatan
              </span>
              <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 block truncate">
                {item.kecamatan}
              </span>
            </div>
          </div>

          {/* Description of Products */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Deskripsi Produk Utama & Layanan</span>
            </h3>
            <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed bg-amber-50/90 p-4 rounded-2xl border-2 border-amber-200/90 shadow-sm">
              {item.produk}
            </p>
          </div>

          {/* Contact & Location Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Phone & WA */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span>Kontak Resmi WhatsApp</span>
                </span>
                <p className="text-sm font-bold text-slate-900 font-mono">
                  {item.nomorHP}
                </p>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Kirim Pesan WhatsApp</span>
              </a>
            </div>

            {/* Google Maps Location */}
            <div className="bg-blue-50/60 border border-blue-200/80 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>Titik Lokasi Usaha</span>
                </span>
                <p className="text-xs text-slate-700 line-clamp-2">
                  {item.alamat}, Kec. {item.kecamatan}
                </p>
                {item.lokasi && (
                  <p className="text-[10px] font-mono text-slate-500 mt-1">
                    GPS: {item.lokasi.lat}, {item.lokasi.lng}
                  </p>
                )}
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka di Google Maps</span>
              </a>
            </div>

          </div>

          {/* UMKM Action Controls (Edit, Change Photo, & Delete) */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-bold text-slate-600">
              Aksi Pengelolaan UMKM:
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  setSelectedPhoto(item.fotoUsaha);
                  setCustomUrl('');
                  setIsChangingPhoto(true);
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl transition flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ganti / Unggah Foto</span>
              </button>
              {onEdit && (
                <button
                  onClick={() => {
                    onClose();
                    onEdit(item);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl transition flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Formulir</span>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => {
                    onClose();
                    onDelete(item);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl transition flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Data UMKM Ini</span>
                </button>
              )}
            </div>
          </div>

          {/* Registration Meta */}
          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-3 flex items-center justify-between">
            <span>ID UMKM: <strong className="font-mono text-slate-600">{item.id}</strong></span>
            <span>Didaftarkan: {formatDate(item.createdAt)}</span>
          </div>

        </div>

      </div>
    </div>
  );
};


