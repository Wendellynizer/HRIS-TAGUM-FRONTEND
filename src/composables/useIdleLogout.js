import { onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'vue-router'

export function useIdleLogout(timeoutMs = 30 * 60 * 1000) {
  const authStore = useAuthStore()
  const router = useRouter()
  let timer

  const reset = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      authStore.logout()
      router.push('/login')
    }, timeoutMs)
  }

  const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']

  onMounted(() => {
    events.forEach((e) => window.addEventListener(e, reset))
    reset()
  })
  onUnmounted(() => {
    events.forEach((e) => window.removeEventListener(e, reset))
    clearTimeout(timer)
  })
}
