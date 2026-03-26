import client from './client'

export const login = (email: string, mot_de_passe: string) =>
  client.post<{ access_token: string }>('/auth/login', { email, mot_de_passe })

export const register = (data: {
  nom: string; email: string; mot_de_passe: string; telephone?: string
}) => client.post('/auth/register', data)

export const getMe = () => client.get('/users/me')
