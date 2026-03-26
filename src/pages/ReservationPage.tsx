import { useState, useEffect, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import client from '@/api/client'
import { useAuthStore } from '@/store/authStore'

const COLORS: Record<string, string> = {
  EMS: '#8e44ad',
  Cardio: '#27ae60',
  Musculation: '#2980b9',
}

export default function ReservationPage() {
  const calendarRef = useRef<FullCalendar>(null)
  const user = useAuthStore((s) => s.user)

  const [selected, setSelected] = useState<any>(null)
  const [open, setOpen] = useState(false)

  const [date, setDate] = useState('')
  const [heure, setHeure] = useState('09:00')
  const [coach, setCoach] = useState('')
  const [solo, setSolo] = useState(false)

  const [coaches, setCoaches] = useState<any[]>([])

  const [editDate, setEditDate] = useState('')
  const [editHeure, setEditHeure] = useState('09:00')

  const [sport, setSport] = useState('EMS')

  // 🔄 LOAD SESSIONS
  const load = async () => {
    const { data } = await client.get('/seances')

    const api = calendarRef.current?.getApi()
    api?.removeAllEvents()

    data.forEach((s: any) => {
      const start = `${s.date}T${String(s.heure).slice(0, 5)}`

      api?.addEvent({
        id: String(s.id),
        title: `${s.coach_nom} (${s.reservations}/${s.capacite})`,
        start,
        backgroundColor: COLORS[s.sport] || '#555',
        textColor: 'white',
        extendedProps: s,
      })
    })
  }

  // 🔄 LOAD COACHES
  const loadCoaches = async () => {
    const { data } = await client.get('/coaches')
    setCoaches(data)
  }

  useEffect(() => {
    load()
    loadCoaches()
  }, [])

  // ➕ CREATE SESSION
  const handleCreate = async () => {
    if (!date || !heure || !coach) {
      toast.error("Fill all fields")
      return
    }

    try {
      await client.post('/seances', {
        date,
        heure,
        coach_id: Number(coach),
        sport,
        is_solo: solo,
      })

      toast.success("Session created")
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Error")
    }
  }

  // 🖱 CLICK SESSION
  const handleClick = (info: any) => {
    const data = info.event.extendedProps

    setSelected(data)
    setEditDate(data.date)
    setEditHeure(String(data.heure).slice(0, 5))
    setOpen(true)
  }

  return (
    <div>
      <Navbar />

      <div className="max-w-7xl mx-auto p-6 flex gap-6">

        {/* ================= ADMIN PANEL ================= */}
        {user?.is_admin && (
          <div className="w-80 bg-white p-4 rounded-xl shadow space-y-3">

            <h2 className="font-bold text-lg">Add Session</h2>

            <input
              type="date"
              className="w-full border p-2 rounded"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <input
              type="time"
              className="w-full border p-2 rounded"
              value={heure}
              onChange={(e) => setHeure(e.target.value)}
            />
            <select
              className="w-full border p-2 rounded"
              value={sport}
              onChange={(e) => setSport(e.target.value)}
            >
              <option value="EMS">EMS</option>
              <option value="Cardio">Cardio</option>
              <option value="Musculation">Musculation</option>
            </select>

            <select
              className="w-full border p-2 rounded"
              value={coach}
              onChange={(e) => setCoach(e.target.value)}
            >
              <option value="">Select coach</option>
              {coaches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom} ({c.specialite})
                </option>
              ))}
            </select>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={solo}
                onChange={(e) => setSolo(e.target.checked)}
              />
              Solo session
            </label>

            <button
              onClick={handleCreate}
              className="bg-blue-500 hover:bg-blue-600 text-white w-full py-2 rounded-lg"
            >
              Create Session
            </button>

          </div>
        )}

        {/* ================= CALENDAR ================= */}
        <div className="flex-1 bg-white rounded-xl shadow p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            slotMinTime="08:00:00"
            slotMaxTime="21:00:00"
            allDaySlot={false}
            height="auto"
            eventClick={handleClick}
          />
        </div>

      </div>

      {/* ================= MODAL ================= */}
      {open && selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-center items-center">

          <div className="bg-white p-6 rounded-2xl w-[420px] space-y-4 shadow-2xl border">

            <h2 className="text-xl font-bold text-gray-900">Session Details</h2>

            <div className="space-y-2 text-sm text-gray-700">
              <p><b>Coach:</b> {selected.coach_nom}</p>
              <p><b>Sport:</b> {selected.sport}</p>
              <p><b>Date:</b> {selected.date}</p>
              <p><b>Time:</b> {String(selected.heure).slice(0, 5)}</p>
              <p><b>Capacity:</b> {selected.reservations}/{selected.capacite}</p>

              <p>
                <b>Solo:</b>
                <span className={selected.is_solo ? "text-green-500 ml-1" : "text-gray-400 ml-1"}>
                  {selected.is_solo ? "Yes" : "No"}
                </span>
              </p>
            </div>

            {/* ADMIN */}
            {user?.is_admin && (
              <div className="border-t pt-4 space-y-3">

                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full border p-2 rounded"
                />

                <input
                  type="time"
                  value={editHeure}
                  onChange={(e) => setEditHeure(e.target.value)}
                  className="w-full border p-2 rounded"
                />

                <button
                  onClick={async () => {
                    await client.put(`/seances/${selected.id}`, {
                      date: editDate,
                      heure: editHeure,
                    })
                    toast.success("Updated")
                    load()
                    setOpen(false)
                  }}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg"
                >
                  Reschedule
                </button>

                <button
                  onClick={async () => {
                    await client.delete(`/seances/${selected.id}`)
                    toast.success("Deleted")
                    load()
                    setOpen(false)
                  }}
                  className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                >
                  Delete
                </button>

              </div>
            )}

            <button
              onClick={() => setOpen(false)}
              className="w-full bg-gray-200 hover:bg-gray-300 py-2 rounded-lg"
            >
              Close
            </button>

          </div>
        </div>
      )}
    </div>
  )
}