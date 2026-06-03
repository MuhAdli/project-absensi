import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, CheckCircle, Clock, AlertCircle, History, LogOut, BookOpen, AlertTriangle, X } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -24, transition: { duration: 0.3 } }
};

const SkeletonItem = () => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 bg-slate-100 rounded-xl shrink-0"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-slate-100 rounded w-1/2"></div>
        <div className="h-3 bg-slate-100 rounded w-1/3"></div>
      </div>
      <div className="h-9 bg-slate-100 rounded-xl w-24"></div>
    </div>
  </div>
);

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
          <p className={`text-sm font-semibold ${toast.type==='success'?'text-emerald-700':toast.type==='error'?'text-red-700':'text-blue-700'}`}>{toast.title}</p>
          {toast.sub && <p className={`text-xs mt-0.5 ${toast.type==='success'?'text-emerald-600':toast.type==='error'?'text-red-600':'text-blue-600'}`}>{toast.sub}</p>}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

const KelasDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [konfirmasiModal, setKonfirmasiModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const handleKonfirmasi = async (konfirmasi) => {
    setSubmitting(true);
    try {
      await api.post('/kelas-konfirmasi', { kode_kelas: user.username, konfirmasi });
      setKonfirmasiModal(false);
      fetchStatus();
      showToast(
        konfirmasi === 'Hadir' ? 'Kehadiran dikonfirmasi!' : 'Ketidakhadiran dicatat',
        status?.data?.nama_guru || '',
        konfirmasi === 'Hadir' ? 'success' : 'error'
      );
    } catch (err) {
      showToast('Gagal konfirmasi', err.response?.data?.message || '', 'error');
    }
    setSubmitting(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statusConfig = {
    'Hadir':      { bg:'bg-emerald-50', border:'border-emerald-200', icon:CheckCircle, color:'text-emerald-600', bgIcon:'bg-emerald-100', label:'Hadir',       emoji:'✅' },
    'Menunggu':   { bg:'bg-amber-50',   border:'border-amber-200',   icon:Clock,       color:'text-amber-600',  bgIcon:'bg-amber-100',   label:'Menunggu',    emoji:'⏳' },
    'Tidak Hadir':{ bg:'bg-red-50',     border:'border-red-200',     icon:AlertCircle, color:'text-red-600',    bgIcon:'bg-red-100',     label:'Tidak Hadir', emoji:'❌' },
  };

  const cfg = status ? statusConfig[status.status] : null;

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h1 className="font-bold text-slate-900">ASIKU</h1>
                <p className="text-xs text-slate-500">Portal Kelas</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/riwayat"
                className="flex items-center gap-1.5 px-3 py-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors text-sm font-medium">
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
        {/* Welcome */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center text-2xl font-bold">
                🏫
              </div>
              <div>
                <h2 className="text-xl font-bold">{user?.nama_lengkap}</h2>
                <p className="text-indigo-100 text-sm">{user?.username}</p>
              </div>
            </div>
            <button onClick={fetchStatus}
              className="p-2.5 bg-white/20 hover:bg-white/30 rounded-xl transition-colors" title="Refresh">
              <RefreshCw className={`w-5 h-5 ${loading?'animate-spin':''}`}/>
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Card */}
          <div className="lg:col-span-2">
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full">
              <h3 className="font-bold text-slate-900 text-lg mb-5">Status Absensi Saat Ini</h3>

              {loading ? (
                <SkeletonItem/>
              ) : !status || status.status === 'Belum Ada' ? (
                <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                  className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="font-semibold text-slate-700 text-lg mb-2">Belum ada absensi aktif</p>
                  <p className="text-slate-400 text-sm max-w-xs">
                    Guru belum melakukan verifikasi. Pastikan kode sudah digenerate di layar kelas.
                  </p>
                  <button onClick={fetchStatus}
                    className="mt-5 flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-colors">
                    <RefreshCw className="w-4 h-4"/> Cek Ulang
                  </button>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div key={status.status} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-10}}
                    className={`${cfg?.bg} border-2 ${cfg?.border} rounded-2xl p-6`}>
                    <div className="flex items-center gap-5">
                      <div className={`${cfg?.bgIcon} w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0`}>
                        {cfg?.emoji}
                      </div>
                      <div className="flex-1">
                        <p className={`text-2xl font-bold ${cfg?.color}`}>{status.status}</p>
                        {status.data && (
                          <>
                            <p className="text-slate-700 font-semibold mt-1">{status.data.nama_guru}</p>
                            <p className="text-slate-500 text-sm">Jam masuk: {status.data.jam_masuk} · {status.data.tanggal}</p>
                          </>
                        )}
                      </div>
                    </div>

                    {status.status === 'Menunggu' && (
                      <motion.button initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
                        whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                        onClick={()=>setKonfirmasiModal(true)}
                        className="mt-5 w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5"/> Konfirmasi Kehadiran Guru
                      </motion.button>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.div>
          </div>

          {/* Info Panel */}
          <div className="space-y-5">
            {/* Generate code info */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h4 className="font-bold text-slate-900 mb-4">Generate Kode</h4>
              <p className="text-slate-500 text-sm mb-4">Buat kode unik untuk guru melakukan verifikasi kehadiran.</p>
              <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                onClick={async()=>{
                  try {
                    const res = await api.post('/generate-code', {username: user.username});
                    showToast('Kode berhasil dibuat!', `Kode: ${res.data.unique_code} · berlaku 10 menit`, 'success');
                    fetchStatus();
                  } catch {
                    showToast('Gagal generate kode', '', 'error');
                  }
                }}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2">
                🔑 Generate Kode Baru
              </motion.button>
            </motion.div>

            {/* Cara penggunaan */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h4 className="font-bold text-slate-900 mb-4">Cara Penggunaan</h4>
              <div className="space-y-3">
                {['Generate kode absensi','Tampilkan kode di layar kelas','Guru memasukkan kode verifikasi','Konfirmasi kehadiran guru'].map((item,i)=>(
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-indigo-600">{i+1}</span>
                    </div>
                    <p className="text-sm text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Modal Konfirmasi Kehadiran */}
      <AnimatePresence>
        {konfirmasiModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{background:'rgba(0,0,0,0.5)',backdropFilter:'blur(6px)'}}>
            <motion.div initial={{scale:0.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.95,opacity:0}}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-600">
                <h3 className="font-bold text-white text-lg">Konfirmasi Kehadiran</h3>
                <button onClick={()=>setKonfirmasiModal(false)} className="text-white/70 hover:text-white transition-colors">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              <div className="p-6">
                {status?.data && (
                  <div className="bg-slate-50 rounded-xl p-4 mb-5">
                    <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Guru yang hadir</p>
                    <p className="font-bold text-slate-900">{status.data.nama_guru}</p>
                    <p className="text-slate-500 text-sm">Jam: {status.data.jam_masuk}</p>
                  </div>
                )}
                <p className="text-slate-600 text-sm text-center mb-5">Apakah guru ini hadir di kelas?</p>
                <div className="grid grid-cols-2 gap-3">
                  <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                    onClick={()=>handleKonfirmasi('Tidak Hadir')} disabled={submitting}
                    className="py-3 rounded-xl border-2 border-red-200 text-red-600 font-semibold text-sm hover:bg-red-50 transition-colors disabled:opacity-50">
                    ❌ Tidak Hadir
                  </motion.button>
                  <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                    onClick={()=>handleKonfirmasi('Hadir')} disabled={submitting}
                    className="py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 disabled:opacity-50 flex items-center justify-center gap-2">
                    {submitting
                      ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      : '✅ Hadir'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

export default KelasDashboard;