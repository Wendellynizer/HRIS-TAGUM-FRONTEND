<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Salary Schedules</div>
        <div class="text-caption text-grey-7">
          Manage salary step rates per employee status and salary grade
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Salary Schedule"
        class="add-btn"
        @click="openCreateDialog"
      />
    </div>

    <q-banner v-if="loadError" class="bg-red-1 text-negative q-mb-md" rounded>
      {{ loadError }}
    </q-banner>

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
              placeholder="Search status or grade..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-md">
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Status"
                :options="statusFilterOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.grade"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Grade"
                :options="salaryGradeOptions"
              />
            </div>
            <div class="items-center justify-center">
              <q-btn flat round dense icon="restart_alt" color="grey-7" @click="resetFilters">
                <q-tooltip>Reset Filters</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="filteredSchedules"
          :columns="columns"
          row-key="row_key"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No salary schedules found'"
        >
          <!-- Status Slot -->
          <template #body-cell-status="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-xs status-list">
                <q-chip
                  v-for="status in props.row.statusList"
                  :key="status"
                  dense
                  square
                  size="12px"
                  class="q-ma-none status-chip"
                >
                  {{ status }}
                </q-chip>
                <span v-if="!props.row.statusList.length" class="text-grey-6">—</span>
              </div>
            </q-td>
          </template>

          <!-- Step Slots -->
          <template v-for="step in stepKeys" :key="step" #[`body-cell-${step}`]="props">
            <q-td :props="props" class="text-right">
              <span class="font-mono">{{ formatRate(props.value) }}</span>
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
                icon="edit"
                @click="openEditDialog(props.row)"
              >
                <q-tooltip>Edit Salary Schedule</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Salary Schedule</q-tooltip>
              </q-btn>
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
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredSchedules.length }}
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

    <!-- Add / Edit Dialog -->
    <q-dialog v-model="formDialogOpen" backdrop-filter="blur(4px)" @hide="resetForm">
      <q-card style="width: 620px; max-width: 94vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Salary Schedule' : 'Add Salary Schedule' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                v-model="formModel.employee_status"
                outlined
                dense
                emit-value
                map-options
                :disable="isEditing"
                label="Employee Status"
                :options="statusOptions"
                :loading="statusesLoading"
                :error="!!formErrors.employee_status"
                :error-message="formErrors.employee_status"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="formModel.salary_grade"
                outlined
                dense
                emit-value
                map-options
                use-input
                input-debounce="0"
                new-value-mode="add"
                label="Salary Grade"
                :options="gradeOptions"
                :error="!!formErrors.salary_grade"
                :error-message="formErrors.salary_grade"
                @filter="onGradeFilter"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md q-mt-xs">
            <div v-for="step in stepKeys" :key="step" class="col-6 col-md-3">
              <q-input
                v-model="formModel[step]"
                outlined
                dense
                type="number"
                step="0.01"
                :label="`Step ${step.replace('step', '')}`"
                :min="0"
              />
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Salary Schedule'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.employee_status || !formModel.salary_grade"
            @click="submitForm"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="deleteDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="width: 420px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="warning" color="negative" size="24px" />
          <span class="text-subtitle1 text-weight-bold">Delete Salary Schedule</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete the salary schedule for
          <strong>{{ selectedSchedule?.statusList?.join(', ') || '—' }}</strong> grade
          <strong>{{ selectedSchedule?.salary_grade }}</strong
          >? This action cannot be undone.
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            label="Delete"
            color="negative"
            :loading="deleting"
            @click="confirmDelete"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import libraryService from '@/services/libraryService'
import { fetchAllPages } from '@/utils/fetchAllPages'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const stepKeys = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8']

const columns = [
  { name: 'status', label: 'Employee Status', field: 'status', align: 'left', sortable: true },
  { name: 'salary_grade', label: 'Grade', field: 'salary_grade', align: 'left', sortable: true },
  ...stepKeys.map((step) => ({
    name: step,
    label: `Step ${step.replace('step', '')}`,
    field: step,
    align: 'right',
    sortable: false,
  })),
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allSchedules = ref([])
const allStatuses = ref([])
const loading = ref(false)
const statusesLoading = ref(false)
const loadError = ref('')
const searchQuery = ref('')

// NOTE: `rowsNumber` must stay undefined — Quasar treats its presence as
// server-side mode (table-pagination.js) and then never slices rows itself.
const tablePagination = ref({
  sortBy: 'salary_grade',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

const filters = reactive({
  status: null,
  grade: null,
})

const statusOptions = computed(() =>
  allStatuses.value.map((status) => ({
    label: status.description,
    value: status.description,
  })),
)

const gradeOptions = ref([])
const allGradeOptions = computed(() => [
  ...new Set(allSchedules.value.map((schedule) => String(schedule.salary_grade)).filter(Boolean)),
])

function onGradeFilter(filter, update) {
  const needle = String(filter || '')
    .trim()
    .toLowerCase()
  update(() => {
    gradeOptions.value = allGradeOptions.value
      .filter((grade) => !needle || grade.toLowerCase().includes(needle))
      .map((grade) => ({ label: grade, value: grade }))
  })
}

// Status filter reuses the same option objects as the form
const statusFilterOptions = computed(() => statusOptions.value)

// Grade filter: narrowed by the selected status, otherwise all grades
const salaryGradeOptions = computed(() => {
  const rows = allSchedules.value.filter(
    (schedule) => !filters.status || scheduleMatchesStatus(schedule.status, filters.status),
  )
  return [...new Set(rows.map((schedule) => String(schedule.salary_grade ?? '')).filter(Boolean))]
    .sort((a, b) => Number(a) - Number(b))
    .map((grade) => ({ label: grade, value: grade }))
})

function scheduleMatchesStatus(scheduleStatus, formStatus) {
  if (!scheduleStatus || !formStatus) return false

  const target = String(formStatus).trim().toUpperCase()

  return String(scheduleStatus)
    .split(':')
    .map((part) => part.trim().toUpperCase())
    .includes(target)
}

function splitStatus(status) {
  return String(status ?? '')
    .split(':')
    .map((part) => part.trim())
    .filter(Boolean)
}

function mapSchedule(item) {
  const row = {
    row_key: `${item.status ?? ''}|${item.salary_grade ?? ''}`,
    status: item.status,
    statusList: splitStatus(item.status),
    salary_grade: item.salary_grade,
  }
  stepKeys.forEach((step) => {
    row[step] = Number(item[step] ?? 0)
  })
  return row
}

const filteredSchedules = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  const rows = allSchedules.value.filter((row) => {
    if (filters.status && !scheduleMatchesStatus(row.status, filters.status)) return false
    if (filters.grade && String(row.salary_grade) !== String(filters.grade)) return false
    if (!query) return true
    return `${row.status} ${row.salary_grade}`.toLowerCase().includes(query)
  })

  const { sortBy, descending } = tablePagination.value
  if (!sortBy) return rows

  const sorted = [...rows].sort((a, b) => {
    const left = String(a[sortBy] ?? '').toLowerCase()
    const right = String(b[sortBy] ?? '').toLowerCase()
    return left.localeCompare(right, undefined, { numeric: true })
  })

  return descending ? sorted.reverse() : sorted
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredSchedules.value.length / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredSchedules.value.length === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    filteredSchedules.value.length,
  ),
)

function formatRate(value) {
  const num = Number(value) || 0
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

async function fetchSchedules({ force = false } = {}) {
  loading.value = true
  loadError.value = ''
  try {
    const rows = await fetchAllPages(
      (params) => libraryService.getSalarySchedules(params),
      'salary-schedules-cache',
      { force },
    )
    allSchedules.value = rows.map(mapSchedule)
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load salary schedules.'
  } finally {
    loading.value = false
  }
}

async function fetchStatuses() {
  statusesLoading.value = true
  try {
    const rows = await fetchAllPages(
      (params) => libraryService.getEmployeeStatuses(params),
      'employee-statuses-cache',
    )
    allStatuses.value = rows.map(mapStatus)
  } catch (err) {
    console.error('Failed to load employee statuses.', err)
  } finally {
    statusesLoading.value = false
  }
}

function mapStatus(item) {
  return {
    id: item.id,
    code: item.code,
    description: item.description,
  }
}

function resetFilters() {
  filters.status = null
  filters.grade = null
  searchQuery.value = ''
  tablePagination.value.page = 1
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

// Add / Edit dialog
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  employee_status: null,
  salary_grade: null,
  step1: 0,
  step2: 0,
  step3: 0,
  step4: 0,
  step5: 0,
  step6: 0,
  step7: 0,
  step8: 0,
})
const formErrors = reactive({ employee_status: '', salary_grade: '' })

function resetForm() {
  formModel.id = null
  formModel.employee_status = null
  formModel.salary_grade = null
  stepKeys.forEach((step) => {
    formModel[step] = 0
  })
  formErrors.employee_status = ''
  formErrors.salary_grade = ''
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  if (allStatuses.value.length === 0) fetchStatuses()
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.row_key
  formModel.employee_status = row.status
  formModel.salary_grade = String(row.salary_grade)
  stepKeys.forEach((step) => {
    formModel[step] = Number(row[step]) || 0
  })
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.employee_status = ''
  formErrors.salary_grade = ''
  if (!formModel.employee_status) {
    formErrors.employee_status = 'Employee status is required.'
    return
  }
  if (!formModel.salary_grade) {
    formErrors.salary_grade = 'Salary grade is required.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      employee_status: formModel.employee_status,
      salary_grade: String(formModel.salary_grade).trim(),
    }
    stepKeys.forEach((step) => {
      payload[step] = Number(formModel[step]) || 0
    })

    if (isEditing.value) {
      const { employee_status, salary_grade } = formModel
      await libraryService.updateSalarySchedule(employee_status, salary_grade, payload)
      notify('positive', 'Salary schedule updated.', 'check_circle')
    } else {
      await libraryService.createSalarySchedule(payload)
      notify('positive', 'Salary schedule added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchSchedules({ force: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save salary schedule.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.employee_status = serverErrors.employee_status?.[0] || ''
    formErrors.salary_grade = serverErrors.salary_grade?.[0] || ''
    if (!formErrors.employee_status && !formErrors.salary_grade) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// Delete dialog
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedSchedule = ref(null)

function openDeleteDialog(row) {
  selectedSchedule.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedSchedule.value) return
  deleting.value = true
  try {
    await libraryService.deleteSalarySchedule(
      selectedSchedule.value.status,
      selectedSchedule.value.salary_grade,
    )
    notify('info', 'Salary schedule deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchSchedules({ force: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete salary schedule.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchSchedules()
  // Needed up front: the Status filter dropdown shares these options.
  fetchStatuses()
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

watch(
  () => [filters.status, filters.grade],
  () => {
    if (filters.grade && !salaryGradeOptions.value.some((o) => o.value === filters.grade)) {
      filters.grade = null
    }
    tablePagination.value.page = 1
  },
)

watch(filteredSchedules, () => {
  if (tablePagination.value.page > lastPage.value) {
    tablePagination.value.page = lastPage.value
  }
})

onBeforeUnmount(() => {
  clearTimeout(searchTimeout)
})
</script>

<style scoped>
.card {
  border-radius: 12px;
}

.add-btn {
  border-radius: 8px;
  font-weight: 600;
}

.search-input :deep(.q-field__control) {
  border-radius: 8px;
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
}

.status-list {
  max-width: 320px;
  white-space: normal;
  row-gap: 4px;
}

.status-chip {
  background: #eaeff6;
  color: #334155;
  font-weight: 600;
}

.font-mono {
  font-family: monospace;
}

.actions-cell {
  white-space: nowrap;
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

:deep(.pds-table td) {
  white-space: nowrap;
}
</style>
