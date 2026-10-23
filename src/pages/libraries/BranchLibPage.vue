<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Branches</div>
        <div class="text-caption text-grey-7">
          Manage branch codes and descriptions used across the system
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Branch"
        class="add-btn"
        @click="openCreateDialog"
      />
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
          :rows="records.data"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No branches found'"
          @request="onRequest"
        >
          <!-- Code Slot -->
          <template #body-cell-code="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-dark">{{ props.value }}</span>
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
                <q-tooltip>Edit Branch</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Branch</q-tooltip>
              </q-btn>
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

    <!-- Add / Edit Dialog -->
    <q-dialog v-model="formDialogOpen" backdrop-filter="blur(4px)" @hide="resetForm">
      <q-card style="width: 440px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Branch' : 'Add Branch' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input
            v-if="isEditing"
            :model-value="formModel.code"
            outlined
            dense
            readonly
            label="Code"
            class="q-mb-sm"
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
            :label="isEditing ? 'Save Changes' : 'Add Branch'"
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
          <span class="text-subtitle1 text-weight-bold">Delete Branch</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedBranch?.description }}</strong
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
import { api } from '@/boot/api'
import { usePaginatedTable } from '@/composables/usePaginatedTable'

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

function mapBranch(item) {
  return {
    id: item.id,
    code: item.code ?? item.Codes,
    description: item.description ?? item.Descriptions,
  }
}

let branchCache = null

async function fetchBranchPage(params) {
  if (!branchCache) {
    const response = await api.get('/libraries/branches', {
      params: { page: 1, perPage: 100, per_page: 100 },
    })
    const payload = response.data
    const rows = [...(Array.isArray(payload) ? payload : (payload?.data ?? []))]
    const lastPage = Number(payload?.meta?.last_page ?? payload?.last_page) || 1

    if (lastPage > 1) {
      const remainingPages = await Promise.all(
        Array.from({ length: lastPage - 1 }, (_, index) =>
          api.get('/libraries/branches', {
            params: { page: index + 2, perPage: 100, per_page: 100 },
          }),
        ),
      )
      remainingPages.forEach((pageResponse) => {
        const pageData = pageResponse.data
        rows.push(...(Array.isArray(pageData) ? pageData : (pageData?.data ?? [])))
      })
    }

    branchCache = rows.map(mapBranch)
  }

  const query = params.search?.trim().toLowerCase()
  const filteredRows = query
    ? branchCache.filter((row) => `${row.code} ${row.description}`.toLowerCase().includes(query))
    : branchCache
  const sortBy = params.sortBy
  const sortedRows = sortBy
    ? [...filteredRows].sort((left, right) => {
        const result = String(left[sortBy] ?? '').localeCompare(
          String(right[sortBy] ?? ''),
          undefined,
          {
            numeric: true,
            sensitivity: 'base',
          },
        )
        return params.sortByDirection === 'desc' ? -result : result
      })
    : filteredRows
  const perPage = Math.max(1, Number(params.perPage) || 10)
  const total = sortedRows.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const currentPage = Math.min(Math.max(1, Number(params.page) || 1), lastPage)
  const start = (currentPage - 1) * perPage

  return {
    data: sortedRows.slice(start, start + perPage),
    from: total ? start + 1 : 0,
    to: Math.min(start + perPage, total),
    total,
    last_page: lastPage,
    current_page: currentPage,
    per_page: perPage,
  }
}

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
  onRowsPerPageChange,
} = usePaginatedTable(fetchBranchPage, {
  initialPagination: { sortBy: 'description', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

async function fetchBranches({ refresh = false } = {}) {
  try {
    if (refresh) branchCache = null
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({ id: null, code: '', description: '' })
const formErrors = reactive({ description: '' })

function resetForm() {
  formModel.id = null
  formModel.code = ''
  formModel.description = ''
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
  formErrors.description = ''
  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }

  submitting.value = true
  try {
    if (isEditing.value) {
      await api.post(`/libraries/branches/${formModel.id}`, {
        description: formModel.description.trim(),
      })
      notify('positive', 'Branch updated.', 'check_circle')
    } else {
      await api.post('/libraries/branches', {
        description: formModel.description.trim(),
      })
      notify('positive', 'Branch added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchBranches({ refresh: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save branch.'
    const serverErrors = err.response?.data?.errors?.description
    formErrors.description = serverErrors ? serverErrors[0] : ''
    if (!formErrors.description) notify('negative', message, 'error')
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedBranch = ref(null)

function openDeleteDialog(row) {
  selectedBranch.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedBranch.value) return
  deleting.value = true
  try {
    await api.post(`/libraries/branches/${selectedBranch.value.id}/delete`)
    notify('info', 'Branch deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchBranches({ refresh: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete branch.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchBranches()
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
