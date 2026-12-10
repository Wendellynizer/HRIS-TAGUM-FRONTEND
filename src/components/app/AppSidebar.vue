<template>
  <q-drawer v-model="drawerOpen" show-if-above bordered :width="250" class="sidebar">
    <!-- Header -->
    <div class="sidebar-header">
      <div class="brand-wrapper">
        <q-avatar size="40px">
          <img :src="logo" alt="HRIS logo" />
        </q-avatar>

        <div class="brand-text">
          <div class="brand-title">Human Resources</div>
          <div class="brand-subtitle">Information System</div>
        </div>
      </div>
    </div>

    <!-- <q-separator /> -->

    <!-- Navigation -->
    <q-list class="sidebar-list">
      <q-item-label header class="menu-label text-uppercase"> Main Menu </q-item-label>

      <AppSidebarLink
        v-for="menuItem in mainMenuItems"
        :key="menuItem.label"
        :item="menuItem"
        :model-value="openMenu === menuItem.label"
        @update:model-value="handleMenuToggle(menuItem.label, $event)"
      />

      <q-item-label v-if="settingsMenuItems.length" header class="menu-label text-uppercase">
        Settings
      </q-item-label>

      <AppSidebarLink
        v-for="menuItem in settingsMenuItems"
        :key="menuItem.label"
        :item="menuItem"
        :model-value="openMenu === menuItem.label"
        @update:model-value="handleMenuToggle(menuItem.label, $event)"
      />
    </q-list>

    <!-- Footer -->
    <!-- <div class="sidebar-footer">
      <q-separator />

      <div class="profile-card cursor-pointer">
        <q-avatar size="38px" class="profile-avatar">
          <img v-if="photo" :src="photo" :alt="`${firstname} ${lastname}`" />

          <span v-else>
            {{ userInitial }}
          </span>
        </q-avatar>

        <div class="profile-info">
          <div class="profile-name">
            {{ fullName }}
          </div>

          <div class="profile-role">
            {{ role }}
          </div>
        </div>

        <q-icon name="more_vert" size="18px" class="profile-more" />
      </div>

      <ProfileDropdownMenu self="bottom left" :offset="[8, 0]" />
    </div> -->
    <div class="sidebar-footer">
      <!-- <q-separator /> -->
      <div class="sidebar-footer-content">
        <q-btn flat no-caps class="logout-button" @click="logout">
          <span class="logout-icon">
            <q-icon name="logout" size="19px" />
          </span>
          <span class="logout-copy">
            <span class="logout-title">Sign out</span>
          </span>
          <q-icon name="arrow_forward" size="17px" class="logout-arrow" />
        </q-btn>
      </div>
    </div>
  </q-drawer>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

// import { useUserStore } from '@/stores/userStore.js'
import { useAuthStore } from '@/stores/authStore'
import { useRequestCountsStore } from '@/stores/requestCountsStore'

// import ProfileDropdownMenu from '@/components/dashboard/ProfileDropdownMenu.vue'
import AppSidebarLink from './AppSidebarLink.vue'
import logo from '@/assets/tagumlogo.png'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

// const userStore = useUserStore()
const authStore = useAuthStore()
const requestCountsStore = useRequestCountsStore()
const route = useRoute()
const router = useRouter()

// const { photo, firstname, lastname, fullName, role } = storeToRefs(userStore)

const { isSuperadmin } = storeToRefs(authStore)

// const userInitial = computed(() => {
//   const firstInitial = firstname.value?.charAt(0) || ''
//   const lastInitial = lastname.value?.charAt(0) || ''

//   return `${firstInitial}${lastInitial}`.toUpperCase()
// })

const drawerOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const openMenu = ref(null)

function handleMenuToggle(label, value) {
  openMenu.value = value ? label : null
}

const allMenuItems = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    to: '/dashboard',
  },
  {
    label: 'Employee Profile',
    icon: 'group',
    to: '/employee-profiles',
    activePaths: ['/employee-profiles', '/pds', '/service-records'],
    module: 'employeesprofile',
  },
  {
    label: 'Employment Actions',
    icon: 'work_outline',
    children: [
      {
        label: 'Appointments',
        to: '/appointments',
        module: 'servicerecords',
      },
      {
        label: 'Renewals',
        to: '/renewals',
        module: 'servicerecords',
      },
    ],
  },
  {
    label: 'Salary Notices',
    icon: 'description',
    children: [
      {
        label: 'Notice of Salary Adjustment',
        to: '/notices-of-salary-adjustment',
        module: 'employeesPDS',
      },
      {
        label: 'Notice of Step Increment',
        to: '/notices-of-salary-increment',
        module: 'employeesPDS',
      },
    ],
  },
  {
    label: 'Request Status',
    icon: 'pending_actions',
    // to: '/request-statu  s',
    // module: 'servicerecords',
    children: [
      {
        label: 'Service Record Requests',
        to: '/request-status',
        module: 'servicerecords',
      },
      {
        label: 'PDS Update Requests',
        to: '/request-status/pds-requests',
        module: 'employeesPDS',
      },
    ],
  },
  {
    label: 'Reports',
    icon: 'table_view',
    to: '/reports',
  },
  {
    label: 'Libraries',
    icon: 'menu_book',
    children: [
      {
        label: 'List of Branches',
        to: '/libraries/branch',
        module: 'librarybranch',
      },
      {
        label: 'List of Designations',
        to: '/libraries/designation',
        module: 'librarydesignation',
      },
      {
        label: 'List of Divisions',
        to: '/libraries/division',
        module: 'librarydivision',
      },
      {
        label: 'List of Eligibilities',
        to: '/libraries/eligibility',
        module: 'libraryeligibility',
      },
      {
        label: 'List of Employee Statuses',
        to: '/libraries/employee-status',
        module: 'librarystatus',
      },
      {
        label: 'List of Offices',
        to: '/libraries/office',
        module: 'libraryoffice',
      },
      {
        label: 'Salaries',
        to: '/libraries/salaries',
        module: 'librarysalary',
      },
      {
        label: 'Salary Schedules',
        to: '/libraries/salary-schedule',
        module: 'salaryschedule',
      },
      {
        label: 'List of Sections',
        to: '/libraries/section',
        module: 'librarysection',
      },
      {
        label: 'List of Units',
        to: '/libraries/unit',
        module: 'libraryunit',
      },
      {
        label: 'Signatories',
        to: '/libraries/signatories',
        modules: [
          'signatorymayor',
          'signatorybudget',
          'signatoryregularappointment',
          'signatoryacctg',
        ],
      },
    ],
  },
  {
    label: 'User Access',
    icon: 'manage_accounts',
    to: '/user-access',
    module: 'useraccess',
    superadminOnly: true,
  },
  {
    label: 'Activity Logs',
    icon: 'history',
    to: '/activity-logs',
    module: 'logs',
  },
  {
    label: 'Announcements',
    icon: 'campaign',
    to: '/announcements',
  },
  //   {
  //     label: 'Departments',
  //     icon: 'corporate_fare',
  //     to: '/departments',
  //   },
  //   {
  //     label: 'Positions',
  //     icon: 'work',
  //     to: '/positions',
  //   },
  //   {
  //     label: 'Attendance',
  //     icon: 'schedule',
  //     to: '/attendance',
  //   },
  //   {
  //     label: 'Leave Management',
  //     icon: 'event_available',
  //     to: '/leave',
  //   },
  //   {
  //     label: 'Reports',
  //     icon: 'assessment',
  //     to: '/reports',
  //   },
]

function canAccess(item) {
  if (item.superadminOnly) {
    return isSuperadmin.value
  }

  if (item.modules) {
    return authStore.canAny(item.modules)
  }

  if (!item.module) {
    return true
  }

  return authStore.can(item.module, 'view')
}

function pendingBadge(item) {
  if (item.to === '/request-status') return requestCountsStore.servicePending
  if (item.to === '/request-status/pds-requests') return requestCountsStore.pdsPending
  return 0
}

const menuItems = computed(() =>
  allMenuItems
    .map((item) => {
      if (item.children?.length) {
        const children = item.children
          .filter(canAccess)
          .map((child) => ({ ...child, badge: pendingBadge(child) }))
        const badge = children.reduce((sum, child) => sum + (child.badge || 0), 0)
        return { ...item, children, badge }
      }
      return { ...item, badge: pendingBadge(item) }
    })
    .filter((item) => {
      if (item.superadminOnly) return isSuperadmin.value
      if (item.children) return item.children.length > 0
      return canAccess(item)
    }),
)

const settingsLabels = ['Libraries', 'Activity Logs', 'User Access', 'Announcements']
const mainMenuItems = computed(() =>
  menuItems.value.filter((item) => !settingsLabels.includes(item.label)),
)
const settingsMenuItems = computed(() =>
  menuItems.value.filter((item) => settingsLabels.includes(item.label)),
)

onMounted(() => {
  requestCountsStore.fetchCounts()
})

watch(
  () => route.path,
  () => {
    const activeParent = menuItems.value.find((item) =>
      item.children?.some((child) => route.path === child.to),
    )

    openMenu.value = activeParent?.label || null
  },
  { immediate: true },
)

watch(
  () => authStore.isAuthenticated,
  (authed) => {
    if (authed) requestCountsStore.fetchCounts({ force: true })
    else requestCountsStore.reset()
  },
)

async function logout() {
  await authStore.logout()
  await router.replace('/login')
}
</script>

<style scoped>
.sidebar {
  background: #ffffff;
  color: #667085;
}

/* Header */
.sidebar-header {
  height: 76px;
  padding: 0 18px;

  display: flex;
  align-items: center;
}

.brand-wrapper {
  display: flex;
  align-items: center;
}

.brand-text {
  margin-left: 11px;
}

.brand-title {
  color: #1d2939;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.2px;
}

.brand-subtitle {
  margin-top: 3px;

  color: #98a2b3;
  font-size: 11px;
  font-weight: 400;
}

/* Navigation */
.sidebar-list {
  padding: 10px 0 80px;
}

.menu-label {
  margin: 3px 10px 7px;
  padding: 8px 12px 5px;

  color: #98a2b3;

  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.8px;
}

/* Footer */
.sidebar-footer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;

  background: #fffafa;
  color: #004d25;
  box-shadow: 0 -8px 20px rgba(16, 24, 40, 0.04);
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;
}

.sidebar-footer-content {
  padding: 6px 8px 10px;
}

.logout-button {
  width: 100%;
  min-height: 54px;
  padding: 7px 10px;
  border-radius: 11px;
  text-align: left;
}

.logout-button:hover {
  border-color: #004d25;
  background: #e6f3eb;
  box-shadow: 0 3px 10px rgba(20, 108, 46, 0.08);
}

.logout-button:active {
  transform: translateY(1px);
}

.logout-button :deep(.q-btn__content) {
  width: 100%;
  justify-content: flex-start;
}

.logout-icon {
  width: 34px;
  height: 34px;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 9px;
  background: #e6f3eb;
  color: #004d25;
}

.logout-copy {
  min-width: 0;
  margin-left: 10px;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.25;
}

.logout-title {
  font-size: 13px;
  font-weight: 700;
}

.logout-caption {
  margin-top: 3px;
  color: #004d25;
  font-size: 10.5px;
  font-weight: 400;
}

.logout-arrow {
  margin-left: 8px;
  color: #004d25;
}

.profile-card {
  min-height: 64px;
  padding: 11px 13px;

  display: flex;
  align-items: center;

  background: #fafbfc;

  transition: background 0.18s ease;
}

.profile-card:hover {
  background: #f4f6f8;
}

.profile-avatar {
  flex-shrink: 0;

  background: #006430;
  color: #ffffff;

  font-size: 12px;
  font-weight: 600;
}

.profile-avatar img {
  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: center;
}

.profile-info {
  min-width: 0;
  margin-left: 10px;
  flex: 1;
}

.profile-name {
  overflow: hidden;

  color: #344054;

  font-size: 12.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-role {
  margin-top: 2px;

  overflow: hidden;

  color: #98a2b3;

  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-more {
  margin-left: 5px;
  color: #98a2b3;
}
</style>
