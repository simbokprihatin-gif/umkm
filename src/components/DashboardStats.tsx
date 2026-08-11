import React, { useMemo } from 'react';
import { 
  Building2, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  PieChart as PieChartIcon, 
  BarChart2, 
  Briefcase,
  Layers,
  MapPin,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { UMKMData, JenisUsaha, StatusUMKM } from '../types';
import { formatShortRupiah, getStaticCategoryColor } from '../utils/formatters';

interface DashboardStatsProps {
  data: UMKMData[];
  onSelectCategoryFilter: (category: string) => void;
  onSelectStatusFilter?: (status: 'Semua' | StatusUMKM) => void;
}

const CATEGORY_COLORS: Record<JenisUsaha, string> = {
  'Kuliner': '#f97316', // Orange
  'Fashion': '#ec4899', // Pink
  'Kerajinan': '#f59e0b', // Amber
  'Jasa': '#3b82f6', // Blue
  'Perdagangan': '#10b981', // Emerald
  'Pertanian & Peternakan': '#22c55e', // Green
  'Teknologi & Digital': '#a855f7', // Purple
  'Otomotif': '#64748b', // Slate
  'Lainnya': '#94a3b8',
};

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  data,
  onSelectCategoryFilter,
  onSelectStatusFilter,
}) => {
  // Calculate aggregated metrics
  const stats = useMemo(() => {
    const totalUMKM = data.length;
    const totalOmzet = data.reduce((acc, curr) => acc + (curr.omzetBulanan || 0), 0);
    const avgOmzet = totalUMKM > 0 ? totalOmzet / totalUMKM : 0;
    const binaanCount = data.filter((item) => item.status === 'UMKM Binaan').length;
    const aktifCount = data.filter((item) => item.status === 'Aktif' || item.status === 'UMKM Binaan').length;
    const kulinerCount = data.filter((item) => item.jenisUsaha.toLowerCase().includes('kuliner')).length;
    const desaCount = new Set(data.map((item) => item.desa || item.kecamatan)).size;
    const rtRwCount = new Set(data.filter((item) => item.rtRw).map((item) => item.rtRw)).size;
    const rtRwData = Object.entries(
      data.reduce<Record<string, number>>((acc, item) => {
        if (item.rtRw) {
          acc[item.rtRw] = (acc[item.rtRw] || 0) + 1;
        }
        return acc;
      }, {})
    )
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    // Distribution by category
    const categoryCountMap: Record<string, number> = {};
    const categoryRevenueMap: Record<string, number> = {};

    data.forEach((item) => {
      categoryCountMap[item.jenisUsaha] = (categoryCountMap[item.jenisUsaha] || 0) + 1;
      categoryRevenueMap[item.jenisUsaha] = (categoryRevenueMap[item.jenisUsaha] || 0) + (item.omzetBulanan || 0);
    });

    const categoryData = Object.keys(categoryCountMap).map((cat) => ({
      name: cat,
      count: categoryCountMap[cat],
      totalOmzet: categoryRevenueMap[cat],
      avgOmzet: Math.round(categoryRevenueMap[cat] / categoryCountMap[cat]),
      fill: CATEGORY_COLORS[cat as JenisUsaha] || '#64748b',
    }));

    // Distribution by year founded
    const yearCountMap: Record<number, number> = {};
    data.forEach((item) => {
      if (item.tahunBerdiri) {
        yearCountMap[item.tahunBerdiri] = (yearCountMap[item.tahunBerdiri] || 0) + 1;
      }
    });

    const yearData = Object.keys(yearCountMap)
      .map((year) => ({
        year: Number(year),
        jumlah: yearCountMap[Number(year)],
      }))
      .sort((a, b) => a.year - b.year);

    // Distribution by kecamatan
    const districtCountMap: Record<string, number> = {};
    data.forEach((item) => {
      const kec = item.kecamatan || 'Lainnya';
      districtCountMap[kec] = (districtCountMap[kec] || 0) + 1;
    });

    const districtData = Object.keys(districtCountMap).map((kec) => ({
      kecamatan: kec,
      jumlah: districtCountMap[kec],
    })).sort((a, b) => b.jumlah - a.jumlah);

    return {
      totalUMKM,
      totalOmzet,
      avgOmzet,
      binaanCount,
      aktifCount,
      kulinerCount,
      desaCount,
      rtRwCount,
      rtRwData,
      categoryData,
      yearData,
      districtData,
    };
  }, [data]);

  return (
    <div className="space-y-6">
      
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-slate-900 rounded-2xl p-5 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">Profil Wilayah</p>
            <h3 className="text-xl font-bold mt-1">Desa & Kecamatan Waringinkurung</h3>
            <p className="text-sm text-emerald-50/90 mt-2 max-w-2xl">
              Peta awal pendataan UMKM kuliner yang terhubung dengan RT/RW, desa, dan potensi analisis ekonomi lokal.
            </p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-100">Kawasan Fokus</p>
            <p className="text-lg font-semibold mt-1">Sukabares • Waringinkurung • Sasahan</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-white/10 border border-white/20 p-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-100">Desa Terdata</p>
            <p className="text-2xl font-bold mt-1">{stats.desaCount}</p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/20 p-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-100">RT/RW Terhubung</p>
            <p className="text-2xl font-bold mt-1">{stats.rtRwCount}</p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/20 p-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-100">UMKM Kuliner</p>
            <p className="text-2xl font-bold mt-1">{stats.kulinerCount}</p>
          </div>
        </div>
      </div>

      {/* Key Stat Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Metric 1: Total UMKM */}
        <div 
          onClick={() => onSelectStatusFilter && onSelectStatusFilter('Semua')}
          className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition cursor-pointer hover:border-blue-400"
          title="Klik untuk melihat Total Semua UMKM"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1">
                <span>Total UMKM Terdaftar</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full font-bold">Semua</span>
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {stats.totalUMKM} <span className="text-xs font-normal text-slate-500">Unit</span>
              </h3>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100 group-hover:scale-110 transition">
              <Building2 className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50/70 py-1 px-2.5 rounded-lg border border-emerald-100/60 w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stats.aktifCount} Usaha Status Aktif</span>
          </div>
        </div>

        {/* Metric 2: Estimasi Omzet Total */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Omzet Bulanan
              </p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {formatShortRupiah(stats.totalOmzet)}
              </h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 group-hover:scale-110 transition">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 flex items-center gap-1">
            <span>Rata-rata: </span>
            <strong className="text-slate-800 font-semibold">{formatShortRupiah(stats.avgOmzet)} / unit</strong>
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">RT/RW & Wilayah</p>
              <h3 className="text-base font-bold text-slate-900">Distribusi UMKM Kuliner per RT/RW</h3>
            </div>
            <span className="text-xs text-slate-400">Data awal wilayah Waringinkurung</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              {stats.rtRwData.length > 0 ? stats.rtRwData.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                  <span className="font-medium text-slate-700">{item.name}</span>
                  <span className="font-semibold text-emerald-700">{item.count} usaha</span>
                </div>
              )) : <p className="text-sm text-slate-500">Belum ada data RT/RW yang terhubung.</p>}
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">Analisis singkat</p>
              <p className="mt-2 leading-relaxed">
                Wilayah dengan konsentrasi UMKM kuliner tertinggi biasanya menjadi pusat transaksi harian dan menjadi fokus pengembangan pemasaran digital desa.
              </p>
            </div>
          </div>
        </div>

      {/* Visual Analytics Charts Section */}
        
        {/* Chart 1: Distribusi UMKM per Kategori (Pie Chart) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <PieChartIcon className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Persentase Kategori Usaha
                </h3>
              </div>
              <span className="text-xs text-slate-400">Total {stats.totalUMKM} UMKM</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="count"
                    label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any) => [`${value ?? 0} Unit UMKM`, String(name)]}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
            {stats.categoryData.map((cat) => (
              <button
                key={cat.name}
                onClick={() => onSelectCategoryFilter(cat.name)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.fill }}></span>
                <span className="font-medium text-slate-700">{cat.name}:</span>
                <span className="font-bold text-slate-900">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Chart 2: Rata-Rata Omzet per Kategori (Bar Chart) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <BarChart2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Total Omzet Bulanan per Kategori
                </h3>
              </div>
              <span className="text-xs text-slate-400">Dalam IDR (Rupiah)</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 11, fill: '#64748b' }} 
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis 
                    tickFormatter={(val) => formatShortRupiah(val)}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip 
                    formatter={(val: any) => [formatShortRupiah(Number(val) || 0), 'Total Omzet']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="totalOmzet" radius={[8, 8, 0, 0]}>
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Gunakan data omzet untuk evaluasi efektivitas dan potensi subsidi program UMKM.</span>
          </p>
        </div>

      </div>

      {/* Category Filter Cards Bar */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Filter Cepat Menurut Kategori Usaha</span>
          </h3>
          <button 
            onClick={() => onSelectCategoryFilter('Semua')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
          >
            Tampilkan Semua Kategori
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {stats.categoryData.map((cat) => {
            const styles = getStaticCategoryColor(cat.name);
            return (
              <button
                key={cat.name}
                onClick={() => onSelectCategoryFilter(cat.name)}
                className={`p-3 rounded-xl border text-left transition flex flex-col justify-between hover:scale-[1.02] shadow-sm ${styles.bg} ${styles.border}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${styles.badge}`}>
                    {cat.count} Unit
                  </span>
                </div>
                <div className="mt-2">
                  <p className={`text-xs font-bold leading-tight ${styles.text}`}>
                    {cat.name}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                    {formatShortRupiah(cat.totalOmzet)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};
