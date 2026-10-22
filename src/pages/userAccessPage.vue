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
                  color="primary"
                  icon="lock_reset"
                  @click="resetPassword(props.row)"
                >
                  <q-tooltip>Reset Password</q-tooltip>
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
    position="top"
  >
    <q-card class="user-modal-card column no-wrap q-mt-xl">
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

      <q-form class="user-form" @submit.prevent="saveUser">
        <q-card-section class="q-pa-md">
          <div class="form-grid">
            <!-- <q-input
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
            /> -->

            <q-select
              v-if="isCreate"
              v-model="userForm.employee"
              :options="filteredEmployees"
              @filter="filterEmployees"
              option-label="fullname"
              option-value="control_no"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              label="Employee"
              class="span-2 form-field"
              hide-bottom-space
              :rules="[(val) => !!val || 'Field is required']"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-grey">
                    No matching options (press enter to use typed text)
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <q-input
              v-model.trim="userForm.username"
              outlined
              dense
              label="Username"
              class="form-field no-uppercase"
              :readonly="isViewMode"
              hide-bottom-space
              :rules="[
                (val) => !!val || 'Username is required',
                (val) => val.length >= 3 || 'Use at least 3 characters',
              ]"
            />

            <q-input
              v-model.trim="userForm.user_position"
              outlined
              dense
              label="Designation"
              class="form-field"
              hide-bottom-space
              readonly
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
              :model-value="isCreate ? 'Administrator' : selectedUser?.role"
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

            <!-- <template v-if="isCreate">
              <q-input
                v-model="userForm.password"
                outlined
                dense
                :type="showPassword ? 'text' : 'password'"
                label="Password"
                class="form-field no-uppercase"
                :rules="[(val) => !!val || 'Password is required']"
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
                class="form-field no-uppercase"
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
            </template> -->
          </div>

          <!-- Reset Password (edit mode only) -->
          <!-- <div v-if="isEdit" class="reset-password-block">
            <q-separator class="q-my-md" />
            <div class="row items-center justify-between">
              <div class="text-caption text-weight-bold text-grey-8">
                Password
                <div class="text-grey-6" style="font-weight: 500">
                  Forgot password? Set a new one for this user.
                </div>
              </div>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                :color="showResetPasswordFields ? 'secondary' : 'primary'"
                :icon="showResetPasswordFields ? 'lock_reset' : 'lock_reset'"
                :label="showResetPasswordFields ? 'Confirm Reset' : 'Reset Password'"
                :loading="resettingPassword"
                @click="handleResetPasswordClick"
              />
            </div>

            <div v-if="showResetPasswordFields" class="q-mt-sm">
              <div class="form-grid">
                <q-input
                  v-model="resetPasswordForm.password"
                  outlined
                  dense
                  :type="showResetPass ? 'text' : 'password'"
                  label="New Password"
                  class="form-field no-uppercase"
                  :rules="[(val) => !!val || 'New password is required']"
                >
                  <template #append>
                    <q-btn
                      flat
                      round
                      dense
                      :icon="showResetPass ? 'visibility_off' : 'visibility'"
                      @click="showResetPass = !showResetPass"
                    />
                  </template>
                </q-input>

                <q-input
                  v-model="resetPasswordForm.confirmPassword"
                  outlined
                  dense
                  :type="showResetConfirm ? 'text' : 'password'"
                  label="Confirm New Password"
                  class="form-field no-uppercase"
                  :rules="[
                    (val) => !!val || 'Please confirm the new password',
                    (val) => val === resetPasswordForm.password || 'Passwords do not match',
                  ]"
                >
                  <template #append>
                    <q-btn
                      flat
                      round
                      dense
                      :icon="showResetConfirm ? 'visibility_off' : 'visibility'"
                      @click="showResetConfirm = !showResetConfirm"
                    />
                  </template>
                </q-input>
              </div>
            </div>
          </div> -->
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

      <q-inner-loading :showing="userFormLoading" color="primary" />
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
      <q-card-section class="permissions-header row items-center justify-between no-wrap q-pa-md">
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="38px" class="permissions-header-avatar">
            <q-icon name="admin_panel_settings" size="19px" />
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
        <q-btn flat round dense icon="close" color="grey-7" @click="permissionsModalOpen = false" />
      </q-card-section>

      <q-inner-loading :showing="permissionsLoading" color="grey-8" />

      <q-card-section class="q-pa-md permissions-body">
        <div class="row items-center q-col-gutter-sm q-mb-md permissions-toolbar">
          <div class="col">
            <q-input
              v-model="moduleSearchQuery"
              outlined
              dense
              clearable
              placeholder="Search module..."
              class="search-input module-search"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
          <!-- <q-select
            v-model="employmentTypeFilter"
            :options="employmentTypeOptions"
            outlined
            dense
            clearable
            label="Employment Type"
            class="search-input module-search"
          /> -->
        </div>

        <div class="permissions-table-wrap">
          <table class="permissions-table">
            <thead>
              <tr>
                <th class="text-left">Module</th>
                <th v-for="action in PERMISSION_ACTIONS" :key="action.key">
                  <div class="column-header column-items-center">
                    <span>{{ action.label }}</span>
                  </div>
                </th>
              </tr>
            </thead>

            <tbody v-for="group in groupedModules" :key="group.key">
              <tr class="module-group-row" @click="toggleGroup(group.key)">
                <td colspan="6">
                  <div class="row items-center no-wrap">
                    <q-icon
                      name="chevron_right"
                      size="18px"
                      class="module-group-arrow q-mr-sm"
                      :class="{ 'module-group-arrow--open': expandedGroups[group.key] }"
                    />
                    <q-checkbox
                      dense
                      size="sm"
                      color="dark"
                      class="q-mr-sm pds-checkbox"
                      :model-value="groupIndeterminate(group) ? null : groupAllChecked(group)"
                      @click.stop="toggleGroupAll(group)"
                    >
                      <q-tooltip>Toggle all permissions in {{ group.label }}</q-tooltip>
                    </q-checkbox>
                    <span class="text-weight-bold">{{ group.label }}</span>
                    <q-badge
                      rounded
                      class="q-ml-sm module-group-count"
                      :label="group.modules.length"
                    />
                  </div>
                </td>
              </tr>

              <template v-if="expandedGroups[group.key]">
                <tr v-for="mod in group.modules" :key="mod.mkey" class="module-row">
                  <td class="text-left module-name">
                    <div class="row items-center no-wrap">
                      <q-checkbox
                        dense
                        size="sm"
                        color="dark"
                        class="q-mr-sm pds-checkbox"
                        :model-value="rowIndeterminate(mod) ? null : rowAllChecked(mod)"
                        :disable="availableActions(mod).length === 0"
                        @click="toggleRowAll(mod)"
                      >
                        <q-tooltip>Select all permissions for this module</q-tooltip>
                      </q-checkbox>
                      <span>{{ moduleLabel(mod) }}</span>
                      <q-badge
                        v-if="moduleEmploymentType(mod)"
                        outline
                        color="grey-7"
                        class="q-ml-xs"
                        :label="moduleEmploymentType(mod)"
                      />
                    </div>
                  </td>
                  <td v-for="action in PERMISSION_ACTIONS" :key="action.key">
                    <q-checkbox
                      v-model="permissionsForm[mod.mkey][action.key]"
                      dense
                      color="dark"
                      class="pds-checkbox"
                      :disable="!isActionAvailable(mod, action.key)"
                    >
                      <q-tooltip v-if="!isActionAvailable(mod, action.key)">
                        Not available for this module
                      </q-tooltip>
                    </q-checkbox>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>

          <div
            v-if="!permissionsLoading && groupedModules.length === 0"
            class="text-grey-6 q-py-lg text-center"
          >
            No modules found.
          </div>
        </div>
      </q-card-section>

      <q-card-actions class="row justify-end q-pa-md user-form-actions">
        <q-btn flat color="grey-8" label="Cancel" @click="permissionsModalOpen = false" />
        <q-btn
          unelevated
          icon="save"
          label="Save Permissions"
          class="permissions-save-btn"
          color="primary"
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
import { useAuthStore } from '@/stores/authStore'
import BASEURL from '@/services/baseUrls'
import { useLookupStore } from '@/stores/lookupStore'
import { useSelectFilter } from '@/composables/useSelectFilter'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const lookupStore = useLookupStore()

const STATUS_TO_PAYLOAD = { Active: 'Active', Inactive: 'Inactive' }
const statusOptions = Object.keys(STATUS_TO_PAYLOAD)

const searchQuery = ref('')
const users = ref([])
const loading = ref(false)
const error = ref('')
const togglingId = ref(null)

const activeEmployees = ref([])
const { filteredOptions: filteredEmployees, filter: filterEmployees } = useSelectFilter(
  activeEmployees,
  'fullname',
)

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
  {
    name: 'username',
    label: 'Username',
    field: 'username',
    align: 'left',
    sortable: true,
  },
  {
    name: 'role',
    label: 'Role',
    field: 'role',
    align: 'left',
    sortable: true,
  },
  {
    name: 'user_position',
    label: 'Designation',
    field: (row) => {
      const emp = activeEmployees.value.find(
        (e) => e.firstname === row.firstname && e.surname === row.lastname,
      )
      return emp ? emp.designation : row.user_position
    },
    align: 'left',
    sortable: true,
  },
  { name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

// function filteredRows() {
//   let filtered = users.value

//   if (searchQuery.value) {
//     const query = searchQuery.value.toLowerCase()
//     filtered = filtered.filter(
//       (user) =>
//         user.firstname?.toLowerCase().includes(query) ||
//         user.lastname?.toLowerCase().includes(query) ||
//         user.username?.toLowerCase().includes(query) ||
//         user.user_position?.toLowerCase().includes(query),
//     )
//   }

//   return filtered
// }

const pageFrom = computed(() => {
  if (pagination.value.rowsNumber === 0) return 0
  return (pagination.value.page - 1) * pagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(pagination.value.page * pagination.value.rowsPerPage, pagination.value.rowsNumber),
)

const employmentTypeFilter = ref(null)
// const employmentTypeOptions = ['Regular', 'Casual', 'Contractual', 'Honorarium']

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

// Fetch / list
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

// Add / Edit / View modal
const userModalOpen = ref(false)
const userModalMode = ref('create') // 'create' | 'edit' | 'view'
const userFormLoading = ref(false)
const selectedUser = ref(null)
const saving = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const isCreate = computed(() => userModalMode.value === 'create')
const isViewMode = computed(() => userModalMode.value === 'view')
// const isEdit = computed(() => userModalMode.value === 'edit')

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
    employee: null,
    username: '',
    status: 'Active',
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
  // resetResetPasswordState()
  userModalOpen.value = true
}

async function openUserDetail(row, mode) {
  userModalMode.value = mode
  selectedUser.value = row
  fillUserForm(row)
  // resetResetPasswordState()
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

// function openViewUserModal(row) {
//   openUserDetail(row, 'view')
// }

function openEditUserModal(row) {
  openUserDetail(row, 'edit')
}

function closeUserModal() {
  userModalOpen.value = false
  Object.assign(userForm, createEmptyUserForm())
  // resetResetPasswordState()
}

async function saveUser() {
  saving.value = true
  try {
    const payload = {
      control_no: userForm.employee?.control_no,
      username: userForm.username,
      user_position: userForm.user_position,
      status: STATUS_TO_PAYLOAD[userForm.status] || userForm.status,
    }

    if (isCreate.value) {
      await api.post('/users', payload)
      notify('positive', 'User created successfully.')
    } else {
      await api.post(`/users/${selectedUser.value.id}`, payload)
      notify('positive', 'User updated successfully.')
    }

    closeUserModal()
    pagination.value.page = 1
    await fetchUsers()
  } catch (err) {
    console.error('Failed to save user:', err)
    notify('negative', err.response?.data?.message || 'Failed to save user.')
  } finally {
    saving.value = false
  }
}

// Reset password (superadmin sets a new password for the user)
// const showResetPasswordFields = ref(false)
// const showResetPass = ref(false)
// const showResetConfirm = ref(false)
// const resettingPassword = ref(false)

// function createEmptyResetPasswordForm() {
//   return { password: '', confirmPassword: '' }
// }

// const resetPasswordForm = reactive(createEmptyResetPasswordForm())

// function resetResetPasswordState() {
//   showResetPasswordFields.value = false
//   showResetPass.value = false
//   showResetConfirm.value = false
//   Object.assign(resetPasswordForm, createEmptyResetPasswordForm())
// }

// function handleResetPasswordClick() {
//   if (!showResetPasswordFields.value) {
//     // First click: just reveal the fields
//     showResetPasswordFields.value = true
//     showResetPass.value = false
//     showResetConfirm.value = false
//     Object.assign(resetPasswordForm, createEmptyResetPasswordForm())
//   } else {
//     // Second click: fields are visible, submit the reset
//     resetPassword()
//   }
// }

const resettingPassword = ref(false)

async function resetPassword(row = null) {
  const user = row && row.id ? row : selectedUser.value
  if (!user) return

  $q.dialog({
    title: 'Confirm Reset Password',
    message: `Are you sure you want to reset the password for ${user.firstname} ${user.lastname} (${user.username})?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    resettingPassword.value = true
    try {
      await api.post(`/users/${user.id}/reset-password`)
      notify('positive', 'Password reset successfully.')
    } catch (err) {
      console.error('Failed to reset password:', err)
      notify('negative', err.response?.data?.message || 'Failed to reset password.')
    } finally {
      resettingPassword.value = false
    }
  })
}

// Toggle status
async function toggleStatus(row) {
  togglingId.value = row.id
  try {
    const { data } = await api.post(`/users/${row.id}/toggle-account-status`)
    row.status = data.status
    notify('positive', data.message || 'Status updated.')
  } catch (err) {
    console.error('Failed to toggle status:', err)
    notify('negative', err.response?.data?.message || 'Failed to update status.')
  } finally {
    togglingId.value = null
  }
}

// Permissions
const permissionsModalOpen = ref(false)
const permissionsLoading = ref(false)
const permissionsSaving = ref(false)
const permissionsUser = ref(null)
const modules = ref([])
const permissionsForm = reactive({})
const moduleSearchQuery = ref('')

const PERMISSION_ACTIONS = [
  { key: 'view', label: 'View' },
  { key: 'add', label: 'Add' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'print', label: 'Print' },
]
const ACTION_KEYS = PERMISSION_ACTIONS.map((a) => a.key)

const PARENT_MODULES = [
  { key: 'admin', label: 'Admin', match: ['admin', 'user', 'role', 'permission', 'access'] },
  { key: 'library', label: 'Library', match: ['library', 'book', 'catalog', 'borrow', 'lending'] },
  { key: 'report', label: 'Report', match: ['report', 'analytics', 'statistic', 'summary'] },
  { key: 'settings', label: 'Settings', match: ['setting', 'config', 'system', 'preference'] },
  {
    key: 'payroll',
    label: 'Payroll',
    match: ['payroll', 'salary', 'payslip', 'compensation', 'benefit'],
  },
]

function moduleLabel(mod) {
  return mod.mtext || mod.mkey
}

// Maps a module's raw mparent value to its top-level group + (optional) employment-type sub-tag.
const ADMIN_PARENT_MAP = {
  transadmin: { group: 'admin', employmentType: null }, // general/base admin, no sub-type
  transadminregular: { group: 'admin', employmentType: 'Regular' },
  transadmincasual: { group: 'admin', employmentType: 'Casual' },
  transadmincontractual: { group: 'admin', employmentType: 'Contractual' },
  transadminhonorarium: { group: 'admin', employmentType: 'Honorarium' },
}

// Maps the backend's grouping keys (from ModuleAccessLookupController) to this component's group keys/labels.
const BACKEND_GROUP_MAP = {
  admin: 'admin',
  payroll: 'payroll',
  settings: 'settings',
  reports: 'report',
  libraries: 'library',
}

function classifyModule(mod) {
  if (mod._backendGroup && BACKEND_GROUP_MAP[mod._backendGroup]) {
    return BACKEND_GROUP_MAP[mod._backendGroup]
  }

  // fallback only for anything the backend didn't categorize (shouldn't normally hit this)
  const haystack = `${mod.mkey || ''} ${mod.mtext || ''}`.toLowerCase()
  const found = PARENT_MODULES.find((p) => p.match.some((kw) => haystack.includes(kw)))
  return found ? found.key : 'other'
}

function moduleEmploymentType(mod) {
  const parent = String(mod.mparent || '').toLowerCase()
  return ADMIN_PARENT_MAP[parent]?.employmentType || null
}

function emptyModulePermissions() {
  return ACTION_KEYS.reduce((acc, key) => ({ ...acc, [key]: false }), {})
}

// A module action is only available when the module's own DB flag (t<action>) is truthy.
function isActionAvailable(mod, actionKey) {
  if (!mod) return false
  return !!mod[`t${actionKey}`]
}

// Actions that can actually be granted for this module.
function availableActions(mod) {
  return ACTION_KEYS.filter((key) => isActionAvailable(mod, key))
}

// Row: has every available action been checked for this module?
function rowAllChecked(mod) {
  const perm = permissionsForm[mod.mkey]
  if (!perm) return false
  const actions = availableActions(mod)
  if (actions.length === 0) return false
  return actions.every((key) => perm[key])
}

// Row: is this module partially checked (some but not all available actions)?
function rowIndeterminate(mod) {
  const perm = permissionsForm[mod.mkey]
  if (!perm) return false
  const actions = availableActions(mod)
  const checked = actions.filter((key) => perm[key]).length
  return checked > 0 && checked < actions.length
}

// Row: toggle every available action for a single module on/off.
function toggleRowAll(mod) {
  const perm = permissionsForm[mod.mkey]
  if (!perm) return
  const next = !rowAllChecked(mod)
  availableActions(mod).forEach((key) => {
    perm[key] = next
  })
}

// Group: has every module in this group had every action checked?
function groupAllChecked(group) {
  return group.modules.length > 0 && group.modules.every((mod) => rowAllChecked(mod))
}

// Group: is any module in this group partially or fully checked, but not the whole group?
function groupIndeterminate(group) {
  const anyChecked = group.modules.some((mod) => rowAllChecked(mod) || rowIndeterminate(mod))
  return anyChecked && !groupAllChecked(group)
}

// Group: toggle every available action for every module in this group.
function toggleGroupAll(group) {
  const next = !groupAllChecked(group)
  group.modules.forEach((mod) => {
    const perm = permissionsForm[mod.mkey]
    if (!perm) return
    availableActions(mod).forEach((key) => {
      perm[key] = next
    })
  })
}

// Modules filtered by the search box (matches module label or key).
const filteredModules = computed(() => {
  const query = moduleSearchQuery.value?.trim().toLowerCase()
  return modules.value.filter((mod) => {
    const label = moduleLabel(mod).toLowerCase()
    const key = String(mod.mkey || '').toLowerCase()
    const matchesQuery = !query || label.includes(query) || key.includes(query)
    const matchesEmploymentType =
      !employmentTypeFilter.value || moduleEmploymentType(mod) === employmentTypeFilter.value
    return matchesQuery && matchesEmploymentType
  })
})

const groupedModules = computed(() => {
  const buckets = {}
  PARENT_MODULES.forEach((parent) => {
    buckets[parent.key] = { key: parent.key, label: parent.label, modules: [] }
  })
  buckets.other = { key: 'other', label: 'Other', modules: [] }

  filteredModules.value.forEach((mod) => {
    buckets[classifyModule(mod)].modules.push(mod)
  })

  return Object.values(buckets).filter((group) => group.modules.length > 0)
})

const expandedGroups = reactive({})

watch(
  groupedModules,
  (groups) => {
    groups.forEach((group) => {
      if (!(group.key in expandedGroups)) expandedGroups[group.key] = true
    })
  },
  { immediate: true },
)

function toggleGroup(key) {
  expandedGroups[key] = !expandedGroups[key]
}

async function ensureModulesLoaded() {
  if (modules.value.length > 0) return
  try {
    const { data } = await api.get(BASEURL.LOOKUP.MODULES)
    if (Array.isArray(data)) {
      modules.value = data
    } else {
      modules.value = Object.entries(data || {}).flatMap(([groupKey, mods]) =>
        (mods || []).map((mod) => ({ ...mod, _backendGroup: groupKey })),
      )
    }
  } catch (err) {
    console.error('Failed to load modules:', err)
    notify('negative', 'Failed to load modules.')
  }
}

async function openPermissionsModal(row) {
  permissionsUser.value = row
  permissionsModalOpen.value = true
  permissionsLoading.value = true
  moduleSearchQuery.value = ''

  try {
    await ensureModulesLoaded()

    // reset form with all-false defaults for every module
    Object.keys(permissionsForm).forEach((key) => delete permissionsForm[key])
    modules.value.forEach((mod) => {
      permissionsForm[mod.mkey] = emptyModulePermissions()
    })

    const { data } = await api.get(`/users/${row.id}/permissions`)
    const existing = Array.isArray(data) ? data : data.data || []

    const moduleMap = new Map(modules.value.map((mod) => [mod.mkey, mod]))

    existing.forEach((item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return

      const key = Object.keys(item)[0]
      if (!key || !permissionsForm[key]) return

      const mod = moduleMap.get(key)
      const perm = item[key] || {}
      permissionsForm[key] = ACTION_KEYS.reduce(
        (acc, actionKey) => ({
          ...acc,
          [actionKey]: isActionAvailable(mod, actionKey) && !!perm[`t${actionKey}`],
        }),
        {},
      )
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
        view: isActionAvailable(mod, 'view') && !!permissionsForm[mod.mkey]?.view,
        add: isActionAvailable(mod, 'add') && !!permissionsForm[mod.mkey]?.add,
        edit: isActionAvailable(mod, 'edit') && !!permissionsForm[mod.mkey]?.edit,
        delete: isActionAvailable(mod, 'delete') && !!permissionsForm[mod.mkey]?.delete,
        print: isActionAvailable(mod, 'print') && !!permissionsForm[mod.mkey]?.print,
      })),
    }

    await api.post(`/users/${permissionsUser.value.id}/permissions`, payload)
    notify('positive', 'Permissions updated successfully.')
    permissionsModalOpen.value = false
  } catch (err) {
    console.error('Failed to save permissions:', err)
    notify('negative', err.response?.data?.message || 'Failed to save permissions.')
  } finally {
    permissionsSaving.value = false
  }
}

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)

watch(
  () => userForm.employee,
  (employee) => {
    if (employee && !employee.control_no) userForm.employee = null
    userForm.user_position = userForm.employee?.designation || ''
  },
)

onMounted(async () => {
  await fetchUsers()
  activeEmployees.value = await lookupStore.fetchActiveEmployees()
})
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

.user-modal-card {
  width: 620px;
  max-width: 92vw;
  border-radius: 8px !important;
}

.permissions-modal-card {
  width: 720px;
  max-width: 95vw;
  border-radius: 10px;
  overflow: hidden;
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

.permissions-header {
  background: var(--q-primary, #1b8a3e);
  border-bottom: 1px solid #e5e7eb;
}

.permissions-header .modal-subtitle {
  opacity: 1;
}

.permissions-header-avatar {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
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

.reset-password-block {
  margin-top: 4px;
}

.user-form-actions {
  border-top: 1px solid #e5e7eb;
}

.permissions-body {
  overflow-x: auto;
  background: #ffffff;
}

.module-search :deep(.q-field__control) {
  background: #ffffff;
}

.permissions-toolbar {
  flex-wrap: wrap;
}

/* .permissions-save-btn {
  border-radius: 6px;
  font-weight: 600;
  padding: 8px 18px;
  background: #1f2937;
  color: #ffffff;
} */

.permissions-save-btn:hover {
  background: #111827;
}

.permissions-table-wrap {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.permissions-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.permissions-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 11px 10px;
  text-align: center;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  text-transform: uppercase;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.permissions-table thead th:first-child {
  text-align: left;
  padding-left: 16px;
}

.column-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

/* Neutral, monochrome checkbox styling throughout the permissions table */
.pds-checkbox :deep(.q-checkbox__inner) {
  color: #cbd5e1;
}

.pds-checkbox :deep(.q-checkbox__inner--truthy),
.pds-checkbox :deep(.q-checkbox__inner--indet) {
  color: #1f2937;
}

/* Group divider row */
.module-group-row {
  cursor: pointer;
  user-select: none;
  background: #fafbfc;
  transition: background-color 0.15s ease;
}

.module-group-row:hover {
  background: #f3f4f6;
}

.module-group-row td {
  padding: 10px 16px;
  border-top: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12.5px;
  color: #1f2937;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.module-group-arrow {
  color: #94a3b8;
  transition: transform 0.18s ease;
}

.module-group-arrow--open {
  transform: rotate(90deg);
  color: #1f2937;
}

.module-group-count {
  font-size: 11px;
  font-weight: 700;
  min-width: 22px;
  padding: 2px 7px;
  background: #e2e8f0;
  color: #475569;
}

/* Module data rows */
.module-row td {
  padding: 9px 10px;
  border-bottom: 1px solid #f0f2f4;
  text-align: center;
}

.module-row:hover {
  background: #fafbfc;
}

.module-row:last-child td {
  border-bottom: none;
}

.module-name {
  text-align: left;
  padding-left: 16px !important;
  font-weight: 600;
  color: #374151;
}

.no-uppercase :deep(.q-field__native),
.no-uppercase :deep(.q-field__input) {
  text-transform: none !important;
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
