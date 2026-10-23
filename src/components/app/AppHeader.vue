<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <q-btn flat dense round icon="menu" aria-label="Menu" @click="$emit('toggle-drawer')" />

      <q-space />

      <q-btn
        flat
        round
        dense
        icon="notifications_none"
        class="notification-btn"
        aria-label="Notifications"
      >
        <q-badge v-if="unreadCount > 0" floating rounded color="negative">
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </q-badge>

        <q-menu anchor="bottom right" self="top right" @show="refreshNotifications">
          <q-list style="min-width: 320px; max-width: 360px">
            <q-item-label header class="row items-center justify-between">
              <span>Notifications</span>
              <div class="row items-center q-gutter-sm">
                <q-btn
                  v-if="unreadCount > 0"
                  flat
                  dense
                  no-caps
                  size="sm"
                  label="Mark all as read"
                  class="text-caption text-weight-medium mark-all-btn"
                  :disable="markingAll"
                  @click="markAllRead"
                />
              </div>
            </q-item-label>

            <q-item
              v-for="notification in recentNotifications"
              :key="notification.id"
              clickable
              v-ripple
              :class="['notification-item', { 'notification-unread': isUnread(notification) }]"
              @click="openNotification(notification)"
            >
              <q-item-section avatar top>
                <q-avatar
                  :color="isUnread(notification) ? 'primary' : 'grey-4'"
                  text-color="white"
                  size="36px"
                >
                  <q-icon :name="notificationIcon(notification.type)" size="18px" />
                </q-avatar>
              </q-item-section>

              <q-item-section>
                <q-item-label
                  class="notification-title"
                  :class="{ 'text-weight-bold': isUnread(notification) }"
                >
                  {{ notification.title }}
                </q-item-label>
                <q-item-label caption lines="2" class="notification-message">
                  {{ notification.message }}
                </q-item-label>
                <q-item-label caption class="text-grey-6 notification-time">
                  {{ timeAgo(notification.createdAt) }}
                </q-item-label>
              </q-item-section>

              <q-item-section side top>
                <div class="row items-center q-gutter-xs">
                  <div class="notification-actions">
                  <q-btn
                    v-if="isUnread(notification)"
                    flat
                    dense
                    round
                    icon="done"
                    color="primary"
                    size="sm"
                    class="notification-action-btn q-mt-xs"
                    aria-label="Mark as read"
                    @click.stop="markOneRead(notification)"
                  >
                    <q-tooltip>Mark as read</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    dense
                    round
                    icon="delete_outline"
                    color="grey-7"
                    size="sm"
                    class="notification-action-btn q-mt-xs"
                    aria-label="Delete notification"
                    @click.stop="confirmDelete(notification)"
                  >
                    <q-tooltip>Delete notification</q-tooltip>
                  </q-btn>
                </div>
                <q-icon
                  v-if="isUnread(notification)"
                  name="circle"
                  color="primary"
                  size="9px"
                 
                />
              </div>
              </q-item-section>
            </q-item>

            <q-item v-if="!recentNotifications.length">
              <q-item-section class="text-grey-7">
                {{ notifsLoaded ? "You're all caught up" : 'Loading notifications...' }}
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item
              clickable
              v-ripple
              to="/notifications"
              v-close-popup
              class="text-primary text-weight-medium"
            >
              <q-item-section avatar>
                <q-icon name="visibility" color="primary" />
              </q-item-section>
              <q-item-section>See all notifications</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </q-btn>

      <q-btn flat round class="avatar-btn" to="/profile" aria-label="Open profile">
        <q-avatar size="38px" class="user-avatar bg-white">
          <img v-if="photo" :src="photo" :alt="`${firstname} ${lastname}`" />
          <span v-else class="text-primary">{{ userInitials }}</span>
        </q-avatar>
        <div class="menu-name-container q-ml-sm">
          <p class="name q-mb-none">{{ fullName }}</p>
          <p class="q-mb-none text-white text-caption text-capitalize text-left">{{ role }}</p>
        </div>
      </q-btn>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore.js'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { isUnread, notificationIcon, notificationPath } from '@/utils/notificationHelpers'
import { timeAgo } from '@/utils/timeAgo'

defineProps({
  isDrawerOpen: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['toggle-drawer'])

const $q = useQuasar()
const router = useRouter()
const userStore = useUserStore()
const { photo, role, fullName, firstname, lastname } = storeToRefs(userStore)
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const {
  recent: recentNotifications,
  unreadCount,
  loaded: notifsLoaded,
} = storeToRefs(notificationStore)

let pollTimer = null
const markingAll = ref(false)

function refreshNotifications() {
  notificationStore.fetchRecent({ limit: 8, force: true })
}

async function openNotification(notification) {
  if (isUnread(notification)) {
    await notificationStore.markAsRead(notification.id)
  }

  const path = notificationPath(notification.url)
  if (path) router.push(path)
}

async function markOneRead(notification) {
  if (!isUnread(notification)) return
  await notificationStore.markAsRead(notification.id)
}

function confirmDelete(notification) {
  $q.dialog({
    title: 'Delete notification',
    message: `Delete "${notification.title}"?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await notificationStore.deleteNotification(notification.id)
      $q.notify({
        type: 'positive',
        icon: 'delete',
        message: 'Notification deleted.',
        position: 'top',
        timeout: 2000,
      })
    } catch (error) {
      $q.notify({
        type: 'negative',
        icon: 'error',
        message: error.response?.data?.message || 'Failed to delete notification.',
        position: 'top',
        timeout: 2500,
      })
    }
  })
}

async function markAllRead() {
  if (markingAll.value) return
  markingAll.value = true
  try {
    await notificationStore.markAllAsRead()
    $q.notify({
      type: 'positive',
      icon: 'done_all',
      message: 'All notifications marked as read.',
      position: 'top',
      timeout: 2000,
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      icon: 'error',
      message: error.response?.data?.message || 'Failed to mark notifications as read.',
      position: 'top',
      timeout: 2500,
    })
  } finally {
    markingAll.value = false
  }
}

onMounted(() => {
  notificationStore.fetchRecent({ limit: 8 })
  pollTimer = setInterval(() => {
    if (authStore.isAuthenticated) notificationStore.fetchRecent({ limit: 8, force: true })
  }, 60000)
})

watch(
  () => authStore.isAuthenticated,
  (authed) => {
    if (authed) notificationStore.fetchRecent({ limit: 8, force: true })
    else notificationStore.reset()
  },
)

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

const userInitials = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})
</script>

<style scoped>
.notification-btn {
  margin-right: 8px;
}

.notification-item {
  position: relative;
}

.notification-unread {
  background: rgba(25, 118, 210, 0.08);
}

.notification-actions {
  opacity: 0;
  transition: opacity 0.15s ease;
}

.notification-item:hover .notification-actions,
.notification-item:focus-within .notification-actions {
  opacity: 1;
}

.notification-title {
  font-size: 13px;
  color: #1f2933;
}

.notification-message {
  font-size: 12px;
  color: #5f6b7a;
}

.notification-time {
  font-size: 11px;
}

.mark-all-btn {
  color: #1976d2;
}

.notification-action-btn:hover {
  background: rgba(25, 118, 210, 0.12);
}

@media (hover: none) {
  .notification-actions {
    opacity: 1;
  }
}

.avatar-btn {
  color: transparent;
}

.user-avatar {
  font-size: 14px;
  font-weight: 700;
  border: 1px solid #d5ead9;
}

.menu-name-container {
  line-height: 16px;
  overflow: hidden;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.user-menu {
  color: #1f2933;
}

.user-menu .q-item {
  min-height: 44px;
  margin: 3px 4px;
  border-radius: 6px;
}

.user-menu .q-item__section--avatar {
  min-width: 36px;
  color: #176b2c;
}

.user-menu .q-item:hover {
  background: #f2f8f3;
}

.logout-item {
  color: #c62828 !important;
}

.logout-item .q-item__section--avatar {
  color: #c62828 !important;
}

.logout-item:hover {
  background: rgba(198, 40, 40, 0.08) !important;
}
</style>
