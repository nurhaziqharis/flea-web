import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Navbar() {
  const { logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-ios-text' : 'text-ios-subtext hover:text-ios-text'
    }`

  return (
    <nav className="sticky top-0 z-10 border-b border-ios-border bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link to="/dashboard" className="text-base font-semibold tracking-tight text-ios-text">
          Flea
        </Link>
        <div className="flex items-center gap-6">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            My Profile
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/users" className={linkClass}>
              User Management
            </NavLink>
          )}
          <button onClick={handleLogout} type="button" className="ios-btn-danger">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}
