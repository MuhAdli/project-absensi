import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, BookOpen, LogOut, Plus, Pencil, Trash2, X, AlertTriangle } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -24, transition: { duration: 0.3 } }
};

// ─── Skeleton ────────────────────────────────────────────────────
const SkeletonRow = () => (
  <tr className="animate-pulse">
    {[140, 180, 80, 80].map((w, i) => (
      <td key={i} className="px-6 py-4">
        <div className="h-4 bg-slate-100 rounded-lg" style={{width: w}}></div>
      </td>
    ))}
  </tr>
);

const SkeletonStat = () => (
  <div className="rounded-2xl p-6 animate-pulse bg-slate-100 h-28"></div>
);

// ─── Toast ───────────────────────────────────────────────────────
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div initial={{opacity:0,y:20,scale:0.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:20,scale:0.95}}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border"
        style={{
          background: toast.type==='success' ? '#f0fdf4' : toast.type==='error' ? '#fef2f2' : '#eff6ff',
          borderColor: toast.type==='success' ? '#bbf7d0' : toast.type==='error' ? '#fecaca' : '#bfdbfe',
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

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({username:'',password:'',nama_lengkap:'',role:'guru'});
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const showToast = (title, sub='', type='success') => {
    setToast({title, sub, type});
    setTimeout(()=>setToast(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, uRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
      ]);
      setStats(sRes.data);
      setUsers(Array.isArray(uRes.data) ? uRes.data : []);
    } catch { showToast('Gagal memuat data', 'Periksa koneksi server', 'error'); }
    setLoading(false);
  }, []);

  useEffect(()=>{fetchAll();},[fetchAll]);

  const openTambah = () => { setForm({username:'',password:'',nama_lengkap:'',role:'guru'}); setFormError(''); setModal('tambah'); };
  const openEdit = u => { setForm({username:u.username,password:'',nama_lengkap:u.nama_lengkap,role:u.role}); setFormError(''); setModal(u); };

  const handleSubmit = async e => {
    e.preventDefault(); setFormLoading(true); setFormError('');
    try {
      if (modal==='tambah') {
        await api.post('/admin/users', form);
        showToast('User berhasil ditambahkan!', `${form.nama_lengkap} (${form.role})`, 'success');
      } else {
        const payload = {username:form.username, nama_lengkap:form.nama_lengkap, role:form.role};
        if (form.password) payload.password = form.password;
        await api.put(`/admin/users/${modal.id}`, payload);
        showToast('User berhasil diperbarui!', form.nama_lengkap, 'success');
      }
      setModal(null); fetchAll();
    } catch(e) { setFormError(e.response?.data?.message||'Terjadi kesalahan.'); }
    setFormLoading(false);
  };

  const handleDelete = async () => {
    const nama = deleteTarget.nama_lengkap;
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`);
      setDeleteTarget(null); fetchAll();
      showToast('User berhasil dihapus', nama, 'success');
    } catch { showToast('Gagal menghapus user', '', 'error'); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const filtered = users.filter(u => {
    const rm = filter==='semua' || u.role===filter;
    const sm = !search || u.nama_lengkap.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase());
    return rm && sm;
  });

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h1 className="font-bold text-slate-900">ASIKU</h1>
                <p className="text-xs text-slate-500">Panel Admin</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-xl">
                <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                  {user?.nama_lengkap?.[0]}
                </div>
                <span className="text-sm text-slate-700 font-medium">{user?.nama_lengkap}</span>
              </div>
              <button onClick={()=>setLogoutConfirm(true)}
                className="p-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors" title="Keluar">
                <LogOut className="w-5 h-5"/>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Manajemen Pengguna</h2>
            <p className="text-slate-500 text-sm mt-1">Kelola akun guru dan kelas</p>
          </div>
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={openTambah}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-purple-500/25">
            <Plus className="w-5 h-5"/> Tambah User
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {loading ? (
            [0,1,2].map(i=><SkeletonStat key={i}/>)
          ) : (
            [
              {label:'Total Pengguna', value:stats?.total_users, from:'from-blue-500',    to:'to-indigo-600',  emoji:'👥'},
              {label:'Total Guru',     value:stats?.total_guru,  from:'from-emerald-500', to:'to-teal-600',    emoji:'👨‍🏫'},
              {label:'Total Kelas',    value:stats?.total_kelas, from:'from-purple-500',  to:'to-pink-600',    emoji:'🏫'},
            ].map((s,i)=>(
              <motion.div key={s.label} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}
                className={`bg-gradient-to-r ${s.from} ${s.to} rounded-2xl p-6 text-white shadow-lg`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm font-medium mb-1">{s.label}</p>
                    <p className="text-4xl font-bold">{s.value??'—'}</p>
                  </div>
                  <span className="text-4xl opacity-80">{s.emoji}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5 border-b border-slate-100">
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="🔍  Cari nama atau username..."
              className="w-full sm:w-72 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-colors"/>
            <div className="flex gap-2">
              {['semua','guru','kelas'].map(f=>(
                <button key={f} onClick={()=>setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${filter===f?'bg-indigo-600 text-white shadow':'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table body */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Nama Lengkap','Username','Role','Aksi'].map(h=>(
                    <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  [0,1,2,3].map(i=><SkeletonRow key={i}/>)
                ) : filtered.length===0 ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center">
                      <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}}>
                        <div className="text-6xl mb-4">
                          {search ? '🔍' : filter==='guru' ? '👨‍🏫' : filter==='kelas' ? '🏫' : '👥'}
                        </div>
                        <p className="font-semibold text-slate-700 text-lg mb-1">
                          {search ? `Tidak ada hasil untuk "${search}"` : `Belum ada akun ${filter==='semua'?'pengguna':filter}`}
                        </p>
                        <p className="text-slate-400 text-sm mb-5">
                          {search ? 'Coba kata kunci lain' : 'Klik tombol Tambah User untuk membuat akun baru'}
                        </p>
                        {!search && (
                          <button onClick={openTambah}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm shadow hover:bg-indigo-700 transition-colors">
                            <Plus className="w-4 h-4"/> Tambah Sekarang
                          </button>
                        )}
                      </motion.div>
                    </td>
                  </tr>
                ) : (
                  filtered.map(u=>(
                    <motion.tr key={u.id} initial={{opacity:0}} animate={{opacity:1}} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold ${u.role==='guru'?'bg-gradient-to-br from-blue-500 to-indigo-600':'bg-gradient-to-br from-purple-500 to-pink-600'}`}>
                            {u.nama_lengkap[0]}
                          </div>
                          <span className="font-semibold text-slate-900 text-sm">{u.nama_lengkap}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm font-mono">{u.username}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${u.role==='guru'?'bg-blue-50 text-blue-700':'bg-purple-50 text-purple-700'}`}>
                          {u.role==='guru'?'👨‍🏫 Guru':'🏫 Kelas'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}} onClick={()=>openEdit(u)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Edit">
                            <Pencil className="w-4 h-4"/>
                          </motion.button>
                          <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}} onClick={()=>setDeleteTarget(u)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Hapus">
                            <Trash2 className="w-4 h-4"/>
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length > 0 && (
            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-400">{filtered.length} pengguna ditampilkan</p>
              <p className="text-xs text-slate-400">{users.length} total</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal Tambah/Edit */}
      <AnimatePresence>
        {modal!==null && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{background:'rgba(0,0,0,0.5)',backdropFilter:'blur(6px)'}}>
            <motion.div initial={{scale:0.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.95,opacity:0}}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600">
                <div>
                  <h3 className="font-bold text-white text-lg">{modal==='tambah'?'Tambah Pengguna':'Edit Pengguna'}</h3>
                  <p className="text-purple-100 text-xs">{modal==='tambah'?'Buat akun baru':'Perbarui informasi akun'}</p>
                </div>
                <button onClick={()=>setModal(null)} className="text-white/70 hover:text-white transition-colors">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-sm flex items-center gap-2">
                    <span>⚠️</span>{formError}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tipe Akun</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['guru','kelas'].map(r=>(
                      <button key={r} type="button" onClick={()=>setForm({...form,role:r})}
                        className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${form.role===r?'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25':'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                        {r==='guru'?'👨‍🏫 Guru':'🏫 Kelas'}
                      </button>
                    ))}
                  </div>
                </div>
                {[
                  {label:'Nama Lengkap', key:'nama_lengkap', placeholder:'Budi Santoso, S.Pd', type:'text', required:true},
                  {label:'Username',     key:'username',     placeholder:'NIP atau nama kelas', type:'text', required:true, mono:true},
                  {label:`Password${modal!=='tambah'?' (kosongkan jika tidak diubah)':''}`, key:'password', placeholder:'••••••••', type:'password', required:modal==='tambah'},
                ].map(f=>(
                  <div key={f.key}>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">{f.label}</label>
                    <input type={f.type} value={form[f.key]} onChange={e=>setForm({...form,[f.key]:e.target.value})}
                      required={f.required} placeholder={f.placeholder}
                      className={`w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm ${f.mono?'font-mono':''}`}/>
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={()=>setModal(null)}
                    className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors">
                    Batal
                  </button>
                  <button type="submit" disabled={formLoading}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25">
                    {formLoading
                      ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      : modal==='tambah'?'✚ Tambah':'💾 Simpan'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Hapus */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{background:'rgba(0,0,0,0.5)',backdropFilter:'blur(6px)'}}>
            <motion.div initial={{scale:0.95}} animate={{scale:1}} exit={{scale:0.95}}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-500"/>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Hapus Pengguna?</h3>
              <p className="text-slate-500 text-sm mb-1">Akun <strong className="text-slate-800">{deleteTarget.nama_lengkap}</strong> akan dihapus.</p>
              <p className="text-red-500 text-xs mb-6">⚠ Tindakan ini tidak bisa dibatalkan</p>
              <div className="flex gap-3">
                <button onClick={()=>setDeleteTarget(null)}
                  className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50">Batal</button>
                <button onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors">Hapus</button>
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
              <p className="text-slate-500 text-sm mb-6">Anda akan keluar dari sesi admin ini.</p>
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

export default AdminDashboard;