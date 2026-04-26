import { FormEvent, useEffect, useState } from 'react'
import { Navbar } from '../components/Navbar'
import { adminApi, AdminRole, AdminUser } from '../api/client'

function readError(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { message?: string; fields?: Record<string, string> } } })
    ?.response?.data
  if (data?.fields) {
    return Object.entries(data.fields).map(([k, v]) => `${k}: ${v}`).join(' · ')
  }
  return data?.message ?? fallback
}

export function UserManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [roles, setRoles] = useState<AdminRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [newEmail, setNewEmail] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newUserRoles, setNewUserRoles] = useState<string[]>([])
  const [creatingUser, setCreatingUser] = useState(false)

  const [newRoleName, setNewRoleName] = useState('')
  const [creatingRole, setCreatingRole] = useState(false)

  const refresh = async () => {
    try {
      setLoading(true)
      const [u, r] = await Promise.all([adminApi.listUsers(), adminApi.listRoles()])
      setUsers(u)
      setRoles(r)
    } catch (err: unknown) {
      setError(readError(err, 'Failed to load data'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setCreatingUser(true)
    try {
      await adminApi.createUser({
        email: newEmail,
        username: newUsername,
        password: newPassword,
        roles: newUserRoles,
      })
      setNewEmail('')
      setNewUsername('')
      setNewPassword('')
      setNewUserRoles([])
      await refresh()
    } catch (err: unknown) {
      setError(readError(err, 'Failed to create user'))
    } finally {
      setCreatingUser(false)
    }
  }

  const handleCreateRole = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setCreatingRole(true)
    try {
      await adminApi.createRole({ name: newRoleName })
      setNewRoleName('')
      await refresh()
    } catch (err: unknown) {
      setError(readError(err, 'Failed to create role'))
    } finally {
      setCreatingRole(false)
    }
  }

  const handleAssignRoles = async (userId: string, selected: string[]) => {
    if (selected.length === 0) {
      setError('A user must have at least one role.')
      return
    }
    setError(null)
    try {
      await adminApi.assignRoles(userId, selected)
      await refresh()
    } catch (err: unknown) {
      setError(readError(err, 'Failed to update roles'))
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    setError(null)
    try {
      await adminApi.deleteUser(userId)
      await refresh()
    } catch (err: unknown) {
      setError(readError(err, 'Failed to delete user'))
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">User Management</h1>
          <p className="mt-1 text-ios-subtext">Manage users and roles for your application.</p>
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="font-medium underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="ios-card p-6">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Add user</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label htmlFor="new-email" className="ios-label">Email</label>
                <input
                  id="new-email"
                  type="email"
                  className="ios-input"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="new-username" className="ios-label">Username</label>
                <input
                  id="new-username"
                  type="text"
                  minLength={3}
                  maxLength={50}
                  className="ios-input"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="new-password" className="ios-label">Password</label>
                <input
                  id="new-password"
                  type="password"
                  minLength={8}
                  className="ios-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <span className="ios-label">Roles</span>
                {roles.length === 0 ? (
                  <p className="text-sm text-ios-subtext">No roles available — create one first.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {roles.map((role) => {
                      const checked = newUserRoles.includes(role.name)
                      return (
                        <label
                          key={role.id}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                            checked
                              ? 'border-ios-blue bg-ios-blue/10 text-ios-text'
                              : 'border-gray-200 text-ios-text hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="accent-ios-blue"
                            checked={checked}
                            onChange={(e) =>
                              setNewUserRoles((prev) =>
                                e.target.checked ? [...prev, role.name] : prev.filter((r) => r !== role.name),
                              )
                            }
                          />
                          {role.name}
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="ios-btn w-full"
                disabled={creatingUser || newUserRoles.length === 0}
              >
                {creatingUser ? 'Creating…' : 'Create user'}
              </button>
            </form>
          </section>

          <section className="ios-card p-6">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Add role</h2>
            <form onSubmit={handleCreateRole} className="space-y-4">
              <div>
                <label htmlFor="new-role" className="ios-label">Role name</label>
                <input
                  id="new-role"
                  type="text"
                  minLength={2}
                  maxLength={50}
                  className="ios-input"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="ios-btn w-full" disabled={creatingRole}>
                {creatingRole ? 'Creating…' : 'Create role'}
              </button>
            </form>
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ios-subtext">
                Existing roles
              </h3>
              <div className="flex flex-wrap gap-2">
                {roles.length === 0 ? (
                  <p className="text-sm text-ios-subtext">No roles yet.</p>
                ) : (
                  roles.map((r) => (
                    <span key={r.id} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-ios-text">
                      {r.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>

        <section className="ios-card mt-8 overflow-hidden">
          <header className="border-b border-ios-border px-6 py-4">
            <h2 className="text-lg font-semibold tracking-tight">Users</h2>
          </header>
          {loading ? (
            <div className="px-6 py-8 text-ios-subtext">Loading…</div>
          ) : users.length === 0 ? (
            <div className="px-6 py-8 text-ios-subtext">No users yet.</div>
          ) : (
            <ul className="divide-y divide-ios-border">
              {users.map((u) => (
                <UserRow
                  key={u.id}
                  user={u}
                  roles={roles}
                  onAssignRoles={handleAssignRoles}
                  onDelete={handleDeleteUser}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  )
}

function UserRow({
  user,
  roles,
  onAssignRoles,
  onDelete,
}: {
  user: AdminUser
  roles: AdminRole[]
  onAssignRoles: (id: string, selected: string[]) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [selected, setSelected] = useState<string[]>(user.roles)
  const [saving, setSaving] = useState(false)
  const dirty = [...selected].sort().join(',') !== [...user.roles].sort().join(',')

  const save = async () => {
    setSaving(true)
    await onAssignRoles(user.id, selected)
    setSaving(false)
  }

  return (
    <li className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 lg:flex-1">
        <div className="truncate font-medium text-ios-text">{user.email}</div>
        <div className="truncate text-sm text-ios-subtext">@{user.username}</div>
      </div>
      <div className="flex flex-wrap items-center gap-2 lg:flex-1 lg:justify-center">
        {roles.map((role) => {
          const checked = selected.includes(role.name)
          return (
            <label
              key={role.id}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm transition-colors ${
                checked
                  ? 'border-ios-blue bg-ios-blue/10 text-ios-text'
                  : 'border-gray-200 text-ios-text hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                className="accent-ios-blue"
                checked={checked}
                onChange={(e) =>
                  setSelected((prev) =>
                    e.target.checked ? [...prev, role.name] : prev.filter((r) => r !== role.name),
                  )
                }
              />
              {role.name}
            </label>
          )
        })}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={save} disabled={!dirty || saving} className="ios-btn-secondary">
          {saving ? 'Saving…' : 'Save roles'}
        </button>
        <button onClick={() => onDelete(user.id)} className="ios-btn-danger">
          Delete
        </button>
      </div>
    </li>
  )
}
