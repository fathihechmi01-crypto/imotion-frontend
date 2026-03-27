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
  const [sport, setSport] = useState('EMS')
  const [solo, setSolo] = useState(false)

  const [coaches, setCoaches] = useState<any[]>([])
  const [myReservations, setMyReservations] = useState<any[]>([])
  const [bookingType, setBookingType] = useState<'solo' | 'group'>('group')

  const [editDate, setEditDate] = useState('')
  const [editHeure, setEditHeure] = useState('09:00')

  // 🔄 LOAD SESSIONS
  const load = async () => {
    const { data } = await client.get('/seances/')
    const api = calendarRef.current?.getApi()
    api?.removeAllEvents()

    data.forEach((s: any) => {
      const start = `${s.date}T${String(s.heure).slice(0, 5)}`

      api?.addEvent({
        id: String(s.id),
        title: `${s.coach_nom} (${s.reservations}/${s.capacite})`,
        start,
        end: new Date(new Date(start).getTime() + 2 * 60 * 60 * 1000),
        backgroundColor: COLORS[s.sport] || '#555',
        textColor: 'white',
        extendedProps: s,
      })
    })
  }

  // 🔄 LOAD COACHES
  const loadCoaches = async () => {
    const { data } = await client.get('/coaches/')
    setCoaches(data)
  }

  // 🔄 LOAD MY BOOKINGS
  const loadReservations = async () => {
    const { data } = await client.get('/reservations/')
    setMyReservations(data)
  }

  useEffect(() => {
    load()
    loadCoaches()
    loadReservations()
  }, [])

  // 🎯 FILTER COACHES
  const filteredCoaches = coaches.filter(
    (c) =>
      c.specialite === sport &&
      c.is_active &&
      !c.is_on_holiday
  )

  // ➕ CREATE SESSION (ADMIN)
  const handleCreate = async () => {
    if (!date || !heure || !coach || !sport) {
      toast.error("Fill all fields")
      return
    }

    try {
      await client.post('/seances/', {
        date,
        heure,
        coach_id: Number(coach),
        sport,
        is_solo: solo,
      })

      toast.success("Session created")
      setDate('')
      setCoach('')
      setSolo(false)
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
    setBookingType('group')
    setOpen(true)
  }

  // 🧠 HELPERS
  const isBooked = selected
    ? myReservations.some((r) => r.seance_id === selected.id)
    : false

  const isSoloAvailable =
    selected &&
    selected.is_solo &&
    selected.reservations === 0

  const isCancelable = () => {
    if (!selected) return false
    const date = new Date(`${selected.date}T${selected.heure}`)
    return (date.getTime() - Date.now()) > 2 * 60 * 60 * 1000
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6 flex gap-6">

        {/* ================= ADMIN PANEL ================= */}
        {user?.is_admin === 1 && (
          <div className="w-80 bg-white p-5 rounded-2xl shadow space-y-4">

            <h2 className="font-bold text-lg">Add Session</h2>

            <input type="date" className="w-full border p-2 rounded-lg"
              value={date} onChange={(e) => setDate(e.target.value)} />

            <input type="time" className="w-full border p-2 rounded-lg"
              value={heure} onChange={(e) => setHeure(e.target.value)} />

            <select className="w-full border p-2 rounded-lg"
              value={sport}
              onChange={(e) => { setSport(e.target.value); setCoach('') }}>
              <option value="EMS">EMS</option>
              <option value="Cardio">Cardio</option>
              <option value="Musculation">Musculation</option>
            </select>

            <select className="w-full border p-2 rounded-lg"
              value={coach}
              onChange={(e) => setCoach(e.target.value)}>
              <option value="">Select coach</option>
              {filteredCoaches.map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>

            <label className="flex gap-2 text-sm">
              <input type="checkbox"
                checked={solo}
                onChange={(e) => setSolo(e.target.checked)} />
              Solo session
            </label>

            <button onClick={handleCreate}
              className="bg-blue-500 text-white w-full py-2 rounded-lg">
              Create Session
            </button>

          </div>
        )}

        {/* ================= CALENDAR ================= */}
        <div className="flex-1 bg-white rounded-2xl shadow p-4">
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
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center">

          <div className="bg-white p-6 rounded-2xl w-[420px] space-y-4 shadow-xl">

            <h2 className="text-xl font-bold">Session Details</h2>

            <div className="text-sm space-y-1">
              <p><b>Coach:</b> {selected.coach_nom}</p>
              <p><b>Sport:</b> {selected.sport}</p>
              <p><b>Date:</b> {selected.date}</p>
              <p><b>Time:</b> {String(selected.heure).slice(0, 5)}</p>
              <p><b>Capacity:</b> {selected.reservations}/{selected.capacite}</p>
            </div>

            {/* CLIENT */}
            {user?.is_admin !== 1 && (
              <div className="space-y-3">

                {!isBooked ? (
                  <>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setBookingType('group')}
                        className={`px-3 py-1 rounded ${
                          bookingType === 'group'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-200'
                        }`}
                      >
                        👥 Group
                      </button>

                      <button
                        disabled={!isSoloAvailable}
                        onClick={() => setBookingType('solo')}
                        className={`px-3 py-1 rounded ${
                          bookingType === 'solo'
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-200'
                        } ${!isSoloAvailable ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        👤 Solo
                      </button>
                    </div>

{/* ✅ ADD HERE 👇 */}
{selected.is_solo && selected.reservations > 0 && (
  <p className="text-xs text-red-400 mt-1">
    Solo already taken
  </p>
)}

                    <button
                      onClick={async () => {
                        try {
                          await client.post('/reservations/', {
                            seance_id: selected.id,
                            is_solo: bookingType === 'solo',
                          })
                          toast.success("Booked")
                          setOpen(false)
                          load()
                          loadReservations()
                        } catch (e: any) {
                          toast.error(e.response?.data?.detail || "Error")
                        }
                      }}
                      className="w-full bg-green-500 text-white py-2 rounded-lg"
                    >
                      Book
                    </button>
                  </>
                ) : (
                  <button
                    disabled={!isCancelable()}
                    onClick={async () => {
                      try {
                        const r = myReservations.find(
                          (x) => x.seance_id === selected.id
                        )
                        await client.delete(`/reservations/${r.id}`)
                        toast.success("Cancelled")
                        setOpen(false)
                        load()
                        loadReservations()
                      } catch (e: any) {
                        toast.error(e.response?.data?.detail || "Error")
                      }
                    }}
                    className="w-full bg-red-500 text-white py-2 rounded-lg"
                  >
                    Cancel Booking
                  </button>
                )}

              </div>
            )}

            {/* ADMIN */}
            {user?.is_admin === 1 && (
              <div className="space-y-3">

                <input type="date" value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full border p-2 rounded-lg" />

                <input type="time" value={editHeure}
                  onChange={(e) => setEditHeure(e.target.value)}
                  className="w-full border p-2 rounded-lg" />

                <button
                  onClick={async () => {
                    try {
                      await client.put(`/seances/${selected.id}`, {
                        date: editDate,
                        heure: editHeure,
                      })
                      toast.success("Updated")
                      load()
                      setOpen(false)
                    } catch {
                      toast.error("Update failed")
                    }
                  }}
                  className="w-full bg-yellow-500 text-white py-2 rounded-lg"
                >
                  Reschedule
                </button>

                <button
                  onClick={async () => {
                    try {
                      await client.delete(`/seances/${selected.id}`)
                      toast.success("Deleted")
                      load()
                      setOpen(false)
                    } catch (e: any) {
                      toast.error(e.response?.data?.detail || "Delete failed")
                    }
                  }}
                  className="w-full bg-red-500 text-white py-2 rounded-lg"
                >
                  Delete
                </button>

              </div>
            )}

            <button
              onClick={() => setOpen(false)}
              className="w-full bg-gray-200 py-2 rounded-lg"
            >
              Close
            </button>

          </div>
        </div>
      )}
    </div>
  )
}