import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { register } from '@/api/auth'

export default function RegisterPage() {
  const [form, setForm] = useState({ nom: '', email: '', mot_de_passe: '', telephone: '' })
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await register(form)
      toast.success('Compte créé !')
      navigate('/login')
    } catch {
      toast.error('Erreur lors de l\'inscription')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-xl shadow-md p-8 w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-6 text-center">Créer un compte</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(['nom','email','mot_de_passe','telephone'] as const).map((field) => (
            <input key={field}
              className="w-full border rounded-lg px-4 py-2 text-sm"
              type={field === 'mot_de_passe' ? 'password' : field === 'email' ? 'email' : 'text'}
              placeholder={field.replace('_', ' ')}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              required={field !== 'telephone'} />
          ))}
          <button className="w-full bg-brand-500 text-white rounded-full py-2 text-sm hover:bg-brand-600">
            S'inscrire
          </button>
        </form>
        <p className="text-center text-sm mt-4 text-gray-500">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-brand-500 hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
