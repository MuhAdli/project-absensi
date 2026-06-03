import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Calendar, CheckCircle, XCircle, AlertCircle, ArrowLeft, LogOut, BookOpen, AlertTriangle } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -24, transition: { duration: 0.3 } }
};

const SkeletonRiwayat = () => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
    <div className="flex items-start justify-between">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-slate-100 rounded-xl shrink-0"></div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-100 rounded w-32"></div>
          <div className="h-3 bg-slate-100 rounded w-20"></div>
        </div>
      </div>
      <div className="h-3 bg-slate-100 rounded w-24"></div>
    </div>
  </div>
);

const Riwayat = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('semua');
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/history', { params: { username: user.username, role: user.role } });
      setHistory(res.data.data || []);
    } catch { /* silent */ }
    setLoading(false);
  }, [user.username, user.role]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const filtered = filter === 'semua' ? history : history.filter(i => i.status === filter);

  const statusConfig = {
    'Hadir':      { bg:'bg-emerald-50', text:'text-emerald-700', border:'border-emerald-200', icon:CheckCircle, bgIcon:'bg-emerald-100' },
    'Tidak Hadir':{ bg:'bg-red-50',     text:'text-red-700',     border:'border-red-200',     icon:XCircle,     bgIcon:'bg-red-100' },
    'Menunggu':   { bg:'bg-amber-50',   text:'text-amber-700',   border:'border-amber-200',   icon:AlertCircle, bgIcon:'bg-amber-100' },
  };

  const formatDate = d => new Date(d).toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  const stats = {
    total:      history.length,
    hadir:      history.filter(h=>h.status==='Hadir').length,
    tidakHadir: history.filter(h=>h.status==='Tidak Hadir').length,
    menunggu:   history.filter(h=>h.status==='Menunggu').length,
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <button onClick={()=>navigate(-1)} className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
                <ArrowLeft className="w-5 h-5"/>
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h1 className="font-bold text-slate-900">Riwayat Absensi</h1>
                <p className="text-xs text-slate-500">{user?.nama_lengkap}</p>
              </div>
            </div>
            <button onClick={()=>setLogoutConfirm(true)}
              className="p-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
              <LogOut className="w-5 h-5"/>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-5">
            {/* User Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-bold">
                  {user?.nama_lengkap?.[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{user?.nama_lengkap}</p>
                  <p className="text-xs text-slate-500">{user?.role==='guru'?'👨‍🏫 Guru':'🏫 Kelas'}</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h4 className="font-bold text-slate-900 mb-4">Statistik</h4>
              {loading ? (
                <div className="space-y-2 animate-pulse">
                  {[0,1,2,3].map(i=><div key={i} className="h-10 bg-slate-100 rounded-xl"></div>)}
                </div>
              ) : (
                <div className="space-y-2">
                  {[
                    {label:'Total',       value:stats.total,      bg:'bg-slate-50',    text:'text-slate-700'},
                    {label:'Hadir',       value:stats.hadir,      bg:'bg-emerald-50',  text:'text-emerald-700'},
                    {label:'Tidak Hadir', value:stats.tidakHadir, bg:'bg-red-50',      text:'text-red-700'},
                    {label:'Menunggu',    value:stats.menunggu,   bg:'bg-amber-50',    text:'text-amber-700'},
                  ].map(s=>(
                    <div key={s.label} className={`flex items-center justify-between p-3 ${s.bg} rounded-xl`}>
                      <span className={`text-sm font-medium ${s.text}`}>{s.label}</span>
                      <span className={`font-bold ${s.text}`}>{s.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main */}
          <div className="lg:col-span-3 space-y-5">
            {/* Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['semua','Hadir','Tidak Hadir','Menunggu'].map(f=>(
                <button key={f} onClick={()=>setFilter(f)}
                  className={`px-4 py-2 rounded-full font-medium whitespace-nowrap text-sm transition-all ${filter===f?'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25':'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}>
                  {f.charAt(0).toUpperCase()+f.slice(1)}
                </button>
              ))}
            </div>

            {/* List */}
            {loading ? (
              <div className="space-y-3">
                {[0,1,2,3].map(i=><SkeletonRiwayat key={i}/>)}
              </div>
            ) : filtered.length===0 ? (
              <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-16 text-center">
                <div className="text-6xl mb-4">
                  {filter==='semua'?'📭':filter==='Hadir'?'✅':filter==='Tidak Hadir'?'❌':'⏳'}
                </div>
                <p className="font-semibold text-slate-700 text-lg mb-2">
                  {filter==='semua'?'Belum ada riwayat absensi':`Tidak ada data "${filter}"`}
                </p>
                <p className="text-slate-400 text-sm">
                  {filter==='semua'?'Riwayat absensi akan muncul di sini':'Coba pilih filter lain'}
                </p>
                {filter!=='semua' && (
                  <button onClick={()=>setFilter('semua')}
                    className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors">
                    Lihat Semua
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item,i)=>{
                  const cfg = statusConfig[item.status] || statusConfig['Menunggu'];
                  const Icon = cfg.icon;
                  return (
                    <motion.div key={item.id||i}
                      initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}
                      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`${cfg.bgIcon} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}>
                            <Icon className={`w-6 h-6 ${cfg.text}`}/>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-slate-900">{item.nama_guru}</h3>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                                {item.status}
                              </span>
                            </div>
                            <p className="text-slate-500 text-sm">{item.kode_kelas}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-4">
                          <div className="flex items-center gap-1 text-sm text-slate-500 justify-end">
                            <Clock className="w-3.5 h-3.5"/>
                            {item.jam_masuk}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-400 mt-1 justify-end">
                            <Calendar className="w-3 h-3"/>
                            <span>{formatDate(item.tanggal)}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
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
    </motion.div>
  );
};

export default Riwayat;