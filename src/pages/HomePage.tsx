import { useNavigate } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import { useAuthStore } from '@/store/authStore'

const cards = [
  { title: '📅 Sessions', path: '/reservation', desc: 'Manage sessions' },
  { title: '📊 Dashboard', path: '/dashboard', desc: 'Statistics' },
  { title: '🏋️ Coaches', path: '/coaches', desc: 'Manage coaches' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">Bonjour, {user?.nom} 👋</h1>
        <p className="text-gray-500 mb-8">Que voulez-vous faire aujourd'hui ?</p>
        <div className="grid grid-cols-2 gap-4">
          {cards.map((c) => (
            <button key={c.path} onClick={() => navigate(c.path)}
              className="bg-white rounded-xl shadow hover:shadow-md p-6 text-left transition">
              <h2 className="text-xl font-semibold">{c.title}</h2>
              <p className="text-gray-400 text-sm mt-1">{c.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
