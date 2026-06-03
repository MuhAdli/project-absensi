import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { School, Lock, User, ArrowRight, Shield, Zap, Heart } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -24, transition: { duration: 0.3 } }
};

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await login(username, password);
    if (res.success) navigate('/dashboard');
    else setError(res.error);
    setLoading(false);
  };

  const fillDemo = (u, p) => { setUsername(u); setPassword(p); };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit"
      className="min-h-screen flex">
      {/* Kiri */}
      <div className="hidden lg:flex lg:w-[55%] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay:'1s'}}></div>
        </div>
        <div className="relative z-10 flex flex-col justify-center items-center w-full px-16">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.6 }} className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/30">
              <School className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">ASIKU</h1>
            <p className="text-xl text-slate-400 font-light mb-12">Absensi Guruku</p>
            <div className="flex justify-center gap-4">
              {[{icon:Shield,text:'Aman',color:'text-emerald-400'},{icon:Zap,text:'Cepat',color:'text-yellow-400'},{icon:Heart,text:'Mudah',color:'text-pink-400'}].map((item,i)=>(
                <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.4+i*0.1}}
                  className="flex items-center gap-2 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-700">
                  <item.icon className={`w-4 h-4 ${item.color}`}/>
                  <span className="text-slate-300 text-sm font-medium">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Kanan */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <School className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">ASIKU</h1>
          </div>

          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.15}}>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Selamat Datang 👋</h2>
            <p className="text-slate-500 mb-8">Masukkan akun Anda untuk melanjutkan</p>
          </motion.div>

          {error && (
            <motion.div initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}}
              className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <span className="text-sm">⚠️</span>
              </div>
              <span className="text-sm font-medium">{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:0.2}}>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Username / NIP / Kode Kelas</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"/>
                </div>
                <input type="text" value={username} onChange={e=>setUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  placeholder="Masukkan username" required/>
              </div>
            </motion.div>

            <motion.div initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:0.25}}>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"/>
                </div>
                <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  placeholder="Masukkan password" required/>
                <button type="button" onClick={()=>setShowPass(!showPass)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600">
                  {showPass?'🙈':'👁️'}
                </button>
              </div>
            </motion.div>

            <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 disabled:opacity-50 transition-all">
              {loading
                ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Memverifikasi...</span></>
                : <><span>Masuk</span><ArrowRight className="w-5 h-5"/></>}
            </motion.button>
          </form>

          {/* Demo */}
          <div className="mt-8 p-5 bg-slate-50 rounded-2xl">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Akun Demo — klik untuk isi otomatis</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                {label:'Admin', u:'admin',             p:'passwordadmin', color:'text-purple-600', dot:'bg-purple-500'},
                {label:'Guru',  u:'198502012020121001', p:'passwordguru', color:'text-blue-600',   dot:'bg-blue-500'},
                {label:'Kelas', u:'XII RPL 1',         p:'passwordkelas', color:'text-indigo-600', dot:'bg-indigo-500'},
              ].map(d=>(
                <motion.button key={d.label} whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                  type="button" onClick={()=>fillDemo(d.u,d.p)}
                  className="bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-all text-left border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-2 h-2 ${d.dot} rounded-full`}></div>
                    <span className={`text-xs font-semibold ${d.color}`}>{d.label}</span>
                  </div>
                  <p className="text-xs text-slate-400">password</p>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;