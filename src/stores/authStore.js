import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api, ensureCsrfCookie } from '@/boot/api'
import { useUserStore } from '@/stores/userStore'
import { useReportsStore } from '@/stores/reportsStore'
import { mapAuthUserToProfile } from '@/utils/authUser'

const AUTH_SYNC_KEY = 'hris_auth_sync'
const RETURN_ROUTE_KEY = 'hris_auth_return_route'
const LAST_ACTIVITY_KEY = 'hris_last_activity'
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000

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
        const lastActivity = getLastActivity()

        setUser(loggedInUser)

        if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
          await logout()
          return null
        }

        // Prefetch report schema when session restored
        useReportsStore()
          .fetchSchema()
          .catch(() => {})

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
        .toLowerCase() === 'superadmin',
  )

  const PERMISSION_ACTIONS = ['view', 'add', 'edit', 'delete', 'print']

  function normalizePermissionFlags(flags) {
    if (!flags || typeof flags !== 'object') return null

    return PERMISSION_ACTIONS.reduce((acc, action) => {
      // The API exposes DB-style columns (`tview`); PermissionService uses `view`.
      const raw = flags[action] ?? flags[`t${action}`]
      acc[action] = raw === true || Number(raw) === 1
      return acc
    }, {})
  }

  const permissions = computed(() => {
    const raw = user.value?.permissions
    if (!raw || typeof raw !== 'object') return {}

    const result = {}
    const assign = (mkey, flags) => {
      const normalized = normalizePermissionFlags(flags)
      if (normalized) result[mkey] = normalized
    }

    if (Array.isArray(raw)) {
      raw.forEach((entry) => {
        if (!entry || typeof entry !== 'object') return
        Object.entries(entry).forEach(([mkey, flags]) => assign(mkey, flags))
      })
    } else {
      Object.entries(raw).forEach(([mkey, flags]) => assign(mkey, flags))
    }

    return result
  })

  function can(mkey, action = 'view') {
    if (!user.value) return false
    if (isSuperadmin.value) return true

    const resolved = String(action ?? '')
      .trim()
      .toLowerCase()
    if (!PERMISSION_ACTIONS.includes(resolved)) return false

    return Boolean(permissions.value[mkey]?.[resolved])
  }

  // True when the user may view at least one of the given module keys.
  function canAny(mkeys) {
    if (!user.value) return false
    if (isSuperadmin.value) return true

    const list = Array.isArray(mkeys) ? mkeys : [mkeys]
    return list.some((mkey) => can(mkey, 'view'))
  }

  async function login(credentials) {
    await ensureCsrfCookie()
    const { data } = await api.post('/login', credentials)
    setUser(data.user || data.data || data)
    sessionChecked.value = true
    touchActivity()
    broadcastAuthChange('login')

    // Prefetch report schema in background
    useReportsStore()
      .fetchSchema()
      .catch(() => {})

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
      useReportsStore().reset()
      sessionChecked.value = true
      broadcastAuthChange('logout')
    }
  }

  async function updateProfile(payload) {
    const formData = new FormData()
    const fallbackPayload = {}
    let hasFileUpload = false

    for (const [key, value] of Object.entries(payload)) {
      if (value === undefined || value === null) continue

      if (value instanceof File) {
        formData.append(key, value, value.name)
        hasFileUpload = true
      } else {
        formData.append(key, value)
        fallbackPayload[key] = value
      }
    }

    const { data } = await api.post('/profile/update', formData)
    const responseUser = data.user || data.data
    const refreshedUser = hasFileUpload ? await fetchMe({ force: true }) : null
    const updatedUser =
      refreshedUser && typeof refreshedUser === 'object'
        ? refreshedUser
        : responseUser && typeof responseUser === 'object'
          ? { ...user.value, ...responseUser }
          : { ...user.value, ...fallbackPayload }

    setUser(updatedUser)
    return updatedUser
  }

  async function uploadPhoto(personalInfoId, file) {
    const formData = new FormData()
    formData.append('profile_pic', file)
    const { data } = await api.post(`/pds/${personalInfoId}/upload-photo`, formData)
    await fetchMe({ force: true }) // refresh so the new photo path comes from the server
    return data
  }

  async function removeEmployeePhoto(personalInfoId) {
    const { data } = await api.delete(`/pds/${personalInfoId}/upload-photo`)
    await fetchMe({ force: true }) // refresh so the cleared photo path comes from the server
    return data
  }

  async function changePassword(payload) {
    await api.post('/profile/change-password', payload)
  }

  initializeAuthSync()

  return {
    user,
    loading,
    sessionChecked,
    isAuthenticated,
    isSuperadmin,
    permissions,
    can,
    canAny,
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
    uploadPhoto,
    removeEmployeePhoto,
    changePassword,
  }
})
