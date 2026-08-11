import React, { useState } from 'react';
import { 
  MapPin, 
  X, 
  ExternalLink, 
  MessageCircle, 
  Building2, 
  Layers, 
  Navigation,
  CheckCircle2,
  Pencil
} from 'lucide-react';
import { AdminUser, UMKMData } from '../types';
import { KECAMATAN_LIST } from '../data/initialUMKM';
import { getWhatsAppLink, getStaticCategoryColor, formatShortRupiah } from '../utils/formatters';

interface UMKMMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: UMKMData[];
  onSelectUMKM: (item: UMKMData) => void;
  adminUser?: AdminUser | null;
  onCorrectLocation?: (item: UMKMData) => void;
}

export const UMKMMapModal: React.FC<UMKMMapModalProps> = ({
  isOpen,
  onClose,
  data,
  onSelectUMKM,
  adminUser,
  onCorrectLocation,
}) => {
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>('Semua');
  const [activePin, setActivePin] = useState<UMKMData | null>(data[0] || null);

  if (!isOpen) return null;

  const filteredData = data.filter((item) => {
    if (selectedKecamatan !== 'Semua' && item.kecamatan !== selectedKecamatan) {
      return false;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto h-[88vh] flex flex-col">
        
        {/* Header Modal */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-cyan-500/20 border border-cyan-500/30 rounded-xl text-cyan-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Peta Sebaran Lokasi UMKM</h2>
              <p className="text-xs text-slate-400">
                Visualisasi titik koordinat lokasi usaha mikro dan kecil
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedKecamatan}
              onChange={(e) => setSelectedKecamatan(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 text-slate-200 rounded-xl font-medium focus:outline-none focus:border-cyan-500"
            >
              <option value="Semua">Semua Wilayah ({data.length})</option>
              {KECAMATAN_LIST.map((kec) => (
                <option key={kec} value={kec}>
                  {kec.includes('Waringinkurung') || kec.startsWith('Kec') ? kec : `Kec. ${kec}`} ({data.filter(d => d.kecamatan === kec).length})
                </option>
              ))}
            </select>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Split Body: Left List & Right Interactive Map */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden bg-slate-100">
          
          {/* Left Sidebar List */}
          <div className="md:col-span-4 bg-white border-r border-slate-200 overflow-y-auto p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Daftar Lokasi ({filteredData.length})
              </span>
              <span className="text-[10px] text-cyan-600 bg-cyan-50 font-semibold px-2 py-0.5 rounded-full border border-cyan-100">
                Klik untuk sorot lokasi
              </span>
            </div>

            <div className="space-y-2">
              {filteredData.map((item) => {
                const categoryStyles = getStaticCategoryColor(item.jenisUsaha);
                const isSelected = activePin?.id === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePin(item)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-50/60 ring-2 ring-cyan-500/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <img
                      src={item.fotoUsaha}
                      alt={item.namaUMKM}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-slate-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800';
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.namaUMKM}
                        </p>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.namaPemilik} • Kec. {item.kecamatan}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${categoryStyles.badge}`}>
                          {item.jenisUsaha}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-700">
                          {formatShortRupiah(item.omzetBulanan)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Simulated Interactive Map Canvas */}
          <div className="md:col-span-8 relative bg-slate-900 overflow-hidden flex flex-col justify-between p-6">
            
            {/* Map Grid Background pattern */}
            <div 
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(#0284c7 1px, transparent 1px)`,
                backgroundSize: '24px 24px'
              }}
            ></div>

            {/* Map Pin Canvas Representation */}
            <div className="relative w-full h-full flex items-center justify-center">
              
              {/* Center Map Box */}
              <div className="w-full h-full rounded-2xl bg-slate-800/80 border border-slate-700/80 p-4 relative flex items-center justify-center overflow-hidden">
                
                {/* Simulated Map Road Networks */}
                <svg className="absolute inset-0 w-full h-full opacity-20 stroke-slate-500 stroke-2 pointer-events-none">
                  <line x1="10%" y1="20%" x2="90%" y2="80%" />
                  <line x1="20%" y1="90%" x2="80%" y2="10%" />
                  <line x1="0%" y1="50%" x2="100%" y2="50%" />
                  <circle cx="50%" cy="50%" r="30%" fill="none" strokeDasharray="4,4" />
                </svg>

                {/* Pins Scatter */}
                <div className="relative w-full h-full">
                  {filteredData.map((item, index) => {
                    // Spread pins across map relative positions based on index
                    const posX = 15 + ((index * 27) % 70);
                    const posY = 15 + ((index * 39) % 70);
                    const isActive = activePin?.id === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setActivePin(item)}
                        style={{ top: `${posY}%`, left: `${posX}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-300 z-10 ${
                          isActive ? 'scale-125 z-20' : 'hover:scale-110'
                        }`}
                      >
                        <div className={`p-2 rounded-full shadow-lg flex items-center justify-center ${
                          isActive ? 'bg-cyan-500 text-white ring-4 ring-cyan-400/40' : 'bg-slate-900 text-cyan-400 border border-slate-700'
                        }`}>
                          <MapPin className="w-5 h-5" />
                        </div>
                        <span className={`absolute left-1/2 -translate-x-1/2 top-full mt-1 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow-md pointer-events-none ${
                          isActive ? 'bg-cyan-500 text-white' : 'bg-slate-900/90 text-slate-300 border border-slate-700'
                        }`}>
                          {item.namaUMKM}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Pin Active Card Overlay */}
                {activePin && (
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 border border-slate-700 rounded-2xl p-4 shadow-2xl backdrop-blur-md text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 z-30 animate-fade-in">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={activePin.fotoUsaha}
                        alt={activePin.namaUMKM}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white truncate">
                            {activePin.namaUMKM}
                          </h4>
                          <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold px-2 py-0.5 rounded-full">
                            {activePin.jenisUsaha}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Pemilik: {activePin.namaPemilik} • Kec. {activePin.kecamatan}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {activePin.alamat}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <button
                        onClick={() => onSelectUMKM(activePin)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
                      >
                        Lihat Detail
                      </button>
                      {adminUser && onCorrectLocation && (
                        <button
                          onClick={() => onCorrectLocation(activePin)}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition flex items-center gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Koreksi Titik
                        </button>
                      )}
                      <a
                        href={activePin.lokasi?.googleMapsUrl || `https://maps.google.com/?q=${activePin.lokasi?.lat || -6.9175},${activePin.lokasi?.lng || 107.6191}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Google Maps</span>
                      </a>
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
