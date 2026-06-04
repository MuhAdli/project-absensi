import { motion, AnimatePresence } from 'framer-motion'

const config = {
  success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', color: '#34d399', icon: '✅' },
  error:   { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.3)',  color: '#f87171', icon: '❌' },
  info:    { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)', color: '#818cf8', icon: 'ℹ️' },
}

export default function Toast({ toast }) {
  const c = config[toast?.type] || config.info
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0,  scale: 1 }}
          exit={{    opacity: 0, y: 24,  scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl"
          style={{ background: 'var(--surface)', border: `1px solid ${c.border}`, minWidth: 260 }}>
          <span className="text-xl shrink-0">{c.icon}</span>
          <div>
            <p className="text-sm font-bold" style={{ color: c.color }}>{toast.title}</p>
            {toast.sub && <p className="text-xs mt-0.5" style={{ color: 'var(--text-sub)' }}>{toast.sub}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}