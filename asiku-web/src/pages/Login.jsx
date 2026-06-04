import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'
import { useTheme } from '../context/ThemeContext'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const { dark } = useTheme()
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    const res = await login(form.username, form.password)
    if (res.success) navigate('/dashboard')
    else setError(res.error)
    setLoading(false)
  }

  const fill = (u, p) => setForm({ username: u, password: p })

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Kiri — hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81,#4338ca)' }}>
        {/* Animated orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[{s:300,x:'-10%',y:'5%',d:0},{s:250,x:'60%',y:'50%',d:1.5},{s:200,x:'20%',y:'70%',d:0.8}].map((o,i)=>(
            <motion.div key={i}
              animate={{ scale:[1,1.15,1], opacity:[0.15,0.25,0.15] }}
              transition={{ duration:6+i, repeat:Infinity, delay:o.d }}
              className="absolute rounded-full"
              style={{ width:o.s, height:o.s, left:o.x, top:o.y, background:'radial-gradient(circle,rgba(165,180,252,0.5),transparent)' }}/>
          ))}
          {/* Grid */}
          <div className="absolute inset-0" style={{
            backgroundImage:'linear-gradient(rgba(255,255,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.04) 1px,transparent 1px)',
            backgroundSize:'48px 48px'
          }}/>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl font-black text-white"
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}>A</div>
          <span className="text-white font-black text-xl tracking-tight">ASIKU</span>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-white font-black text-5xl leading-tight mb-3">
              Absensi Digital<br/>
              <span style={{
                background:'linear-gradient(90deg,#a5b4fc,#c4b5fd)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
              }}>Lebih Cerdas</span>
            </h1>
            <p className="text-indigo-200 text-base leading-relaxed max-w-sm">
              Sistem verifikasi kehadiran real-time dengan kode unik. Aman, cepat, dan mudah digunakan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['⚡ Real-time','🔐 Kode Unik','📊 Dashboard','👥 Multi-role'].map(f=>(
              <span key={f} className="px-3 py-1.5 rounded-full text-xs font-semibold text-indigo-100"
                style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)' }}>
                {f}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[{ic:'⚙️',lb:'Admin',sub:'Kelola akun'},{ic:'👨‍🏫',lb:'Guru',sub:'Verifikasi hadir'},{ic:'🏫',lb:'Kelas',sub:'Konfirmasi'}].map(r=>(
              <div key={r.lb} className="p-3 rounded-2xl text-center"
                style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)' }}>
                <div className="text-2xl mb-1">{r.ic}</div>
                <div className="text-white text-xs font-bold">{r.lb}</div>
                <div className="text-indigo-300 text-xs">{r.sub}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-indigo-400 text-xs">© 2026 ASIKU · Sistem Absensi Sekolah</p>
      </div>

      {/* Kanan — form */}
      <div className="flex-1 flex items-center justify-center p-6 relative" style={{ background:'var(--bg)' }}>
        {/* Theme toggle pojok kanan atas */}
        <div className="absolute top-5 right-5">
          <ThemeToggle/>
        </div>

        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
          className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-black text-white"
              style={{ background:'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>A</div>
            <span className="font-black text-2xl" style={{ color:'var(--text)' }}>ASIKU</span>
          </div>

          <h2 className="font-black text-3xl mb-1" style={{ color:'var(--text)' }}>Selamat Datang 👋</h2>
          <p className="text-sm mb-8" style={{ color:'var(--text-sub)' }}>Masuk ke akun Anda untuk melanjutkan</p>

          <AnimatePresence>
            {error && (
              <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}}
                className="flex items-center gap-3 px-4 py-3 rounded-xl mb-5 text-sm"
                style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', color:'#f87171' }}>
                <span>⚠️</span><span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color:'var(--text-muted)' }}>
                Username / NIP / Kode Kelas
              </label>
              <input value={form.username} onChange={e=>setForm({...form,username:e.target.value})}
                className="inp" placeholder="Masukkan username..." required/>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color:'var(--text-muted)' }}>
                Password
              </label>
              <div className="relative">
                <input type={show?'text':'password'} value={form.password}
                  onChange={e=>setForm({...form,password:e.target.value})}
                  className="inp pr-12" placeholder="••••••••" required/>
                <button type="button" onClick={()=>setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-lg"
                  style={{ color:'var(--text-muted)' }}>
                  {show?'🙈':'👁️'}
                </button>
              </div>
            </div>
            <motion.button whileHover={{scale:1.01}} whileTap={{scale:0.98}}
              type="submit" disabled={loading} className="btn w-full h-12 text-sm">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Memverifikasi...</span></>
                : 'Masuk ke Dashboard →'}
            </motion.button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 pt-6" style={{ borderTop:'1px solid var(--border)' }}>
            <p className="text-xs font-bold uppercase tracking-widest text-center mb-3" style={{ color:'var(--text-muted)' }}>
              Akun Demo — klik untuk isi otomatis
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                {lb:'Admin', u:'admin',             p:'password', emoji:'⚙️'},
                {lb:'Guru',  u:'198502012020121001', p:'password', emoji:'👨‍🏫'},
                {lb:'Kelas', u:'XII RPL 1',         p:'password', emoji:'🏫'},
              ].map(d=>(
                <motion.button key={d.lb} whileHover={{scale:1.03}} whileTap={{scale:0.96}}
                  type="button" onClick={()=>fill(d.u,d.p)}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all"
                  style={{ background:'var(--surface2)', border:'1px solid var(--border)' }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='var(--brand)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                  <span className="text-xl">{d.emoji}</span>
                  <span className="text-xs font-bold" style={{ color:'var(--text-sub)' }}>{d.lb}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}