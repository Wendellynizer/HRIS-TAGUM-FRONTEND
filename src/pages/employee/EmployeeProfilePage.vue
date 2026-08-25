<template>
  <div class="q-pa-md employee-profile-page">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Employee Profiles</div>
        <div class="text-caption text-grey-7">
          Manage master employee profile records, services, eligibility, and history
        </div>
      </div>
    </div>

    <!-- Table Card -->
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
          :rows="records.data || []"
          :columns="columns"
          row-key="PMID"
          v-model:pagination="pagination"
          :loading="loading"
          @request="onRequest"
          class="pds-table"
          no-data-label="No employee profile records found"
        >
          <!-- Control No Slot -->
          <template #body-cell-ControlNo="props">
            <q-td :props="props">
              <div class="control-badge">
                <q-icon name="tag" size="14px" class="q-mr-xs text-primary" />
                <span class="text-weight-bold text-dark font-mono">{{ props.row.ControlNo }}</span>
              </div>
            </q-td>
          </template>

          <!-- Name Slot -->
          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-x-xs no-wrap">
                <q-avatar
                  size="34px"
                  class="employee-avatar q-mr-sm flex items-center justify-center"
                >
                  <span>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <div>
                  <div class="text-weight-bold text-dark text-uppercase">{{ props.value }}</div>
                </div>
              </div>
            </q-td>
          </template>

          <!-- Actions Slot -->
          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap q-gutter-xs justify-center">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="openProfileModal(props.row.PMID)"
                >
                  <q-tooltip>View Employee Profile</q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>

          <!-- Custom Pagination Slot -->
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
                  @update:model-value="
                    () => {
                      pagination.page = 1
                      fetchRecords()
                    }
                  "
                />
                <span class="q-ml-sm text-grey-7">
                  {{ records.from || 0 }}-{{ records.to || 0 }} of {{ records.total || 0 }}
                </span>
              </div>

              <q-pagination
                v-model="pagination.page"
                :max="records.last_page || 1"
                :max-pages="6"
                boundary-numbers
                direction-links
                color="grey-8"
                active-color="primary"
                active-text-color="white"
                gutter="4px"
                class="pds-pagination"
                @update:model-value="fetchRecords"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Employee Profile Modal -->
    <EmployeeProfileModal
      v-model="profileModalOpen"
      :profile-id="selectedProfileId"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import employeeProfileService from '@/services/employeeProfileService'
import EmployeeProfileModal from '@/components/employee/EmployeeProfileModal.vue'

const searchQuery = ref('')
const loading = ref(false)

const records = ref({ data: [], from: 0, to: 0, total: 0, last_page: 1 })

const pagination = ref({
  sortBy: 'ControlNo',
  descending: false,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
})

const profileModalOpen = ref(false)
const selectedProfileId = ref(null)

const columns = [
  {
    name: 'ControlNo',
    required: true,
    label: 'Control No.',
    align: 'center',
    field: 'ControlNo',
    sortable: true,
    style: 'width: 160px',
    headerStyle: 'width: 160px',
  },
  {
    name: 'name',
    required: true,
    label: 'Name',
    align: 'left',
    field: (row) => {
      const firstMiddle = [row?.Firstname, row?.Middlename].filter(Boolean).join(' ')
      return [row?.Surname, firstMiddle].filter(Boolean).join(', ')
    },
    sortable: true,
  },
  {
    name: 'actions',
    required: true,
    label: 'Actions',
    align: 'center',
    field: 'actions',
    style: 'width: 120px',
    headerStyle: 'width: 120px',
  },
]

function getInitials(name) {
  if (!name) return ''
  const parts = name.split(',')[0].trim().split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

async function fetchRecords() {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      per_page: pagination.value.rowsPerPage,
      search: searchQuery.value || undefined,
    }
    const response = await employeeProfileService.list(params)
    records.value = response.data

    pagination.value.page = response.data.current_page || 1
    pagination.value.rowsPerPage = response.data.per_page || 10
    pagination.value.rowsNumber = response.data.total || 0
  } catch (error) {
    console.error('Failed to fetch employee profiles:', error)
  } finally {
    loading.value = false
  }
}

function onRequest(props) {
  const { page, rowsPerPage, sortBy, descending } = props.pagination
  pagination.value.page = page
  pagination.value.rowsPerPage = rowsPerPage
  pagination.value.sortBy = sortBy
  pagination.value.descending = descending
  fetchRecords()
}

function openProfileModal(pmid) {
  selectedProfileId.value = pmid
  profileModalOpen.value = true
}

onMounted(() => {
  fetchRecords()
})

let searchTimeout = null
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1
    fetchRecords()
  }, 400)
})
</script>

<style scoped>
.employee-profile-page {
  min-height: 100%;
}

.search-input :deep(.q-field__control) {
  /* border-radius: 8px; */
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
  background: var(--q-primary, #1b8a3e) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1b8a3e) !important;
  box-shadow: 0 2px 4px rgba(27, 138, 62, 0.25);
}

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
  background: #f0fdf4;
  border: 1px solid #dcfce7;
}

.font-mono {
  font-family: monospace;
}

.employee-avatar {
  background: #eaf6ed;
  color: #176b2c;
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
  background: #f9fafb;
}

:deep(.pds-table tbody tr:hover) {
  background: #f4fbf6 !important;
}
</style>
