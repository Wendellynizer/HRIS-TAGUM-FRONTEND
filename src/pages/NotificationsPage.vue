<template>
  <div class="q-pa-md notifications-page">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Notifications</div>
        <div class="text-caption text-grey-7">
          Stay updated with your service record and PDS request activities
        </div>
      </div>

      <q-btn
        flat
        color="primary"
        label="Mark all as read"
        class="text-weight-medium text-caption"
        :disable="unreadTotal === 0 || markingAll"
        :loading="markingAll"
        @click="markAllRead"
      />
    </div>

    <q-card class="card list-card">
      <q-tabs
        v-model="filter"
        dense
        active-color="primary"
        indicator-color="primary"
        align="left"
        narrow-indicator
        class="text-grey-7 q-px-md"
        @update:model-value="onFilterChange"
      >
        <q-tab name="all" label="All" />
        <q-tab name="unread">
          <div class="row items-center q-gutter-xs">
            <span>Unread</span>
            <q-badge
              v-if="unreadTotal > 0"
              rounded
              color="grey-2"
              text-color="grey-8"
              :label="unreadTotal"
              class="badge notif-badge--muted"
            />
          </div>
        </q-tab>
        <q-tab name="read" label="Read" />
      </q-tabs>

      <q-separator />

      <q-linear-progress v-if="loading" indeterminate color="primary" />

      <q-list separator>
        <template v-for="group in notificationGroups" :key="group.label">
          <q-item-label header class="notification-group-label">
            {{ group.label }}
          </q-item-label>

          <q-item
            v-for="notification in group.items"
            :key="notification.id"
            clickable
            v-ripple
            :class="{ 'notification-unread': isUnread(notification) }"
            class="notification-item q-py-md"
            @click="openNotification(notification)"
          >
            <q-item-section avatar top>
              <q-avatar
                :color="isUnread(notification) ? 'primary' : 'grey-4'"
                text-color="white"
                size="42px"
              >
                <q-icon :name="notificationIcon(notification.type)" />
              </q-avatar>
            </q-item-section>

            <q-item-section>
              <q-item-label
                class="text-weight-medium text-dark"
                :class="{ 'text-weight-bold': isUnread(notification) }"
              >
                {{ notification.title }}
              </q-item-label>
              <q-item-label caption lines="2" class="notification-message q-mt-xs">
                {{ notification.message }}
              </q-item-label>
              <q-item-label caption class="text-grey-6 q-mt-xs row items-center q-gutter-xs">
                <q-icon name="schedule" size="12px" />
                <span>{{ timeAgo(notification.createdAt) }}</span>
                <span v-if="notification.createdAt"
                  >({{ formatDateTime(notification.createdAt) }})</span
                >
                <q-badge
                  v-if="notification.status"
                  rounded
                  :color="statusColor(notification.status)"
                  size="sm"
                  class="text-caption"
                  :label="notification.status"
                />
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
                    color="grey-6"
                    size="sm"
                    aria-label="Delete notification"
                    @click.stop="confirmDelete(notification)"
                  />
                </div>
                <q-icon v-if="isUnread(notification)" name="circle" color="primary" size="10px" />
              </div>
            </q-item-section>
          </q-item>
        </template>

        <q-item v-if="!notifications.length && !loading">
          <q-item-section class="text-grey-7 text-center q-py-xl">
            <q-icon name="notifications_none" size="48px" class="q-mb-sm" />
            <div>{{ emptyMessage }}</div>
          </q-item-section>
        </q-item>
      </q-list>

      <q-separator v-if="meta.total > 0" />

      <div
        v-if="meta.total > 0"
        class="row items-center justify-between q-px-md q-py-sm text-caption text-grey-8"
      >
        <div class="row items-center q-gutter-sm">
          <span>Records per page:</span>
          <q-select
            v-model="rowsPerPage"
            :options="[5, 10, 25, 50]"
            dense
            borderless
            emit-value
            map-options
            options-dense
            class="rows-per-page-select"
          />
        </div>

        <div class="row items-center q-gutter-xs">
          <span class="q-mr-sm text-grey-7"> {{ pageFrom }}-{{ pageTo }} of {{ meta.total }} </span>
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="first_page"
            color="grey-7"
            aria-label="First page"
            :disable="meta.current_page <= 1 || loading"
            @click="goToPage(1)"
          />
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="chevron_left"
            color="grey-7"
            aria-label="Previous page"
            :disable="meta.current_page <= 1 || loading"
            @click="goToPage(meta.current_page - 1)"
          />
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="chevron_right"
            color="grey-7"
            aria-label="Next page"
            :disable="meta.current_page >= meta.last_page || loading"
            @click="goToPage(meta.current_page + 1)"
          />
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="last_page"
            color="grey-7"
            aria-label="Last page"
            :disable="meta.current_page >= meta.last_page || loading"
            @click="goToPage(meta.last_page)"
          />
        </div>
      </div>
    </q-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import notificationService from '@/services/notificationService'
import { useNotificationStore } from '@/stores/notificationStore'
import {
  isUnread,
  normalizeNotification,
  notificationIcon,
  notificationPath,
} from '@/utils/notificationHelpers'
import { formatDateTime, timeAgo } from '@/utils/timeAgo'

const $q = useQuasar()
const router = useRouter()
const notificationStore = useNotificationStore()

const notifications = ref([])
const loading = ref(false)
const markingAll = ref(false)
const filter = ref('all')
const rowsPerPage = ref(10)

const meta = reactive({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

const unreadTotal = computed(() => notificationStore.unreadCount)
const pageFrom = computed(() =>
  meta.total === 0 ? 0 : (meta.current_page - 1) * meta.per_page + 1,
)
const pageTo = computed(() => Math.min(meta.current_page * meta.per_page, meta.total))

const notificationGroups = computed(() => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const weekAgo = today - 6 * 24 * 60 * 60 * 1000
  const groups = [
    { label: 'New', items: [] },
    { label: 'Earlier', items: [] },
    { label: 'Older', items: [] },
  ]

  notifications.value.forEach((notification) => {
    const createdAt = new Date(notification.createdAt).getTime()
    if (Number.isFinite(createdAt) && createdAt >= today) {
      groups[0].items.push(notification)
    } else if (Number.isFinite(createdAt) && createdAt >= weekAgo) {
      groups[1].items.push(notification)
    } else {
      groups[2].items.push(notification)
    }
  })

  return groups.filter((group) => group.items.length)
})

const emptyMessage = computed(() => {
  if (filter.value === 'unread') return 'No unread notifications'
  if (filter.value === 'read') return 'No read notifications yet'
  return "You're all caught up"
})

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

function statusColor(status) {
  const value = String(status || '').toLowerCase()
  if (value === 'pending') return 'orange'
  if (value === 'accepted' || value === 'approved') return 'positive'
  if (value === 'rejected') return 'negative'
  return 'grey-7'
}

async function loadNotifications() {
  loading.value = true
  try {
    const params = {
      page: meta.current_page,
      per_page: rowsPerPage.value,
    }
    if (filter.value === 'unread' || filter.value === 'read') params.filter = filter.value

    const response = await notificationService.list(params)
    const payload = response?.data || {}

    notifications.value = Array.isArray(payload.data)
      ? payload.data.map((item, index) => normalizeNotification(item, index))
      : []

    meta.current_page = Number(payload.meta?.current_page ?? payload.current_page) || 1
    meta.last_page = Math.max(1, Number(payload.meta?.last_page ?? payload.last_page) || 1)
    meta.per_page = Number(payload.meta?.per_page ?? payload.per_page) || rowsPerPage.value
    meta.total = Number(payload.meta?.total ?? payload.total) || 0

    notificationStore.unreadCount = Number(payload.meta?.unread_count) || 0
  } catch (error) {
    notifications.value = []
    notify('negative', error.response?.data?.message || 'Failed to load notifications.', 'error')
  } finally {
    loading.value = false
  }
}

function goToPage(page) {
  const target = Math.min(Math.max(1, page), meta.last_page)
  if (target === meta.current_page) return
  meta.current_page = target
  loadNotifications()
}

function onFilterChange() {
  meta.current_page = 1
  loadNotifications()
}

watch(rowsPerPage, () => {
  meta.current_page = 1
  loadNotifications()
})

async function openNotification(notification) {
  if (isUnread(notification)) {
    await notificationStore.markAsRead(notification.id)
    notification.readAt = new Date().toISOString()
  }

  const path = notificationPath(notification.url)
  if (path) router.push(path)
}

async function markOneRead(notification) {
  if (!isUnread(notification)) return

  await notificationStore.markAsRead(notification.id)
  notification.readAt = new Date().toISOString()
}

async function markAllRead() {
  markingAll.value = true
  try {
    await notificationStore.markAllAsRead()
    const now = new Date().toISOString()
    notifications.value.forEach((item) => {
      if (!item.readAt) item.readAt = now
    })
    notify('positive', 'All notifications marked as read.', 'done_all')
  } catch (error) {
    notify(
      'negative',
      error.response?.data?.message || 'Failed to mark notifications as read.',
      'error',
    )
  } finally {
    markingAll.value = false
  }
}

function confirmDelete(notification) {
  $q.dialog({
    title: 'Delete notification',
    message: `Delete "${notification.title}"?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await notificationService.remove(notification.id)
      notifications.value = notifications.value.filter((item) => item.id !== notification.id)
      meta.total = Math.max(0, meta.total - 1)

      if (isUnread(notification)) {
        notificationStore.unreadCount = Math.max(0, notificationStore.unreadCount - 1)
      }

      notify('positive', 'Notification deleted.', 'delete')
      if (!notifications.value.length && meta.current_page > 1) {
        meta.current_page -= 1
      }
      await loadNotifications()
    } catch (error) {
      notify('negative', error.response?.data?.message || 'Failed to delete notification.', 'error')
    }
  })
}

onMounted(loadNotifications)
</script>

<style scoped>
.notifications-page {
  max-width: 1100px;
  margin: 0 auto;
}

.list-card {
  border-radius: 12px;
}

.notification-item {
  transition: background 0.15s ease;
}

.notification-group-label {
  color: #667085;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.notification-actions {
  opacity: 0;
  transition: opacity 0.15s ease;
}

.notification-item:hover .notification-actions,
.notification-item:focus-within .notification-actions {
  opacity: 1;
}

.notification-item:hover {
  background: #f5f8fb;
}

.notification-unread {
  background: rgba(0, 100, 48, 0.06);
}

.notification-unread:hover {
  background: rgba(0, 100, 48, 0.1);
}

.notification-message {
  font-size: 13px;
  color: #5f6b7a;
}

.rows-per-page-select :deep(.q-field__control) {
  min-height: 32px;
  height: 32px;
  padding: 0 8px;
}

.rows-per-page-select :deep(.q-field__native) {
  font-size: 12px;
}

.badge {
  min-width: 10px;
  padding: 2px 6px;

  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.2;
}

.notif-badge--muted {
  border: 1px solid #e5e7eb;
}

@media (hover: none) {
  .notification-actions {
    opacity: 1;
  }
}
</style>
