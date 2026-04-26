import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function SignupPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await register({ email, username, password })
      navigate('/dashboard', { replace: true })
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string; fields?: Record<string, string> } } })
        ?.response?.data
      if (data?.fields) {
        setError(
          Object.entries(data.fields)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' · '),
        )
      } else {
        setError(data?.message ?? 'Registration failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="ios-card w-full max-w-md p-8">
        <h1 className="mb-1 text-center text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="mb-6 text-center text-sm text-ios-subtext">It only takes a minute.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="ios-label">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="ios-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="username" className="ios-label">Username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              minLength={3}
              maxLength={50}
              className="ios-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="ios-label">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              className="ios-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          <button type="submit" className="ios-btn w-full" disabled={submitting}>
            {submitting ? 'Creating…' : 'Sign up'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-ios-subtext">
          Already have an account? <Link to="/login" className="ios-link font-medium">Sign in</Link>
        </p>
      </div>
    </main>
  )
}
