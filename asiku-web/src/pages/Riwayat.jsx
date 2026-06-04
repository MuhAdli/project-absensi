import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Clock, Calendar } from 'lucide-react'
import Navbar from '../components/Navbar'
import ConfirmModal from '../components/ConfirmModal'

const SkeletonItem = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl shrink-0" style={{background:'var(--border)'}}/>
      <div className="flex-1 space-y-2">
        <div className="h-4 rounded-lg" style={{background:'var(--border)',width:'40%'}}/>
        <div className="h-3 rounded-lg" style={{background:'var(--border)',width:'25%'}}/>
      </div>
      <div className="h-3 rounded" style={{background:'var(--border)',width:80}}/>
    </div>
  </div>
)

export default function Riwayat() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('semua')
  const [logoutConfirm, setLogoutConfirm] = useState(false)

  const fetchHistory = useCallback(async()=>{
    setLoading(true)
    try {
      const res = await api.get('/history',{params:{username:user.username,role:user.role}})
      setHistory(res.data.data||[])
    } catch { /* silent */ }
    setLoading(false)
  },[user.username,user.role])

  useEffect(()=>{ fetchHistory() },[fetchHistory])

  const filtered = filter==='semua' ? history : history.filter(i=>i.status===filter)

  const statusCfg = {
    'Hadir':       {emoji:'✅',color:'#34d399',bg:'rgba(16,185,129,0.1)',border:'rgba(16,185,129,0.2)',cls:'badge-hadir'},
    'Tidak Hadir': {emoji:'❌',color:'#f87171',bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.2)', cls:'badge-tidak'},
    'Menunggu':    {emoji:'⏳',color:'#fbbf24',bg:'rgba(245,158,11,0.1)',border:'rgba(245,158,11,0.2)',cls:'badge-menunggu'},
  }

  const stats = [
    {label:'Total',       value:history.length,                               bg:'var(--surface2)',    color:'var(--text)'},
    {label:'Hadir',       value:history.filter(h=>h.status==='Hadir').length, bg:'rgba(16,185,129,0.1)',color:'#34d399'},
    {label:'Tidak Hadir', value:history.filter(h=>h.status==='Tidak Hadir').length, bg:'rgba(239,68,68,0.1)',color:'#f87171'},
    {label:'Menunggu',    value:history.filter(h=>h.status==='Menunggu').length,    bg:'rgba(245,158,11,0.1)',color:'#fbbf24'},
  ]

  const formatDate = d => new Date(d).toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'})

  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>
      <Navbar title="Riwayat Absensi" subtitle={user?.nama_lengkap} user={user} onLogout={()=>setLogoutConfirm(true)}
        extra={
          <button onClick={()=>navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text-sub)'}}>
            <ArrowLeft className="w-4 h-4"/>
          </button>
        }/>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-5">
            {/* User card */}
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-black shrink-0"
                  style={{background:'linear-gradient(135deg,#4338ca,#7c3aed)'}}>
                  {user?.nama_lengkap?.[0]}
                </div>
                <div className="min-w-0">
                  <p className="font-black text-sm truncate" style={{color:'var(--text)'}}>{user?.nama_lengkap}</p>
                  <p className="text-xs" style={{color:'var(--text-sub)'}}>{user?.role==='guru'?'👨‍🏫 Guru':'🏫 Kelas'}</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="card p-5">
              <h4 className="font-black text-sm mb-4" style={{color:'var(--text)'}}>Statistik</h4>
              {loading ? (
                <div className="space-y-2 animate-pulse">
                  {[0,1,2,3].map(i=><div key={i} className="h-10 rounded-xl" style={{background:'var(--border)'}}/>)}
                </div>
              ) : (
                <div className="space-y-2">
                  {stats.map(s=>(
                    <div key={s.label} className="flex items-center justify-between p-3 rounded-xl"
                      style={{background:s.bg,border:'1px solid var(--border)'}}>
                      <span className="text-sm font-semibold" style={{color:s.color}}>{s.label}</span>
                      <span className="font-black" style={{color:s.color}}>{s.value}</span>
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
                  className="px-4 py-2 rounded-full font-bold whitespace-nowrap text-sm transition-all"
                  style={filter===f
                    ? {background:'linear-gradient(135deg,#4338ca,#7c3aed)',color:'#fff',boxShadow:'0 4px 12px rgba(99,102,241,0.35)'}
                    : {background:'var(--surface)',color:'var(--text-sub)',border:'1px solid var(--border)'}}>
                  {f}
                </button>
              ))}
            </div>

            {/* List */}
            {loading ? (
              <div className="space-y-3">{[0,1,2,3].map(i=><SkeletonItem key={i}/>)}</div>
            ) : filtered.length===0 ? (
              <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                className="card p-16 text-center">
                <div className="text-6xl mb-4">
                  {filter==='semua'?'📭':filter==='Hadir'?'✅':filter==='Tidak Hadir'?'❌':'⏳'}
                </div>
                <p className="font-black text-lg mb-2" style={{color:'var(--text)'}}>
                  {filter==='semua'?'Belum ada riwayat':'Tidak ada data untuk filter ini'}
                </p>
                <p className="text-sm mb-5" style={{color:'var(--text-sub)'}}>
                  {filter==='semua'?'Riwayat absensi akan muncul di sini':'Coba pilih filter lain'}
                </p>
                {filter!=='semua' && (
                  <button onClick={()=>setFilter('semua')} className="btn-ghost">
                    Lihat Semua
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item,i)=>{
                  const c = statusCfg[item.status]||statusCfg['Menunggu']
                  return (
                    <motion.div key={item.id||i}
                      initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}
                      className="card p-5 transition-all"
                      onMouseEnter={e=>e.currentTarget.style.borderColor='var(--brand)'}
                      onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
                            style={{background:c.bg,border:`1px solid ${c.border}`}}>
                            {c.emoji}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <p className="font-black text-sm" style={{color:'var(--text)'}}>{item.nama_guru}</p>
                              <span className={`badge ${c.cls}`}>{item.status}</span>
                            </div>
                            <p className="text-xs" style={{color:'var(--text-sub)'}}>{item.kode_kelas}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-1 text-xs justify-end mb-1" style={{color:'var(--text-sub)'}}>
                            <Clock className="w-3 h-3"/> {item.jam_masuk?.slice(0,5)}
                          </div>
                          <div className="flex items-center gap-1 text-xs justify-end" style={{color:'var(--text-muted)'}}>
                            <Calendar className="w-3 h-3"/> {formatDate(item.tanggal)}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmModal open={logoutConfirm} icon="👋" title="Keluar dari Akun?" desc="Anda akan mengakhiri sesi ini."
        onCancel={()=>setLogoutConfirm(false)} onConfirm={()=>{logout();navigate('/login')}}
        confirmText="Ya, Keluar" confirmColor="#f97316"/>
    </div>
  )
}