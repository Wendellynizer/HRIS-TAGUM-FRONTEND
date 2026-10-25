<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Activity Logs</div>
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
          :loading="loading"
          class="pds-table"
          no-data-label="No activity logs found"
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

          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  v-model="pagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="pagination.page = 1"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ pageFrom }}-{{ pageTo }} of {{ total }}
                </span>
              </div>

              <q-pagination
                v-model="pagination.page"
                :max="lastPage"
                :max-pages="6"
                boundary-numbers
                direction-links
                color="grey-8"
                active-color="primary"
                active-text-color="white"
                gutter="4px"
                class="pds-pagination"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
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
    name: 'log_name',
    label: 'Module',
    field: 'log_name',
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

const total = computed(() => Number(meta.value.total) || 0)
const lastPage = computed(() => Math.max(1, Number(meta.value.last_page) || 1))

const pageFrom = computed(() => {
  if (total.value === 0) return 0
  return (pagination.value.page - 1) * pagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(pagination.value.page * pagination.value.rowsPerPage, total.value),
)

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
let suppressWatchers = false

async function load() {
  await activityLogsStore.fetchLogs({
    page: pagination.value.page,
    perPage: pagination.value.rowsPerPage,
    search: searchQuery.value.trim() || undefined,
  })

  suppressWatchers = true
  pagination.value.rowsNumber = meta.value.total
  pagination.value.page = meta.value.current_page
  pagination.value.rowsPerPage = meta.value.per_page
  await nextTick()
  suppressWatchers = false
}

watch(
  () => [pagination.value.page, pagination.value.rowsPerPage],
  () => {
    if (!suppressWatchers) load()
  },
)

watch(searchQuery, () => {
  if (suppressWatchers) return
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (pagination.value.page === 1) {
      load()
    } else {
      pagination.value.page = 1
    }
  }, 300)
})

function resetFilters() {
  clearTimeout(searchTimer)
  suppressWatchers = true
  searchQuery.value = ''
  pagination.value.page = 1
  nextTick(() => {
    suppressWatchers = false
    load()
  })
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

.rows-per-page-select {
  width: 80px;
}

.rows-per-page-select :deep(.q-field__control) {
  min-height: 36px;
  height: 36px;
  border-radius: 4px;
  background: #f8fafc;
  padding: 0 4px 0 10px;
}

.rows-per-page-select :deep(.q-field__marginal) {
  height: 36px;
}

.rows-per-page-select :deep(.q-field__native) {
  min-height: 36px;
  font-weight: 600;
  color: #334155;
  padding: 0;
}

:deep(.pds-pagination .q-btn) {
  width: 36px;
  min-width: 36px;
  height: 36px;
  min-height: 36px;
  border-radius: 4px !important;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
}

:deep(.pds-pagination .q-btn.bg-primary) {
  background: var(--q-primary, #1b8a3e) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1b8a3e) !important;
}

:deep(.pds-table thead tr th) {
  font-weight: 700;
  color: #4b5563;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #f9fafb;
}
</style>
