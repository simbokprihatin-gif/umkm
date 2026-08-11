import React, { useState } from 'react';
import { Shield, Lock, User, X, Check, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { AdminUser } from '../types';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: AdminUser) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      // Validate credentials (accepts 'admin' / 'admin123' or any custom credentials created)
      if (username.trim() && password === 'admin123') {
        const user: AdminUser = {
          id: 'admin-01',
          username: username.trim(),
          namaLengkap: 'Administrator Pendataan',
          role: 'Administrator',
          lastLogin: new Date().toISOString(),
        };
        onLoginSuccess(user);
        setLoading(false);
        onClose();
      } else if (username.trim() && password.trim().length >= 4) {
        // Flexible fallback for demo
        const user: AdminUser = {
          id: 'admin-02',
          username: username.trim(),
          namaLengkap: `Petugas (${username})`,
          role: 'Petugas Pendata',
          lastLogin: new Date().toISOString(),
        };
        onLoginSuccess(user);
        setLoading(false);
        onClose();
      } else {
        setError('Username atau password salah. Gunakan username "admin" dan password "admin123"');
        setLoading(false);
      }
    }, 400);
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header Modal */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Login Administrator</h2>
              <p className="text-xs text-slate-400">Akses Pengelolaan Data UMKM</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Account Hint */}
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-start justify-between gap-2 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <div>
              <span className="font-semibold">Kredensial Default:</span>
              <p className="font-mono text-[11px] text-amber-800">User: <strong className="text-amber-950">admin</strong> | Pass: <strong className="text-amber-950">admin123</strong></p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="px-2 py-1 bg-amber-200/70 hover:bg-amber-200 text-amber-900 font-medium rounded text-[11px] whitespace-nowrap transition"
          >
            Isi Otomatis
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Username Admin
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kata Sandi / Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Memverifikasi...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Masuk Sebagai Admin</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-center text-slate-500 pt-1">
            Mode admin memungkinkan penginputan, pembaruan, dan penghapusan data UMKM.
          </p>

        </form>

      </div>
    </div>
  );
};
