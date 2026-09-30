<template>
  <q-drawer v-model="drawerOpen" show-if-above bordered :width="250" class="sidebar">
    <div class="sidebar-header q-px-md q-py-sm">
      <div class="row items-center no-wrap">
        <q-avatar size="42px" class="brand-avatar q-mr-sm">
          <img :src="logo" alt="logo" />
        </q-avatar>

        <div class="q-ml-sm">
          <div class="text-h6 text-weight-bold">HRIS</div>
          <!-- <div class="subtext text-caption text-grey-6">Human Resource Information System</div> -->
        </div>
      </div>
    </div>

    <q-separator />

    <q-list padding dense class="sidebar-list">
      <q-item-label
        header
        class="group-name text-uppercase text-weight-medium text-grey-6 text-caption q-pb-none q-mb-sm"
      >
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
import { useAuthStore } from '@/stores/authStore'
import ProfileDropdownMenu from '@/components/dashboard/ProfileDropdownMenu.vue'
import AppSidebarLink from './AppSidebarLink.vue'
import logo from '@/assets/tagumlogo.png'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const userStore = useUserStore()
const authStore = useAuthStore()
const { photo, firstname, lastname, fullName, role } = storeToRefs(userStore)
const { isSuperadmin } = storeToRefs(authStore)

const userInitial = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})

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
  },
  {
    label: 'Employee Profile',
    icon: 'group',
    to: '/employee-profiles',
  },
  {
    label: 'Service Records',
    icon: 'description',
    to: '/service-records',
  },
  {
    label: 'Request Status',
    icon: 'hourglass_top',
    to: '/request-status',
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
    superadminOnly: true,
  },
]

const menuItems = computed(() =>
  allMenuItems.filter((item) => !item.superadminOnly || isSuperadmin.value),
)
</script>

<style scoped>
.sidebar {
  background: #ffffff;
}

.sidebar-header {
  min-height: 48px;
  display: flex;
  align-items: center;
}

.brand-avatar {
  background: #eaeff6;
  color: #1976d2;
}

.subtext {
  font-size: 10px;
}

.group-name {
  letter-spacing: 0.05em;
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
  background: #efefef;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.profile-avatar {
  background: #1976d2;
  color: #ffffff;
}
</style>
