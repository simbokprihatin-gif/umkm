import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Grid, 
  List, 
  Building2, 
  X, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  MapPin,
  FileSpreadsheet,
  Layers,
  Sparkles,
  RefreshCw,
  RotateCcw,
  PlusCircle,
  MessageCircle,
  Phone,
  Shield,
  LogOut,
  Settings,
  Users
} from 'lucide-react';
import { UMKMData, AdminUser, AuditLog, FilterOptions, JenisUsaha, StatusUMKM } from './types';
import { INITIAL_UMKM_DATA, KECAMATAN_LIST, RT_LIST, RW_LIST } from './data/initialUMKM';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { UMKMCard } from './components/UMKMCard';
import { UMKMTable } from './components/UMKMTable';
import { UMKMFormModal } from './components/UMKMFormModal';
import { UMKMDetailModal } from './components/UMKMDetailModal';
import { UMKMMapModal } from './components/UMKMMapModal';
import { ReportModal } from './components/ReportModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { 
  subscribeUMKMList, 
  createUMKM, 
  updateUMKM, 
  deleteUMKM, 
  deleteAllUMKM,
  resetUMKMToDefault 
} from './services/umkmService';

const CACHE_STORAGE_KEY = 'umkm_data_cache_v2';
const INITIALIZED_FLAG_KEY = 'umkm_db_has_been_seeded';
const AUDIT_STORAGE_KEY = 'umkm_audit_log';

export default function App() {
  // Data state with fallback
  const [umkmList, setUmkmList] = useState<UMKMData[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_STORAGE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
      if (localStorage.getItem(INITIALIZED_FLAG_KEY)) {
        return [];
      }
    } catch (e) {
      console.error('Failed to load local cached UMKM data', e);
    }
    return INITIAL_UMKM_DATA;
  });
  const [isLoadingDatabase, setIsLoadingDatabase] = useState(true);

  // Real-time Firestore subscription
  useEffect(() => {
    setIsLoadingDatabase(true);
    const unsubscribe = subscribeUMKMList(
      (data) => {
        setUmkmList(data);
        setIsLoadingDatabase(false);
      },
      (err) => {
        console.error('Failed to subscribe to Firestore:', err);
        setIsLoadingDatabase(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'data' | 'map'>('data');

  // View layout mode (grid card vs table)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedKecamatan, setSelectedKecamatan] = useState('Semua');
  const [selectedDesa, setSelectedDesa] = useState('Semua');
  const [selectedRw, setSelectedRw] = useState('Semua');
  const [selectedRt, setSelectedRt] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState<'Semua' | StatusUMKM>('Semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'nama' | 'omzet_tertinggi'>('terbaru');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isConfirmClearAllOpen, setIsConfirmClearAllOpen] = useState(false);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(Boolean(adminUser));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try { return JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]'); } catch { return []; }
  });

  // Modal active items
  const [editingItem, setEditingItem] = useState<UMKMData | null>(null);
  const [viewingItem, setViewingItem] = useState<UMKMData | null>(null);
  const [deletingItem, setDeletingItem] = useState<UMKMData | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const addAuditLog = (action: AuditLog['action'], target: string, detail?: string) => {
    const entry: AuditLog = { id: `audit-${Date.now()}`, action, target, detail, actor: adminUser?.namaLengkap || 'Sistem / Petugas lokal', timestamp: new Date().toISOString() };
    setAuditLogs((current) => [entry, ...current].slice(0, 50));
  };

  useEffect(() => {
    try {
      if (adminUser) {
        localStorage.setItem('admin_user', JSON.stringify(adminUser));
      } else {
        localStorage.removeItem('admin_user');
      }
    } catch (e) {
      console.error('Failed to persist admin session', e);
    }
  }, [adminUser]);

  useEffect(() => {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditLogs));
  }, [auditLogs]);

  const handleOpenAdminPanel = () => {
    if (adminUser) {
      setIsAdminPanelOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const handleAdminLoginSuccess = (user: AdminUser) => {
    setAdminUser(user);
    setIsAdminLoginOpen(false);
    setIsAdminPanelOpen(true);
    showToast(`Selamat datang, ${user.namaLengkap}!`, 'success');
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    setIsAdminPanelOpen(false);
    setIsAdminLoginOpen(false);
    showToast('Anda keluar dari panel admin.', 'info');
  };

  // Save (Add / Update) UMKM to Firestore & Local State
  const handleSaveUMKM = async (
    formData: Omit<UMKMData, 'id' | 'createdAt' | 'updatedAt'>,
    editId?: string
  ) => {
    const now = new Date().toISOString();

    // Reset filters to 'Semua' so user immediately sees newly added item
    setSelectedCategory('Semua');
    setSelectedKecamatan('Semua');
    setSearchQuery('');

    try {
      if (editId) {
        // Update existing in Firestore
        await updateUMKM(editId, formData);
        addAuditLog('Ubah data', formData.namaUMKM, 'Data profil UMKM diperbarui');
        showToast(`Data UMKM "${formData.namaUMKM}" berhasil diperbarui!`, 'success');
      } else {
        // Create new in Firestore
        const generatedId = await createUMKM(formData);
        addAuditLog('Tambah data', formData.namaUMKM, 'UMKM baru didaftarkan');
        // Optimistic local update in case snapshot delay occurs
        const newItem: UMKMData = {
          ...formData,
          id: generatedId || `umkm-local-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        setUmkmList((prev) => [newItem, ...prev.filter((item) => item.id !== newItem.id)]);
        showToast(`Data UMKM baru "${formData.namaUMKM}" berhasil ditambahkan!`, 'success');
      }
    } catch (error) {
      console.error('Error saving UMKM to Firestore:', error);
      // Local fallback if Firestore fails or offline
      if (editId) {
        setUmkmList((prev) =>
          prev.map((item) =>
            item.id === editId ? { ...item, ...formData, updatedAt: now } : item
          )
        );
        showToast(`Data UMKM "${formData.namaUMKM}" diperbarui secara lokal.`, 'info');
      } else {
        const localItem: UMKMData = {
          ...formData,
          id: `umkm-local-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        setUmkmList((prev) => [localItem, ...prev]);
        showToast(`Data UMKM baru "${formData.namaUMKM}" ditambahkan secara lokal!`, 'success');
      }
    }
  };

  // Instant update photo for a specific UMKM item
  const handleUpdatePhoto = async (item: UMKMData, newPhotoUrl: string) => {
    const now = new Date().toISOString();
    
    // 1. Optimistic local state update
    setUmkmList((prev) => {
      const updated = prev.map((u) => (u.id === item.id ? { ...u, fotoUsaha: newPhotoUrl, updatedAt: now } : u));
      try {
        localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    setViewingItem((prev) => (prev && prev.id === item.id ? { ...prev, fotoUsaha: newPhotoUrl, updatedAt: now } : prev));
    addAuditLog('Ubah foto', item.namaUMKM, 'Foto usaha diperbarui');

    // 2. Persist to Firestore
    try {
      await updateUMKM(item.id, { fotoUsaha: newPhotoUrl });
      showToast(`Foto produk UMKM "${item.namaUMKM}" berhasil diperbarui!`, 'success');
    } catch (error) {
      console.error('Failed to update photo in Firestore:', error);
      showToast(`Foto berhasil diperbarui di tampilan lokal.`, 'info');
    }
  };

  // Confirm delete in Firestore and local state
  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    const targetItem = deletingItem;

    // 1. Optimistically remove from state immediately so user sees it gone right away
    setUmkmList((prev) => {
      const updated = prev.filter((item) => item.id !== targetItem.id);
      try {
        localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(updated));
        localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
      } catch (e) {}
      return updated;
    });
    setDeletingItem(null);
    addAuditLog('Hapus data', targetItem.namaUMKM, 'Data UMKM dihapus');

    // 2. Remove from Firestore permanently
    try {
      await deleteUMKM(targetItem.id, targetItem.namaUMKM);
      showToast(`Data UMKM "${targetItem.namaUMKM}" berhasil dihapus permanen.`, 'success');
    } catch (error) {
      console.error('Error deleting UMKM from Firestore:', error);
      showToast(`Data UMKM "${targetItem.namaUMKM}" telah dihapus.`, 'info');
    }
  };

  // Open Clear All Modal (allows starting fresh with 0 products)
  const handleClearAllData = () => {
    setIsConfirmClearAllOpen(true);
  };

  // Execute clearing all data from Firestore & Local cache
  const handleExecuteClearAll = async () => {
    setIsActionLoading(true);
    try {
      // 1. Optimistically clear local state immediately
      setUmkmList([]);
      if (typeof window !== 'undefined') {
        localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify([]));
        localStorage.setItem(INITIALIZED_FLAG_KEY, 'true');
      }
      setIsConfirmClearAllOpen(false);

      // 2. Clear all documents in Firestore
      await deleteAllUMKM();
      showToast('Semua data UMKM berhasil dikosongkan. Database sekarang bersih.', 'success');
    } catch (error) {
      console.error('Error clearing all UMKM data:', error);
      showToast('Data berhasil dikosongkan dari aplikasi.', 'info');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Open Reset Modal
  const handleResetData = () => {
    setIsConfirmResetOpen(true);
  };

  // Execute reset to initial sample data in Firestore (9 sample items)
  const handleExecuteResetData = async () => {
    setIsActionLoading(true);
    try {
      setIsConfirmResetOpen(false);
      await resetUMKMToDefault();
      showToast('Sampel data UMKM Desa Sukabares KKM 60 berhasil dimuat ulang ke database.', 'success');
    } catch (error) {
      console.error('Error resetting database:', error);
      showToast('Gagal memuat ulang data sampel ke database.', 'warning');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Category matching helper
  const checkCategoryMatch = (itemJenis: string, category: string) => {
    if (!category || category === 'Semua') return true;
    if (!itemJenis) return false;
    const itemLower = itemJenis.toLowerCase().trim();
    const catLower = category.toLowerCase().trim();
    if (itemLower === catLower) return true;
    if (itemLower.includes(catLower) || catLower.includes(itemLower)) return true;
    if (catLower.startsWith('pertanian') && itemLower.startsWith('pertanian')) return true;
    if (catLower.startsWith('teknologi') && itemLower.startsWith('teknologi')) return true;
    return false;
  };
  const getRw = (item: UMKMData) => item.rw || item.rtRw?.match(/RW\s*([0-9]+)/i)?.[1] || '';
  const getRt = (item: UMKMData) => item.rt || item.rtRw?.match(/RT\s*([0-9]+)/i)?.[1] || '';
  const desaOptions = [...new Set(umkmList.map((item) => item.desa).filter(Boolean))] as string[];
  const rwOptions = RW_LIST;
  const rtOptions = RT_LIST;

  // Quick filter handlers that auto-reset conflicting filters so items are always visible
  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    if (category !== 'Semua') {
      const hasMatchingItems = umkmList.some(
        item => checkCategoryMatch(item.jenisUsaha, category) && 
        (selectedStatus === 'Semua' || item.status === selectedStatus) &&
        (selectedKecamatan === 'Semua' || item.kecamatan === selectedKecamatan)
      );
      if (!hasMatchingItems) {
        setSelectedStatus('Semua');
        setSelectedKecamatan('Semua');
      }
    }
  };

  const handleSelectStatus = (status: string) => {
    setSelectedStatus(status as any);
    if (status !== 'Semua') {
      const hasMatchingItems = umkmList.some(
        item => (selectedCategory === 'Semua' || checkCategoryMatch(item.jenisUsaha, selectedCategory)) && 
        item.status === status &&
        (selectedKecamatan === 'Semua' || item.kecamatan === selectedKecamatan)
      );
      if (!hasMatchingItems) {
        setSelectedCategory('Semua');
        setSelectedKecamatan('Semua');
      }
    }
  };

  // Filtered & Sorted UMKM List
  const filteredUMKM = useMemo(() => {
    return umkmList.filter((item) => {
      // Search Query Filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = item.namaUMKM.toLowerCase().includes(query);
        const matchesOwner = item.namaPemilik.toLowerCase().includes(query);
        const matchesNik = item.nik?.toLowerCase().includes(query) || false;
        const matchesProduct = item.produk.toLowerCase().includes(query);
        const matchesAddress = item.alamat.toLowerCase().includes(query) || item.kecamatan.toLowerCase().includes(query) || (item.desa || '').toLowerCase().includes(query) || getRw(item).includes(query) || getRt(item).includes(query);

        if (!matchesName && !matchesOwner && !matchesNik && !matchesProduct && !matchesAddress) {
          return false;
        }
      }

      // Category Filter
      if (selectedCategory !== 'Semua' && !checkCategoryMatch(item.jenisUsaha, selectedCategory)) {
        return false;
      }

      // District Filter
      if (selectedKecamatan !== 'Semua' && item.kecamatan !== selectedKecamatan) {
        return false;
      }
      if (selectedDesa !== 'Semua' && item.desa !== selectedDesa) return false;
      if (selectedRw !== 'Semua' && getRw(item) !== selectedRw) return false;
      if (selectedRt !== 'Semua' && getRt(item) !== selectedRt) return false;

      // Status Filter
      if (selectedStatus !== 'Semua' && item.status !== selectedStatus) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'nama') {
        return a.namaUMKM.localeCompare(b.namaUMKM);
      }
      if (sortBy === 'omzet_tertinggi') {
        return (b.omzetBulanan || 0) - (a.omzetBulanan || 0);
      }
      // 'terbaru' default sort by createdAt date
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [umkmList, searchQuery, selectedCategory, selectedKecamatan, selectedDesa, selectedRw, selectedRt, selectedStatus, sortBy]);

  const wilayahJenisUsaha = useMemo(() => Object.entries(filteredUMKM.reduce((acc, item) => {
    acc[item.jenisUsaha] = (acc[item.jenisUsaha] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)), [filteredUMKM]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
      
      {/* Toast Notification Floating Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
          <div className="bg-slate-900 text-white border border-emerald-500/40 rounded-2xl p-4 shadow-2xl flex items-center space-x-3 max-w-md">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <p className="text-xs font-semibold">{toastMessage.text}</p>
          </div>
        </div>
      )}

      {/* Main App Navigation Header */}
      <Header
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenMapModal={() => setIsMapModalOpen(true)}
        onOpenAdminPanel={handleOpenAdminPanel}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalCount={umkmList.length}
        onResetData={handleResetData}
        onClearAllData={handleClearAllData}
        adminUser={adminUser}
        onLogoutAdmin={handleAdminLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Tab 1: Dashboard Analytics View */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <DashboardStats
              data={umkmList}
              onSelectCategoryFilter={(cat) => {
                setSelectedCategory(cat);
                setActiveTab('data');
              }}
              onSelectStatusFilter={(status) => {
                setSelectedStatus(status);
                setActiveTab('data');
              }}
            />
          </div>
        )}

        {/* Tab 2: Data Management & Search List View */}
        {(activeTab === 'data' || activeTab === 'dashboard') && (
          <div className="space-y-4">
            
            {false && <>
            {/* Quick Category Filter Tabs Header */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex-shrink-0 mr-1">
                Kategori Usaha:
              </span>
              <button
                onClick={() => handleSelectCategory('Kuliner')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Kuliner'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20'
                    : 'bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100'
                }`}
              >
                <span>🍲 Kuliner</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Kuliner' ? 'bg-orange-800 text-white' : 'bg-orange-200 text-orange-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Kuliner')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Fashion')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Fashion'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100'
                }`}
              >
                <span>👗 Fashion</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Fashion' ? 'bg-purple-800 text-white' : 'bg-purple-200 text-purple-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Fashion')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Kerajinan')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Kerajinan'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>🎨 Kerajinan</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Kerajinan' ? 'bg-amber-800 text-white' : 'bg-amber-200 text-amber-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Kerajinan')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Pertanian')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Pertanian'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <span>🌾 Pertanian</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Pertanian' ? 'bg-emerald-800 text-white' : 'bg-emerald-200 text-emerald-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Pertanian')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Jasa')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Jasa'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
                }`}
              >
                <span>🔧 Jasa</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Jasa' ? 'bg-blue-800 text-white' : 'bg-blue-200 text-blue-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Jasa')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Perdagangan')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Perdagangan'
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                    : 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                }`}
              >
                <span>🏬 Perdagangan</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Perdagangan' ? 'bg-teal-800 text-white' : 'bg-teal-200 text-teal-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Perdagangan')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Otomotif')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Otomotif'
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                    : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                }`}
              >
                <span>🏍️ Otomotif</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Otomotif' ? 'bg-rose-800 text-white' : 'bg-rose-200 text-rose-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Otomotif')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Teknologi')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedCategory === 'Teknologi'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                <span>💻 Digital</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedCategory === 'Teknologi' ? 'bg-indigo-800 text-white' : 'bg-indigo-200 text-indigo-900'
                }`}>
                  {umkmList.filter(i => checkCategoryMatch(i.jenisUsaha, 'Teknologi')).length}
                </span>
              </button>

              <button
                onClick={() => handleSelectCategory('Semua')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0 ${
                  selectedCategory === 'Semua'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Semua Kategori ({umkmList.length})
              </button>
            </div>

            {/* Quick Status Filter Tabs Header */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex-shrink-0 mr-1">
                Filter Cepat Status:
              </span>
              <button
                onClick={() => handleSelectStatus('UMKM Binaan')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 flex-shrink-0 ${
                  selectedStatus === 'UMKM Binaan'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>UMKM Binaan</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  selectedStatus === 'UMKM Binaan' ? 'bg-amber-700 text-white' : 'bg-amber-200 text-amber-900'
                }`}>
                  {umkmList.filter(i => i.status === 'UMKM Binaan').length}
                </span>
              </button>

              <button
                onClick={() => handleSelectStatus('Semua')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0 ${
                  selectedStatus === 'Semua'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Semua Status ({umkmList.length})
              </button>

              <button
                onClick={() => handleSelectStatus('Aktif')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0 ${
                  selectedStatus === 'Aktif'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Aktif ({umkmList.filter(i => i.status === 'Aktif').length})
              </button>

              <button
                onClick={() => handleSelectStatus('Perlu Pendampingan')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex-shrink-0 ${
                  selectedStatus === 'Perlu Pendampingan'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Perlu Pendampingan ({umkmList.filter(i => i.status === 'Perlu Pendampingan').length})
              </button>
            </div>
            
            </>}

            {/* Search & Filter Bar Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
              
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                
                {/* Search Bar Input */}
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama UMKM, nama pemilik, NIK, produk, atau alamat..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Grid vs Table View Switcher & Actions */}
                <div className="flex items-center space-x-2">
                  <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex items-center">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                        viewMode === 'grid'
                          ? 'bg-white text-emerald-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Tampilan Kartu Grid"
                    >
                      <Grid className="w-4 h-4" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      onClick={() => setViewMode('table')}
                      className={`p-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                        viewMode === 'table'
                          ? 'bg-white text-emerald-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title="Tampilan Tabel Detail"
                    >
                      <List className="w-4 h-4" />
                      <span className="hidden sm:inline">Tabel</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Filters Dropdown Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                
                {/* Category Dropdown */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Kategori Usaha
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleSelectCategory(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white"
                  >
                    <option value="Semua">Semua Kategori</option>
                    <option value="Kuliner">Kuliner</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Kerajinan">Kerajinan</option>
                    <option value="Jasa">Jasa</option>
                    <option value="Perdagangan">Perdagangan</option>
                    <option value="Pertanian & Peternakan">Pertanian & Peternakan</option>
                    <option value="Teknologi & Digital">Teknologi & Digital</option>
                    <option value="Otomotif">Otomotif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Desa</label>
                  <select value={selectedDesa} onChange={(e) => setSelectedDesa(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white">
                    <option value="Semua">Semua Desa</option>
                    {desaOptions.map((desa) => <option key={desa} value={desa}>{desa}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">RW</label>
                  <select value={selectedRw} onChange={(e) => { setSelectedRw(e.target.value); setSelectedStatus('Semua'); setSelectedCategory('Semua'); }} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white">
                    <option value="Semua">Semua RW</option>
                    {rwOptions.map((rw) => <option key={rw} value={rw}>RW {rw}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">RT</label>
                  <select value={selectedRt} onChange={(e) => { setSelectedRt(e.target.value); setSelectedStatus('Semua'); setSelectedCategory('Semua'); }} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white">
                    <option value="Semua">Semua RT</option>
                    {rtOptions.map((rt) => <option key={rt} value={rt}>RT {rt}</option>)}
                  </select>
                </div>

                {/* Kecamatan Dropdown */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Wilayah Kecamatan
                  </label>
                  <select
                    value={selectedKecamatan}
                    onChange={(e) => setSelectedKecamatan(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white"
                  >
                    <option value="Semua">Semua Wilayah / Kecamatan</option>
                    {KECAMATAN_LIST.filter(k => k !== 'Lainnya (Ketik Manual)').map((kec) => (
                      <option key={kec} value={kec}>
                        {kec.includes('Waringinkurung') || kec.startsWith('Kec') || kec.includes('Cilegon') ? kec : `Kec. ${kec}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Dropdown */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Status Pembinaan
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => handleSelectStatus(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Aktif">Aktif</option>
                    <option value="UMKM Binaan">UMKM Binaan</option>
                    <option value="Perlu Pendampingan">Perlu Pendampingan</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Urutkan Berdasarkan
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:bg-white"
                  >
                    <option value="terbaru">Terbaru Didata</option>
                    <option value="nama">Nama (A - Z)</option>
                    <option value="omzet_tertinggi">Omzet Tertinggi</option>
                  </select>
                </div>

              </div>

            </div>

            {(selectedRw !== 'Semua' || selectedRt !== 'Semua') && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Hasil Pendataan Wilayah</p>
                  <p className="mt-1 text-base font-extrabold text-slate-900">{selectedDesa !== 'Semua' ? `Desa ${selectedDesa} · ` : ''}{selectedRw !== 'Semua' ? `RW ${selectedRw}` : 'Semua RW'} {selectedRt !== 'Semua' ? `· RT ${selectedRt}` : '· Semua RT'}</p>
                  <p className="mt-0.5 text-xs text-slate-600">Ditemukan {filteredUMKM.length} UMKM. Nama dan jenis usaha tampil di bawah.</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {wilayahJenisUsaha.map(([jenis, jumlah]) => <span key={jenis} className="rounded-full bg-white border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">{jenis}: {jumlah}</span>)}
                </div>
              </div>
            )}

            {/* Results Count & Active Filter Tags */}
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                Menampilkan <strong className="text-slate-900 font-bold">{filteredUMKM.length}</strong> dari total {umkmList.length} UMKM
              </span>

              {(selectedCategory !== 'Semua' || selectedKecamatan !== 'Semua' || selectedDesa !== 'Semua' || selectedRw !== 'Semua' || selectedRt !== 'Semua' || selectedStatus !== 'Semua' || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCategory('Semua');
                    setSelectedKecamatan('Semua');
                    setSelectedDesa('Semua');
                    setSelectedRw('Semua');
                    setSelectedRt('Semua');
                    setSelectedStatus('Semua');
                    setSearchQuery('');
                  }}
                  className="text-emerald-600 hover:text-emerald-700 font-semibold hover:underline"
                >
                  Reset Semua Filter
                </button>
              )}
            </div>

            {/* Render Data: Grid View or Table View */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredUMKM.length === 0 ? (
                  <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
                    <Building2 className="w-14 h-14 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-800">
                      {umkmList.length === 0 
                        ? 'Database UMKM Bersih / Kosong' 
                        : 'Tidak ada data UMKM yang cocok'}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6 leading-relaxed">
                      {umkmList.length === 0
                        ? 'Semua data produk sampel telah dihapus. Database siap diisi dengan data produk UMKM binaan dan pedagang Anda sendiri.'
                        : 'Coba ubah kata kunci pencarian atau bersihkan filter kategori, kecamatan, & status untuk menampilkan data lainnya.'}
                    </p>
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <button
                        onClick={() => {
                          setEditingItem(null);
                          setIsFormModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>+ Input Data UMKM Baru</span>
                      </button>
                      
                      {umkmList.length === 0 ? (
                        <button
                          onClick={handleResetData}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition border border-slate-200"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Muat Sampel Data Sukabares</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedCategory('Semua');
                            setSelectedKecamatan('Semua');
                            setSelectedStatus('Semua');
                            setSearchQuery('');
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition border border-slate-200"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Semua Filter</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  filteredUMKM.map((item) => (
                    <UMKMCard
                      key={item.id}
                      item={item}
                      adminUser={adminUser}
                      onViewDetail={(selected) => {
                        setViewingItem(selected);
                        setIsDetailModalOpen(true);
                      }}
                      onEdit={(selected) => {
                        setEditingItem(selected);
                        setIsFormModalOpen(true);
                      }}
                      onDelete={(selected) => setDeletingItem(selected)}
                    />
                  ))
                )}
              </div>
            ) : (
              <UMKMTable
                data={filteredUMKM}
                adminUser={adminUser}
                onViewDetail={(selected) => {
                  setViewingItem(selected);
                  setIsDetailModalOpen(true);
                }}
                onEdit={(selected) => {
                  setEditingItem(selected);
                  setIsFormModalOpen(true);
                }}
                onDelete={(selected) => setDeletingItem(selected)}
              />
            )}

          </div>
        )}

      </main>

      {isAdminPanelOpen && adminUser && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-emerald-400">
                  <Shield className="w-5 h-5" />
                  <span className="text-sm font-semibold uppercase tracking-[0.2em]">Panel Admin</span>
                </div>
                <h3 className="mt-1 text-xl font-bold">Kelola Pendataan UMKM Waringinkurung</h3>
              </div>
              <button
                onClick={() => setIsAdminPanelOpen(false)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Admin</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">{adminUser.namaLengkap}</p>
                  <p className="text-sm text-slate-600">{adminUser.role}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Total Data</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{umkmList.length}</p>
                  <p className="text-sm text-slate-600">UMKM terdaftar</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Status Fokus</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{umkmList.filter((item) => item.status === 'UMKM Binaan').length}</p>
                  <p className="text-sm text-slate-600">Binaan aktif</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <button
                  onClick={() => {
                    setIsAdminPanelOpen(false);
                    setEditingItem(null);
                    setIsFormModalOpen(true);
                  }}
                  className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left transition hover:bg-emerald-100"
                >
                  <div>
                    <p className="font-semibold text-slate-900">Tambah Data UMKM</p>
                    <p className="text-sm text-slate-600">Input usaha baru dari wilayah Waringinkurung</p>
                  </div>
                  <PlusCircle className="h-5 w-5 text-emerald-600" />
                </button>

                <button
                  onClick={() => {
                    setIsAdminPanelOpen(false);
                    setIsReportModalOpen(true);
                  }}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-slate-900">Unduh Laporan</p>
                    <p className="text-sm text-slate-600">Ekspor CSV dan ringkasan data</p>
                  </div>
                  <FileSpreadsheet className="h-5 w-5 text-slate-600" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2"><Users className="h-4 w-4 text-emerald-600" /><p className="text-sm font-semibold text-slate-900">Manajemen Akses</p></div>
                  <p className="mt-2 text-xs text-slate-600">Peran aktif: <strong>{adminUser.role}</strong>. Admin Kecamatan mengelola seluruh wilayah; Operator Desa dibatasi untuk data desanya.</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold"><span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">Administrator</span><span className="rounded-full bg-sky-50 px-2 py-1 text-sky-700">Admin Kecamatan</span><span className="rounded-full bg-amber-50 px-2 py-1 text-amber-700">Operator Desa</span></div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2"><Settings className="h-4 w-4 text-slate-600" /><p className="text-sm font-semibold text-slate-900">Riwayat Perubahan</p></div>
                  <div className="mt-2 max-h-28 space-y-2 overflow-y-auto text-xs">
                    {auditLogs.length ? auditLogs.slice(0, 5).map((log) => <div key={log.id} className="rounded-lg bg-white px-2 py-1.5"><strong>{log.action}</strong> · {log.target}<span className="block text-[10px] text-slate-500">{log.actor} — {new Date(log.timestamp).toLocaleString('id-ID')}</span></div>) : <p className="text-slate-500">Belum ada aktivitas yang tercatat.</p>}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Aksi Administratif</p>
                    <p className="text-sm text-slate-600">Reset sampel, kosongkan data, atau keluar dari sesi admin.</p>
                  </div>
                  <button
                    onClick={handleAdminLogout}
                    className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar Admin
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setIsAdminPanelOpen(false);
                      handleResetData();
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Reset Sampel
                  </button>
                  <button
                    onClick={() => {
                      setIsAdminPanelOpen(false);
                      handleClearAllData();
                    }}
                    className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    Kosongkan Semua Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <div className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-white">UMKM</span>
              <span>— Portal Sistem Informasi Pendataan UMKM Resmi</span>
            </div>
            <span className="hidden sm:inline text-slate-700">•</span>
            <div className="text-slate-400">
              Desa Sukabares, Kec. Waringinkurung, Kab. Serang • KKM 60 UNIBA 2026
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS */}

      {/* 1. Input / Edit Form Modal */}
      <UMKMFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveUMKM}
        initialData={editingItem}
        defaultStatus={selectedStatus !== 'Semua' ? selectedStatus : 'Aktif'}
      />

      {/* 2. Detail Viewer Modal */}
      <UMKMDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setViewingItem(null);
        }}
        item={viewingItem}
        adminUser={adminUser}
        onUpdatePhoto={handleUpdatePhoto}
        onEdit={(item) => {
          setIsDetailModalOpen(false);
          setEditingItem(item);
          setIsFormModalOpen(true);
        }}
        onDelete={(item) => {
          setIsDetailModalOpen(false);
          setDeletingItem(item);
        }}
      />

      {/* 4. Interactive Map Sebaran Modal */}
      <UMKMMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        data={umkmList}
        adminUser={adminUser}
        onCorrectLocation={(item) => {
          setIsMapModalOpen(false);
          setEditingItem(item);
          setIsFormModalOpen(true);
          addAuditLog('Koreksi lokasi', item.namaUMKM, 'Admin membuka koreksi titik koordinat');
          showToast(`Koreksi koordinat untuk ${item.namaUMKM}, lalu simpan perubahan.`, 'info');
        }}
        onSelectUMKM={(item) => {
          setIsMapModalOpen(false);
          setViewingItem(item);
          setIsDetailModalOpen(true);
        }}
      />

      {/* 5. Report & CSV Export Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        data={umkmList}
      />

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* 6. Delete Single Item Confirmation Dialog */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="p-2 bg-red-100 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Konfirmasi Hapus Data
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus data UMKM <strong className="text-slate-900 font-bold">"{deletingItem.namaUMKM}"</strong> (Pemilik: {deletingItem.namaPemilik})? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-md transition cursor-pointer"
              >
                Ya, Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Clear All Data Confirmation Dialog */}
      {isConfirmClearAllOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-2.5 bg-rose-100 rounded-xl">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight">
                  Hapus Semua Data UMKM?
                </h3>
                <p className="text-[11px] text-slate-500">
                  Total {umkmList.length} data UMKM terdaftar
                </p>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 space-y-2">
              <p className="text-xs text-rose-900 leading-relaxed font-medium">
                Tindakan ini akan mengosongkan seluruh data UMKM saat ini dari Cloud Firestore dan memori aplikasi.
              </p>
              <p className="text-[11px] text-rose-700 leading-relaxed">
                Anda dapat memulai input data produk UMKM baru dari awal dengan tombol <span className="font-bold text-emerald-700">+ Input UMKM</span>.
              </p>
            </div>

            <p className="text-xs text-slate-500 italic">
              *Catatan: Anda tetap dapat memuat ulang sampel data kapan saja melalui tombol "Reset Sampel".
            </p>

            <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isActionLoading}
                onClick={() => setIsConfirmClearAllOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isActionLoading}
                onClick={handleExecuteClearAll}
                className="px-4 py-2.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isActionLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Ya, Kosongkan Semua Data</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Reset Sample Data Confirmation Dialog */}
      {isConfirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-emerald-600">
              <div className="p-2.5 bg-emerald-100 rounded-xl">
                <RefreshCw className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight">
                  Muat Ulang Sampel Data?
                </h3>
                <p className="text-[11px] text-slate-500">
                  Desa Sukabares • KKM 60 UNIBA 2026
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda ingin memuat ulang sampel data UMKM Desa Sukabares ke Cloud Firestore & memori aplikasi?
            </p>

            <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isActionLoading}
                onClick={() => setIsConfirmResetOpen(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isActionLoading}
                onClick={handleExecuteResetData}
                className="px-4 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isActionLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Memuat...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Ya, Muat Ulang Sampel</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
