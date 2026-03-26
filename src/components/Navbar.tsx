import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-brand-900 text-white px-6 py-3 flex items-center justify-between">
      <span className="font-bold text-lg">iMotion Club</span>
      <div className="flex gap-6 text-sm">
        <Link to="/home"        className="hover:text-brand-100">Accueil</Link>
        <Link to="/reservation" className="hover:text-brand-100">Séances</Link>
        <Link to="/dashboard"   className="hover:text-brand-100">Dashboard</Link>
        <Link to="/coaches"     className="hover:text-brand-100">Coaches</Link>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="opacity-70">{user?.nom}</span>
        <button onClick={handleLogout}
          className="border border-white/30 rounded-full px-3 py-1 hover:bg-white/10">
          Logout
        </button>
      </div>
    </nav>
  )
}
