import client from './client'

export const getCoaches = () => client.get('/coaches')

export const getCoachesBySport = (sport: string) =>
  client.get(`/coaches/sport/${sport}`)

export const createCoach = (data: { nom: string; specialite: string; telephone: string }) =>
  client.post('/coaches', data)
