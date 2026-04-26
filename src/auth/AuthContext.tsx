import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'
import { tokenStorage } from './tokenStorage'
import { authApi, LoginPayload, RegisterPayload } from '../api/client'

const ADMIN_ROLE = 'Admin'

interface JwtPayload {
  sub: string
  roles?: string[]
  exp: number
  iat: number
}

export interface AuthUser {
  email: string
  roles: string[]
}

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isAdmin: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function decodeUser(token: string): AuthUser | null {
  try {
    const decoded = jwtDecode<JwtPayload>(token)
    if (!decoded.exp || decoded.exp * 1000 < Date.now()) {
      return null
    }
    return {
      email: decoded.sub,
      roles: decoded.roles ?? [],
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      const decoded = decodeUser(token)
      if (decoded) {
        setUser(decoded)
      } else {
        tokenStorage.clearTokens()
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (payload: LoginPayload) => {
    const { access_token, refresh_token } = await authApi.login(payload)
    tokenStorage.setTokens(access_token, refresh_token)
    const decoded = decodeUser(access_token)
    if (!decoded) throw new Error('Received an invalid token from the server')
    setUser(decoded)
  }

  const register = async (payload: RegisterPayload) => {
    const { access_token, refresh_token } = await authApi.register(payload)
    tokenStorage.setTokens(access_token, refresh_token)
    const decoded = decodeUser(access_token)
    if (!decoded) throw new Error('Received an invalid token from the server')
    setUser(decoded)
  }

  const logout = () => {
    tokenStorage.clearTokens()
    setUser(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.roles.includes(ADMIN_ROLE) ?? false,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
