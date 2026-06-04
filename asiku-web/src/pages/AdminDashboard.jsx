import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Users, Search } from 'lucide-react'
import Navbar from '../components/Navbar'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'

// ─── Skeleton ─────────────────────────────────────────────────────
const SkeletonRow = () => (
  <tr>
    {[160,180,80,80].map((w,i)=>(
      <td key={i} className="px-6 py-4">
        <div className="h-4 rounded-lg animate-pulse" style={{width:w,background:'var(--border)'}}/>
      </td>
    ))}
  </tr>
)

const SkeletonStat = () => (
  <div className="rounded-2xl h-28 animate-pulse" style={{background:'var(--surface)',border:'1px solid var(--border)'}}/>
)

// ─── User Form Modal ───────────────────────────────────────────────
function UserModal({ modal, form, setForm, formError, formLoading, onSubmit, onClose }) {
  const isEdit = modal !== 'tambah'
  return (
    <AnimatePresence>
      {modal !== null && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{background:'rgba(0,0,0,0.65)',backdropFilter:'blur(8px)'}}>
          <motion.div initial={{scale:0.92,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.92,opacity:0}}
            className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
            style={{background:'var(--surface)',border:'1px solid var(--border)'}}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4"
              style={{background:'linear-gradient(135deg,#4338ca,#7c3aed)',borderBottom:'1px solid rgba(255,255,255,0.1)'}}>
              <div>
                <h3 className="font-black text-white text-lg">{isEdit ? 'Edit Pengguna' : 'Tambah Pengguna'}</h3>
                <p className="text-indigo-200 text-xs">{isEdit ? 'Perbarui informasi akun' : 'Buat akun guru atau kelas baru'}</p>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all">
                <X className="w-4 h-4"/>
              </button>
            </div>

            <form onSubmit={onSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm"
                  style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.25)',color:'#f87171'}}>
                  ⚠️ {formError}
                </div>
              )}

              {/* Role toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{color:'var(--text-muted)'}}>Tipe Akun</label>
                <div className="grid grid-cols-2 gap-2">
                  {[['guru','👨‍🏫','Guru'],['kelas','🏫','Kelas']].map(([r,ic,lb])=>(
                    <button key={r} type="button" onClick={()=>setForm({...form,role:r})}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all"
                      style={form.role===r
                        ? {background:'linear-gradient(135deg,#4338ca,#7c3aed)',color:'#fff',border:'none',boxShadow:'0 4px 15px rgba(99,102,241,0.35)'}
                        : {background:'var(--surface2)',color:'var(--text-sub)',border:'1.5px solid var(--border)'}}>
                      {ic} {lb}
                    </button>
                  ))}
                </div>
              </div>

              {[
                {label:'Nama Lengkap', key:'nama_lengkap', type:'text',     placeholder:'Budi Santoso, S.Pd', required:true},
                {label:'Username',     key:'username',     type:'text',     placeholder:'NIP atau kode kelas', required:true, mono:true},
                {label:isEdit?'Password (kosong = tidak diubah)':'Password', key:'password', type:'password', placeholder:'••••••••', required:!isEdit},
              ].map(f=>(
                <div key={f.key}>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{color:'var(--text-muted)'}}>{f.label}</label>
                  <input type={f.type} value={form[f.key]} onChange={e=>setForm({...form,[f.key]:e.target.value})}
                    required={f.required} placeholder={f.placeholder}
                    className={`inp ${f.mono?'font-mono':''}`}/>
                </div>
              ))}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">Batal</button>
                <button type="submit" disabled={formLoading} className="btn flex-1">
                  {formLoading
                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    : isEdit ? '💾 Simpan' : '✚ Tambah'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Main ──────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('semua')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [form, setForm] = useState({username:'',password:'',nama_lengkap:'',role:'guru'})
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (title, sub='', type='success') => {
    setToast({title,sub,type})
    setTimeout(()=>setToast(null),3500)
  }

  const fetchAll = useCallback(async()=>{
    setLoading(true)
    try {
      const [s,u] = await Promise.all([api.get('/admin/dashboard'),api.get('/admin/users')])
      setStats(s.data)
      setUsers(Array.isArray(u.data)?u.data:[])
    } catch { showToast('Gagal memuat data','Periksa koneksi server','error') }
    setLoading(false)
  },[])

  useEffect(()=>{fetchAll()},[fetchAll])

  const openTambah = ()=>{ setForm({username:'',password:'',nama_lengkap:'',role:'guru'}); setFormError(''); setModal('tambah') }
  const openEdit   = u=>{ setForm({username:u.username,password:'',nama_lengkap:u.nama_lengkap,role:u.role}); setFormError(''); setModal(u) }

  const handleSubmit = async e=>{
    e.preventDefault(); setFormLoading(true); setFormError('')
    try {
      if(modal==='tambah'){
        await api.post('/admin/users',form)
        showToast('User ditambahkan!',`${form.nama_lengkap} · ${form.role}`,'success')
      } else {
        const p={username:form.username,nama_lengkap:form.nama_lengkap,role:form.role}
        if(form.password) p.password=form.password
        await api.put(`/admin/users/${modal.id}`,p)
        showToast('User diperbarui!',form.nama_lengkap,'success')
      }
      setModal(null); fetchAll()
    } catch(e){ setFormError(e.response?.data?.message||'Terjadi kesalahan.') }
    setFormLoading(false)
  }

  const handleDelete = async()=>{
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`)
      showToast('User dihapus',deleteTarget.nama_lengkap,'success')
      setDeleteTarget(null); fetchAll()
    } catch { showToast('Gagal menghapus','','error') }
  }

  const filtered = users.filter(u=>{
    const rm = filter==='semua'||u.role===filter
    const sm = !search||u.nama_lengkap.toLowerCase().includes(search.toLowerCase())||u.username.toLowerCase().includes(search.toLowerCase())
    return rm&&sm
  })

  const statCards = [
    {label:'Total Pengguna', value:stats?.total_users, emoji:'👥', from:'#4338ca', to:'#7c3aed'},
    {label:'Total Guru',     value:stats?.total_guru,  emoji:'👨‍🏫', from:'#0891b2', to:'#0d9488'},
    {label:'Total Kelas',    value:stats?.total_kelas, emoji:'🏫', from:'#db2777', to:'#9333ea'},
  ]

  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>
      <Navbar title="ASIKU" subtitle="Panel Admin" user={user} onLogout={()=>setLogoutConfirm(true)}/>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-black text-2xl" style={{color:'var(--text)'}}>Manajemen Pengguna</h1>
            <p className="text-sm mt-0.5" style={{color:'var(--text-sub)'}}>Kelola akun guru dan kelas · Halo, {user?.nama_lengkap?.split(' ')[0]} 👋</p>
          </div>
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.97}} onClick={openTambah} className="btn">
            <Plus className="w-4 h-4"/> Tambah User
          </motion.button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {loading ? [0,1,2].map(i=><SkeletonStat key={i}/>) : statCards.map((s,i)=>(
            <motion.div key={s.label} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}}
              className="rounded-2xl p-6 relative overflow-hidden"
              style={{background:`linear-gradient(135deg,${s.from},${s.to})`,border:'1px solid rgba(255,255,255,0.08)'}}>
              <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10"/>
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm mb-1">{s.label}</p>
                  <p className="text-white font-black text-4xl">{s.value??'—'}</p>
                </div>
                <span className="text-4xl">{s.emoji}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Table card */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
          className="rounded-2xl overflow-hidden" style={{background:'var(--surface)',border:'1px solid var(--border)'}}>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5"
            style={{borderBottom:'1px solid var(--border)'}}>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{color:'var(--text-muted)'}}/>
              <input value={search} onChange={e=>setSearch(e.target.value)}
                placeholder="Cari nama atau username..."
                className="inp pl-10" style={{paddingTop:'0.6rem',paddingBottom:'0.6rem'}}/>
            </div>
            <div className="flex gap-2">
              {['semua','guru','kelas'].map(f=>(
                <button key={f} onClick={()=>setFilter(f)}
                  className="px-4 py-2 rounded-xl text-sm font-bold capitalize transition-all"
                  style={filter===f
                    ? {background:'linear-gradient(135deg,#4338ca,#7c3aed)',color:'#fff',boxShadow:'0 4px 12px rgba(99,102,241,0.3)'}
                    : {background:'var(--surface2)',color:'var(--text-sub)',border:'1px solid var(--border)'}}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{borderBottom:'1px solid var(--border)'}}>
                  {['Pengguna','Username','Role','Bergabung','Aksi'].map((h,i)=>(
                    <th key={h} className={`px-6 py-3.5 text-left text-xs font-black uppercase tracking-widest ${i===4?'text-right':''}`}
                      style={{color:'var(--text-muted)'}}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? [0,1,2,3,5].map(i=><SkeletonRow key={i}/>)
                : filtered.length===0 ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}}>
                        <div className="text-6xl mb-4">{search?'🔍':filter==='guru'?'👨‍🏫':filter==='kelas'?'🏫':'👥'}</div>
                        <p className="font-bold text-lg mb-1" style={{color:'var(--text)'}}>
                          {search?`Tidak ada hasil untuk "${search}"`:`Belum ada akun ${filter==='semua'?'pengguna':filter}`}
                        </p>
                        <p className="text-sm mb-5" style={{color:'var(--text-sub)'}}>
                          {search?'Coba kata kunci lain':'Klik Tambah User untuk membuat akun baru'}
                        </p>
                        {!search && (
                          <button onClick={openTambah} className="btn" style={{margin:'0 auto'}}>
                            <Plus className="w-4 h-4"/> Tambah Sekarang
                          </button>
                        )}
                      </motion.div>
                    </td>
                  </tr>
                ) : filtered.map(u=>(
                  <motion.tr key={u.id} initial={{opacity:0}} animate={{opacity:1}}
                    style={{borderBottom:'1px solid var(--border)'}}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--surface2)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-black"
                          style={{background:u.role==='guru'?'linear-gradient(135deg,#4338ca,#7c3aed)':'linear-gradient(135deg,#db2777,#9333ea)'}}>
                          {u.nama_lengkap[0]}
                        </div>
                        <span className="font-bold" style={{color:'var(--text)'}}>{u.nama_lengkap}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs" style={{color:'var(--text-sub)'}}>{u.username}</td>
                    <td className="px-6 py-4">
                      <span className={u.role==='guru'?'badge badge-guru':'badge badge-kelas'}>
                        {u.role==='guru'?'👨‍🏫 Guru':'🏫 Kelas'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs" style={{color:'var(--text-muted)'}}>
                      {new Date(u.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {[{ic:<Pencil className="w-4 h-4"/>,fn:()=>openEdit(u),hover:'rgba(99,102,241,0.1)',hc:'#818cf8'},
                          {ic:<Trash2 className="w-4 h-4"/>,fn:()=>setDeleteTarget(u),hover:'rgba(239,68,68,0.1)',hc:'#f87171'}
                        ].map((b,i)=>(
                          <motion.button key={i} whileHover={{scale:1.1}} whileTap={{scale:0.9}}
                            onClick={b.fn}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                            style={{color:'var(--text-muted)'}}
                            onMouseEnter={e=>{e.currentTarget.style.color=b.hc;e.currentTarget.style.background=b.hover}}
                            onMouseLeave={e=>{e.currentTarget.style.color='var(--text-muted)';e.currentTarget.style.background='transparent'}}>
                            {b.ic}
                          </motion.button>
                        ))}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length>0 && (
            <div className="px-6 py-3 flex items-center justify-between" style={{borderTop:'1px solid var(--border)'}}>
              <p className="text-xs" style={{color:'var(--text-muted)'}}>{filtered.length} dari {users.length} pengguna</p>
            </div>
          )}
        </motion.div>
      </main>

      {/* Modals */}
      <UserModal modal={modal} form={form} setForm={setForm} formError={formError} formLoading={formLoading} onSubmit={handleSubmit} onClose={()=>setModal(null)}/>

      <ConfirmModal open={!!deleteTarget} icon="🗑️" title="Hapus Pengguna?" desc={`Akun "${deleteTarget?.nama_lengkap}" akan dihapus permanen.`}
        warn="⚠ Tindakan ini tidak bisa dibatalkan" onCancel={()=>setDeleteTarget(null)} onConfirm={handleDelete}
        confirmText="Hapus" confirmColor="#ef4444"/>

      <ConfirmModal open={logoutConfirm} icon="👋" title="Keluar dari Akun?" desc="Anda akan mengakhiri sesi admin ini."
        onCancel={()=>setLogoutConfirm(false)} onConfirm={()=>{logout();navigate('/login')}}
        confirmText="Ya, Keluar" confirmColor="#f97316"/>

      <Toast toast={toast}/>
    </div>
  )
}