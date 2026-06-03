import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { User, QrCode, CheckCircle, AlertCircle, Clock, History, LogOut, BookOpen, AlertTriangle } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -24, transition: { duration: 0.3 } }
};

// ─── Skeleton ─────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="animate-pulse space-y-3">
    <div className="h-4 bg-slate-100 rounded-lg w-1/3"></div>
    <div className="h-10 bg-slate-100 rounded-xl"></div>
    <div className="h-4 bg-slate-100 rounded-lg w-1/2"></div>
    <div className="h-10 bg-slate-100 rounded-xl"></div>
    <div className="h-12 bg-slate-100 rounded-xl mt-2"></div>
  </div>
);

// ─── Toast ────────────────────────────────────────────────────────
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div initial={{opacity:0,y:20,scale:0.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:20,scale:0.95}}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border"
        style={{
          background: toast.type==='success'?'#f0fdf4':toast.type==='error'?'#fef2f2':'#eff6ff',
          borderColor: toast.type==='success'?'#bbf7d0':toast.type==='error'?'#fecaca':'#bfdbfe',
        }}>
        <span className="text-xl">{toast.type==='success'?'✅':toast.type==='error'?'❌':'ℹ️'}</span>
        <div>
          <p className={`text-sm font-semibold ${toast.type==='success'?'text-emerald-700':toast.type==='error'?'text-red-700':'text-blue-700'}`}>
            {toast.title}
          </p>
          {toast.sub && <p className={`text-xs mt-0.5 ${toast.type==='success'?'text-emerald-600':toast.type==='error'?'text-red-600':'text-blue-600'}`}>{toast.sub}</p>}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

const GuruDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [kodeKelas, setKodeKelas] = useState('');
  const [uniqueCode, setUniqueCode] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (title, sub='', type='success') => {
    setToast({title, sub, type});
    setTimeout(()=>setToast(null), 3500);
  };

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/get-status', { params: { username: user.username } });
      setStatus(res.data);
    } catch { /* silent */ }
    setLoading(false);
  }, [user.username]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const handleVerifikasi = async (e) => {
    e.preventDefault();
    setSubmitting(true); setMessage(null);
    try {
      const res = await api.post('/guru-verifikasi', {
        nip_guru: user.username,
        nama_guru: user.nama_lengkap,
        kode_kelas: kodeKelas,
        unique_code: uniqueCode,
      });
      setMessage({ type: 'success', text: res.data.message });
      setKodeKelas(''); setUniqueCode('');
      fetchStatus();
      showToast('Verifikasi berhasil!', `Menunggu konfirmasi dari ${kodeKelas}`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Verifikasi gagal';
      setMessage({ type: 'error', text: msg });
      showToast('Verifikasi gagal', msg, 'error');
    }
    setSubmitting(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statusConfig = {
    'Hadir':      { bg:'bg-emerald-50', border:'border-emerald-200', icon:CheckCircle, color:'text-emerald-600', bgIcon:'bg-emerald-100', emoji:'✅' },
    'Menunggu':   { bg:'bg-amber-50',   border:'border-amber-200',   icon:Clock,        color:'text-amber-600',   bgIcon:'bg-amber-100',   emoji:'⏳' },
    'Tidak Hadir':{ bg:'bg-red-50',     border:'border-red-200',     icon:AlertCircle,  color:'text-red-600',     bgIcon:'bg-red-100',     emoji:'❌' },
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h1 className="font-bold text-slate-900">ASIKU</h1>
                <p className="text-xs text-slate-500">Absensi Guruku</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/riwayat"
                className="flex items-center gap-1.5 px-3 py-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-sm font-medium">
                <History className="w-4 h-4"/> Riwayat
              </Link>
              <button onClick={()=>setLogoutConfirm(true)}
                className="p-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                <LogOut className="w-5 h-5"/>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kiri */}
          <div className="lg:col-span-2 space-y-6">
            {/* Welcome */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-2xl font-bold">
                    {user?.nama_lengkap?.[0]}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{user?.nama_lengkap}</h2>
                    <p className="text-blue-100 text-sm font-mono">{user?.username}</p>
                  </div>
                </div>
                <span className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  Akun Guru
                </span>
              </div>
            </motion.div>

            {/* Form Verifikasi */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-blue-600"/>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Verifikasi Kehadiran</h3>
                  <p className="text-slate-500 text-sm">Masukkan kode dari layar kelas</p>
                </div>
              </div>

              {loading ? <SkeletonCard/> : (
                <>
                  <AnimatePresence>
                    {message && (
                      <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}}
                        className={`p-4 rounded-xl mb-5 flex items-center gap-3 ${message.type==='success'?'bg-emerald-50 text-emerald-700 border border-emerald-200':'bg-red-50 text-red-700 border border-red-200'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${message.type==='success'?'bg-emerald-100':'bg-red-100'}`}>
                          {message.type==='success'?<CheckCircle className="w-5 h-5"/>:<AlertCircle className="w-5 h-5"/>}
                        </div>
                        <span className="text-sm font-medium">{message.text}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleVerifikasi} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Kode Kelas</label>
                      <input type="text" value={kodeKelas} onChange={e=>setKodeKelas(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-center font-bold text-lg uppercase tracking-widest"
                        placeholder="XII RPL 1" required/>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Kode Verifikasi</label>
                      <input type="text" value={uniqueCode} onChange={e=>setUniqueCode(e.target.value.toUpperCase())}
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-center font-bold text-2xl tracking-[0.4em]"
                        placeholder="A3B7C2" maxLength={6} required/>
                      <p className="text-xs text-slate-400 mt-1.5 text-center">{uniqueCode.length}/6 karakter</p>
                    </div>
                    <motion.button whileHover={{scale:1.01}} whileTap={{scale:0.99}} type="submit" disabled={submitting||uniqueCode.length<6}
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 disabled:opacity-50 transition-all">
                      {submitting
                        ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Memverifikasi...</span></>
                        : <><QrCode className="w-5 h-5"/><span>VERIFIKASI KEHADIRAN</span></>}
                    </motion.button>
                  </form>
                </>
              )}
            </motion.div>
          </div>

          {/* Kanan */}
          <div className="space-y-6">
            {/* Status */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
              {loading ? (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 animate-pulse space-y-3">
                  <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                  <div className="h-16 bg-slate-100 rounded-xl"></div>
                </div>
              ) : status && status.status !== 'Belum Ada' ? (() => {
                const cfg = statusConfig[status.status];
                if (!cfg) return null;
                const Icon = cfg.icon;
                return (
                  <div className={`${cfg.bg} border-2 ${cfg.border} rounded-2xl p-5`}>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-slate-900">Status Terkini</h4>
                      <button onClick={fetchStatus} className="p-1.5 bg-white rounded-lg hover:bg-slate-50 transition-colors text-xs text-slate-500">
                        🔄
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`${cfg.bgIcon} w-14 h-14 rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-7 h-7 ${cfg.color}`}/>
                      </div>
                      <div>
                        <p className={`font-bold text-xl ${cfg.color}`}>{status.status}</p>
                        {status.data && (
                          <p className="text-slate-500 text-sm mt-0.5">{status.data.jam_masuk}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 text-center">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="font-semibold text-slate-700 text-sm">Belum ada aktivitas</p>
                  <p className="text-slate-400 text-xs mt-1">Verifikasi kehadiran untuk memulai</p>
                </div>
              )}
            </motion.div>

            {/* Cara penggunaan */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h4 className="font-bold text-slate-900 mb-4">Cara Penggunaan</h4>
              <div className="space-y-3">
                {['Pergi ke kelas yang akan diabsen','Lihat kode di layar kelas','Masukkan kode kelas & kode verifikasi','Tunggu konfirmasi dari kelas'].map((item,i)=>(
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-blue-600">{i+1}</span>
                    </div>
                    <p className="text-sm text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Konfirmasi Logout */}
      <AnimatePresence>
        {logoutConfirm && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{background:'rgba(0,0,0,0.5)',backdropFilter:'blur(6px)'}}>
            <motion.div initial={{scale:0.95}} animate={{scale:1}} exit={{scale:0.95}}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-orange-500"/>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Keluar dari Akun?</h3>
              <p className="text-slate-500 text-sm mb-6">Anda akan keluar dari sesi ini.</p>
              <div className="flex gap-3">
                <button onClick={()=>setLogoutConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50">Batal</button>
                <button onClick={handleLogout}
                  className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white font-semibold text-sm hover:bg-orange-600 transition-colors">Ya, Keluar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast toast={toast}/>
    </motion.div>
  );
};

export default GuruDashboard;