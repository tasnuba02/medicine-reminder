import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/medicines', label: 'Medicines' },
  { to: '/history', label: 'History' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-teal-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-capsule bg-teal-600 text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.5 20.5 3.5 13.5a5 5 0 1 1 7-7l7 7a5 5 0 1 1-7 7Z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="m8 8 8 8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold text-ink">MediPulse</span>
        </div>

        <nav className="hidden items-center gap-1 sm:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-capsule px-4 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-teal-600 text-white' : 'text-ink/60 hover:bg-teal-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink/60 md:inline">
            {user?.displayName || user?.email}
          </span>
          <button onClick={handleLogout} className="btn-secondary !px-4 !py-2">
            Log out
          </button>
        </div>
      </div>

      <nav className="flex items-center justify-around border-t border-teal-100 sm:hidden">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `flex-1 py-2.5 text-center text-sm font-semibold transition ${
                isActive ? 'text-teal-700' : 'text-ink/50'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
