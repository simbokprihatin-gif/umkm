import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Phone, 
  Calendar, 
  DollarSign, 
  X, 
  Upload, 
  Check, 
  Globe, 
  Compass, 
  Sparkles,
  Image as ImageIcon,
  Camera,
  Link as LinkIcon,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { UMKMData, JenisUsaha, PredefinedJenisUsaha, StatusUMKM } from '../types';
import { KECAMATAN_LIST, PRESET_PHOTOS } from '../data/initialUMKM';
import { compressImage } from '../utils/formatters';

interface UMKMFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<UMKMData, 'id' | 'createdAt' | 'updatedAt'>, editId?: string) => void;
  initialData?: UMKMData | null;
  defaultStatus?: StatusUMKM;
}

const PREDEFINED_JENIS_USAHA: PredefinedJenisUsaha[] = [
  'Kuliner',
  'Fashion',
  'Kerajinan',
  'Jasa',
  'Perdagangan',
  'Pertanian & Peternakan',
  'Teknologi & Digital',
  'Otomotif',
  'Lainnya',
];

const STATUS_OPTIONS: StatusUMKM[] = [
  'Aktif',
  'UMKM Binaan',
  'Perlu Pendampingan',
  'Non-Aktif',
];

export const UMKMFormModal: React.FC<UMKMFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  defaultStatus = 'Aktif',
}) => {
  const [namaPemilik, setNamaPemilik] = useState('');
  const [namaUMKM, setNamaUMKM] = useState('');
  const [nik, setNik] = useState('');
  const [alamat, setAlamat] = useState('');
  const [desa, setDesa] = useState('');
  const [rw, setRw] = useState('');
  const [rt, setRt] = useState('');
  const [rtRw, setRtRw] = useState('');
  const [kecamatan, setKecamatan] = useState(KECAMATAN_LIST[0]);
  const [nomorHP, setNomorHP] = useState('');
  const [jenisUsaha, setJenisUsaha] = useState<JenisUsaha>('Kuliner');
  const [jenisUsahaManual, setJenisUsahaManual] = useState('');
  const [produk, setProduk] = useState('');
  const [tahunBerdiri, setTahunBerdiri] = useState<number>(new Date().getFullYear());
  const [omzetBulanan, setOmzetBulanan] = useState<string>('');
  const [kisaranHarga, setKisaranHarga] = useState<string>('');
  const [fotoUsaha, setFotoUsaha] = useState('');
  const [status, setStatus] = useState<StatusUMKM>('Aktif');

  // Location coordinates
  const [lat, setLat] = useState<string>('-6.1182');
  const [lng, setLng] = useState<string>('106.0792');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');

  // Form error banner
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Image upload tab state (File / Preset / URL)
  const [imageMode, setImageMode] = useState<'preset' | 'file' | 'url'>('preset');

  useEffect(() => {
    setErrorMessage('');
    if (initialData) {
      setNamaPemilik(initialData.namaPemilik || '');
      setNamaUMKM(initialData.namaUMKM || '');
      setNik(initialData.nik || '');
      setAlamat(initialData.alamat || '');
      setDesa(initialData.desa || '');
      setRw(initialData.rw || initialData.rtRw?.match(/RW\s*([0-9]+)/i)?.[1] || '');
      setRt(initialData.rt || initialData.rtRw?.match(/RT\s*([0-9]+)/i)?.[1] || '');
      setRtRw(initialData.rtRw || '');
      setKecamatan(initialData.kecamatan || KECAMATAN_LIST[0]);
      setNomorHP(initialData.nomorHP || '');
      setJenisUsaha(initialData.jenisUsaha || 'Kuliner');
      setJenisUsahaManual(
        initialData.jenisUsaha && !PREDEFINED_JENIS_USAHA.includes(initialData.jenisUsaha as PredefinedJenisUsaha)
          ? initialData.jenisUsaha
          : ''
      );
      setProduk(initialData.produk || '');
      setTahunBerdiri(initialData.tahunBerdiri || 2022);
      setOmzetBulanan(initialData.omzetBulanan ? String(initialData.omzetBulanan) : '');
      setKisaranHarga(initialData.kisaranHarga || '');
      setFotoUsaha(initialData.fotoUsaha || PRESET_PHOTOS[0].url);
      setStatus(initialData.status || 'Aktif');

      if (initialData.lokasi) {
        setLat(String(initialData.lokasi.lat || '-6.1182'));
        setLng(String(initialData.lokasi.lng || '106.0792'));
        setGoogleMapsUrl(initialData.lokasi.googleMapsUrl || '');
      }
    } else {
      // Reset form
      setNamaPemilik('');
      setNamaUMKM('');
      setNik('');
      setAlamat('');
      setDesa('');
      setRw('');
      setRt('');
      setRtRw('');
      setKecamatan(KECAMATAN_LIST[0]);
      setNomorHP('');
      setJenisUsaha('Kuliner');
      setJenisUsahaManual('');
      setProduk('');
      setTahunBerdiri(2022);
      setOmzetBulanan('');
      setKisaranHarga('');
      setFotoUsaha(PRESET_PHOTOS[0].url);
      setStatus(defaultStatus);
      setLat('-6.1182');
      setLng('106.0792');
      setGoogleMapsUrl('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawBase64 = reader.result as string;
        // Compress image to ensure it easily stays under Firestore's 1MB document limit
        const compressedBase64 = await compressImage(rawBase64, 800, 0.7);
        setFotoUsaha(compressedBase64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude.toFixed(6);
          const longitude = position.coords.longitude.toFixed(6);
          setLat(latitude);
          setLng(longitude);
          setGoogleMapsUrl(`https://maps.google.com/?q=${latitude},${longitude}`);
        },
        () => {
          alert('Gagal mendeteksi lokasi otomatis. Anda dapat memasukkan koordinat secara manual.');
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!namaPemilik.trim()) {
      setErrorMessage('Mohon isi Nama Pemilik UMKM.');
      return;
    }
    if (!namaUMKM.trim()) {
      setErrorMessage('Mohon isi Nama Usaha / Brand UMKM.');
      return;
    }
    if (!nomorHP.trim()) {
      setErrorMessage('Mohon isi Nomor HP / WhatsApp.');
      return;
    }
    if (!produk.trim()) {
      setErrorMessage('Mohon isi Produk yang Dijual / Layanan.');
      return;
    }
    if (!alamat.trim()) {
      setErrorMessage('Mohon isi Alamat Lengkap Usaha.');
      return;
    }

    const numericOmzet = omzetBulanan ? parseFloat(omzetBulanan.replace(/\D/g, '')) : 0;
    const parsedLat = parseFloat(lat) || -6.1182;
    const parsedLng = parseFloat(lng) || 106.0792;

    // Compress photo image if base64 to ensure it stays well under 1MB limit for Firestore
    let finalPhoto = fotoUsaha || PRESET_PHOTOS[0].url;
    if (finalPhoto.startsWith('data:image')) {
      finalPhoto = await compressImage(finalPhoto, 720, 0.65);
    }

    const finalJenisUsaha: JenisUsaha = jenisUsaha === 'Lainnya' && jenisUsahaManual.trim()
      ? jenisUsahaManual.trim()
      : jenisUsaha;

    onSave(
      {
        namaPemilik: namaPemilik.trim(),
        namaUMKM: namaUMKM.trim(),
        nik: nik.trim() ? nik.trim() : '',
        alamat: alamat.trim(),
        desa: desa.trim() || undefined,
        rw: rw.trim() || undefined,
        rt: rt.trim() || undefined,
        rtRw: (rt.trim() || rw.trim()) ? `RT ${rt.trim() || '-'} / RW ${rw.trim() || '-'}` : (rtRw.trim() || undefined),
        kecamatan,
        nomorHP: nomorHP.trim(),
        jenisUsaha: finalJenisUsaha,
        produk: produk.trim(),
        tahunBerdiri: Number(tahunBerdiri) || 2022,
        omzetBulanan: numericOmzet,
        kisaranHarga: kisaranHarga.trim(),
        fotoUsaha: finalPhoto,
        lokasi: {
          lat: parsedLat,
          lng: parsedLng,
          googleMapsUrl: googleMapsUrl.trim() || `https://maps.google.com/?q=${parsedLat},${parsedLng}`,
          alamatLengkap: `${alamat.trim()}, ${kecamatan}`,
        },
        status,
      },
      initialData?.id
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {initialData ? 'Edit Data UMKM' : 'Input Data UMKM Baru'}
              </h2>
              <p className="text-xs text-slate-400">
                Isi formulir pendataan UMKM secara lengkap
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Section 1: Data Identitas Usaha & Pemilik */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <User className="w-4 h-4 text-emerald-600" />
              <span>Identitas Pemilik & Usaha</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Pemilik UMKM <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaPemilik}
                  onChange={(e) => setNamaPemilik(e.target.value)}
                  placeholder="Contoh: Hj. Siti Aminah"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Usaha / Brand UMKM <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaUMKM}
                  onChange={(e) => setNamaUMKM(e.target.value)}
                  placeholder="Contoh: Dapur Sambal Bu Aminah"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NIK Pemilik <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                  placeholder="16 digit Nomor Induk Kependudukan"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor HP / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={nomorHP}
                  onChange={(e) => setNomorHP(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-mono"
                />
              </div>

            </div>
          </div>

          {/* Section 2: Kategori Usaha & Produk */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Klasifikasi & Produk Usaha</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis / Kategori Usaha <span className="text-red-500">*</span>
                </label>
                <select
                  value={jenisUsaha}
                  onChange={(e) => setJenisUsaha(e.target.value as JenisUsaha)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                >
                  {PREDEFINED_JENIS_USAHA.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {jenisUsaha === 'Lainnya' && (
                  <input
                    type="text"
                    value={jenisUsahaManual}
                    onChange={(e) => setJenisUsahaManual(e.target.value)}
                    placeholder="Ketik jenis usaha lainnya..."
                    className="mt-2 w-full px-3.5 py-2 text-sm bg-amber-50 border border-amber-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Pembinaan UMKM
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StatusUMKM)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Produk yang Dijual / Layanan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={produk}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProduk(val);
                    // Auto select Keripik Pisang photo preset if user mentions keripik, pisang, snack or camilan and hasn't uploaded a custom file
                    const lowerVal = val.toLowerCase();
                    if (
                      (lowerVal.includes('pisang') || lowerVal.includes('keripik') || lowerVal.includes('snack') || lowerVal.includes('camilan') || lowerVal.includes('kripik')) &&
                      !fotoUsaha.startsWith('data:image')
                    ) {
                      setFotoUsaha(PRESET_PHOTOS[0].url);
                    }
                  }}
                  placeholder="Deskripsikan ragam produk utama, contoh: Keripik pisang renyah manis gurih, keripik singkong, dll..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-500">Rekomendasi Foto Produk Quick-Select:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFotoUsaha(PRESET_PHOTOS[0].url);
                      setImageMode('preset');
                    }}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-md border border-amber-300 transition flex items-center gap-1"
                  >
                    🍌 Keripik Pisang & Camilan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFotoUsaha(PRESET_PHOTOS[1].url);
                      setImageMode('preset');
                    }}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-md border border-orange-300 transition flex items-center gap-1"
                  >
                    🍟 Olahan Pisang / Snack
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tahun Berdiri Usaha <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1950}
                  max={new Date().getFullYear()}
                  required
                  value={tahunBerdiri}
                  onChange={(e) => setTahunBerdiri(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Omzet Bulanan (Rp) <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs text-slate-400 font-bold">
                    Rp
                  </div>
                  <input
                    type="text"
                    value={omzetBulanan}
                    onChange={(e) => {
                      const num = e.target.value.replace(/\D/g, '');
                      setOmzetBulanan(num ? Number(num).toLocaleString('id-ID') : '');
                    }}
                    placeholder="Contoh: 15.000.000"
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Harga / Kisaran Harga Produk <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  value={kisaranHarga}
                  onChange={(e) => setKisaranHarga(e.target.value)}
                  placeholder="Contoh: Rp 10.000 - Rp 25.000 atau Mulai Rp 15.000"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-mono"
                />
              </div>

            </div>
          </div>

          {/* Section 3: Alamat & Titik Lokasi Google Maps */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Lokasi & Alamat Usaha</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kecamatan / Wilayah <span className="text-red-500">*</span>
                </label>
                <select
                  value={KECAMATAN_LIST.includes(kecamatan) ? kecamatan : 'Lainnya (Ketik Manual)'}
                  onChange={(e) => {
                    if (e.target.value === 'Lainnya (Ketik Manual)') {
                      setKecamatan('');
                    } else {
                      setKecamatan(e.target.value);
                    }
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                >
                  {KECAMATAN_LIST.map((kec) => (
                    <option key={kec} value={kec}>
                      {kec.includes('Waringinkurung') || kec.startsWith('Kec') || kec.includes('Cilegon') || kec.includes('Lainnya') ? kec : `Kecamatan ${kec}`}
                    </option>
                  ))}
                </select>
                {(!KECAMATAN_LIST.includes(kecamatan) || kecamatan === 'Lainnya (Ketik Manual)') && (
                  <input
                    type="text"
                    required
                    placeholder="Ketikkan nama Kecamatan / Desa / Wilayah..."
                    value={kecamatan}
                    onChange={(e) => setKecamatan(e.target.value)}
                    className="mt-2 w-full px-3.5 py-2 text-sm bg-amber-50/50 border border-amber-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition font-medium"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Desa / Kelurahan <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  value={desa}
                  onChange={(e) => setDesa(e.target.value)}
                  placeholder="Contoh: Waringinkurung"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RW</label>
                  <input type="text" value={rw} onChange={(e) => setRw(e.target.value)} placeholder="Contoh: 03" className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RT</label>
                  <input type="text" value={rt} onChange={(e) => setRt(e.target.value)} placeholder="Contoh: 02" className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jl. Pemuda No. 42"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              {/* Coordinates */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Titik Koordinat (Latitude & Longitude)
                  </label>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    className="text-[11px] font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Deteksi GPS Saya</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="Latitude (cth: -6.9175)"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="Longitude (cth: 107.6191)"
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Link Google Maps <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="url"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=-6.9175,107.6191"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-mono"
                />
              </div>

            </div>
          </div>

          {/* Section 4: Upload Foto Usaha */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>Foto Usaha</span>
            </h3>

            {/* Upload Selector Tabs */}
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setImageMode('preset')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                  imageMode === 'preset' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Pilih Galeri Presets
              </button>
              <button
                type="button"
                onClick={() => setImageMode('file')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                  imageMode === 'file' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Upload File Lokal
              </button>
              <button
                type="button"
                onClick={() => setImageMode('url')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                  imageMode === 'url' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                URL Gambar Direct
              </button>
            </div>

            {/* Mode 1: Presets */}
            {imageMode === 'preset' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_PHOTOS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFotoUsaha(preset.url)}
                    className={`p-1.5 rounded-xl border text-left transition relative overflow-hidden group ${
                      fotoUsaha === preset.url
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="h-20 w-full rounded-lg overflow-hidden bg-slate-100">
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[11px] font-medium text-slate-800 mt-1 truncate">
                      {preset.label}
                    </p>
                    {fotoUsaha === preset.url && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Mode 2: File Upload */}
            {imageMode === 'file' && (
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center transition bg-slate-50/50">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="foto-upload-input"
                />
                <label htmlFor="foto-upload-input" className="cursor-pointer flex flex-col items-center">
                  <Upload className="w-8 h-8 text-emerald-600 mb-2" />
                  <span className="text-sm font-bold text-slate-800">
                    Klik untuk Unggah Foto Produk / Toko
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    PNG, JPG, JPEG (Maks. 5MB)
                  </span>
                </label>
              </div>
            )}

            {/* Mode 3: Direct URL */}
            {imageMode === 'url' && (
              <div>
                <input
                  type="url"
                  value={fotoUsaha}
                  onChange={(e) => setFotoUsaha(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl font-mono"
                />
              </div>
            )}

            {/* Image Preview Box */}
            {fotoUsaha && (
              <div className="mt-3 flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <img
                  src={fotoUsaha}
                  alt="Preview Foto Usaha"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-300"
                />
                <div>
                  <p className="text-xs font-semibold text-slate-800">Pratinjau Foto Usaha Siap Digunakan</p>
                  <p className="text-[11px] text-slate-500 truncate max-w-sm">{fotoUsaha}</p>
                </div>
              </div>
            )}

          </div>

          {/* Error Alert Banner */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center justify-between">
              <span>⚠️ {errorMessage}</span>
              <button type="button" onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-700 font-bold ml-2">×</button>
            </div>
          )}

          {/* Form Submit Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{initialData ? 'Simpan Perubahan' : 'Tambah Data UMKM'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
