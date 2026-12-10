<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Salaries</div>
        <div class="text-caption text-grey-7">Manage salary grades, steps, and rates</div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Salary"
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
              placeholder="Search grade, step, or rate..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
          <div class="col-12 col-sm-3 col-md-4">
            <q-select
              v-model="filters.grade"
              :options="gradeFilterOptions"
              label="Filter by Grade"
              outlined
              dense
              clearable
              use-input
              :input-debounce="0"
              @filter="(value, update) => update(() => (gradeFilterSearch = value))"
            />
          </div>
          <div class="col-12 col-sm-3 col-md-4">
            <q-select
              v-model="filters.step"
              :options="stepFilterOptions"
              label="Filter by Step"
              outlined
              dense
              clearable
              use-input
              :input-debounce="0"
              @filter="(value, update) => update(() => (stepFilterSearch = value))"
            />
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="records.data"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :rows-per-page-options="[5, 10, 25, 50]"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No salaries found'"
          @request="onRequest"
        >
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
                <q-tooltip>Edit Salary</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Salary</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Add / Edit Dialog -->
    <q-dialog
      :persistent="submitting"
      v-model="formDialogOpen"
      backdrop-filter="blur(4px)"
      @hide="resetForm"
    >
      <q-card style="width: 440px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Salary' : 'Add Salary' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-select
            v-model="formModel.grade"
            :options="gradeSuggestions"
            use-input
            fill-input
            hide-selected
            :input-debounce="0"
            new-value-mode="add-unique"
            hint="Select a grade or type a new one."
            @input-value="(value) => (formModel.grade = value)"
            @filter="(value, update) => update(() => (gradeSearch = value))"
            outlined
            dense
            autofocus
            label="Grade"
            maxlength="100"
            :error="!!formErrors.grade"
            :error-message="formErrors.grade"
          />
          <q-select
            :model-value="formModel.step"
            :options="stepSuggestions"
            use-input
            fill-input
            hide-selected
            :input-debounce="0"
            new-value-mode="add-unique"
            hint="Select a step or type a whole number from 1 to 99."
            @update:model-value="setStep"
            @input-value="setStep"
            @filter="(value, update) => update(() => (stepSearch = value))"
            outlined
            dense
            label="Step"
            :error="!!formErrors.step"
            :error-message="formErrors.step"
          />
          <q-input
            v-model.number="formModel.rate"
            outlined
            dense
            type="number"
            label="Rate"
            min="0"
            step="any"
            :error="!!formErrors.rate"
            :error-message="formErrors.rate"
            @keyup.enter="submitForm"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            flat
            label="Cancel"
            color="grey-7"
            :disable="submitting || deleting"
            v-close-popup
          />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Salary'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.grade.trim()"
            @click="submitForm"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Delete Confirmation Dialog -->
    <q-dialog :persistent="deleting" v-model="deleteDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="width: 420px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="warning" color="negative" size="24px" />
          <span class="text-subtitle1 text-weight-bold">Delete Salary</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>Grade {{ selectedSalary?.grade }}, Step {{ selectedSalary?.step }}</strong
          >? This action cannot be undone.
        </q-card-section>
        <q-card-actions align="right">
          <q-btn
            flat
            label="Cancel"
            color="grey-7"
            :disable="submitting || deleting"
            v-close-popup
          />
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import libraryService from '@/services/libraryService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { fetchAllPages } from '@/utils/fetchAllPages'
import { createLibraryTableFetcher } from '@/utils/createLibraryTableFetcher'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const filters = reactive({ grade: null, step: null })
const salaryOptions = ref([])
const gradeSearch = ref('')
const stepSearch = ref('')
const gradeFilterSearch = ref('')
const stepFilterSearch = ref('')
const gradeOptions = computed(() =>
  [...new Set(salaryOptions.value.map((row) => String(row.grade)))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  ),
)
const stepOptions = computed(() =>
  [...new Set(salaryOptions.value.map((row) => Number(row.step)))].sort((a, b) => a - b),
)
const matchingOptions = (options, search) =>
  options.filter((value) => String(value).toLowerCase().includes(search.trim().toLowerCase()))
const gradeSuggestions = computed(() => matchingOptions(gradeOptions.value, gradeSearch.value))
const stepSuggestions = computed(() => matchingOptions(stepOptions.value, stepSearch.value))
const gradeFilterOptions = computed(() =>
  matchingOptions(gradeOptions.value, gradeFilterSearch.value),
)
const stepFilterOptions = computed(() => matchingOptions(stepOptions.value, stepFilterSearch.value))

async function fetchSalaryOptions(force = false) {
  const rows = await fetchAllPages(
    (params) => libraryService.getSalaries(params),
    'salaries-cache',
    { force },
  )
  salaryOptions.value = rows
  return rows
}

const rateFormatter = new Intl.NumberFormat('en-PH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const columns = [
  { name: 'grade', label: 'Grade', field: 'grade', align: 'left', sortable: true },
  { name: 'step', label: 'Step', field: 'step', align: 'left', sortable: true },
  {
    name: 'rate',
    label: 'Rate',
    field: 'rate',
    align: 'right',
    sortable: true,
    format: (value) => rateFormatter.format(value),
  },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]
function mapSalary(item) {
  return { id: item.id, grade: item.grade, step: item.step, rate: item.rate }
}

const fetchSalaryRows = createLibraryTableFetcher({
  fetchPage: (params) => libraryService.getSalaries(params),
  fetchAll: fetchSalaryOptions,
  mapRow: mapSalary,
  filterRows: (rows, { search, grade, step }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter(
      (row) =>
        (grade == null || String(row.grade) === grade) &&
        (step == null || Number(row.step) === step) &&
        (!query || `${row.grade} ${row.step} ${row.rate}`.toLowerCase().includes(query)),
    )
  },
  shouldFilter: ({ search, sort_by, sort_direction, grade, step }) =>
    grade != null ||
    step != null ||
    Boolean(search?.trim()) ||
    sort_by !== 'grade' ||
    sort_direction === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
} = usePaginatedTable(fetchSalaryRows, {
  initialPagination: { sortBy: 'grade', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
  transformParams: (params) => ({ ...params, ...filters }),
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

async function fetchSalaries({ refresh = false } = {}) {
  try {
    if (refresh) {
      await fetchSalaryOptions(true)
      fetchSalaryRows.invalidate()
    }
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({ id: null, grade: '', step: 1, rate: null })
const formErrors = reactive({ grade: '', step: '', rate: '' })
function setStep(value) {
  formModel.step = value === '' || value == null ? null : Number(value)
}
function resetForm() {
  gradeSearch.value = ''
  stepSearch.value = ''
  Object.assign(formModel, { id: null, grade: '', step: 1, rate: null })
  Object.assign(formErrors, { grade: '', step: '', rate: '' })
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.id
  formModel.grade = row.grade
  formModel.step = row.step
  formModel.rate = row.rate
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  if (submitting.value) return
  Object.assign(formErrors, { grade: '', step: '', rate: '' })
  if (!formModel.grade.trim() || formModel.grade.trim().length > 100)
    formErrors.grade = 'Grade is required and must be at most 100 characters.'
  if (!Number.isInteger(formModel.step) || formModel.step < 1 || formModel.step > 99)
    formErrors.step = 'Step must be a whole number from 1 to 99.'
  if (typeof formModel.rate !== 'number' || !Number.isFinite(formModel.rate) || formModel.rate < 0)
    formErrors.rate = 'Rate must be a number greater than or equal to zero.'
  if (Object.values(formErrors).some(Boolean)) return
  submitting.value = true
  try {
    const payload = { grade: formModel.grade.trim(), step: formModel.step, rate: formModel.rate }
    if (isEditing.value) {
      await libraryService.updateSalary(formModel.id, payload)
      notify('positive', 'Salary updated.', 'check_circle')
    } else {
      await libraryService.createSalary(payload)
      notify('positive', 'Salary added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchSalaries({ refresh: true })
  } catch (err) {
    const serverErrors = err.response?.data?.errors || {}
    for (const field of Object.keys(formErrors)) formErrors[field] = serverErrors[field]?.[0] || ''
    if (!Object.values(formErrors).some(Boolean))
      notify('negative', err.response?.data?.message || 'Failed to save salary.', 'error')
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedSalary = ref(null)

function openDeleteDialog(row) {
  selectedSalary.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedSalary.value || deleting.value) return
  deleting.value = true
  try {
    await libraryService.deleteSalary(selectedSalary.value.id)
    notify('info', 'Salary deleted.', 'delete')
    deleteDialogOpen.value = false
    if (records.value.data.length === 1 && tablePagination.value.page > 1)
      tablePagination.value.page -= 1
    await fetchSalaries({ refresh: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete salary.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchSalaries()
  fetchSalaryOptions(true).catch(() =>
    notify(
      'negative',
      'Could not load grade and step options. You can still enter values manually.',
      'error',
    ),
  )
})

watch(
  () => [filters.grade, filters.step],
  () => {
    tablePagination.value.page = 1
    fetchSalaries()
  },
)

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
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

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
}

.font-mono {
  font-family: monospace;
}

.actions-cell {
  white-space: nowrap;
}

:deep(.pds-table thead tr th) {
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
}
</style>
