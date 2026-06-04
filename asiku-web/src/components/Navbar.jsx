import { motion } from 'framer-motion'
import { LogOut } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function Navbar({ title, subtitle, user, onLogout, extra }) {
  return (
    <nav className="sticky top-0 z-40 backdrop-blur-xl"
      style={{ background: 'var(--nav-bg)', borderBottom: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl font-black text-white"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>A</div>
            <div>
              <p className="font-black text-sm" style={{ color: 'var(--text)' }}>{title}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {extra}
            <ThemeToggle/>
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                  {user.nama_lengkap?.[0]}
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{user.nama_lengkap}</span>
              </div>
            )}
            {onLogout && (
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={onLogout}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
                style={{ color: 'var(--text-sub)' }}
                onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-sub)'; e.currentTarget.style.background = 'transparent' }}>
                <LogOut className="w-4 h-4"/>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}