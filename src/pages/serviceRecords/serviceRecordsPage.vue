<template>
  <div class="q-pa-md min-h-[100%]">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Service Record</div>
        <div class="text-caption text-grey-7">
          Manage employee's previous and recent service records.
        </div>
      </div>
    </div>

    <q-card class="card">
      <!-- Search Toolbar -->
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              placeholder="Search Control No. or Name..."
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
        <!-- Data Table -->
        <q-table
          flat
          :rows="filteredRecords"
          :columns="columns"
          :row-key="getRecordRowKey"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="error || 'No service records found'"
        >
          <!-- Control No Slot -->
          <template #body-cell-ControlNo="props">
            <q-td :props="props">
              <div class="control-badge">
                <q-icon name="tag" size="14px" class="q-mr-xs text-primary" />
                <span class="text-weight-bold text-dark font-mono">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <!-- Name Slot -->
          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-x-xs no-wrap">
                <q-avatar size="34px" class="employee-avatar q-mr-sm">
                  <!-- <span>{{ getInitials(props.value) }}</span> -->
                  <img
                    v-if="props.row.profile_picture"
                    :src="props.row.profile_picture"
                    alt="profile"
                  />
                  <span v-else>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <span class="text-weight-bold text-dark text-uppercase">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <!-- Actions Slot -->
          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                @click="viewRecord(props.row)"
              >
                <q-tooltip>View Employee Service Records</q-tooltip>
              </q-btn>
              <!-- <q-btn
                flat
                round
                dense
                color="primary"
                icon="create"
                @click="viewRecord(props.row.PMID || props.row.ControlNo)"
              >
                <q-tooltip>View Employee Profile</q-tooltip>
              </q-btn> -->
            </q-td>
          </template>

          <!-- Custom Pagination Slot -->
          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  v-model="tablePagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="handleRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredRecords.length }}
                </span>
              </div>

              <q-pagination
                v-model="tablePagination.page"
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
// import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'

const router = useRouter()
const authStore = useAuthStore()
// const activityLogsStore = useActivityLogsStore()
const serviceRecordsStore = useServiceRecordsStore()
const { columns, loading, error, searchQuery, allIndexRows } = storeToRefs(serviceRecordsStore)
const { fetchRecords, getInitials } = serviceRecordsStore

const tablePagination = ref({
  sortBy: 'ControlNo',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

const filteredRecords = computed(() => {
  const query = (searchQuery.value || '').toLowerCase().trim()
  if (!query) return allIndexRows.value

  return allIndexRows.value.filter((row) => getSearchValue(row).includes(query))
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredRecords.value.length / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredRecords.value.length === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    filteredRecords.value.length,
  ),
)

// GET /service-record returns lowercase keys (pmid, control_no, ...) —
// check those first, fall back to PascalCase in case a caller ever passes
// a row shaped like the /show endpoint's response instead.
function viewRecord(row) {
  const profileId = row?.pmid ?? row?.PMID ?? row?.control_no ?? row?.ControlNo
  // const employeeName = formatEmployeeName(row) || `PMID ${profileId}`

  // activityLogsStore.addLog('Service Records Viewed', `Viewed service records for ${employeeName}.`)
  router.push(`/service-records/${profileId}`)
}

// function formatEmployeeName(row) {
//   const firstMiddle = [row?.firstname ?? row?.Firstname, row?.middlename ?? row?.Middlename].filter(Boolean).join(' ')
//   return [row?.surname ?? row?.Surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
// }

function getRecordRowKey(row) {
  return row?.pmid ?? row?.PMID ?? row?.control_no ?? row?.ControlNo
}

function getSearchValue(row) {
  const firstMiddle = [row?.firstname ?? row?.Firstname, row?.middlename ?? row?.Middlename]
    .filter(Boolean)
    .join(' ')
  const surname = row?.surname ?? row?.Surname
  const fullName = [surname, firstMiddle].filter(Boolean).join(', ')

  return [
    row?.control_no ?? row?.ControlNo,
    row?.pmid ?? row?.PMID,
    row?.firstname ?? row?.Firstname,
    row?.middlename ?? row?.Middlename,
    surname,
    fullName,
  ]
    .filter((value) => value !== null && value !== undefined)
    .join(' ')
    .toLowerCase()
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

onMounted(() => {
  fetchRecords()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)

let searchTimeout = null
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    tablePagination.value.page = 1
  }, 400)
})

watch(filteredRecords, () => {
  if (tablePagination.value.page > lastPage.value) {
    tablePagination.value.page = lastPage.value
  }
})

onBeforeUnmount(() => {
  clearTimeout(searchTimeout)
})
</script>

<style scoped>
.employee-profile-page {
  min-height: 100%;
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
  transition: all 0.2s ease;
}

:deep(.pds-pagination .q-btn:hover) {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

:deep(.pds-pagination .q-btn.bg-primary) {
  background: var(--q-primary, #1976d2) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1976d2) !important;
  box-shadow: 0 2px 4px rgba(27, 138, 62, 0.25);
}

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
  background: #eaeff6;
  border: 1px solid #f2f4f8;
}

.font-mono {
  font-family: monospace;
}

.employee-avatar {
  background: #eaeff6;
  color: #1976d2;
  font-weight: 700;
  font-size: 13px;
  border: 1px solid #d5ead9;
}

.actions-cell {
  white-space: nowrap;
}

:deep(.pds-table .q-table__top) {
  padding: 12px 16px;
}

:deep(.pds-table thead tr th) {
  font-weight: 700;
  color: #4b5563;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #eaeff6;
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
}
</style>
