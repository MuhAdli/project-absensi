import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { motion, AnimatePresence } from 'framer-motion'
import { QrCode, History, RefreshCw } from 'lucide-react'
import Navbar from '../components/Navbar'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'

const SkeletonCard = () => (
  <div className="space-y-3 animate-pulse">
    {[0,1,2].map(i=>(
      <div key={i} className="h-12 rounded-xl" style={{background:'var(--border)'}}/>
    ))}
  </div>
)

export default function GuruDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [kodeKelas, setKodeKelas] = useState('')
  const [uniqueCode, setUniqueCode] = useState('')
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (title,sub='',type='success')=>{ setToast({title,sub,type}); setTimeout(()=>setToast(null),3500) }

  const fetchStatus = useCallback(async()=>{
    setLoading(true)
    try {
      const res = await api.get('/get-status',{params:{username:user.username}})
      setStatus(res.data)
    } catch { /* silent */ }
    setLoading(false)
  },[user.username])

  useEffect(()=>{ fetchStatus() },[fetchStatus])

  const handleVerifikasi = async e=>{
    e.preventDefault(); setSubmitting(true); setMessage(null)
    try {
      const res = await api.post('/guru-verifikasi',{
        nip_guru:user.username, nama_guru:user.nama_lengkap,
        kode_kelas:kodeKelas, unique_code:uniqueCode
      })
      setMessage({type:'success',text:res.data.message})
      setKodeKelas(''); setUniqueCode('')
      fetchStatus()
      showToast('Verifikasi berhasil!',`Menunggu konfirmasi dari ${kodeKelas}`,'success')
    } catch(err) {
      const msg = err.response?.data?.message||'Verifikasi gagal'
      setMessage({type:'error',text:msg})
      showToast('Verifikasi gagal',msg,'error')
    }
    setSubmitting(false)
  }

  const statusCfg = {
    'Hadir':       {emoji:'✅',color:'#34d399',bg:'rgba(16,185,129,0.1)',border:'rgba(16,185,129,0.25)'},
    'Menunggu':    {emoji:'⏳',color:'#fbbf24',bg:'rgba(245,158,11,0.1)',border:'rgba(245,158,11,0.25)'},
    'Tidak Hadir': {emoji:'❌',color:'#f87171',bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.25)'},
  }

  const cfg = status ? statusCfg[status.status] : null

  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>
      <Navbar title="ASIKU" subtitle="Portal Guru" user={user} onLogout={()=>setLogoutConfirm(true)}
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
        {/* Welcome banner */}
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}
          className="rounded-2xl p-6 mb-6 relative overflow-hidden"
          style={{background:'linear-gradient(135deg,#4338ca,#7c3aed)',border:'1px solid rgba(255,255,255,0.1)'}}>
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10"/>
          <div className="absolute -right-4 -bottom-8 w-28 h-28 rounded-full bg-white/5"/>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-black text-white">
                {user?.nama_lengkap?.[0]}
              </div>
              <div>
                <p className="text-white font-black text-xl">{user?.nama_lengkap}</p>
                <p className="text-indigo-200 text-sm font-mono">{user?.username}</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"/>
              <span className="text-white text-xs font-semibold">Akun Guru</span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Form — 3 col */}
          <div className="lg:col-span-3">
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
              className="card p-6 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{background:'linear-gradient(135deg,#4338ca,#7c3aed)'}}>
                  <QrCode className="w-5 h-5 text-white"/>
                </div>
                <div>
                  <h3 className="font-black text-lg" style={{color:'var(--text)'}}>Verifikasi Kehadiran</h3>
                  <p className="text-sm" style={{color:'var(--text-sub)'}}>Masukkan kode dari layar kelas</p>
                </div>
              </div>

              {loading ? <SkeletonCard/> : (
                <>
                  <AnimatePresence>
                    {message && (
                      <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5 text-sm"
                        style={{
                          background:message.type==='success'?'rgba(16,185,129,0.1)':'rgba(239,68,68,0.1)',
                          border:`1px solid ${message.type==='success'?'rgba(16,185,129,0.25)':'rgba(239,68,68,0.25)'}`,
                          color:message.type==='success'?'#34d399':'#f87171'
                        }}>
                        <span>{message.type==='success'?'✅':'❌'}</span>
                        <span>{message.text}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleVerifikasi} className="space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest mb-2" style={{color:'var(--text-muted)'}}>Kode Kelas</label>
                      <input value={kodeKelas} onChange={e=>setKodeKelas(e.target.value)}
                        className="inp text-center font-black text-lg uppercase tracking-widest"
                        placeholder="XII RPL 1" required/>
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest mb-2" style={{color:'var(--text-muted)'}}>Kode Verifikasi</label>
                      <input value={uniqueCode} onChange={e=>setUniqueCode(e.target.value.toUpperCase())}
                        className="inp text-center font-black text-2xl tracking-[0.4em]"
                        placeholder="A3B7C2" maxLength={6} required/>
                      <p className="text-xs text-center mt-1.5" style={{color:'var(--text-muted)'}}>{uniqueCode.length}/6 karakter</p>
                    </div>
                    <motion.button whileHover={{scale:1.01}} whileTap={{scale:0.98}}
                      type="submit" disabled={submitting||uniqueCode.length<6} className="btn w-full h-12">
                      {submitting
                        ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Memverifikasi...</span></>
                        : <><QrCode className="w-4 h-4"/><span>Verifikasi Kehadiran</span></>}
                    </motion.button>
                  </form>
                </>
              )}
            </motion.div>
          </div>

          {/* Kanan — 2 col */}
          <div className="lg:col-span-2 space-y-5">
            {/* Status */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
              {loading ? (
                <div className="card p-5 animate-pulse">
                  <div className="h-4 rounded mb-3" style={{background:'var(--border)',width:'40%'}}/>
                  <div className="h-20 rounded-xl" style={{background:'var(--border)'}}/>
                </div>
              ) : !status || status.status==='Belum Ada' ? (
                <div className="card p-5 text-center">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="font-bold text-sm" style={{color:'var(--text)'}}>Belum ada aktivitas</p>
                  <p className="text-xs mt-1" style={{color:'var(--text-sub)'}}>Verifikasi kehadiran untuk memulai</p>
                </div>
              ) : (
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-black text-sm" style={{color:'var(--text)'}}>Status Terkini</h4>
                    <button onClick={fetchStatus}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                      style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text-sub)'}}>
                      <RefreshCw className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                  <div className="rounded-xl p-4 flex items-center gap-4" style={{background:cfg?.bg,border:`1px solid ${cfg?.border}`}}>
                    <span className="text-3xl">{cfg?.emoji}</span>
                    <div>
                      <p className="font-black text-xl" style={{color:cfg?.color}}>{status.status}</p>
                      {status.data && <p className="text-xs mt-0.5" style={{color:'var(--text-sub)'}}>{status.data.jam_masuk}</p>}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Cara penggunaan */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}}
              className="card p-5">
              <h4 className="font-black text-sm mb-4" style={{color:'var(--text)'}}>Cara Penggunaan</h4>
              <div className="space-y-3">
                {['Pergi ke kelas yang akan diabsen','Lihat kode di layar kelas','Masukkan kode kelas & kode verifikasi','Tunggu konfirmasi dari kelas'].map((item,i)=>(
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-black"
                      style={{background:'linear-gradient(135deg,#4338ca,#7c3aed)'}}>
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

      <ConfirmModal open={logoutConfirm} icon="👋" title="Keluar dari Akun?" desc="Anda akan mengakhiri sesi ini."
        onCancel={()=>setLogoutConfirm(false)} onConfirm={()=>{logout();navigate('/login')}}
        confirmText="Ya, Keluar" confirmColor="#f97316"/>
      <Toast toast={toast}/>
    </div>
  )
}