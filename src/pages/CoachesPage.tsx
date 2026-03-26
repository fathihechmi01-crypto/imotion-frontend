import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import client from '@/api/client'
import toast from 'react-hot-toast'

export default function CoachesPage() {
  const [coaches, setCoaches] = useState<any[]>([])
  const [form, setForm] = useState({
    nom: '',
    specialite: 'EMS',
    telephone: '',
  })

  const load = async () => {
    const { data } = await client.get('/coaches')
    setCoaches(data)
  }

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async () => {
    try {
      await client.post('/coaches/', form)
      toast.success("Coach added")
      load()
    } catch {
      toast.error("Error")
    }
  }

  const toggleHoliday = async (id: number, current: boolean) => {
    await client.put(`/coaches/${id}`, {
      is_on_holiday: !current
    })
    load()
  }

  const deleteCoach = async (id: number) => {
    await client.delete(`/coaches/${id}`)
    load()
  }

  return (
    <div>
      <Navbar />

      <div className="max-w-4xl mx-auto p-6 space-y-6">

        <h1 className="text-2xl font-bold">Coaches</h1>

        {/* ADD FORM */}
        <div className="bg-white p-4 rounded-xl shadow space-y-2">

          <input
            placeholder="Name"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
          />

          <select
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, specialite: e.target.value })}
          >
            <option>EMS</option>
            <option>Cardio</option>
            <option>Musculation</option>
          </select>

          <input
            placeholder="Phone"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
          />

          <button
            onClick={handleCreate}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Add Coach
          </button>

        </div>

        {/* LIST */}
        {coaches.map((c) => (
          <div key={c.id} className="bg-white p-4 rounded-xl shadow flex justify-between">

            <div>
              <p className="font-semibold">{c.nom}</p>
              <p className="text-sm text-gray-400">{c.specialite}</p>

              {c.is_on_holiday && (
                <p className="text-red-500 text-xs">On holiday</p>
              )}
            </div>

            <div className="flex gap-2">

              <button
                onClick={() => toggleHoliday(c.id, c.is_on_holiday)}
                className="bg-yellow-500 text-white px-3 py-1 rounded"
              >
                {c.is_on_holiday ? "Back" : "Holiday"}
              </button>

              <button
                onClick={() => deleteCoach(c.id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Delete
              </button>

            </div>

          </div>
        ))}

      </div>
    </div>
  )
}