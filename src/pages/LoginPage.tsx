import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { login, getMe } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { setToken, setUser } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const { data } = await login(email, password)

      // ✅ Save token FIRST
      localStorage.setItem('token', data.access_token)

      // ✅ (optional but clean)
      setToken(data.access_token)

      // ✅ NOW call getMe AFTER token exists
      const me = await getMe()
      setUser(me.data)

      navigate('/home')

    } catch (err) {
      console.error(err)
      toast.error('Email ou mot de passe incorrect')
    }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-xl shadow-md p-8 w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-6 text-center">Connexion</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full border rounded-lg px-4 py-2 text-sm"
            type="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full border rounded-lg px-4 py-2 text-sm"
            type="password" placeholder="Mot de passe" value={password}
            onChange={(e) => setPassword(e.target.value)} required />
          <button className="w-full bg-brand-500 text-white rounded-full py-2 text-sm hover:bg-brand-600">
            Se connecter
          </button>
        </form>
        <p className="text-center text-sm mt-4 text-gray-500">
          Pas de compte ?{' '}
          <Link to="/register" className="text-brand-500 hover:underline">S'inscrire</Link>
        </p>
      </div>
    </div>
  )
}
