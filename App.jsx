import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Medicines from './pages/Medicines'
import History from './pages/History'
import { firebaseConfigured } from './firebase'

function SetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-4">
      <div className="card max-w-md p-8 text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-capsule bg-amber-100 text-amber-700">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="font-display text-xl font-bold text-ink">Firebase setup needed</h1>
        <p className="mt-2 text-sm text-ink/60">
          Copy <code className="rounded bg-teal-50 px-1.5 py-0.5">.env.example</code> to{' '}
          <code className="rounded bg-teal-50 px-1.5 py-0.5">.env</code> and add your Firebase
          project credentials, then restart the dev server. See <code className="rounded bg-teal-50 px-1.5 py-0.5">README.md</code> for step-by-step instructions.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  if (!firebaseConfigured) {
    return <SetupNotice />
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/medicines"
            element={
              <ProtectedRoute>
                <Medicines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
