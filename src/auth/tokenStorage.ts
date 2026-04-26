import Cookies from 'js-cookie'

const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

const cookieOptions: Cookies.CookieAttributes = {
  expires: 7,
  sameSite: 'strict',
  secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
  path: '/',
}

export const tokenStorage = {
  getAccessToken: (): string | undefined => Cookies.get(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | undefined => Cookies.get(REFRESH_TOKEN_KEY),
  setTokens: (accessToken: string, refreshToken: string): void => {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken, cookieOptions)
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, cookieOptions)
  },
  clearTokens: (): void => {
    Cookies.remove(ACCESS_TOKEN_KEY, { path: '/' })
    Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' })
  },
}
