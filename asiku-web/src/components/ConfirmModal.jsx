import { motion, AnimatePresence } from 'framer-motion'

export default function ConfirmModal({ open, icon, title, desc, warn, onCancel, onConfirm, confirmText = 'Ya', confirmColor = '#f97316' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="text-5xl mb-4">{icon}</div>
            <h3 className="font-black text-lg mb-2" style={{ color: 'var(--text)' }}>{title}</h3>
            <p className="text-sm mb-1" style={{ color: 'var(--text-sub)' }}>{desc}</p>
            {warn && <p className="text-xs text-red-400 mb-5">{warn}</p>}
            {!warn && <div className="mb-5"/>}
            <div className="flex gap-3">
              <button onClick={onCancel} className="btn-ghost flex-1">Batal</button>
              <button onClick={onConfirm}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white transition-all"
                style={{ background: confirmColor }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                {confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}