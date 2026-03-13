// lib/auth.js
import Cookies from 'js-cookie'
import axios from 'axios'

const TOKEN_KEY = 'hms_token'
const USER_KEY  = 'hms_user'

export function saveAuth(token, user) {
  Cookies.set(TOKEN_KEY, token, { expires: 1 })
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getToken() {
  return Cookies.get(TOKEN_KEY)
}

export function getUser() {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
}

export function clearAuth() {
  Cookies.remove(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isLoggedIn() {
  return !!getToken()
}

export function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Axios instance with auth
export const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      clearAuth()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
