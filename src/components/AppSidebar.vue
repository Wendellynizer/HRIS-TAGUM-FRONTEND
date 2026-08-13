<template>
  <q-drawer v-model="drawerOpen" show-if-above bordered :width="250" class="sidebar">
    <div class="sidebar-header q-pa-md">
      <div class="row items-center no-wrap">
        <q-avatar size="42px" class="brand-avatar">
          <q-icon name="groups" size="25px" />
        </q-avatar>

        <div class="q-ml-sm">
          <div class="text-subtitle1 text-weight-bold">HRIS</div>
          <div class="text-caption text-grey-6">Human Resources</div>
        </div>
      </div>
    </div>

    <q-separator />

    <q-list padding class="sidebar-list">
      <q-item-label header class="text-uppercase text-grey-6 text-caption">
        Main Menu
      </q-item-label>

      <q-item
        v-for="item in menuItems"
        :key="item.label"
        clickable
        v-ripple
        :to="item.to"
        exact
        active-class="sidebar-item-active"
        class="sidebar-item"
      >
        <q-item-section avatar>
          <q-icon :name="item.icon" size="21px" />
        </q-item-section>

        <q-item-section>
          <q-item-label>{{ item.label }}</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>

    <div class="sidebar-footer">
      <q-separator />

      <div class="profile-card cursor-pointer">
        <q-avatar size="36px" class="profile-avatar">
          <!-- <q-icon name="person" /> -->
          <img
            v-if="userData.photo"
            :src="userData.photo"
            :alt="`${userData.firstname} ${userData.lastname}`"
          />

          <span v-else>{{ userInitial }}</span>
        </q-avatar>

        <div class="q-ml-sm">
          <div class="text-caption text-weight-bold">{{ getUserFullName() }}</div>
          <div class="text-caption text-grey-6">{{ userData.role }}</div>
        </div>
      </div>

      <ProfileDropdownMenu />
    </div>
  </q-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { userData, getUserFullName } from '@/dummy/dummyData.js'
import ProfileDropdownMenu from './dashboard/ProfileDropdownMenu.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const userInitial = computed(() => {
  const firstInitial = userData.firstname?.charAt(0) || ''
  const lastInitial = userData.lastname?.charAt(0) || ''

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
    label: 'Employees',
    icon: 'group',
    to: '/employees',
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

.sidebar-item {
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
