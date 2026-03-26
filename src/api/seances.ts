import client from './client'

export const getSeances = () => client.get('/seances')

export const createSeance = (data: {
  date: string
  heure: string
  sport: string
  coach_id: number   // ✅ ADD THIS
  is_solo: boolean   // ✅ ADD THIS
}) =>
  client.post('/seances/', data)

export const deleteSeance = (id: number) =>
  client.delete(`/seances/${id}`)

// ✅ NEW
export const updateSeance = (id: number, data: { date: string; heure: string; sport: string }) =>
  client.put(`/seances/${id}`, data)