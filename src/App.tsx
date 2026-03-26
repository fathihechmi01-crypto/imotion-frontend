import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import ReservationPage from './pages/ReservationPage'
import DashboardPage from './pages/DashboardPage'
import CoachesPage from './pages/CoachesPage'
import PrivateRoute from './components/PrivateRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/"         element={<Navigate to="/login" replace />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<PrivateRoute />}>
        <Route path="/home"        element={<HomePage />} />
        <Route path="/reservation" element={<ReservationPage />} />
        <Route path="/dashboard"   element={<DashboardPage />} />
        <Route path="/coaches" element={<CoachesPage />} />
      </Route>
    </Routes>
  )
}
