<template>
  <div class="pds-page">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Personal Data Sheet Records</div>
        <!-- <div class="text-caption text-grey-7">
          Civil Service Form No. 212 (Revised 2017) Employee Records
        </div> -->
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          unelevated
          color="primary"
          icon="add"
          label="New Record"
          class="create-btn"
          @click="openAddDialog"
        />
      </div>
    </div>

    <!-- Table Card -->
    <q-card class="card">
      <!-- Toolbar / Searchbar -->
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

          <!-- <div class="col-12 col-sm-6 col-md-auto row items-center q-gutter-sm justify-end">
            <q-select
              v-model="selectedStatus"
              :options="statusOptions"
              outlined
              dense
              emit-value
              map-options
              style="min-width: 140px"
            />
            <q-btn flat round dense icon="refresh" color="grey-7" @click="refreshData">
              <q-tooltip>Refresh List</q-tooltip>
            </q-btn>
          </div> -->
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="records.data || []"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          :loading="loading"
          @request="onRequest"
          class="pds-table"
          no-data-label="No PDS records found"
        >
          <!-- Control No. Slot -->
          <template #body-cell-control_no="props">
            <q-td :props="props">
              <div class="control-badge">
                <q-icon name="tag" size="14px" class="q-mr-xs text-primary" />
                <span class="text-weight-bold text-dark font-mono">{{ props.row.control_no }}</span>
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
                  <!-- <div class="text-caption text-grey-6">
                    {{ props.row.position }} • {{ props.row.department }}
                  </div> -->
                </div>
              </div>
            </q-td>
          </template>

          <!-- Status Slot (if needed in row) -->
          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="getStatusColor(props.row.status)"
                :label="props.row.status"
                class="q-px-sm q-py-xs"
                rounded
              />
            </q-td>
          </template>

          <!-- Actions Slot -->
          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap q-gutter-xs justify-end">
                <!-- View Button -->
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="viewRecord(props.row)"
                >
                  <q-tooltip>View PDS</q-tooltip>
                </q-btn>

                <!-- Edit Button -->
                <q-btn flat round dense color="warning" icon="edit" @click="editRecord(props.row)">
                  <q-tooltip>Edit Record</q-tooltip>
                </q-btn>

                <!-- Delete Button -->
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  @click="confirmDelete(props.row)"
                >
                  <q-tooltip>Delete Record</q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>

          <!-- Custom Pagination Bottom Slot -->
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

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="deleteDialog" backdrop-filter="blur(4px)">
      <q-card style="width: 400px; max-width: 90vw" class="modal-card">
        <q-card-section class="row items-center q-pb-none">
          <q-avatar icon="warning" color="red-1" text-color="negative" />
          <span class="q-ml-sm text-subtitle1 text-weight-bold">Delete Record</span>
        </q-card-section>

        <q-card-section class="q-pt-sm text-body2 text-grey-8">
          Are you sure you want to delete the PDS record for
          <strong class="text-dark">{{ recordToDelete?.name }}</strong>
          (Control No:
          <span class="font-mono text-weight-bold">{{ recordToDelete?.controlNo }}</span
          >)? This action cannot be undone.
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated label="Delete" color="negative" @click="executeDelete" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- PDS Multi-Step Form Modal -->
    <PdsFormPage
      v-model="pdsModalOpen"
      :mode="pdsModalMode"
      :record-id="pdsModalRecordId"
      @switch-to-edit="switchToEdit"
      @save="() => {}"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
// import { pdsDummyData } from '@/dummy/pdsData.js'
import PdsFormPage from '@/pages/pds/PdsFormPage.vue'
import pdsService from '@/services/pdsService'

const $q = useQuasar()

const searchQuery = ref('')
const loading = ref(false)
// const selectedStatus = ref('All')

const records = ref({ data: [], from: 0, to: 0, total: 0, last_page: 1 })

const pagination = ref({
  sortBy: 'control_no',
  descending: false,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
})

async function fetchRecords() {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      per_page: pagination.value.rowsPerPage,
      search: searchQuery.value || undefined,
    }
    const response = await pdsService.list(params)
    records.value = response.data

    pagination.value.page = response.data.current_page
    pagination.value.rowsPerPage = response.data.per_page
    pagination.value.rowsNumber = response.data.total
  } catch (error) {
    console.error('Failed to fetch PDS records:', error)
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

const columns = [
  {
    name: 'control_no',
    required: true,
    label: 'Control No.',
    align: 'center',
    field: 'control_no',
    sortable: true,
    style: 'width: 160px',
    headerStyle: 'width: 160px  ',
  },
  {
    name: 'name',
    required: true,
    label: 'Name',
    align: 'left',
    field: (row) => {
      const firstMiddle = [row?.firstname, row?.middlename].filter(Boolean).join(' ')

      return [row?.surname, firstMiddle].filter(Boolean).join(', ')
    },
    sortable: true,
  },
  {
    name: 'actions',
    required: true,
    label: 'Actions',
    align: 'center',
    field: 'actions',
    style: 'width: 140px',
    headerStyle: 'width: 140px',
  },
]

// const records = ref([...pdsDummyData])

// PDS records from dummy data

// Filtered Records based on search query & status filter
// const filteredRows = computed(() => {
//   return records.value.filter((row) => {
//     const matchesStatus = selectedStatus.value === 'All' || row.status === selectedStatus.value

//     if (!matchesStatus) return false

//     if (!searchQuery.value) return true

//     const query = searchQuery.value.toLowerCase().trim()
//     return (
//       row.controlNo.toLowerCase().includes(query) ||
//       row.name.toLowerCase().includes(query) ||
//       (row.position && row.position.toLowerCase().includes(query)) ||
//       (row.department && row.department.toLowerCase().includes(query))
//     )
//   })
// })

// Dialog States
const deleteDialog = ref(false)
const recordToDelete = ref(null)

// PDS Modal State
const pdsModalOpen = ref(false)
const pdsModalMode = ref('view')
const pdsModalRecordId = ref(null)

function getInitials(name) {
  if (!name) return ''
  const parts = name.split(',')[0].trim().split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function getStatusColor(status) {
  switch (status) {
    case 'Permanent':
      return 'positive'
    case 'Co-terminous':
      return 'info'
    case 'Casual':
      return 'warning'
    case 'Elective':
      return 'purple'
    default:
      return 'grey-7'
  }
}

function viewRecord(row) {
  pdsModalRecordId.value = row.id
  pdsModalMode.value = 'view'
  pdsModalOpen.value = true
}

function openAddDialog() {
  pdsModalRecordId.value = null
  pdsModalMode.value = 'create'
  pdsModalOpen.value = true
}

function editRecord(row) {
  pdsModalRecordId.value = row.id
  pdsModalMode.value = 'edit'
  pdsModalOpen.value = true
}

function switchToEdit() {
  pdsModalMode.value = 'edit'
}

// function handleSaveRecord(savedData) {
//   const newId = records.value.length ? Math.max(...records.value.map((r) => r.id || 0)) + 1 : 1
//   const newControlNo = String(newId).padStart(6, '0')
//   const fullName =
//     savedData.name ||
//     [
//       savedData.personalInfo?.lastname,
//       [savedData.personalInfo?.firstname, savedData.personalInfo?.middlename]
//         .filter(Boolean)
//         .join(' '),
//     ]
//       .filter(Boolean)
//       .join(', ') ||
//     'NEW EMPLOYEE'

//   const newEntry = {
//     id: newId,
//     controlNo: savedData.controlNo || newControlNo,
//     name: fullName.toUpperCase(),
//     position:
//       savedData.position || savedData.workExperience?.[0]?.positionTitle || 'Administrative Aide',
//     department:
//       savedData.department ||
//       savedData.workExperience?.[0]?.department ||
//       'General Services Office',
//     status: savedData.status || 'Permanent',
//     email: savedData.personalInfo?.emailAddress || '',
//     contact: savedData.personalInfo?.cellphoneNumber || '',
//     updatedAt: new Date().toISOString().split('T')[0],
//     ...savedData,
//   }

//   records.value.unshift(newEntry)
// }

function confirmDelete(row) {
  recordToDelete.value = row
  deleteDialog.value = true
}

function executeDelete() {
  if (recordToDelete.value) {
    records.value = records.value.filter((r) => r.id !== recordToDelete.value.id)
    $q.notify({
      type: 'info',
      message: 'PDS record deleted',
      position: 'top',
    })
  }
  deleteDialog.value = false
  recordToDelete.value = null
}

// function refreshData() {
//   searchQuery.value = ''
//   selectedStatus.value = 'All'
//   $q.notify({
//     type: 'info',
//     message: 'Table refreshed',
//     position: 'top',
//   })
// }
</script>

<style scoped>
.pds-page {
  min-height: 100%;
}

.create-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 8px 16px;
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
