<template>
  <q-drawer v-model="drawerOpen" show-if-above bordered :width="250" class="sidebar">
    <!-- Header -->
    <div class="sidebar-header">
      <div class="brand-wrapper">
        <q-avatar size="40px" class="brand-avatar">
          <q-icon name="groups" size="23px" />
        </q-avatar>

        <div class="brand-text">
          <div class="brand-title">HRIS</div>
          <div class="brand-subtitle">Human Resources</div>
          <!-- <div class="subtext text-caption text-grey-6">Human Resource Information System</div> -->
        </div>
      </div>
    </div>

    <q-separator />

    <!-- Navigation -->
    <q-list class="sidebar-list">
      <q-item-label header class="menu-label text-uppercase"> Main Menu </q-item-label>

      <AppSidebarLink v-for="menuItem in menuItems" :key="menuItem.label" :item="menuItem" />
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
  </q-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

// import { useUserStore } from '@/stores/userStore.js'
import { useAuthStore } from '@/stores/authStore'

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

const allMenuItems = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    to: '/',
  },
  {
    label: 'Personal Data Sheet',
    icon: 'contact_page',
    to: '/pds',
    module: 'employeesPDS',
  },
  {
    label: 'Employee Profile',
    icon: 'group',
    to: '/employee-profiles',
    module: 'employeesprofile',
  },
  {
    label: 'Service Records',
    icon: 'folder_special',
    to: '/service-records',
    module: 'servicerecords',
  },
  {
    label: 'Request Status',
    icon: 'pending_actions',
    to: '/request-status',
    module: 'servicerecords',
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
    label: 'Activity Logs',
    icon: 'history',
    to: '/activity-logs',
    module: 'logs',
  },
  {
    label: 'User Access',
    icon: 'manage_accounts',
    to: '/user-access',
    module: 'useraccess',
    superadminOnly: true,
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

const menuItems = computed(() =>
  allMenuItems
    .map((item) => {
      if (item.children?.length) {
        return { ...item, children: item.children.filter(canAccess) }
      }
      return item
    })
    .filter((item) => {
      if (item.superadminOnly) return isSuperadmin.value
      if (item.children) return item.children.length > 0
      return canAccess(item)
    }),
)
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

.brand-avatar {
  background: #eaf2fc;
  color: #1976d2;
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

  background: #ffffff;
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

  background: #1976d2;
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
