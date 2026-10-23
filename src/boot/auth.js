import { defineBoot } from '#q-app'
import { Notify } from 'quasar'
import { api } from '@/boot/api'
import { useAuthStore, IDLE_TIMEOUT_MS } from '@/stores/authStore'
import { safeInternalPath } from '@/utils/authUser'

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click']
const IDLE_CHECK_MS = 5000

export default defineBoot(({ router }) => {
  const authStore = useAuthStore()
  let idleCheckId = null
  let loggingOutForIdle = false

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const status = error.response?.status
      const url = String(error.config?.url || '')
      const skipAuthRedirect =
        url.includes('/login') ||
        url.includes('/logout') ||
        url.includes('/me') ||
        url.includes('/sanctum/csrf-cookie')

      if (status === 401 && !skipAuthRedirect && authStore.isAuthenticated) {
        authStore.clearUser()
        const current = router.currentRoute.value
        if (current.path !== '/login') {
          await router.replace({
            path: '/login',
            query: { redirect: current.fullPath },
          })
        }
      }

      return Promise.reject(error)
    },
  )

  router.beforeEach(async (to) => {
    if (!authStore.sessionChecked) {
      await authStore.fetchMe()
    }

    if (to.meta.public) {
      if (to.path === '/login' && authStore.isAuthenticated) {
        const redirect = safeInternalPath(to.query.redirect)
        return redirect === '/' ? { path: '/dashboard' } : redirect
      }

      return true
    }

    if (!authStore.isAuthenticated) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      }
    }

    if (authStore.isIdleExpired()) {
      await handleIdleLogout('expired-session')
      return {
        path: '/login',
        query: { reason: 'idle', redirect: to.fullPath },
      }
    }

    // check permissions then boom!
    if (to.meta.module && to.meta.action) {
      const hasAccess = authStore.can(to.meta.module, to.meta.action)

      if (!hasAccess) {
        return { path: to.meta.fallback || '/' }
      }
    }

    authStore.touchActivity()
    return true
  })

  function startIdleWatch() {
    if (typeof window === 'undefined' || idleCheckId) return

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, onUserActivity, { passive: true })
    })
    document.addEventListener('visibilitychange', onVisibilityChange)

    idleCheckId = window.setInterval(() => {
      void checkIdleTimeout()
    }, IDLE_CHECK_MS)
  }

  function onUserActivity() {
    if (!authStore.isAuthenticated) return
    authStore.touchActivity()
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') {
      void checkIdleTimeout()
    }
  }

  async function checkIdleTimeout() {
    if (!authStore.isAuthenticated || loggingOutForIdle) return
    if (Date.now() - authStore.getLastActivity() < IDLE_TIMEOUT_MS) return
    await handleIdleLogout('timeout')
  }

  async function handleIdleLogout() {
    if (loggingOutForIdle || !authStore.isAuthenticated) return

    loggingOutForIdle = true
    const current = router.currentRoute.value

    try {
      await authStore.logout()
    } finally {
      Notify.create({
        type: 'warning',
        message: 'You were logged out after 30 minutes of inactivity.',
        timeout: 4000,
      })

      if (current.path !== '/login') {
        await router.replace({
          path: '/login',
          query: {
            reason: 'idle',
            redirect: current.fullPath,
          },
        })
      }

      loggingOutForIdle = false
    }
  }

  startIdleWatch()
})
