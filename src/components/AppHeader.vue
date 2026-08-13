<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <q-btn flat dense round icon="menu" aria-label="Menu" @click="$emit('toggle-drawer')" />

      <q-toolbar-title>Dashboard</q-toolbar-title>

      <q-btn flat round class="avatar-btn">
        <q-avatar size="38px" class="user-avatar">
          <img
            v-if="userData.photo"
            :src="userData.photo"
            :alt="`${userData.firstname} ${userData.lastname}`"
          />
          <span v-else>{{ userInitials }}</span>
        </q-avatar>

        <!-- <q-menu anchor="bottom right" self="top right" :offset="[0, 8]">
          <q-list class="user-menu" style="min-width: 180px">
            <q-item clickable v-close-popup to="/profile">
              <q-item-section avatar>
                <q-icon name="person" />
              </q-item-section>

              <q-item-section>Profile</q-item-section>
            </q-item>

            <q-separator />

            <q-item clickable v-close-popup class="logout-item" @click="logout">
              <q-item-section avatar>
                <q-icon name="logout" />
              </q-item-section>

              <q-item-section>Logout</q-item-section>
            </q-item>
          </q-list>
        </q-menu> -->

        <ProfileDropdownMenu />
      </q-btn>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed } from 'vue'
import { userData } from '@/dummy/dummyData.js'
import ProfileDropdownMenu from './dashboard/ProfileDropdownMenu.vue'

defineEmits(['toggle-drawer'])

const userInitials = computed(() => {
  const firstInitial = userData.firstname?.charAt(0) || ''
  const lastInitial = userData.lastname?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})
</script>

<style scoped>
.avatar-btn {
  color: #1f2933;
}

.user-avatar {
  background: #eaf6ed;
  color: #176b2c;
  font-size: 14px;
  font-weight: 700;
  border: 1px solid #d5ead9;
}

.user-menu {
  color: #1f2933;
}

.user-menu .q-item {
  min-height: 44px;
  margin: 3px 4px;
  border-radius: 6px;
}

.user-menu .q-item__section--avatar {
  min-width: 36px;
  color: #176b2c;
}

.user-menu .q-item:hover {
  background: #f2f8f3;
}

.logout-item {
  color: #c62828 !important;
}

.logout-item .q-item__section--avatar {
  color: #c62828 !important;
}

.logout-item:hover {
  background: rgba(198, 40, 40, 0.08) !important;
}
</style>
