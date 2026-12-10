<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Activity Logs</div>
        <div class="text-caption text-grey-7">Track recent user activity and system changes.</div>
      </div>
      <q-btn
        flat
        round
        dense
        icon="refresh"
        color="grey-7"
        :loading="loading"
        @click="resetFilters"
      >
        <q-tooltip>Refresh List</q-tooltip>
      </q-btn>
    </div>

    <q-card class="card">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              placeholder="Search activity logs..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <q-table
          flat
          :rows="rows"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          :rows-per-page-options="[5, 10, 25, 50]"
          :loading="loading"
          class="pds-table"
          no-data-label="No activity logs found"
          @request="onRequest"
        >
          <template #body-cell-created_at="props">
            <q-td :props="props">
              {{ formatDateTime(props.value) }}
            </q-td>
          </template>

          <template #body-cell-user="props">
            <q-td :props="props">
              {{ props.value || 'System' }}
            </q-td>
          </template>

          <template #body-cell-event="props">
            <q-td :props="props">
              <q-badge
                v-if="props.value"
                color="primary"
                :label="formatLabel(props.value)"
                rounded
              />
              <span v-else class="text-grey-6">—</span>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useActivityLogsStore } from '@/stores/activityLogsStore'

const activityLogsStore = useActivityLogsStore()
const { logs: rows, loading, meta } = storeToRefs(activityLogsStore)

const searchQuery = ref('')

const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
})

const columns = [
  {
    name: 'created_at',
    label: 'Date & Time',
    field: 'created_at',
    align: 'left',
    sortable: false,
  },
  {
    name: 'user',
    label: 'User',
    field: (row) => causerName(row),
    align: 'left',
    sortable: false,
  },
  {
    name: 'event',
    label: 'Event',
    field: 'event',
    align: 'center',
    sortable: false,
  },
  {
    name: 'description',
    label: 'Description',
    field: (row) => formatDescription(row),
    align: 'left',
    sortable: false,
  },
]

function causerName(row) {
  const causer = row?.causer
  if (!causer) return 'System'
  return causer.name || causer.username || 'System'
}

function formatDescription(row) {
  const description = String(row?.description || '')
  const ipPrefix = description.match(/^\(([^)]*)\)\s*/)
  const message = description.replace(/^\([^)]*\)\s*/, '')
  const ip = row?.ip || ipPrefix?.[1]

  if (!ip) return message
  if (!message) return `(${ip})`
  return `${message} (${ip})`
}

function formatLabel(value) {
  if (!value) return ''
  return String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString()
}

let searchTimer = null

async function load() {
  await activityLogsStore.fetchLogs({
    page: pagination.value.page,
    per_page: pagination.value.rowsPerPage,
    search: searchQuery.value.trim() || undefined,
  })

  pagination.value.rowsNumber = meta.value.total
  pagination.value.page = meta.value.current_page
  pagination.value.rowsPerPage = meta.value.per_page
}

function onRequest(props) {
  if (props?.pagination) {
    pagination.value.page = props.pagination.page
    pagination.value.rowsPerPage = props.pagination.rowsPerPage
  }
  load()
}

watch(searchQuery, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    pagination.value.page = 1
    load()
  }, 300)
})

function resetFilters() {
  clearTimeout(searchTimer)
  searchQuery.value = ''
  pagination.value.page = 1
  load()
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.search-input :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
}

:deep(.pds-table thead tr th) {
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}
</style>
