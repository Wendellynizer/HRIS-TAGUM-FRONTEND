<template>
  <q-drawer v-model="drawerOpen" show-if-above bordered :width="250" class="sidebar">
    <div class="sidebar-header q-pa-md">
      <div class="row items-center no-wrap">
        <q-avatar size="42px" class="brand-avatar">
          <q-icon name="groups" size="25px" />
        </q-avatar>

        <div class="q-ml-sm">
          <div class="text-subtitle1 text-weight-bold">HRIS</div>
          <div class="text-caption text-grey-6">Human Resources (Logo Here)</div>
        </div>
      </div>
    </div>

    <q-separator />

    <q-list padding class="sidebar-list">
      <q-item-label header class="text-uppercase text-grey-6 text-caption">
        Main Menu
      </q-item-label>

      <AppSidebarLink v-for="menuItem in menuItems" :key="menuItem.label" :item="menuItem" />
    </q-list>

    <div class="sidebar-footer">
      <q-separator />

      <div class="profile-card cursor-pointer">
        <q-avatar size="36px" class="profile-avatar">
          <!-- <q-icon name="person" /> -->
          <img v-if="photo" :src="photo" :alt="`${firstname} ${lastname}`" />

          <span v-else>{{ userInitial }}</span>
        </q-avatar>

        <div class="q-ml-sm">
          <div class="text-caption text-weight-bold">{{ fullName }}</div>
          <div class="text-caption text-grey-6">{{ role }}</div>
        </div>
      </div>

      <ProfileDropdownMenu self="bottom left" :offset="[8, 0]" />
    </div>
  </q-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/userStore.js'
import ProfileDropdownMenu from '@/components/dashboard/ProfileDropdownMenu.vue'
import AppSidebarLink from './AppSidebarLink.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const userStore = useUserStore()
const { photo, firstname, lastname, fullName, role } = storeToRefs(userStore)

const userInitial = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})

const drawerOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const menuItems = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    to: '/',
  },
  {
    label: 'Personal Data Sheet',
    icon: 'description',
    to: '/pds',
  },
  {
    label: 'Employee Profiles',
    icon: 'group',
    to: '/employee-profiles',
  },
  //   {
  //     label: 'Appointment Processing Checklist',
  //     icon: 'fact_check',
  //     to: '/employees',
  //   },
  {
    label: 'Service Records',
    icon: 'description',
    to: '/service-records',
  },
  {
    label: 'Activity Logs',
    icon: 'history',
    to: '/activity-logs',
  },
  {
    label: 'User Access',
    icon: 'manage_accounts',
    to: '/user-access',
  },
  {
    label: 'PDS View',
    icon: 'manage_accounts',
    to: '/pds/view',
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
</script>

<style scoped>
.sidebar {
  background: #ffffff;
}

.sidebar-header {
  min-height: 76px;
  display: flex;
  align-items: center;
}

.brand-avatar {
  background: #eaf6ed;
  color: #176b2c;
}

.sidebar-list {
  padding-top: 12px;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* .sidebar-item {
  min-height: 46px;
  margin: 3px 10px;
  border-radius: 8px;
  color: #5f6b63;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.sidebar-item:hover {
  background: #f2f8f3;
  color: #176b2c;
}

.sidebar-item-active {
  background: #eaf6ed;
  color: #176b2c;
  font-weight: 600;
} */

.sidebar-footer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
}

.profile-card {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #f5f8f6;
  /* border: 1px solid #e5ebe7; */
  /* border-radius: 10px; */
}

.profile-card:hover {
  background: #e7e9e8;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.profile-avatar {
  background: #176b2c;
  color: #ffffff;
}
</style>
