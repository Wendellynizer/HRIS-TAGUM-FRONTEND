import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'

/**
 * Composable that exposes a reactive `can(mkey, action)` helper.
 *
 * Usage:
 *   const { can } = usePermissions()
 *   if (can('servicerecords', 'edit')) { ... }
 *
 * Superadmins always get `true`.
 */
export function usePermissions() {
  const authStore = useAuthStore()

  const permissions = computed(() => authStore.permissions)

  function can(mkey, action = 'view') {
    return authStore.can(mkey, action)
  }

  function canAny(mkey) {
    return authStore.canAny(mkey)
  }

  return { permissions, can, canAny }
}
