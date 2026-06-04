import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import GuruDashboard from './pages/GuruDashboard'
import KelasDashboard from './pages/KelasDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Riwayat from './pages/Riwayat'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login"     element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/guru"      element={<GuruDashboard />} />
            <Route path="/kelas"     element={<KelasDashboard />} />
            <Route path="/admin"     element={<AdminDashboard />} />
            <Route path="/riwayat"   element={<Riwayat />} />
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}