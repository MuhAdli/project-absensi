import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ size = 'md' }) {
  const { dark, toggle } = useTheme()
  const s = size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base'

  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={toggle}
      className={`${s} rounded-xl flex items-center justify-center transition-colors relative overflow-hidden`}
      style={{ background: 'var(--surface2)', border: '1.5px solid var(--border)' }}
      title={dark ? 'Mode Terang' : 'Mode Gelap'}
    >
      <AnimatePresence mode="wait">
        <motion.span key={dark ? 'sun' : 'moon'}
          initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
          animate={{ rotate: 0,   opacity: 1, scale: 1 }}
          exit={{    rotate:  90, opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.2 }}>
          {dark ? '☀️' : '🌙'}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}