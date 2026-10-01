<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Employee Statuses</div>
        <div class="text-caption text-grey-7">
          Manage employee status codes and descriptions used across the system
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Employee Status"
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
              placeholder="Search code or description..."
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
          :rows="filteredStatuses"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No employee statuses found'"
        >
          <!-- Code Slot -->
          <template #body-cell-code="props">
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
                <q-tooltip>Edit Employee Status</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Employee Status</q-tooltip>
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
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredStatuses.length }}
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
      <q-card style="width: 440px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Employee Status' : 'Add Employee Status' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-input
            v-if="isEditing"
            v-model="formModel.code"
            outlined
            dense
            label="Code"
            :error="!!formErrors.code"
            :error-message="formErrors.code"
          />

          <q-input
            v-model="formModel.description"
            outlined
            dense
            autofocus
            label="Description"
            :error="!!formErrors.description"
            :error-message="formErrors.description"
            @keyup.enter="submitForm"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Employee Status'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.description.trim()"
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
          <span class="text-subtitle1 text-weight-bold">Delete Employee Status</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedStatus?.description }}</strong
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
  { name: 'code', label: 'Code', field: 'code', align: 'left', sortable: true },
  {
    name: 'description',
    label: 'Description',
    field: 'description',
    align: 'left',
    sortable: true,
  },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allStatuses = ref([])
const loading = ref(false)
const loadError = ref('')
const searchQuery = ref('')

const tablePagination = ref({
  sortBy: 'description',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

function mapStatus(item) {
  return {
    id: item.id,
    code: item.code,
    description: item.description,
  }
}

const filteredStatuses = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const rows = !query
    ? allStatuses.value
    : allStatuses.value.filter((row) =>
        `${row.code} ${row.description}`.toLowerCase().includes(query),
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
  Math.max(1, Math.ceil(filteredStatuses.value.length / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredStatuses.value.length === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    filteredStatuses.value.length,
  ),
)

async function fetchStatuses() {
  loading.value = true
  loadError.value = ''
  try {
    let page = 1
    let lastPage = 1
    const rows = []

    do {
      const response = await libraryService.getEmployeeStatuses({ page })
      const payload = response.data

      const pageRows = payload.data ?? payload
      rows.push(...pageRows.map(mapStatus))

      lastPage = payload.meta?.last_page ?? payload.last_page ?? 1
      page += 1
    } while (page <= lastPage)

    allStatuses.value = rows
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load employee statuses.'
  } finally {
    loading.value = false
  }
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({ id: null, code: '', description: '' })
const formErrors = reactive({ code: '', description: '' })

function resetForm() {
  formModel.id = null
  formModel.code = ''
  formModel.description = ''
  formErrors.code = ''
  formErrors.description = ''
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
  formModel.code = row.code
  formModel.description = row.description
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.code = ''
  formErrors.description = ''
  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }

  submitting.value = true
  try {
    const payload = { description: formModel.description.trim() }

    if (isEditing.value) {
      if (formModel.code.trim()) {
        payload.code = formModel.code.trim()
      }
      await libraryService.updateEmployeeStatus(formModel.id, payload)
      notify('positive', 'Employee status updated.', 'check_circle')
    } else {
      await libraryService.createEmployeeStatus(payload)
      notify('positive', 'Employee status added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchStatuses()
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save employee status.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.code = serverErrors.code?.[0] || ''
    formErrors.description = serverErrors.description?.[0] || ''
    if (!formErrors.code && !formErrors.description) notify('negative', message, 'error')
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedStatus = ref(null)

function openDeleteDialog(row) {
  selectedStatus.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedStatus.value) return
  deleting.value = true
  try {
    await libraryService.deleteEmployeeStatus(selectedStatus.value.id)
    notify('info', 'Employee status deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchStatuses()
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete employee status.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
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

watch(filteredStatuses, () => {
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