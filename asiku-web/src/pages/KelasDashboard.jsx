import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { motion, AnimatePresence } from 'framer-motion'
import { History, RefreshCw, X } from 'lucide-react'
import Navbar from '../components/Navbar'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'

export default function KelasDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [genResult, setGenResult] = useState(null)
  const [konfirmasiModal, setKonfirmasiModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast=(title,sub='',type='success')=>{ setToast({title,sub,type}); setTimeout(()=>setToast(null),3500) }

  const fetchStatus = useCallback(async()=>{
    setLoading(true)
    try {
      const res = await api.get('/get-status',{params:{username:user.username}})
      setStatus(res.data)
    } catch { /* silent */ }
    setLoading(false)
  },[user.username])

  useEffect(()=>{ fetchStatus() },[fetchStatus])

  const handleGenerate = async()=>{
    setGenerating(true)
    try {
      const res = await api.post('/generate-code',{username:user.username})
      setGenResult(res.data)
      fetchStatus()
      showToast('Kode berhasil dibuat!',`Kode: ${res.data.unique_code} · berlaku 10 menit`,'success')
    } catch { showToast('Gagal generate kode','','error') }
    setGenerating(false)
  }

  const handleKonfirmasi = async konfirmasi=>{
    setSubmitting(true)
    try {
      await api.post('/kelas-konfirmasi',{kode_kelas:user.username,konfirmasi})
      setKonfirmasiModal(false)
      fetchStatus()
      showToast(konfirmasi==='Hadir'?'Kehadiran dikonfirmasi!':'Ketidakhadiran dicatat',status?.data?.nama_guru||'',konfirmasi==='Hadir'?'success':'error')
    } catch(err) { showToast('Gagal konfirmasi',err.response?.data?.message||'','error') }
    setSubmitting(false)
  }

  const statusCfg = {
    'Hadir':       {emoji:'✅',color:'#34d399',bg:'rgba(16,185,129,0.1)',border:'rgba(16,185,129,0.25)',label:'Hadir'},
    'Menunggu':    {emoji:'⏳',color:'#fbbf24',bg:'rgba(245,158,11,0.1)',border:'rgba(245,158,11,0.25)',label:'Menunggu'},
    'Tidak Hadir': {emoji:'❌',color:'#f87171',bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.25)',label:'Tidak Hadir'},
  }
  const cfg = status ? statusCfg[status.status] : null

  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>
      <Navbar title="ASIKU" subtitle="Portal Kelas" user={user} onLogout={()=>setLogoutConfirm(true)}
        extra={
          <Link to="/riwayat"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{color:'var(--text-sub)',border:'1px solid var(--border)',background:'var(--surface2)'}}
            onMouseEnter={e=>e.currentTarget.style.color='var(--brand)'}
            onMouseLeave={e=>e.currentTarget.style.color='var(--text-sub)'}>
            <History className="w-4 h-4"/> Riwayat
          </Link>
        }/>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}
          className="rounded-2xl p-6 mb-6 relative overflow-hidden"
          style={{background:'linear-gradient(135deg,#0e7490,#7c3aed)',border:'1px solid rgba(255,255,255,0.1)'}}>
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10"/>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">🏫</div>
              <div>
                <p className="text-white font-black text-xl">{user?.nama_lengkap}</p>
                <p className="text-cyan-200 text-sm">{user?.username}</p>
              </div>
            </div>
            <button onClick={fetchStatus}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors" title="Refresh">
              <RefreshCw className={`w-5 h-5 text-white ${loading?'animate-spin':''}`}/>
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Status — 3 col */}
          <div className="lg:col-span-3">
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}} className="card p-6 h-full">
              <h3 className="font-black text-lg mb-5" style={{color:'var(--text)'}}>Status Absensi Saat Ini</h3>

              {loading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-24 rounded-xl" style={{background:'var(--border)'}}/>
                </div>
              ) : !status || status.status==='Belum Ada' ? (
                <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                  className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="font-black text-lg mb-2" style={{color:'var(--text)'}}>Belum ada absensi aktif</p>
                  <p className="text-sm max-w-xs mb-5" style={{color:'var(--text-sub)'}}>
                    Generate kode dulu, lalu tunggu guru memasukkan kode tersebut.
                  </p>
                  <button onClick={fetchStatus} className="btn-ghost flex items-center gap-2">
                    <RefreshCw className="w-4 h-4"/> Cek Ulang
                  </button>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div key={status.status} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-10}}
                    className="rounded-2xl p-5" style={{background:cfg?.bg,border:`1.5px solid ${cfg?.border}`}}>
                    <div className="flex items-center gap-4 mb-4">
                      <span className="text-4xl">{cfg?.emoji}</span>
                      <div>
                        <p className="font-black text-2xl" style={{color:cfg?.color}}>{status.status}</p>
                        {status.data && (
                          <>
                            <p className="font-semibold" style={{color:'var(--text)'}}>{status.data.nama_guru}</p>
                            <p className="text-sm" style={{color:'var(--text-sub)'}}>Jam masuk: {status.data.jam_masuk} · {status.data.tanggal}</p>
                          </>
                        )}
                      </div>
                    </div>
                    {status.status==='Menunggu' && (
                      <motion.button initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
                        whileHover={{scale:1.01}} whileTap={{scale:0.98}}
                        onClick={()=>setKonfirmasiModal(true)} className="btn w-full">
                        ✅ Konfirmasi Kehadiran Guru
                      </motion.button>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.div>
          </div>

          {/* Kanan — 2 col */}
          <div className="lg:col-span-2 space-y-5">
            {/* Generate code */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="card p-5">
              <h4 className="font-black text-sm mb-2" style={{color:'var(--text)'}}>🔑 Generate Kode Absensi</h4>
              <p className="text-xs mb-4" style={{color:'var(--text-sub)'}}>Buat kode unik untuk ditampilkan di layar kelas.</p>

              {genResult && (
                <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
                  className="rounded-xl p-4 mb-4 text-center"
                  style={{background:'linear-gradient(135deg,rgba(67,56,202,0.15),rgba(124,58,237,0.15))',border:'1px solid rgba(99,102,241,0.3)'}}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{color:'var(--text-muted)'}}>Kode Aktif</p>
                  <p className="font-black text-3xl tracking-[0.3em] mb-1" style={{color:'var(--brand)'}}>
                    {genResult.unique_code}
                  </p>
                  <p className="text-xs" style={{color:'var(--text-sub)'}}>Berlaku 10 menit</p>
                </motion.div>
              )}

              <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.97}}
                onClick={handleGenerate} disabled={generating} className="btn w-full">
                {generating
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Membuat...</span></>
                  : '🔑 Generate Kode Baru'}
              </motion.button>
            </motion.div>

            {/* Steps */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="card p-5">
              <h4 className="font-black text-sm mb-4" style={{color:'var(--text)'}}>Cara Penggunaan</h4>
              <div className="space-y-3">
                {['Generate kode absensi','Tampilkan kode ke guru','Guru memasukkan kode','Konfirmasi kehadiran guru'].map((item,i)=>(
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-black"
                      style={{background:'linear-gradient(135deg,#0e7490,#7c3aed)'}}>
                      {i+1}
                    </div>
                    <p className="text-sm" style={{color:'var(--text-sub)'}}>{item}</p>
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
            style={{background:'rgba(0,0,0,0.65)',backdropFilter:'blur(8px)'}}>
            <motion.div initial={{scale:0.92,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.92,opacity:0}}
              className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
              style={{background:'var(--surface)',border:'1px solid var(--border)'}}>
              <div className="flex items-center justify-between px-6 py-4"
                style={{background:'linear-gradient(135deg,#0e7490,#7c3aed)',borderBottom:'1px solid rgba(255,255,255,0.1)'}}>
                <div>
                  <h3 className="font-black text-white text-lg">Konfirmasi Kehadiran</h3>
                  <p className="text-cyan-200 text-xs">Pastikan guru hadir secara fisik di kelas</p>
                </div>
                <button onClick={()=>setKonfirmasiModal(false)} className="text-white/60 hover:text-white transition-colors">
                  <X className="w-5 h-5"/>
                </button>
              </div>
              <div className="p-6">
                {status?.data && (
                  <div className="rounded-xl p-4 mb-5" style={{background:'var(--surface2)',border:'1px solid var(--border)'}}>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{color:'var(--text-muted)'}}>Guru yang hadir</p>
                    <p className="font-black" style={{color:'var(--text)'}}>{status.data.nama_guru}</p>
                    <p className="text-sm" style={{color:'var(--text-sub)'}}>Jam: {status.data.jam_masuk}</p>
                  </div>
                )}
                <p className="text-sm text-center mb-5" style={{color:'var(--text-sub)'}}>Apakah guru ini benar-benar hadir di kelas?</p>
                <div className="grid grid-cols-2 gap-3">
                  <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.97}}
                    onClick={()=>handleKonfirmasi('Tidak Hadir')} disabled={submitting}
                    className="py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-50"
                    style={{background:'rgba(239,68,68,0.1)',color:'#f87171',border:'1.5px solid rgba(239,68,68,0.25)'}}>
                    ❌ Tidak Hadir
                  </motion.button>
                  <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.97}}
                    onClick={()=>handleKonfirmasi('Hadir')} disabled={submitting}
                    className="btn py-3 disabled:opacity-50 flex items-center justify-center gap-2"
                    style={{background:'linear-gradient(135deg,#059669,#0d9488)'}}>
                    {submitting
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      : '✅ Hadir'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal open={logoutConfirm} icon="👋" title="Keluar dari Akun?" desc="Anda akan mengakhiri sesi ini."
        onCancel={()=>setLogoutConfirm(false)} onConfirm={()=>{logout();navigate('/login')}}
        confirmText="Ya, Keluar" confirmColor="#f97316"/>
      <Toast toast={toast}/>
    </div>
  )
}