<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Units</div>
        <div class="text-caption text-grey-7">
          Manage units under each office, division, and section
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Unit"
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
              placeholder="Search office, division, section, code, description, or abbr..."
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
          :rows="filteredUnits"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading || !lookupsReady"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No units found'"
        >
          <!-- Office Slot -->
          <template #body-cell-office_name="props">
            <q-td :props="props">
              <span v-if="props.row.office_found" class="text-dark">{{ props.value }}</span>
              <span v-else class="text-grey-6 font-mono" :title="missingOfficeTooltip">
                {{ props.value }}
              </span>
            </q-td>
          </template>

          <!-- Division Slot -->
          <template #body-cell-division_name="props">
            <q-td :props="props">
              <span v-if="props.row.division_found" class="text-dark">{{ props.value }}</span>
              <span v-else class="text-grey-6 font-mono" :title="missingDivisionTooltip">
                {{ props.value }}
              </span>
            </q-td>
          </template>

          <!-- Section Slot -->
          <template #body-cell-section_name="props">
            <q-td :props="props">
              <span v-if="props.row.section_found" class="text-dark">{{ props.value }}</span>
              <span v-else class="text-grey-6 font-mono" :title="missingSectionTooltip">
                {{ props.value }}
              </span>
            </q-td>
          </template>

          <!-- Code Slot -->
          <template #body-cell-unit_code="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-dark font-mono">{{ props.value }}</span>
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
                icon="edit"
                @click="openEditDialog(props.row)"
              >
                <q-tooltip>Edit Unit</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Unit</q-tooltip>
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
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredUnits.length }}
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
      <q-card style="width: 520px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Unit' : 'Add Unit' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-select
            v-model="formModel.office_code"
            outlined
            dense
            emit-value
            map-options
            :disable="isEditing"
            label="Office"
            :options="officeOptions"
            :loading="officesLoading"
            :error="!!formErrors.office_code"
            :error-message="formErrors.office_code"
            @update:model-value="onOfficeChange"
          />

          <q-select
            v-model="formModel.division_code"
            outlined
            dense
            emit-value
            map-options
            :disable="isEditing"
            label="Division"
            :options="divisionOptionsForOffice"
            :loading="divisionsLoading"
            :error="!!formErrors.division_code"
            :error-message="formErrors.division_code"
            @update:model-value="onDivisionChange"
          />

          <q-select
            v-model="formModel.section_code"
            outlined
            dense
            emit-value
            map-options
            :disable="isEditing"
            label="Section"
            :options="sectionOptionsForOfficeAndDivision"
            :loading="sectionsLoading"
            :error="!!formErrors.section_code"
            :error-message="formErrors.section_code"
          />

          <q-input
            v-if="isEditing"
            :model-value="formModel.unit_code"
            outlined
            dense
            readonly
            label="Unit Code"
          />

          <q-input
            v-model="formModel.description"
            outlined
            dense
            autofocus
            label="Description"
            :error="!!formErrors.description"
            :error-message="formErrors.description"
          />

          <q-input
            v-model="formModel.abbr"
            outlined
            dense
            label="Abbreviation"
            :error="!!formErrors.abbr"
            :error-message="formErrors.abbr"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Unit'"
            color="primary"
            :loading="submitting"
            :disable="
              !formModel.description.trim() ||
              (!isEditing &&
                (!formModel.office_code || !formModel.division_code || !formModel.section_code))
            "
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
          <span class="text-subtitle1 text-weight-bold">Delete Unit</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedUnit?.description }}</strong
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

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const columns = [
  { name: 'unit_code', label: 'Unit Code', field: 'unit_code', align: 'left', sortable: true },
  { name: 'office_name', label: 'Office', field: 'office_name', align: 'left', sortable: true },
  {
    name: 'division_name',
    label: 'Division',
    field: 'division_name',
    align: 'left',
    sortable: true,
  },
  { name: 'section_name', label: 'Section', field: 'section_name', align: 'left', sortable: true },
  {
    name: 'description',
    label: 'Description',
    field: 'description',
    align: 'left',
    sortable: true,
  },
  { name: 'abbr', label: 'Abbr', field: 'abbr', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allUnits = ref([])
const allOffices = ref([])
const allDivisions = ref([])
const allSections = ref([])
const loading = ref(false)
const officesLoading = ref(false)
const divisionsLoading = ref(false)
const sectionsLoading = ref(false)
const lookupsReady = ref(false)
const loadError = ref('')
const searchQuery = ref('')

const tablePagination = ref({
  sortBy: 'description',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: `${office.office_code} - ${office.description}`,
    value: office.office_code,
  })),
)

const divisionOptionsForOffice = computed(() =>
  allDivisions.value
    .filter((division) => division.office_code === formModel.office_code)
    .map((division) => ({
      label: `${division.code} - ${division.description}`,
      value: division.code,
    })),
)

const sectionOptionsForOfficeAndDivision = computed(() =>
  allSections.value
    .filter(
      (section) =>
        section.office_code === formModel.office_code &&
        section.division_code === formModel.division_code,
    )
    .map((section) => ({
      label: `${section.section_code} - ${section.description}`,
      value: section.section_code,
    })),
)

function mapUnit(item) {
  return {
    id: item.id,
    office_code: item.office_code,
    division_code: item.division_code,
    section_code: item.section_code,
    unit_code: item.unit_code,
    description: item.description,
    abbr: item.abbr ?? '',
  }
}

// Legacy PMIS codes are inconsistently padded/cased, so match on a
// normalized key instead of the raw value.
const normalizeKey = (value) =>
  String(value ?? '')
    .trim()
    .toUpperCase()

const officeNameByCode = computed(
  () => new Map(allOffices.value.map((o) => [normalizeKey(o.office_code), o.description])),
)

// Division and section codes repeat across offices, so key on the full path.
const divisionNameByKey = computed(
  () =>
    new Map(
      allDivisions.value.map((d) => [
        `${normalizeKey(d.office_code)}|${normalizeKey(d.code)}`,
        d.description,
      ]),
    ),
)

const sectionNameByKey = computed(
  () =>
    new Map(
      allSections.value.map((s) => [
        `${normalizeKey(s.office_code)}|${normalizeKey(s.division_code)}|${normalizeKey(s.section_code)}`,
        s.description,
      ]),
    ),
)

const missingOfficeTooltip =
  'No matching office in the library — showing the code. Add the office record to resolve this.'
const missingDivisionTooltip =
  'No matching division under this office — showing the code. Add the division record to resolve this.'
const missingSectionTooltip =
  'No matching section under this division — showing the code. Add the section record to resolve this.'

const unitRows = computed(() =>
  allUnits.value.map((row) => {
    const office = normalizeKey(row.office_code)
    const division = `${office}|${normalizeKey(row.division_code)}`
    const section = `${division}|${normalizeKey(row.section_code)}`

    const officeName = officeNameByCode.value.get(office)
    const divisionName = divisionNameByKey.value.get(division)
    const sectionName = sectionNameByKey.value.get(section)

    return {
      ...row,
      office_name: officeName ?? row.office_code,
      division_name: divisionName ?? row.division_code,
      section_name: sectionName ?? row.section_code,
      office_found: !!officeName,
      division_found: !!divisionName,
      section_found: !!sectionName,
    }
  }),
)

const filteredUnits = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const rows = !query
    ? unitRows.value
    : unitRows.value.filter((row) =>
        [
          row.office_code,
          row.office_name,
          row.division_code,
          row.division_name,
          row.section_code,
          row.section_name,
          row.unit_code,
          row.description,
          row.abbr,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )

  const { sortBy, descending } = tablePagination.value
  if (!sortBy) return rows

  const sorted = [...rows].sort((a, b) => {
    const left = String(a[sortBy] ?? '').toLowerCase()
    const right = String(b[sortBy] ?? '').toLowerCase()
    return left.localeCompare(right)
  })

  return descending ? sorted.reverse() : sorted
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredUnits.value.length / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredUnits.value.length === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    filteredUnits.value.length,
  ),
)

// The backend's PaginationRequest reads `perPage` (camelCase) and caps it at
// 100. Sending `per_page` — or omitting it — is silently ignored and falls back
// to 5 rows/page, which is 70+ requests per lookup endpoint.
const PER_PAGE = 100

async function fetchAllPages(fetcher) {
  const first = await fetcher({ page: 1, perPage: PER_PAGE })
  const payload = first.data
  const rows = [...(payload.data ?? payload)]
  const last = payload.meta?.last_page ?? payload.last_page ?? 1

  if (last > 1) {
    const rest = await Promise.all(
      Array.from({ length: last - 1 }, (_, i) => fetcher({ page: i + 2, perPage: PER_PAGE })),
    )
    rest.forEach((r) => rows.push(...(r.data.data ?? r.data)))
  }

  return rows
}

async function fetchUnits() {
  loading.value = true
  loadError.value = ''
  try {
    const rows = await fetchAllPages((params) => libraryService.getUnits(params))
    allUnits.value = rows.map(mapUnit)
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load units.'
  } finally {
    loading.value = false
  }
}

async function fetchOffices() {
  officesLoading.value = true
  try {
    const rows = await fetchAllPages((params) => libraryService.getOffices(params))
    allOffices.value = rows.map((office) => ({
      id: office.id,
      office_code: office.office_code,
      description: office.description,
    }))
  } catch (err) {
    // Names are a convenience here; the table degrades to codes without them.
    console.error('Failed to load offices; the table will show office codes instead.', err)
  } finally {
    officesLoading.value = false
  }
}

async function fetchDivisions() {
  divisionsLoading.value = true
  try {
    const rows = await fetchAllPages((params) => libraryService.getDivisions(params))
    allDivisions.value = rows.map((division) => ({
      id: division.id,
      office_code: division.office_code,
      code: division.code,
      description: division.description,
    }))
  } catch (err) {
    console.error('Failed to load divisions; the table will show division codes instead.', err)
  } finally {
    divisionsLoading.value = false
  }
}

async function fetchSections() {
  sectionsLoading.value = true
  try {
    const rows = await fetchAllPages((params) => libraryService.getSections(params))
    allSections.value = rows.map((section) => ({
      id: section.id,
      office_code: section.office_code,
      division_code: section.division_code,
      section_code: section.section_code,
      description: section.description,
    }))
  } catch (err) {
    console.error('Failed to load sections; the table will show section codes instead.', err)
  } finally {
    sectionsLoading.value = false
  }
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  office_code: null,
  division_code: null,
  section_code: null,
  unit_code: '',
  description: '',
  abbr: '',
})
const formErrors = reactive({
  office_code: '',
  division_code: '',
  section_code: '',
  description: '',
  abbr: '',
})

function resetForm() {
  formModel.id = null
  formModel.office_code = null
  formModel.division_code = null
  formModel.section_code = null
  formModel.unit_code = ''
  formModel.description = ''
  formModel.abbr = ''
  formErrors.office_code = ''
  formErrors.division_code = ''
  formErrors.section_code = ''
  formErrors.description = ''
  formErrors.abbr = ''
}

function onOfficeChange() {
  formModel.division_code = null
  formModel.section_code = null
}

function onDivisionChange() {
  formModel.section_code = null
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  if (allOffices.value.length === 0) fetchOffices()
  if (allDivisions.value.length === 0) fetchDivisions()
  if (allSections.value.length === 0) fetchSections()
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.id
  formModel.office_code = row.office_code
  formModel.division_code = row.division_code
  formModel.section_code = row.section_code
  formModel.unit_code = row.unit_code
  formModel.description = row.description
  formModel.abbr = row.abbr ?? ''
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.office_code = ''
  formErrors.division_code = ''
  formErrors.section_code = ''
  formErrors.description = ''
  formErrors.abbr = ''

  if (!isEditing.value && !formModel.office_code) {
    formErrors.office_code = 'Office is required.'
    return
  }
  if (!isEditing.value && !formModel.division_code) {
    formErrors.division_code = 'Division is required.'
    return
  }
  if (!isEditing.value && !formModel.section_code) {
    formErrors.section_code = 'Section is required.'
    return
  }
  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      office_code: formModel.office_code,
      division_code: formModel.division_code,
      section_code: formModel.section_code,
      description: formModel.description.trim(),
      abbr: formModel.abbr.trim(),
    }

    if (isEditing.value) {
      await libraryService.updateUnit(formModel.id, payload)
      notify('positive', 'Unit updated.', 'check_circle')
    } else {
      await libraryService.createUnit(payload)
      notify('positive', 'Unit added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchUnits()
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save unit.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.office_code = serverErrors.office_code?.[0] || ''
    formErrors.division_code = serverErrors.division_code?.[0] || ''
    formErrors.section_code = serverErrors.section_code?.[0] || ''
    formErrors.description = serverErrors.description?.[0] || ''
    formErrors.abbr = serverErrors.abbr?.[0] || ''
    if (
      !formErrors.office_code &&
      !formErrors.division_code &&
      !formErrors.section_code &&
      !formErrors.description &&
      !formErrors.abbr
    ) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedUnit = ref(null)

function openDeleteDialog(row) {
  selectedUnit.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedUnit.value) return
  deleting.value = true
  try {
    await libraryService.deleteUnit(selectedUnit.value.id)
    notify('info', 'Unit deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchUnits()
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete unit.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  // Office/division/section names come from separate endpoints, so hold the
  // table in its loading state until the lookups resolve — otherwise it renders
  // raw codes.
  try {
    await Promise.all([fetchUnits(), fetchOffices(), fetchDivisions(), fetchSections()])
  } finally {
    lookupsReady.value = true
  }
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

watch(filteredUnits, () => {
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
</style>
