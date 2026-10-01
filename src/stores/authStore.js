import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api, ensureCsrfCookie } from '@/boot/api'
import { useUserStore } from '@/stores/userStore'
import { mapAuthUserToProfile } from '@/utils/authUser'

const AUTH_SYNC_KEY = 'hris_auth_sync'
const RETURN_ROUTE_KEY = 'hris_auth_return_route'
const LAST_ACTIVITY_KEY = 'hris_last_activity'
export const IDLE_TIMEOUT_MS = 10 * 60 * 1000

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(false)
  const sessionChecked = ref(false)
  let syncListenerRegistered = false
  let fetchMePromise = null

  const isAuthenticated = computed(() => !!user.value)

  function syncProfileStore(authUser) {
    const userStore = useUserStore()
    if (!authUser) {
      userStore.resetProfile()
      return
    }

    userStore.updateProfile(mapAuthUserToProfile(authUser))
  }

  function setUser(newUser) {
    user.value = newUser
    syncProfileStore(newUser)
    if (newUser) {
      touchActivity()
    }
  }

  function clearUser() {
    user.value = null
    syncProfileStore(null)
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LAST_ACTIVITY_KEY)
    }
  }

  function broadcastAuthChange(type) {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(AUTH_SYNC_KEY, JSON.stringify({ type, timestamp: Date.now() }))
  }

  function rememberCurrentRoute() {
    if (typeof window === 'undefined' || window.location.hash === '#/login') return

    const route = window.location.hash.replace(/^#/, '') || '/'
    window.sessionStorage.setItem(RETURN_ROUTE_KEY, route)
  }

  function consumeRememberedRoute() {
    if (typeof window === 'undefined') return null

    const route = window.sessionStorage.getItem(RETURN_ROUTE_KEY)
    if (!route) return null

    window.sessionStorage.removeItem(RETURN_ROUTE_KEY)
    return route
  }

  function restoreRememberedRoute() {
    if (typeof window === 'undefined' || window.location.hash !== '#/login') return

    const route = consumeRememberedRoute()
    if (!route) return

    window.location.hash = `#${route}`
  }

  function touchActivity() {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()))
  }

  function getLastActivity() {
    if (typeof window === 'undefined') return Date.now()
    const raw = window.localStorage.getItem(LAST_ACTIVITY_KEY)
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : Date.now()
  }

  function isIdleExpired() {
    return Date.now() - getLastActivity() >= IDLE_TIMEOUT_MS
  }

  function initializeAuthSync() {
    if (syncListenerRegistered || typeof window === 'undefined') return

    window.addEventListener('storage', (event) => {
      if (event.key !== AUTH_SYNC_KEY || !event.newValue) return

      try {
        const change = JSON.parse(event.newValue)
        if (change.type === 'login') {
          fetchMe({ force: true }).then((loggedInUser) => {
            if (loggedInUser) restoreRememberedRoute()
          })
        } else if (change.type === 'logout') {
          rememberCurrentRoute()
          clearUser()
          if (window.location.hash !== '#/login') {
            window.location.hash = '#/login'
          }
        }
      } catch {
        // Ignore malformed cross-tab messages.
      }
    })

    syncListenerRegistered = true
  }

  async function fetchMe({ force = false } = {}) {
    if (user.value && !force && sessionChecked.value) {
      return user.value
    }

    if (fetchMePromise) {
      return fetchMePromise
    }

    fetchMePromise = (async () => {
      loading.value = true
      try {
        const { data } = await api.get('/me')
        const loggedInUser = data.user || data.data || data
        setUser(loggedInUser)

        if (isIdleExpired()) {
          await logout()
          return null
        }

        return loggedInUser
      } catch {
        clearUser()
        return null
      } finally {
        sessionChecked.value = true
        loading.value = false
      }
    })()

    try {
      return await fetchMePromise
    } finally {
      fetchMePromise = null
    }
  }

  const isSuperadmin = computed(
    () =>
      String(user.value?.role || '')
        .trim()
        .toLowerCase() === 'super admin',
  )

  async function login(credentials) {
    await ensureCsrfCookie()
    const { data } = await api.post('/login', credentials)
    setUser(data.user || data.data || data)
    sessionChecked.value = true
    touchActivity()
    broadcastAuthChange('login')
    return user.value
  }

  async function logout() {
    try {
      await api.post('/logout')
    } catch {
      // Session may already be gone.
    } finally {
      rememberCurrentRoute()
      clearUser()
      sessionChecked.value = true
      broadcastAuthChange('logout')
    }
  }

  async function updateProfile(payload) {
    const { data } = await api.post('/me', payload)
    const updatedUser = data.user || data.data || data
    setUser(updatedUser)
    return updatedUser
  }

  async function changePassword(payload) {
    await api.post('/me/password', payload)
  }

  initializeAuthSync()

  return {
    user,
    loading,
    sessionChecked,
    isAuthenticated,
    isSuperadmin,
    setUser,
    clearUser,
    initializeAuthSync,
    rememberCurrentRoute,
    consumeRememberedRoute,
    restoreRememberedRoute,
    touchActivity,
    getLastActivity,
    isIdleExpired,
    fetchMe,
    login,
    logout,
    updateProfile,
    changePassword,
  }
})
