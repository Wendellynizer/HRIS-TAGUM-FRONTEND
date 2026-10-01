<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">User Access</div>
        <div class="text-caption text-grey-7">Manage system users, roles, and access status.</div>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          unelevated
          color="primary"
          icon="add"
          label="Add User"
          class="create-btn"
          @click="openAddUserModal"
        />
      </div>
    </div>

    <q-card class="card">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              placeholder="Search users..."
              class="search-input"
              @update:model-value="onSearchInput"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <q-table
          flat
          :rows="users"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          :loading="loading"
          class="pds-table"
          :no-data-label="error || 'No users found'"
          @request="onTableRequest"
        >
          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center no-wrap">
                <q-avatar size="34px" class="user-avatar q-mr-sm">
                  <span>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <span class="text-weight-bold text-dark">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="isActiveStatus(props.value) ? 'positive' : 'grey-7'"
                :label="props.value || 'Inactive'"
                rounded
              />
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap justify-center q-gutter-xs">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="openViewUserModal(props.row)"
                >
                  <q-tooltip>View User</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  color="warning"
                  icon="edit"
                  @click="openEditUserModal(props.row)"
                >
                  <q-tooltip>Edit User</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  color="secondary"
                  icon="admin_panel_settings"
                  @click="openPermissionsModal(props.row)"
                >
                  <q-tooltip>Manage Permissions</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  :color="isActiveStatus(props.row.status) ? 'negative' : 'positive'"
                  :icon="isActiveStatus(props.row.status) ? 'block' : 'check_circle'"
                  :loading="togglingId === props.row.id"
                  @click="toggleStatus(props.row)"
                >
                  <q-tooltip>
                    {{ isActiveStatus(props.row.status) ? 'Deactivate User' : 'Activate User' }}
                  </q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>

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
                  @update:model-value="handleRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ pageFrom }}-{{ pageTo }} of {{ pagination.rowsNumber }}
                </span>
              </div>

              <q-pagination
                v-model="pagination.page"
                :max="Math.max(1, Math.ceil(pagination.rowsNumber / pagination.rowsPerPage))"
                :max-pages="6"
                boundary-numbers
                direction-links
                color="grey-8"
                active-color="primary"
                active-text-color="white"
                gutter="4px"
                class="pds-pagination"
                @update:model-value="fetchUsers"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </div>

  <!-- Add / Edit / View User Modal -->
  <q-dialog
    v-model="userModalOpen"
    :persistent="userModalMode !== 'view'"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="user-modal-card column no-wrap">
      <q-card-section class="user-modal-header row items-center justify-between no-wrap q-pa-md">
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="user-modal-avatar">
            <q-icon :name="userModalIcon" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{ userModalTitle }}
            </div>
            <div class="text-caption text-white modal-subtitle">
              {{
                userModalMode === 'create'
                  ? 'Create user access credentials'
                  : selectedUser?.username
              }}
            </div>
          </div>
        </div>

        <q-btn flat round dense icon="close" color="white" @click="closeUserModal" />
      </q-card-section>

      <q-inner-loading :showing="userFormLoading" color="primary" />

      <q-form class="user-form" @submit.prevent="saveUser">
        <q-card-section class="q-pa-md">
          <div class="form-grid">
            <q-input
              v-model.trim="userForm.firstname"
              outlined
              dense
              label="First Name"
              class="form-field"
              :readonly="isViewMode"
              :rules="[(val) => !!val || 'First name is required']"
            />

            <q-input
              v-model.trim="userForm.lastname"
              outlined
              dense
              label="Last Name"
              class="form-field"
              :readonly="isViewMode"
              :rules="[(val) => !!val || 'Last name is required']"
            />

            <q-input
              v-model.trim="userForm.username"
              outlined
              dense
              label="Username"
              class="form-field"
              :readonly="isViewMode"
              :rules="[
                (val) => !!val || 'Username is required',
                (val) => val.length >= 3 || 'Use at least 3 characters',
              ]"
            />

            <q-input
              v-model.trim="userForm.user_position"
              outlined
              dense
              label="Position"
              class="form-field"
              :readonly="isViewMode"
            />

            <q-select
              v-model="userForm.status"
              :options="statusOptions"
              outlined
              dense
              label="Status"
              class="form-field"
              :readonly="isViewMode"
              :rules="[(val) => !!val || 'Status is required']"
            />

            <q-input
              v-if="!isViewMode"
              :model-value="isCreate ? 'Admin' : selectedUser?.role"
              outlined
              dense
              readonly
              label="Role"
              class="form-field"
            />
            <q-input
              v-else
              :model-value="selectedUser?.role"
              outlined
              dense
              readonly
              label="Role"
              class="form-field"
            />

            <template v-if="isCreate">
              <q-input
                v-model="userForm.password"
                outlined
                dense
                :type="showPassword ? 'text' : 'password'"
                label="Password"
                class="form-field"
                :rules="[
                  (val) => !!val || 'Password is required',
                  (val) => val.length >= 8 || 'Use at least 8 characters',
                ]"
              >
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    :icon="showPassword ? 'visibility_off' : 'visibility'"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </q-input>

              <q-input
                v-model="userForm.confirmPassword"
                outlined
                dense
                :type="showConfirmPassword ? 'text' : 'password'"
                label="Confirm Password"
                class="form-field"
                :rules="[
                  (val) => !!val || 'Confirm password is required',
                  (val) => val === userForm.password || 'Passwords do not match',
                ]"
              >
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    :icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
                    @click="showConfirmPassword = !showConfirmPassword"
                  />
                </template>
              </q-input>
            </template>
          </div>
        </q-card-section>

        <q-card-actions class="row justify-end q-pa-md user-form-actions">
          <q-btn flat color="grey-8" label="Close" @click="closeUserModal" />
          <q-btn
            v-if="!isViewMode"
            unelevated
            color="primary"
            icon="save"
            :label="isCreate ? 'Save User' : 'Update User'"
            type="submit"
            :loading="saving"
          />
          <q-btn
            v-else
            unelevated
            color="secondary"
            icon="admin_panel_settings"
            label="Manage Permissions"
            @click="openPermissionsModal(selectedUser)"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>

  <!-- Permissions Modal -->
  <q-dialog
    v-model="permissionsModalOpen"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="permissions-modal-card column no-wrap">
      <q-card-section class="user-modal-header row items-center justify-between no-wrap q-pa-md">
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="user-modal-avatar">
            <q-icon name="admin_panel_settings" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              Manage Permissions
            </div>
            <div class="text-caption text-white modal-subtitle">
              {{ permissionsUser?.firstname }} {{ permissionsUser?.lastname }} ({{
                permissionsUser?.username
              }})
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" color="white" @click="permissionsModalOpen = false" />
      </q-card-section>

      <q-inner-loading :showing="permissionsLoading" color="primary" />

      <q-card-section class="q-pa-md permissions-body">
        <table class="permissions-table">
          <thead>
            <tr>
              <th class="text-left">Module</th>
              <th>View</th>
              <th>Add</th>
              <th>Edit</th>
              <th>Delete</th>
              <th>Print</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mod in modules" :key="mod.mkey">
              <td class="text-left text-weight-bold">{{ moduleLabel(mod) }}</td>
              <td v-for="action in ['view', 'add', 'edit', 'delete', 'print']" :key="action">
                <q-checkbox v-model="permissionsForm[mod.mkey][action]" dense />
              </td>
            </tr>
            <tr v-if="!permissionsLoading && modules.length === 0">
              <td colspan="6" class="text-grey-6 q-py-md">No modules found.</td>
            </tr>
          </tbody>
        </table>
      </q-card-section>

      <q-card-actions class="row justify-end q-pa-md user-form-actions">
        <q-btn flat color="grey-8" label="Cancel" @click="permissionsModalOpen = false" />
        <q-btn
          unelevated
          color="primary"
          icon="save"
          label="Save Permissions"
          :loading="permissionsSaving"
          @click="savePermissions"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { api } from '@/boot/api'
import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useAuthStore } from '@/stores/authStore'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const activityLogsStore = useActivityLogsStore()

const STATUS_TO_PAYLOAD = { Active: 'Active', Inactive: 'Inactive' }
const statusOptions = Object.keys(STATUS_TO_PAYLOAD)

const searchQuery = ref('')
const users = ref([])
const loading = ref(false)
const error = ref('')
const togglingId = ref(null)

const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
  sortBy: 'lastname',
  descending: false,
})

const columns = [
  {
    name: 'name',
    label: 'Name',
    field: (row) => [row.lastname, row.firstname].filter(Boolean).join(', '),
    align: 'left',
    sortable: true,
  },
  { name: 'username', label: 'Username', field: 'username', align: 'left', sortable: true },
  { name: 'role', label: 'Role', field: 'role', align: 'left', sortable: true },
  { name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const pageFrom = computed(() =>
  pagination.value.rowsNumber === 0
    ? 0
    : (pagination.value.page - 1) * pagination.value.rowsPerPage + 1,
)
const pageTo = computed(() =>
  Math.min(pagination.value.page * pagination.value.rowsPerPage, pagination.value.rowsNumber),
)

function isActiveStatus(status) {
  return String(status || '').toLowerCase() === 'active'
}

function getInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function notify(type, message) {
  $q.notify({ type, message, position: 'top', timeout: 2500 })
}

// ---------- Fetch / list ----------
async function fetchUsers() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await api.get('/users', {
      params: {
        search: searchQuery.value || undefined,
        perPage: pagination.value.rowsPerPage,
        page: pagination.value.page,
        sortBy: pagination.value.sortBy,
        sortDirection: pagination.value.descending ? 'desc' : 'asc',
      },
    })

    users.value = data.data || []
    pagination.value.rowsNumber = data.total ?? users.value.length
    pagination.value.page = data.current_page ?? pagination.value.page
  } catch (err) {
    error.value = err.response?.data?.message || 'Unable to load users.'
    console.error('Failed to fetch users:', err)
  } finally {
    loading.value = false
  }
}

function onTableRequest(props) {
  const { page, rowsPerPage, sortBy, descending } = props.pagination
  pagination.value.page = page
  pagination.value.rowsPerPage = rowsPerPage
  pagination.value.sortBy = sortBy
  pagination.value.descending = descending
  fetchUsers()
}

function handleRowsPerPageChange() {
  pagination.value.page = 1
  fetchUsers()
}

let searchTimeout = null
function onSearchInput() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1
    fetchUsers()
  }, 300)
}

// ---------- Add / Edit / View modal ----------
const userModalOpen = ref(false)
const userModalMode = ref('create') // 'create' | 'edit' | 'view'
const userFormLoading = ref(false)
const selectedUser = ref(null)
const saving = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const isCreate = computed(() => userModalMode.value === 'create')
const isViewMode = computed(() => userModalMode.value === 'view')

const userModalTitle = computed(() => {
  if (isCreate.value) return 'Add User'
  if (isViewMode.value) return 'View User'
  return 'Edit User'
})
const userModalIcon = computed(() => {
  if (isCreate.value) return 'person_add'
  if (isViewMode.value) return 'person'
  return 'edit_note'
})

function createEmptyUserForm() {
  return {
    firstname: '',
    lastname: '',
    username: '',
    user_position: '',
    status: 'Active',
    password: '',
    confirmPassword: '',
  }
}

const userForm = reactive(createEmptyUserForm())

function fillUserForm(row = {}) {
  Object.assign(userForm, {
    firstname: row.firstname || '',
    lastname: row.lastname || '',
    username: row.username || '',
    user_position: row.user_position || '',
    status: row.status || 'Active',
    password: '',
    confirmPassword: '',
  })
}

function openAddUserModal() {
  userModalMode.value = 'create'
  selectedUser.value = null
  Object.assign(userForm, createEmptyUserForm())
  showPassword.value = false
  showConfirmPassword.value = false
  userModalOpen.value = true
}

async function openUserDetail(row, mode) {
  userModalMode.value = mode
  selectedUser.value = row
  fillUserForm(row)
  userModalOpen.value = true

  userFormLoading.value = true
  try {
    const { data } = await api.get(`/users/${row.id}`)
    const user = data.data || data
    selectedUser.value = user
    fillUserForm(user)
  } catch (err) {
    console.error('Failed to load user:', err)
    notify('negative', 'Failed to load user details.')
  } finally {
    userFormLoading.value = false
  }
}

function openViewUserModal(row) {
  openUserDetail(row, 'view')
}

function openEditUserModal(row) {
  openUserDetail(row, 'edit')
}

function closeUserModal() {
  userModalOpen.value = false
}

async function saveUser() {
  saving.value = true
  try {
    if (isCreate.value) {
      const payload = {
        firstname: userForm.firstname,
        lastname: userForm.lastname,
        username: userForm.username,
        user_position: userForm.user_position,
        status: STATUS_TO_PAYLOAD[userForm.status] || userForm.status,
        password: userForm.password,
        password_confirmation: userForm.confirmPassword,
      }
      const { data } = await api.post('/users', payload)
      const created = data.user || data
      activityLogsStore.addLog(
        'User Added',
        `${created.firstname} ${created.lastname} (${created.username}) was added.`,
      )
      notify('positive', 'User created successfully.')
    } else {
      const payload = {
        firstname: userForm.firstname,
        lastname: userForm.lastname,
        username: userForm.username,
        user_position: userForm.user_position,
        status: STATUS_TO_PAYLOAD[userForm.status] || userForm.status,
      }
      await api.post(`/users/${selectedUser.value.id}`, payload)
      activityLogsStore.addLog(
        'User Updated',
        `${userForm.firstname} ${userForm.lastname} (${userForm.username}) was updated.`,
      )
      notify('positive', 'User updated successfully.')
    }

    userModalOpen.value = false
    pagination.value.page = 1
    await fetchUsers()
  } catch (err) {
    console.error('Failed to save user:', err)
    notify('negative', err.response?.data?.message || 'Failed to save user.')
  } finally {
    saving.value = false
  }
}

// ---------- Toggle status ----------
async function toggleStatus(row) {
  togglingId.value = row.id
  try {
    const { data } = await api.post(`/users/${row.id}/toggle-account-status`)
    row.status = data.status
    activityLogsStore.addLog(
      'User Status Changed',
      `${row.firstname} ${row.lastname} (${row.username}) is now ${data.status}.`,
    )
    notify('positive', data.message || 'Status updated.')
  } catch (err) {
    console.error('Failed to toggle status:', err)
    notify('negative', err.response?.data?.message || 'Failed to update status.')
  } finally {
    togglingId.value = null
  }
}

// ---------- Permissions ----------
const permissionsModalOpen = ref(false)
const permissionsLoading = ref(false)
const permissionsSaving = ref(false)
const permissionsUser = ref(null)
const modules = ref([])
const permissionsForm = reactive({})

function moduleLabel(mod) {
  return mod.mtext || mod.mkey
}

function emptyModulePermissions() {
  return { view: false, add: false, edit: false, delete: false, print: false }
}

async function ensureModulesLoaded() {
  if (modules.value.length > 0) return
  try {
    const { data } = await api.get('/modules')
    modules.value = Array.isArray(data) ? data : data.data || []
  } catch (err) {
    console.error('Failed to load modules:', err)
    notify('negative', 'Failed to load modules.')
  }
}

async function openPermissionsModal(row) {
  permissionsUser.value = row
  permissionsModalOpen.value = true
  permissionsLoading.value = true

  try {
    await ensureModulesLoaded()

    // reset form with all-false defaults for every module
    Object.keys(permissionsForm).forEach((key) => delete permissionsForm[key])
    modules.value.forEach((mod) => {
      permissionsForm[mod.mkey] = emptyModulePermissions()
    })

    const { data } = await api.get(`/users/${row.id}/permissions`)
    const existing = Array.isArray(data) ? data : data.data || []

    existing.forEach((item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return

      const key = Object.keys(item)[0]
      if (!key || !permissionsForm[key]) return

      const perm = item[key] || {}
      permissionsForm[key] = {
        view: !!perm.tview,
        add: !!perm.tadd,
        edit: !!perm.tedit,
        delete: !!perm.tdelete,
        print: !!perm.tprint,
      }
    })
  } catch (err) {
    console.error('Failed to load permissions:', err)
    notify('negative', 'Failed to load permissions.')
  } finally {
    permissionsLoading.value = false
  }
}

async function savePermissions() {
  if (!permissionsUser.value) return
  permissionsSaving.value = true

  try {
    const payload = {
      permissions: modules.value.map((mod) => ({
        key: mod.mkey,
        view: !!permissionsForm[mod.mkey]?.view,
        add: !!permissionsForm[mod.mkey]?.add,
        edit: !!permissionsForm[mod.mkey]?.edit,
        delete: !!permissionsForm[mod.mkey]?.delete,
        print: !!permissionsForm[mod.mkey]?.print,
      })),
    }

    await api.post(`/users/${permissionsUser.value.id}/permissions`, payload)
    activityLogsStore.addLog(
      'User Permissions Updated',
      `Updated module permissions for ${permissionsUser.value.firstname} ${permissionsUser.value.lastname}.`,
    )
    notify('positive', 'Permissions updated successfully.')
    permissionsModalOpen.value = false
  } catch (err) {
    console.error('Failed to save permissions:', err)
    notify('negative', err.response?.data?.message || 'Failed to save permissions.')
  } finally {
    permissionsSaving.value = false
  }
}

// ---------- Lifecycle ----------
onMounted(() => {
  fetchUsers()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
</script>

<style scoped>
.create-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 8px 16px;
}

.search-input :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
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

.user-avatar {
  background: #eaf6ed;
  color: #176b2c;
  font-weight: 700;
  font-size: 13px;
  border: 1px solid #d5ead9;
}

.actions-cell {
  white-space: nowrap;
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
}

:deep(.pds-pagination .q-btn.bg-primary) {
  background: var(--q-primary, #1b8a3e) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1b8a3e) !important;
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

.user-modal-card {
  width: 620px;
  max-width: 92vw;
  border-radius: 8px;
}

.permissions-modal-card {
  width: 720px;
  max-width: 95vw;
  border-radius: 8px;
}

.user-modal-header {
  background: var(--q-primary, #1b8a3e);
}

.user-modal-avatar {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

.modal-subtitle {
  opacity: 0.85;
}

.user-form {
  background: #ffffff;
  position: relative;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.form-field {
  min-width: 0;
}

.span-2 {
  grid-column: span 2;
}

.user-form-actions {
  border-top: 1px solid #e5e7eb;
}

.permissions-body {
  overflow-x: auto;
}

.permissions-table {
  width: 100%;
  border-collapse: collapse;
}

.permissions-table th,
.permissions-table td {
  padding: 8px 10px;
  border-bottom: 1px solid #e5e7eb;
  text-align: center;
  font-size: 13px;
}

.permissions-table th {
  color: #4b5563;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.4px;
}

@media (max-width: 599px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
