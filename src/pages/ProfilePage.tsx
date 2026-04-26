import { Navbar } from '../components/Navbar'
import { useAuth } from '../auth/AuthContext'

export function ProfilePage() {
  const { user } = useAuth()
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">My Profile</h1>
        <p className="mt-1 text-ios-subtext">Your account details.</p>
        <section className="ios-card mt-6 p-6">
          <dl className="grid grid-cols-1 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
            <dt className="text-sm font-medium text-ios-subtext">Email</dt>
            <dd className="sm:col-span-2 text-ios-text">{user?.email}</dd>
            <dt className="text-sm font-medium text-ios-subtext">Roles</dt>
            <dd className="sm:col-span-2">
              <div className="flex flex-wrap gap-2">
                {(user?.roles ?? []).length === 0 ? (
                  <span className="text-ios-subtext">—</span>
                ) : (
                  user!.roles.map((r) => (
                    <span key={r} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-ios-text">
                      {r}
                    </span>
                  ))
                )}
              </div>
            </dd>
          </dl>
        </section>
      </main>
    </>
  )
}
