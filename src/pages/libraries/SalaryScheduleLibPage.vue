<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Salary Schedules</div>
        <div class="text-caption text-grey-7">
          Manage salary step rates per employee status and salary grade
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Create New Tranche"
        class="add-btn"
        @click="openTrancheDialog"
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

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-sm">
            <div class="col-12 col-sm-4 col-md-4">
              <q-select
                v-model="filters.issuance_reference"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Salary Schedule Version"
                :options="issuanceReferenceOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.tranche"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Tranche"
                :options="trancheOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Employee Status"
                :options="statusFilterOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-2">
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
        <div class="schedule-version-summary">
          <div class="schedule-version-item">
            <q-icon name="layers" color="primary" size="18px" />
            <span class="schedule-version-label">Current tranche</span>
            <q-badge color="blue-1" text-color="primary" class="tranche-badge">
              {{
                currentScheduleVersion.tranche ? `Tranche ${currentScheduleVersion.tranche}` : '—'
              }}
            </q-badge>
          </div>
          <q-separator vertical />
          <div class="schedule-version-item">
            <q-icon name="event" color="primary" size="18px" />
            <span class="schedule-version-label">Effectivity date</span>
            <span class="schedule-version-value">
              {{ formatEffectivityDate(currentScheduleVersion.effectivity_date) }}
            </span>
          </div>
          <q-space />
          <q-btn
            outline
            dense
            no-caps
            color="primary"
            icon="edit"
            label="Edit Tranche"
            @click="openScheduleVersionDialog"
          />
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="records.data"
          :columns="columns"
          row-key="row_key"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No salary schedules found'"
          @request="onRequest"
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
          <template #body-cell-tranche="props">
            <q-td :props="props">
              <q-badge color="blue-1" text-color="primary" class="tranche-badge">
                Tranche {{ props.value }}
              </q-badge>
            </q-td>
          </template>
          <template #body-cell-effectivity_date="props">
            <q-td :props="props">
              {{ formatEffectivityDate(props.value) }}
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
              <!-- <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                @click="openEditDialog(props.row)"
              >
                <q-tooltip>Edit Salary Schedule</q-tooltip>
              </q-btn> -->
              <!-- <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Salary Schedule</q-tooltip>
              </q-btn> -->
            </q-td>
          </template>

          <!-- Custom Pagination Slot -->
          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  :model-value="tablePagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="onRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ records.from }}-{{ records.to }} of {{ records.total }}
                </span>
              </div>

              <q-pagination
                v-model="tablePagination.page"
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

    <q-dialog v-model="trancheDialogOpen" backdrop-filter="blur(4px)" @hide="resetTrancheForm">
      <q-card class="tranche-dialog">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="layers" color="primary" size="24px" />
          <div class="col">
            <div class="text-subtitle1 text-weight-bold">Create New Tranche</div>
            <div class="text-caption text-grey-7">
              Add salary rates by employee status and salary grade.
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup aria-label="Close" />
        </q-card-section>

        <q-separator />

        <q-card-section class="tranche-form-body">
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="trancheForm.issuance_reference"
                outlined
                dense
                label="Issuance Reference"
                hint="Enter the issuance reference."
              />
            </div>
            <div class="col-12 col-md-6 tranche-input-wrapper">
              <q-input
                v-model="trancheForm.tranche"
                outlined
                dense
                label="Tranche"
                hint="Select an existing tranche or enter a new number."
                :error="!!trancheErrors.tranche"
                :error-message="trancheErrors.tranche"
                @focus="trancheSuggestionsOpen = true"
                @blur="hideTrancheSuggestions"
              />
              <q-card
                v-if="trancheSuggestionsOpen && filteredTrancheOptions.length"
                flat
                bordered
                class="tranche-suggestions"
              >
                <q-list dense>
                  <q-item
                    v-for="option in filteredTrancheOptions"
                    :key="option.value"
                    clickable
                    @mousedown.prevent="selectTranche(option.value)"
                  >
                    <q-item-section>{{ option.label }}</q-item-section>
                  </q-item>
                </q-list>
              </q-card>
            </div>
          </div>

          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="trancheForm.effectivity_date"
                outlined
                dense
                type="date"
                label="Effectivity Date"
                :error="!!trancheErrors.effectivity_date"
                :error-message="trancheErrors.effectivity_date"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="trancheForm.employee_status"
                :options="statusFilterOptions"
                outlined
                dense
                emit-value
                map-options
                label="Employee Status"
                :error="!!trancheErrors.employee_status"
                :error-message="trancheErrors.employee_status"
              />
            </div>
          </div>

          <div class="row items-center justify-between q-mb-sm">
            <div>
              <div class="text-subtitle2 text-weight-bold">Salary grades</div>
              <div class="text-caption text-grey-7">Enter rates for each salary step.</div>
            </div>
            <q-btn
              outline
              no-caps
              color="primary"
              icon="add"
              label="Add grade"
              @click="addTrancheScheduleRow"
            />
          </div>

          <q-banner
            v-if="trancheErrors.salary_schedules"
            class="bg-red-1 text-negative q-mb-sm"
            rounded
          >
            {{ trancheErrors.salary_schedules }}
          </q-banner>

          <div class="schedule-rows-scroll">
            <div class="schedule-rows">
              <div class="schedule-row schedule-row-header">
                <span>Salary grade</span>
                <span v-for="step in stepKeys" :key="step">
                  {{ step.replace('step', 'Step ') }}
                </span>
                <span></span>
              </div>
              <div v-for="(row, index) in trancheRows" :key="row.key" class="schedule-row">
                <q-select
                  v-model="row.salary_grade"
                  :options="gradeSelectOptions"
                  outlined
                  dense
                  emit-value
                  map-options
                  use-input
                  input-debounce="0"
                  new-value-mode="add"
                  label="Grade"
                  @filter="filterTrancheGrades"
                />
                <q-input
                  v-for="step in stepKeys"
                  :key="step"
                  v-model="row[step]"
                  outlined
                  dense
                  type="number"
                  min="0"
                  step="0.01"
                  :aria-label="`${step} for ${row.salary_grade || 'salary grade'}`"
                  placeholder="0.00"
                />
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  :disable="trancheRows.length === 1"
                  aria-label="Remove salary grade"
                  @click="removeTrancheScheduleRow(index)"
                />
              </div>
            </div>
          </div>
        </q-card-section>

        <q-separator />
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="save"
            label="Save tranche"
            :loading="creatingTranche"
            :disable="!trancheForm.employee_status || !trancheForm.effectivity_date"
            @click="submitTranche"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Schedule Version Edit Dialog -->
    <q-dialog
      v-model="scheduleVersionDialogOpen"
      backdrop-filter="blur(4px)"
      @hide="resetScheduleVersionForm"
    >
      <q-card class="tranche-dialog schedule-version-dialog">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="edit" color="primary" size="24px" />
          <div class="col">
            <div class="text-subtitle1 text-weight-bold">Edit Salary Schedule</div>
            <div class="text-caption text-grey-7">
              Update the schedule version details, salary grades, and step rates.
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup aria-label="Close" />
        </q-card-section>

        <q-separator />

        <q-card-section class="tranche-form-body">
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-4">
              <q-input
                v-model="scheduleVersionForm.tranche"
                outlined
                dense
                type="number"
                min="1"
                label="Tranche"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model="scheduleVersionForm.effectivity_date"
                outlined
                dense
                type="date"
                label="Effectivity Date"
              />
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model="scheduleVersionForm.issuance_reference"
                outlined
                dense
                label="Issuance Reference"
              />
            </div>
          </div>

          <div class="row items-center justify-between q-mb-sm">
            <div>
              <div class="text-subtitle2 text-weight-bold">Salary grades and rates</div>
              <div class="text-caption text-grey-7">Edit each salary grade's eight step rates.</div>
            </div>
          </div>

          <div class="schedule-rows-scroll">
            <div class="schedule-rows">
              <div class="schedule-row schedule-version-row schedule-row-header">
                <span>Employee status</span>
                <span>Salary grade</span>
                <span v-for="step in stepKeys" :key="step">{{
                  step.replace('step', 'Step ')
                }}</span>
                <span></span>
              </div>
              <div
                v-for="row in scheduleVersionRows"
                :key="row.key"
                class="schedule-row schedule-version-row"
              >
                <q-input :model-value="row.status" outlined dense readonly label="Status" />
                <q-input v-model="row.salary_grade" outlined dense label="Salary Grade" />
                <q-input
                  v-for="step in stepKeys"
                  :key="step"
                  v-model="row[step]"
                  outlined
                  dense
                  type="number"
                  min="0"
                  step="0.01"
                  :aria-label="`${step} for salary grade ${row.salary_grade || ''}`"
                />
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  aria-label="Delete salary grade"
                  @click="openDeleteDialog(row)"
                >
                  <q-tooltip>Delete Salary Grade</q-tooltip>
                </q-btn>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-separator />
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="save"
            label="Save changes"
            :loading="savingScheduleVersion"
            :disable="!scheduleVersionRows.length || !scheduleVersionForm.effectivity_date"
            @click="saveScheduleVersion"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Edit Dialog -->
    <q-dialog v-model="formDialogOpen" backdrop-filter="blur(4px)" @hide="resetForm">
      <q-card style="width: 620px; max-width: 94vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="edit" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">Edit Salary Schedule</span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <div class="row q-col-gutter-md q-mb-sm">
            <div class="col-12 col-md-6">
              <q-input
                :model-value="`Tranche ${formModel.tranche}`"
                outlined
                dense
                readonly
                label="Tranche"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                :model-value="formModel.effectivity_date"
                outlined
                dense
                readonly
                label="Effectivity Date"
              />
            </div>
          </div>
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
            label="Save Changes"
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
          <strong>{{ selectedSchedule?.salary_grade }}</strong> in tranche
          <strong>{{ selectedSchedule?.tranche }}</strong> effective
          <strong>{{ formatEffectivityDate(selectedSchedule?.effectivity_date) }}</strong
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

const stepKeys = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8']

const columns = [
  { name: 'status', label: 'Employee Status', field: 'status', align: 'left', sortable: true },
  // { name: 'tranche', label: 'Tranche', field: 'tranche', align: 'left', sortable: true },
  // {
  //   name: 'effectivity_date',
  //   label: 'Effectivity Date',
  //   field: 'effectivity_date',
  //   align: 'left',
  //   sortable: true,
  // },
  { name: 'salary_grade', label: 'Grade', field: 'salary_grade', align: 'left', sortable: true },
  ...stepKeys.map((step) => ({
    name: step,
    label: `Step ${step.replace('step', '')}`,
    field: step,
    align: 'right',
    sortable: false,
  })),
  // { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allSchedules = ref([])
const allStatuses = ref([])
const scheduleStatusOptions = ref([])
const trancheOptions = ref([])
const issuanceReferenceOptions = ref([])
const statusesLoading = ref(false)

const filters = reactive({
  status: null,
  grade: null,
  tranche: null,
  issuance_reference: null,
})

function selectedIssuance() {
  return filters.issuance_reference
}

const statusOptions = computed(() =>
  allStatuses.value.map((status) => ({
    label: status.description,
    value: status.description,
  })),
)

const gradeOptions = ref([])
const trancheGradeOptions = ref([])
const gradeSelectOptions = computed(() =>
  trancheGradeOptions.value.length
    ? trancheGradeOptions.value
    : allGradeOptions.value.map((grade) => ({ label: grade, value: grade })),
)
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

function filterTrancheGrades(filter, update) {
  const needle = String(filter || '')
    .trim()
    .toLowerCase()
  update(() => {
    trancheGradeOptions.value = allGradeOptions.value
      .filter((grade) => !needle || grade.toLowerCase().includes(needle))
      .map((grade) => ({ label: grade, value: grade }))
  })
}

// Status filter reuses the same option objects as the form
const statusFilterOptions = computed(() => scheduleStatusOptions.value)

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

  return String(scheduleStatus).trim().toUpperCase() === String(formStatus).trim().toUpperCase()
}

function splitStatus(status) {
  return String(status ?? '')
    .split(':')
    .map((part) => part.trim())
    .filter(Boolean)
}

function mapSchedule(item) {
  // The salary-schedule controller selects the legacy SQL Server column names
  // (Status, Grade, Tranche, EffectivityDate, IssuanceReference).
  const status = item.status ?? item.Status
  const salaryGrade = item.salary_grade ?? item.Grade
  const tranche = item.tranche ?? item.Tranche
  const effectivityDate = item.effectivity_date ?? item.EffectivityDate
  const issuanceReference = item.issuance_reference ?? item.IssuanceReference
  const row = {
    row_key: `${status ?? ''}|${salaryGrade ?? ''}|${tranche ?? ''}|${effectivityDate ?? ''}|${issuanceReference ?? ''}`,
    status,
    statusList: splitStatus(status),
    tranche,
    issuance_reference: issuanceReference ?? '',
    effectivity_date: effectivityDate,
    salary_grade: salaryGrade,
  }
  stepKeys.forEach((step) => {
    row[step] = Number(item[step] ?? 0)
  })
  return row
}

const fetchScheduleRows = createLibraryTableFetcher({
  fetchPage: async (params) => {
    const response = await libraryService.getSalarySchedules(params)
    const payload = response.data
    return { data: payload?.data ?? payload }
  },
  fetchAll: (force) =>
    fetchAllPages(
      async (params) => {
        const response = await libraryService.getSalarySchedules({
          ...params,
          issuance: filters.issuance_reference || undefined,
          grade: filters.grade || undefined,
        })
        return { data: response.data?.data ?? response.data }
      },
      `salary-schedules-cache-${filters.issuance_reference || 'current'}-${filters.grade || 'all'}`,
      { force },
    ),
  mapRow: mapSchedule,
  filterRows: (rows, { search, status, grade, tranche }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter((row) => {
      if (status && !scheduleMatchesStatus(row.status, status)) return false
      if (grade && String(row.salary_grade) !== String(grade)) return false
      if (tranche && Number(row.tranche) !== Number(tranche)) return false
      return (
        !query ||
        `${row.status} ${row.salary_grade} ${row.tranche} ${row.effectivity_date} ${row.issuance_reference}`
          .toLowerCase()
          .includes(query)
      )
    })
  },
  shouldFilter: ({ search, status, grade, tranche, sortBy, sortByDirection }) =>
    Boolean(search?.trim() || status || grade || tranche) ||
    sortBy !== 'salary_grade' ||
    sortByDirection === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
  onRowsPerPageChange,
} = usePaginatedTable(fetchScheduleRows, {
  initialPagination: { sortBy: 'salary_grade', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
  transformParams: (params) => ({
    ...params,
    grade: filters.grade || undefined,
    issuance: filters.issuance_reference || undefined,
  }),
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')
const currentScheduleVersion = computed(() => {
  const rows = records.value.data || []
  const matchingRows = filters.tranche
    ? rows.filter((row) => Number(row.tranche) === Number(filters.tranche))
    : rows
  const fallbackRows = filters.tranche
    ? allSchedules.value.filter((row) => Number(row.tranche) === Number(filters.tranche))
    : allSchedules.value
  const version =
    matchingRows.find((row) => row.tranche !== null && row.effectivity_date) ||
    fallbackRows.find((row) => row.tranche !== null && row.effectivity_date)

  return {
    tranche: version?.tranche ?? null,
    effectivity_date: version?.effectivity_date ?? null,
  }
})

function formatRate(value) {
  const num = Number(value) || 0
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatEffectivityDate(value) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(date)
}

async function fetchSchedules({ refresh = false } = {}) {
  try {
    if (refresh) fetchScheduleRows.invalidate()
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function fetchScheduleOptions() {
  try {
    const response = await libraryService.getSalarySchedules({ page: 1, perPage: 100 })
    const payload = response.data
    const paginated = payload?.data ?? payload
    const rows = Array.isArray(paginated) ? paginated : (paginated?.data ?? [])
    allSchedules.value = rows.map(mapSchedule)
    scheduleStatusOptions.value = (payload?.statuses || [])
      .map((status) => String(status))
      .filter(Boolean)
      .map((status) => ({ label: status.replaceAll(':', ' / '), value: status }))
    issuanceReferenceOptions.value = (payload?.issuance_tranche_filter || []).map((option) => ({
      label: option.label,
      value: option.value,
    }))
    trancheOptions.value = [
      ...new Set(
        (payload?.issuance_tranche_filter || [])
          .map((option) => Number(option.tranche))
          .filter((tranche) => Number.isInteger(tranche)),
      ),
    ]
      .sort((a, b) => b - a)
      .map((tranche) => ({ label: `Tranche ${tranche}`, value: tranche }))
  } catch (err) {
    console.error('Failed to load salary schedule options.', err)
  }
}

async function fetchStatuses() {
  statusesLoading.value = true
  try {
    const response = await libraryService.getEmployeeStatuses({ page: 1, perPage: 100 })
    const payload = response.data
    const rows = Array.isArray(payload) ? payload : (payload?.data ?? [])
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
  filters.tranche = null
  filters.issuance_reference = null
  searchQuery.value = ''
  tablePagination.value.page = 1
}

// Add / Edit dialog
const today = new Date().toISOString().slice(0, 10)
const trancheDialogOpen = ref(false)
const creatingTranche = ref(false)
const trancheForm = reactive({
  issuance_reference: '',
  tranche: null,
  employee_status: null,
  effectivity_date: today,
})
const trancheRows = ref([createTrancheScheduleRow()])
const trancheSuggestionsOpen = ref(false)
const trancheErrors = reactive({
  tranche: '',
  employee_status: '',
  effectivity_date: '',
  salary_schedules: '',
})
const nextTrancheNumber = computed(() => {
  const knownTranches = trancheOptions.value.map((option) => Number(option.value))
  const rowTranches = allSchedules.value.map((row) => Number(row.tranche))
  const highest = Math.max(0, ...knownTranches, ...rowTranches.filter(Number.isFinite))
  return highest + 1
})
const filteredTrancheOptions = computed(() => {
  const query = String(trancheForm.tranche ?? '')
    .trim()
    .replace(/^tranche\s*/i, '')
    .toLowerCase()

  return trancheOptions.value.filter((option) => String(option.value).toLowerCase().includes(query))
})

function normalizeTranche(value) {
  const text = String(value ?? '')
    .trim()
    .replace(/^tranche\s*/i, '')

  if (!/^\d+$/.test(text)) return null

  const tranche = Number(text)
  return Number.isInteger(tranche) && tranche >= 1 && tranche <= 32767 ? tranche : null
}

function selectTranche(value) {
  trancheForm.tranche = value
  trancheSuggestionsOpen.value = false
}

function hideTrancheSuggestions() {
  window.setTimeout(() => {
    trancheSuggestionsOpen.value = false
  }, 150)
}

function createTrancheScheduleRow() {
  return {
    key: `${Date.now()}-${Math.random()}`,
    salary_grade: null,
    ...Object.fromEntries(stepKeys.map((step) => [step, ''])),
  }
}

function openTrancheDialog() {
  resetTrancheForm()
  if (allStatuses.value.length === 0) fetchStatuses()
  trancheDialogOpen.value = true
}

function resetTrancheForm() {
  trancheForm.issuance_reference = ''
  trancheForm.tranche = nextTrancheNumber.value
  trancheForm.employee_status = null
  trancheForm.effectivity_date = today
  trancheRows.value = [createTrancheScheduleRow()]
  trancheGradeOptions.value = []
  trancheSuggestionsOpen.value = false
  trancheErrors.tranche = ''
  trancheErrors.employee_status = ''
  trancheErrors.effectivity_date = ''
  trancheErrors.salary_schedules = ''
}

const scheduleVersionDialogOpen = ref(false)
const savingScheduleVersion = ref(false)
const scheduleVersionForm = reactive({
  tranche: null,
  effectivity_date: '',
  issuance_reference: '',
})
const scheduleVersionRows = ref([])
const originalScheduleVersion = ref(null)

function resetScheduleVersionForm() {
  scheduleVersionForm.tranche = null
  scheduleVersionForm.effectivity_date = ''
  scheduleVersionForm.issuance_reference = ''
  scheduleVersionRows.value = []
  originalScheduleVersion.value = null
}

async function openScheduleVersionDialog() {
  resetScheduleVersionForm()
  const rows = records.value?.data ?? records.data ?? []
  const firstVisibleRow = rows[0]

  scheduleVersionForm.tranche = firstVisibleRow?.tranche ?? filters.tranche ?? null
  scheduleVersionForm.effectivity_date = firstVisibleRow?.effectivity_date ?? ''
  scheduleVersionForm.issuance_reference = firstVisibleRow?.issuance_reference ?? ''
  scheduleVersionRows.value = rows.map((row, index) => ({
    ...row,
    key: row.row_key || `${row.status}-${row.salary_grade}-${index}`,
    original_grade: String(row.salary_grade ?? ''),
  }))
  originalScheduleVersion.value = {
    tranche: scheduleVersionForm.tranche,
    effectivity_date: scheduleVersionForm.effectivity_date,
    issuance_reference: scheduleVersionForm.issuance_reference,
  }
  scheduleVersionDialogOpen.value = true
}

async function saveScheduleVersion() {
  if (!originalScheduleVersion.value) return

  const tranche = normalizeTranche(scheduleVersionForm.tranche)
  if (!tranche || !scheduleVersionForm.effectivity_date) {
    notify('warning', 'Enter a valid tranche and effectivity date.', 'warning')
    return
  }
  if (scheduleVersionRows.value.some((row) => !String(row.salary_grade || '').trim())) {
    notify('warning', 'Enter a salary grade for every row.', 'warning')
    return
  }

  savingScheduleVersion.value = true
  try {
    const schedulesByStatus = scheduleVersionRows.value.reduce((groups, row) => {
      const status = row.status
      if (!groups[status]) groups[status] = []
      groups[status].push({
        salary_grade: String(row.salary_grade).trim(),
        ...Object.fromEntries(stepKeys.map((step) => [step, Number(row[step]) || 0])),
      })
      return groups
    }, {})

    await Promise.all(
      Object.entries(schedulesByStatus).map(([employee_status, salary_schedules]) =>
        libraryService.createSalarySchedule({
          tranche,
          effectivity_date: scheduleVersionForm.effectivity_date,
          issuance_reference: scheduleVersionForm.issuance_reference,
          employee_status,
          salary_schedules,
        }),
      ),
    )
    notify('positive', 'Salary schedule version saved.', 'check_circle')
    scheduleVersionDialogOpen.value = false
    await Promise.all([fetchSchedules({ refresh: true }), fetchScheduleOptions()])
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to save salary schedule.', 'error')
  } finally {
    savingScheduleVersion.value = false
  }
}

function addTrancheScheduleRow() {
  trancheRows.value.push(createTrancheScheduleRow())
}

function removeTrancheScheduleRow(index) {
  if (trancheRows.value.length > 1) trancheRows.value.splice(index, 1)
}

async function submitTranche() {
  trancheErrors.tranche = ''
  trancheErrors.employee_status = ''
  trancheErrors.effectivity_date = ''
  trancheErrors.salary_schedules = ''

  const tranche = normalizeTranche(trancheForm.tranche)
  if (!tranche) {
    trancheErrors.tranche = 'Enter a whole-number tranche from 1 to 32767.'
  }
  if (!trancheForm.employee_status) {
    trancheErrors.employee_status = 'Employee status is required.'
  }
  if (!trancheForm.effectivity_date) {
    trancheErrors.effectivity_date = 'Effectivity date is required.'
  }

  const grades = trancheRows.value.map((row) => String(row.salary_grade || '').trim())
  if (grades.some((grade) => !grade)) {
    trancheErrors.salary_schedules = 'Choose a salary grade for every row.'
  } else if (new Set(grades.map((grade) => grade.toUpperCase())).size !== grades.length) {
    trancheErrors.salary_schedules = 'Each salary grade can only appear once in a tranche.'
  } else if (
    trancheRows.value.some((row) =>
      stepKeys.every((step) => row[step] === '' || row[step] === null),
    )
  ) {
    trancheErrors.salary_schedules = 'Enter at least one salary step for every salary grade.'
  }

  if (
    trancheErrors.tranche ||
    trancheErrors.employee_status ||
    trancheErrors.effectivity_date ||
    trancheErrors.salary_schedules
  ) {
    return
  }

  creatingTranche.value = true
  try {
    const payload = {
      tranche,
      effectivity_date: trancheForm.effectivity_date,
      employee_status: trancheForm.employee_status,
      salary_schedules: trancheRows.value.map((row) => {
        const schedule = { salary_grade: String(row.salary_grade).trim() }
        stepKeys.forEach((step) => {
          if (row[step] !== '' && row[step] !== null) schedule[step] = Number(row[step])
        })
        return schedule
      }),
    }

    await libraryService.createSalarySchedule(payload)
    trancheDialogOpen.value = false
    filters.tranche = payload.tranche
    filters.status = null
    filters.grade = null
    searchQuery.value = ''
    tablePagination.value.page = 1
    fetchScheduleRows.invalidate()
    notify(
      'positive',
      `Salary schedules for Tranche ${payload.tranche} saved successfully.`,
      'check_circle',
    )
    await fetchScheduleOptions()
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to create salary tranche.'
    const errors = err.response?.data?.errors || {}
    trancheErrors.tranche = errors.tranche?.[0] || ''
    trancheErrors.employee_status = errors.employee_status?.[0] || ''
    trancheErrors.effectivity_date = errors.effectivity_date?.[0] || ''
    trancheErrors.salary_schedules =
      errors.salary_schedules?.[0] ||
      errors['salary_schedules.0.salary_grade']?.[0] ||
      errors.tranche?.[0] ||
      ''
    if (
      !trancheErrors.tranche &&
      !trancheErrors.employee_status &&
      !trancheErrors.effectivity_date &&
      !trancheErrors.salary_schedules
    ) {
      notify('negative', message, 'error')
    }
  } finally {
    creatingTranche.value = false
  }
}

const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  employee_status: null,
  salary_grade: null,
  tranche: null,
  effectivity_date: null,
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
  formModel.tranche = null
  formModel.effectivity_date = null
  stepKeys.forEach((step) => {
    formModel[step] = 0
  })
  formErrors.employee_status = ''
  formErrors.salary_grade = ''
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
    const payload = {}
    stepKeys.forEach((step) => {
      payload[step] = Number(formModel[step]) || 0
    })

    const issuance = selectedIssuance()
    if (!issuance) {
      notify(
        'warning',
        'Select an issuance reference before updating a salary schedule.',
        'warning',
      )
      return
    }
    await libraryService.updateSalarySchedule({
      issuance,
      effectivity_date: formModel.effectivity_date,
      salary_schedules: [
        {
          employee_status: formModel.employee_status,
          salary_grade: formModel.salary_grade,
          ...payload,
        },
      ],
    })
    notify('positive', 'Salary schedule updated.', 'check_circle')
    formDialogOpen.value = false
    await Promise.all([fetchSchedules({ refresh: true }), fetchScheduleOptions()])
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
    const issuance = selectedIssuance()
    if (!issuance) {
      notify(
        'warning',
        'Select an issuance reference before deleting a salary schedule.',
        'warning',
      )
      return
    }
    await libraryService.deleteSalarySchedule({
      issuance,
      status: selectedSchedule.value.status,
      grade: selectedSchedule.value.salary_grade,
    })
    notify('info', 'Salary schedule deleted.', 'delete')
    deleteDialogOpen.value = false
    scheduleVersionRows.value = scheduleVersionRows.value.filter(
      (row) => row.row_key !== selectedSchedule.value.row_key,
    )
    if (!scheduleVersionRows.value.length) scheduleVersionDialogOpen.value = false
    await Promise.all([fetchSchedules({ refresh: true }), fetchScheduleOptions()])
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete salary schedule.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchSchedules()
  fetchScheduleOptions()
  // Needed up front: the Status filter dropdown shares these options.
  fetchStatuses()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)

watch(
  () => [filters.status, filters.grade, filters.tranche, filters.issuance_reference],
  () => {
    if (filters.grade && !salaryGradeOptions.value.some((o) => o.value === filters.grade)) {
      filters.grade = null
    }
    tablePagination.value.page = 1
    fetchScheduleRows.invalidate()
    fetchRecords()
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

.tranche-dialog {
  width: 1160px;
  max-width: 96vw;
  border-radius: 14px;
  overflow: hidden;
}

.schedule-version-dialog {
  width: 1320px;
  max-width: 98vw;
}

.tranche-form-body {
  max-height: 72vh;
  overflow-y: auto;
}

.tranche-input-wrapper {
  position: relative;
}

.tranche-suggestions {
  position: absolute;
  z-index: 2;
  top: 56px;
  right: 8px;
  left: 8px;
  max-height: 190px;
  overflow-y: auto;
  background: white;
}

.schedule-rows-scroll {
  overflow-x: auto;
  padding-bottom: 4px;
}

.schedule-rows {
  min-width: 1030px;
}

.schedule-row {
  display: grid;
  grid-template-columns: 150px repeat(8, minmax(78px, 1fr)) 34px;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-bottom: 1px solid #eef2f6;
}

.schedule-row-header {
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  text-transform: uppercase;
}

.schedule-row-header span:first-child {
  text-align: left;
}

.schedule-version-row {
  grid-template-columns: 170px 110px repeat(8, minmax(92px, 1fr)) 34px;
}

.tranche-badge {
  border-radius: 6px;
  font-weight: 600;
}

.schedule-version-summary {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 16px;
  padding: 12px 16px;
  border: 1px solid #e8edf4;
  border-radius: 10px;
  background: #f8fafc;
}

.schedule-version-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.schedule-version-label {
  color: #64748b;
  font-size: 12px;
}

.schedule-version-value {
  color: #334155;
  font-size: 13px;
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
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
}

:deep(.pds-table td) {
  white-space: nowrap;
}
</style>
