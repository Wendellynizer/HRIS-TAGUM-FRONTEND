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
          :rows="filteredRows"
          :columns="columns"
          row-key="id"
          v-model:pagination="pagination"
          class="pds-table"
          no-data-label="No users found"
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
                :color="props.value === 'Active' ? 'positive' : 'grey-7'"
                :label="props.value || 'Inactive'"
                rounded
              />
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <q-btn flat round dense color="primary" icon="visibility">
                <q-tooltip>View User</q-tooltip>
              </q-btn>
              <q-btn flat round dense color="warning" icon="edit">
                <q-tooltip>Edit User</q-tooltip>
              </q-btn>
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
                  @update:model-value="pagination.page = 1"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredRows.length }}
                </span>
              </div>

              <q-pagination
                v-model="pagination.page"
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
  </div>

  <q-dialog
    v-model="addUserModalOpen"
    persistent
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="user-modal-card column no-wrap">
      <q-card-section class="user-modal-header row items-center justify-between no-wrap q-pa-md">
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="user-modal-avatar">
            <q-icon name="person_add" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">Add User</div>
            <div class="text-caption text-white modal-subtitle">Create user access credentials</div>
          </div>
        </div>

        <q-btn flat round dense icon="close" color="white" @click="closeAddUserModal" />
      </q-card-section>

      <q-form class="user-form" @submit.prevent="saveUser">
        <q-card-section class="q-pa-md">
          <div class="form-grid">
            <q-input
              v-model.trim="userForm.name"
              outlined
              dense
              label="Full Name"
              class="form-field span-2"
              :rules="[(val) => !!val || 'Full name is required']"
            />

            <q-input
              v-model.trim="userForm.email"
              outlined
              dense
              type="email"
              label="Email"
              class="form-field"
              :rules="[
                (val) => !!val || 'Email is required',
                (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email',
              ]"
            />
            <q-input
              v-model.trim="userForm.username"
              outlined
              dense
              label="Username"
              class="form-field"
              :rules="[
                (val) => !!val || 'Username is required',
                (val) => val.length >= 3 || 'Use at least 3 characters',
              ]"
            />

            <q-select
              v-model="userForm.role"
              :options="roleOptions"
              outlined
              dense
              label="Role"
              class="form-field"
              :rules="[(val) => !!val || 'Role is required']"
            />

            <q-select
              v-model="userForm.status"
              :options="statusOptions"
              outlined
              dense
              label="Status"
              class="form-field"
              :rules="[(val) => !!val || 'Status is required']"
            />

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
                >
                  <q-tooltip>{{ showPassword ? 'Hide password' : 'Show password' }}</q-tooltip>
                </q-btn>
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
                >
                  <q-tooltip>{{
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }}</q-tooltip>
                </q-btn>
              </template>
            </q-input>
          </div>
        </q-card-section>

        <q-card-actions class="row justify-end q-pa-md user-form-actions">
          <q-btn flat color="grey-8" label="Cancel" @click="closeAddUserModal" />
          <q-btn unelevated color="primary" icon="save" label="Save User" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useActivityLogsStore } from '@/stores/activityLogsStore'

const searchQuery = ref('')
const rows = ref([])
const activityLogsStore = useActivityLogsStore()
const addUserModalOpen = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const roleOptions = ['Administrator', 'HR Staff', 'Department Head', 'Viewer']
const statusOptions = ['Active', 'Inactive']
const userForm = ref(createEmptyUserForm())

const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
  sortBy: 'name',
  descending: false,
})

const columns = [
  {
    name: 'name',
    label: 'Name',
    field: 'name',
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
    name: 'email',
    label: 'Email',
    field: 'email',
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
    name: 'status',
    label: 'Status',
    field: 'status',
    align: 'center',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Actions',
    field: 'actions',
    align: 'center',
  },
]

const filteredRows = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()
  if (!query) return rows.value

  return rows.value.filter((row) =>
    [row.name, row.username, row.email, row.role, row.status]
      .filter((value) => value !== null && value !== undefined)
      .some((value) => String(value).toLowerCase().includes(query)),
  )
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredRows.value.length / pagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredRows.value.length === 0) return 0
  return (pagination.value.page - 1) * pagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(pagination.value.page * pagination.value.rowsPerPage, filteredRows.value.length),
)

watch(filteredRows, () => {
  pagination.value.rowsNumber = filteredRows.value.length
  if (pagination.value.page > lastPage.value) {
    pagination.value.page = lastPage.value
  }
})

watch(searchQuery, () => {
  pagination.value.page = 1
})

function createEmptyUserForm() {
  return {
    name: '',
    username: '',
    email: '',
    role: 'Viewer',
    status: 'Active',
    password: '',
    confirmPassword: '',
  }
}

function openAddUserModal() {
  userForm.value = createEmptyUserForm()
  showPassword.value = false
  showConfirmPassword.value = false
  addUserModalOpen.value = true
}

function closeAddUserModal() {
  addUserModalOpen.value = false
}

function saveUser() {
  const nextId = rows.value.length > 0 ? Math.max(...rows.value.map((row) => row.id || 0)) + 1 : 1
  const newUser = {
    id: nextId,
    name: userForm.value.name,
    username: userForm.value.username,
    email: userForm.value.email,
    role: userForm.value.role,
    status: userForm.value.status,
  }

  rows.value.unshift(newUser)
  activityLogsStore.addLog(
    'User Added',
    `${newUser.name} (${newUser.username}) was added as ${newUser.role}.`,
  )

  pagination.value.page = 1
  closeAddUserModal()
}

function getInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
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
  width: 560px;
  max-width: 92vw;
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

@media (max-width: 599px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
