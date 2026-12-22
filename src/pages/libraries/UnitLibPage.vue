<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">List of Units</div>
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
          :rows="unitRows"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :rows-per-page-options="[5, 10, 25, 50]"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No units found'"
          @request="onRequest"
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import libraryService from '@/services/libraryService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { createLibraryTableFetcher } from '@/utils/createLibraryTableFetcher'
import {
  clearLibraryCache,
  extractEmbeddedDivision,
  extractEmbeddedOffice,
  extractEmbeddedSection,
  fetchAllLibraryPages,
  invalidateStaleCacheIfUpgraded,
  mergeLookupRecords,
  normalizeDivision,
  normalizeLookupKey,
  normalizeOffice,
  normalizeSection,
  readLibraryCache,
} from '@/utils/libraryLookups'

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

const allOffices = ref([])
const allDivisions = ref([])
const allSections = ref([])
const officesLoading = ref(false)
const divisionsLoading = ref(false)
const sectionsLoading = ref(false)
const hasTopLevelOffices = ref(false)
const hasTopLevelDivisions = ref(false)
const hasTopLevelSections = ref(false)
const allPagesLoaded = ref(false)

const divisionKey = (officeCode, divisionCode) =>
  `${normalizeLookupKey(officeCode)}|${normalizeLookupKey(divisionCode)}`

const sectionKey = (officeCode, divisionCode, sectionCode) =>
  `${divisionKey(officeCode, divisionCode)}|${normalizeLookupKey(sectionCode)}`

function applyLookupsPayload(payload, rows) {
  const list = rows ?? (Array.isArray(payload) ? payload : (payload?.data ?? []))

  if (Array.isArray(payload?.offices) && payload.offices.length > 0) {
    hasTopLevelOffices.value = true
    allOffices.value = mergeLookupRecords(
      allOffices.value,
      payload.offices.map((o) => normalizeOffice(o)),
      (o) => normalizeLookupKey(o.office_code),
      { replace: true },
    )
  } else if (!hasTopLevelOffices.value) {
    allOffices.value = mergeLookupRecords(allOffices.value, list.map(extractEmbeddedOffice), (o) =>
      normalizeLookupKey(o.office_code),
    )
  }

  if (Array.isArray(payload?.divisions) && payload.divisions.length > 0) {
    hasTopLevelDivisions.value = true
    allDivisions.value = mergeLookupRecords(
      allDivisions.value,
      payload.divisions.map((d) => normalizeDivision(d)),
      (d) => divisionKey(d.office_code, d.code),
      { replace: true },
    )
  } else if (!hasTopLevelDivisions.value) {
    allDivisions.value = mergeLookupRecords(
      allDivisions.value,
      list.map(extractEmbeddedDivision),
      (d) => divisionKey(d.office_code, d.code),
    )
  }

  if (Array.isArray(payload?.sections) && payload.sections.length > 0) {
    hasTopLevelSections.value = true
    allSections.value = mergeLookupRecords(
      allSections.value,
      payload.sections.map((s) => normalizeSection(s)),
      (s) => sectionKey(s.office_code, s.division_code, s.section_code),
      { replace: true },
    )
  } else if (!hasTopLevelSections.value) {
    allSections.value = mergeLookupRecords(
      allSections.value,
      list.map(extractEmbeddedSection),
      (s) => sectionKey(s.office_code, s.division_code, s.section_code),
    )
  }
}

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: office.description
      ? `${office.office_code} - ${office.description}`
      : office.office_code,
    value: office.office_code,
  })),
)

const divisionOptionsForOffice = computed(() =>
  allDivisions.value
    .filter(
      (division) =>
        normalizeLookupKey(division.office_code) === normalizeLookupKey(formModel.office_code),
    )
    .map((division) => ({
      label: division.description ? `${division.code} - ${division.description}` : division.code,
      value: division.code,
    })),
)

const sectionOptionsForOfficeAndDivision = computed(() =>
  allSections.value
    .filter(
      (section) =>
        divisionKey(section.office_code, section.division_code) ===
        divisionKey(formModel.office_code, formModel.division_code),
    )
    .map((section) => ({
      label: section.description
        ? `${section.section_code} - ${section.description}`
        : section.section_code,
      value: section.section_code,
    })),
)

function mapUnit(item) {
  const office = extractEmbeddedOffice(item)
  const division = extractEmbeddedDivision(item)
  const section = extractEmbeddedSection(item)
  return {
    id: item.id,
    office_code: item.office_code,
    division_code: item.division_code,
    section_code: item.section_code,
    unit_code: item.unit_code,
    description: item.description,
    abbr: item.abbr ?? '',
    office,
    division,
    section,
  }
}

const UNITS_CACHE = 'units-cache'

const officeNameByCode = computed(
  () =>
    new Map(
      allOffices.value.map((o) => [normalizeLookupKey(o.office_code), o.description || o.abbr]),
    ),
)

// Division and section codes repeat across offices, so key on the full path.
const divisionNameByKey = computed(
  () =>
    new Map(
      allDivisions.value.map((d) => [divisionKey(d.office_code, d.code), d.description || d.abbr]),
    ),
)

const sectionNameByKey = computed(
  () =>
    new Map(
      allSections.value.map((s) => [
        sectionKey(s.office_code, s.division_code, s.section_code),
        s.description || s.abbr,
      ]),
    ),
)

const missingOfficeTooltip =
  'No matching office in the library — showing the code. Add the office record to resolve this.'
const missingDivisionTooltip =
  'No matching division under this office — showing the code. Add the division record to resolve this.'
const missingSectionTooltip =
  'No matching section under this division — showing the code. Add the section record to resolve this.'

function resolveOfficeName(row) {
  return (
    row.office?.description ||
    row.office?.abbr ||
    officeNameByCode.value.get(normalizeLookupKey(row.office_code)) ||
    ''
  )
}

function resolveDivisionName(row) {
  return (
    row.division?.description ||
    row.division?.abbr ||
    divisionNameByKey.value.get(divisionKey(row.office_code, row.division_code)) ||
    ''
  )
}

function resolveSectionName(row) {
  return (
    row.section?.description ||
    row.section?.abbr ||
    sectionNameByKey.value.get(sectionKey(row.office_code, row.division_code, row.section_code)) ||
    ''
  )
}

const unitRows = computed(() =>
  records.value.data.map((row) => {
    const officeName = resolveOfficeName(row)
    const divisionName = resolveDivisionName(row)
    const sectionName = resolveSectionName(row)

    return {
      ...row,
      office_name: officeName || row.office_code,
      division_name: divisionName || row.division_code,
      section_name: sectionName || row.section_code,
      office_found: !!officeName,
      division_found: !!divisionName,
      section_found: !!sectionName,
    }
  }),
)

const hasEmbeddedUnitLookups = (row) =>
  Boolean(
    row?.office ||
    row?.office_name ||
    row?.office_description ||
    row?.division ||
    row?.division_name ||
    row?.division_description ||
    row?.section ||
    row?.section_name ||
    row?.section_description,
  )

function fetchAllUnits(force = false) {
  return fetchAllLibraryPages((params) => libraryService.getUnits(params), UNITS_CACHE, {
    force,
    onFirstPayload: (payload) => applyLookupsPayload(payload),
  })
}

const fetchUnitRows = createLibraryTableFetcher({
  fetchPage: async (params) => {
    const response = await libraryService.getUnits(params)
    invalidateStaleCacheIfUpgraded(UNITS_CACHE, response.data, hasEmbeddedUnitLookups)
    applyLookupsPayload(response.data)
    return response
  },
  fetchAll: async (force) => {
    const rows = await fetchAllUnits(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value || !hasTopLevelDivisions.value || !hasTopLevelSections.value) {
      applyLookupsPayload(null, rows)
    }
    return rows
  },
  mapRow: mapUnit,
  filterRows: (rows, { search }) => {
    const query = search?.trim().toLowerCase()
    if (!query) return rows
    return rows.filter((row) => {
      const office = resolveOfficeName(row)
      const division = resolveDivisionName(row)
      const section = resolveSectionName(row)
      return `${row.office_code} ${office} ${row.division_code} ${division} ${row.section_code} ${section} ${row.unit_code} ${row.description} ${row.abbr}`
        .toLowerCase()
        .includes(query)
    })
  },
  shouldFilter: ({ search, sort_by, sort_direction }) =>
    Boolean(search?.trim()) || sort_by !== 'description' || sort_direction === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
} = usePaginatedTable(fetchUnitRows, {
  initialPagination: { sortBy: 'description', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

async function fetchUnits({ refresh = false } = {}) {
  try {
    if (refresh) {
      allPagesLoaded.value = false
      fetchUnitRows.invalidate()
      clearLibraryCache(UNITS_CACHE)
    }
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function ensureLookupsLoaded({ force = false } = {}) {
  if (
    !force &&
    (allPagesLoaded.value ||
      (hasTopLevelOffices.value && hasTopLevelDivisions.value && hasTopLevelSections.value))
  ) {
    return
  }
  officesLoading.value = true
  divisionsLoading.value = true
  sectionsLoading.value = true
  try {
    const rows = await fetchAllUnits(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value || !hasTopLevelDivisions.value || !hasTopLevelSections.value) {
      applyLookupsPayload(null, rows)
    }
  } catch (err) {
    console.error('Failed to load office/division/section lookups from units.', err)
  } finally {
    officesLoading.value = false
    divisionsLoading.value = false
    sectionsLoading.value = false
  }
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
  ensureLookupsLoaded()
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
    await fetchUnits({ refresh: true })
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
    await fetchUnits({ refresh: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete unit.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  const cached = readLibraryCache(UNITS_CACHE)
  if (cached) {
    applyLookupsPayload(null, cached)
    allPagesLoaded.value = true
  }
  fetchUnits()
})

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
