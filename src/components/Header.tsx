import React from 'react';
import { 
  Building2, 
  FileSpreadsheet, 
  MapPin, 
  BarChart3, 
  ListFilter,
  RefreshCw,
  Trash2,
  Shield,
  LogOut
} from 'lucide-react';
import kkmLogo from '../assets/images/logo KKM 60.jpeg';
import kabSerangLogo from '../assets/images/logo kab serang.jpeg';
import { AdminUser } from '../types';

interface HeaderProps {
  onOpenReportModal: () => void;
  onOpenMapModal: () => void;
  onOpenAdminPanel: () => void;
  activeTab: 'dashboard' | 'data' | 'map';
  setActiveTab: (tab: 'dashboard' | 'data' | 'map') => void;
  totalCount: number;
  onResetData: () => void;
  onClearAllData?: () => void;
  adminUser?: AdminUser | null;
  onLogoutAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenReportModal,
  onOpenMapModal,
  activeTab,
  setActiveTab,
  totalCount,
  onResetData,
  onClearAllData,
  adminUser,
  onLogoutAdmin,
  onOpenAdminPanel,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 lg:grid-cols-[minmax(220px,1fr)_auto_minmax(220px,1fr)] lg:items-center lg:gap-4">
          
          {/* Brand Logo + Title */}
          <div className="order-1 flex items-center gap-3 sm:gap-4">
            <div className="relative group flex-shrink-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-white p-1 shadow-xl shadow-emerald-500/15 border border-emerald-300/40 flex items-center justify-center overflow-hidden transition-transform duration-200 group-hover:scale-105">
                <img
                  src={kkmLogo}
                  alt="Logo KKM 60"
                  className="w-full h-full object-contain bg-white rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                  UMKM
                </h1>
              </div>
              <p className="mt-0.5 text-sm sm:text-base text-white font-semibold leading-tight">
                KKM 60 UNIBA 2026
              </p>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="contents">
            <div className="order-3 col-span-2 lg:col-span-1 lg:order-2 flex w-full flex-wrap items-center justify-start gap-2 lg:w-auto lg:justify-center">
              {totalCount > 0 && onClearAllData && (
                <button
                  type="button"
                  onClick={onClearAllData}
                  title="Hapus / Kosongkan semua data agar bisa mengisi produk sendiri dari awal"
                  className="px-2 py-1 min-h-[34px] text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/60 hover:bg-rose-900/80 active:bg-rose-800 rounded-lg border border-rose-700/60 transition shadow-sm flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                  <span className="inline text-xs">Hapus Sampel</span>
                </button>
              )}

              <button
                type="button"
                onClick={onResetData}
                title="Reset data ke sampel awal"
                className="px-2 py-1 min-h-[34px] text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-700 active:bg-slate-600 rounded-lg border border-slate-700 transition shadow-sm flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="inline text-xs">Reset Sampel</span>
              </button>

              <button
                type="button"
                onClick={onOpenMapModal}
                className="px-2.5 py-1 min-h-[34px] text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg border border-slate-700 transition shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>Peta Sebaran</span>
              </button>

              <button
                type="button"
                onClick={onOpenReportModal}
                className="px-2.5 py-1 min-h-[34px] text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg border border-slate-700 transition shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Laporan</span>
              </button>

              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="px-2.5 py-1 min-h-[34px] text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg border border-slate-700 transition shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{adminUser ? 'Panel Admin' : 'Login Admin'}</span>
              </button>

              {adminUser && onLogoutAdmin && (
                <button
                  type="button"
                  onClick={onLogoutAdmin}
                  className="px-2.5 py-1 min-h-[34px] text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 rounded-lg border border-slate-700 transition shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <LogOut className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>Logout</span>
                </button>
              )}
            </div>

            <div className="order-2 lg:order-3 lg:justify-self-end relative group flex flex-row lg:flex-col items-center gap-3 lg:gap-0">
              <div className="w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl bg-white p-1 shadow-xl shadow-sky-500/15 border border-sky-300/40 flex items-center justify-center overflow-hidden transition-transform duration-200 group-hover:scale-105">
                <img
                  src={kabSerangLogo}
                  alt="Logo Kabupaten Serang"
                  className="w-full h-full object-contain bg-white rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="text-left lg:mt-3 lg:text-center">
                <div className="px-3 py-1 text-sm lg:px-4 lg:py-1.5 lg:text-base font-semibold bg-emerald-500/20 text-white border border-emerald-500/30 rounded-full inline-block">
                  Desa Sukabares
                </div>
                <div className="mt-1 lg:mt-2 text-xs lg:text-sm font-semibold text-slate-300">
                  Kecamatan Waringinkurung
                </div>
                <p className="hidden lg:block mt-3 text-sm text-slate-300 font-medium max-w-[260px] leading-snug">
                  Pendataan Usaha Mikro, Kecil, & Menengah
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-2 pb-2">
          <nav className="flex max-w-full overflow-x-auto no-scrollbar space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-2 ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="whitespace-nowrap">Dashboard & Grafik</span>
            </button>

            <button
              onClick={() => setActiveTab('data')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-2 ${
                activeTab === 'data'
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <ListFilter className="w-4 h-4" />
              <span className="whitespace-nowrap">Data UMKM ({totalCount})</span>
            </button>
          </nav>

          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Katalog & Inventaris UMKM Desa Sukabares</span>
          </div>
        </div>

      </div>
    </header>
  );
};
