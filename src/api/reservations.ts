import client from './client'

export const getMyReservations = () => client.get('/reservations')

export const createReservation = (seance_id: number) =>
  client.post('/reservations', { seance_id })

export const cancelReservation = (id: number) => client.delete(`/reservations/${id}`)
