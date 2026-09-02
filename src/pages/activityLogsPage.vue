<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Activity Logs</div>
        <div class="text-caption text-grey-7">Track recent user activity and system changes.</div>
      </div>
      <q-btn flat round dense icon="refresh" color="grey-7" @click="resetFilters">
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
          :rows="filteredRows"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          class="pds-table"
          no-data-label="No activity logs found"
        >
          <template #body-cell-action="props">
            <q-td :props="props">
              <q-badge color="primary" :label="props.value || 'Activity'" rounded />
            </q-td>
          </template>

          <template #body-cell-created_at="props">
            <q-td :props="props">
              {{ formatDateTime(props.value) }}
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
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredRows.length }}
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
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useActivityLogsStore } from '@/stores/activityLogsStore'

const searchQuery = ref('')
const activityLogsStore = useActivityLogsStore()
const { logs: rows } = storeToRefs(activityLogsStore)
const { refreshLogs } = activityLogsStore

const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
  sortBy: 'created_at',
  descending: true,
})

const columns = [
  {
    name: 'created_at',
    label: 'Date & Time',
    field: 'created_at',
    align: 'left',
    sortable: true,
  },
  {
    name: 'user',
    label: 'User',
    field: 'user',
    align: 'left',
    sortable: true,
  },
  {
    name: 'action',
    label: 'Action',
    field: 'action',
    align: 'center',
    sortable: true,
  },
  {
    name: 'details',
    label: 'Details',
    field: 'details',
    align: 'left',
    sortable: true,
  },
]

const filteredRows = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()
  if (!query) return rows.value

  return rows.value.filter((row) =>
    [row.created_at, row.user, row.action, row.details]
      .filter((value) => value !== null && value !== undefined)
      .some((value) => String(value).toLowerCase().includes(query)),
  )
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredRows.value.length / pagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredRows.value.length === 0) return 0
  return (pagination.value.page - 1) * pagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(pagination.value.page * pagination.value.rowsPerPage, filteredRows.value.length),
)

watch(filteredRows, () => {
  pagination.value.rowsNumber = filteredRows.value.length
  if (pagination.value.page > lastPage.value) {
    pagination.value.page = lastPage.value
  }
})

watch(searchQuery, () => {
  pagination.value.page = 1
})

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString()
}

function resetFilters() {
  refreshLogs()
  searchQuery.value = ''
  pagination.value.page = 1
}

onMounted(() => {
  refreshLogs()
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

:deep(.pds-table tbody tr:hover) {
  background: #f4fbf6 !important;
}
</style>
