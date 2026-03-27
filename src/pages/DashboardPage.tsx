import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import client from '@/api/client'

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const COLORS = {
  EMS: 'bg-purple-500',
  Cardio: 'bg-green-500',
  Musculation: 'bg-blue-500',
}
  const load = async () => {
    const res = await client.get('/dashboard/')
    setData(res.data)
  }

  useEffect(() => {
    load()
  }, [])

  if (!data) return <div className="p-6">Loading...</div>

  return (
    <div>
      <Navbar />

      <div className="max-w-6xl mx-auto p-6 space-y-6">

        <h1 className="text-3xl font-bold">Dashboard</h1>

        {/* CARDS */}
        <div className="grid grid-cols-4 gap-4">

          <Card title="Total Coaches" value={data.total_coaches} />
          <Card title="Active Coaches" value={data.active_coaches} />
          <Card title="On Holiday" value={data.on_holiday} />
          <Card title="Total Sessions" value={data.sessions} />

        </div>

        {/* SPORTS */}
        

<div className="grid grid-cols-3 gap-4">

  {Object.entries(data.sports).map(([sport, values]: any) => (
    <div
      key={sport}
      className={`${COLORS[sport as keyof typeof COLORS]} text-white p-6 rounded-2xl shadow`}
    >
      <p className="text-sm opacity-80">{sport}</p>

      <p className="text-2xl font-bold mt-2">
        {values.coaches} coache(s)
      </p>

      <p className="text-2xl font-bold">
        {values.sessions} session(s)
      </p>
    </div>
  ))}

</div>

      </div>
    </div>
  )
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow hover:shadow-lg transition">
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}

function SportCard({ title, value, color }: any) {
  return (
    <div className={`${color} text-white p-6 rounded-2xl shadow`}>
      <p className="text-sm opacity-80">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}