import { Navbar } from '../components/Navbar'
import { useAuth } from '../auth/AuthContext'

export function DashboardPage() {
  const { user } = useAuth()
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome, {user?.email}</h1>
        <p className="mt-2 text-ios-subtext">You are signed in. This is your dashboard.</p>
      </main>
    </>
  )
}
