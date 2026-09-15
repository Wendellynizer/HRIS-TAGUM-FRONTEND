<template>
  <q-layout view="lHh Lpr lFf">
    <AppHeader :is-drawer-open="leftDrawerOpen" @toggle-drawer="toggleLeftDrawer" />
    <AppSidebar v-model="leftDrawerOpen" />

    <q-page-container>
      <q-page class="q-pa-md">
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import AppSidebar from '@/components/app/AppSidebar.vue'
import AppHeader from '@/components/app/AppHeader.vue'
import { useIdleLogout } from '@/composables/useIdleLogout'

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

// Auto-logout after 10 minutes of inactivity.
// Only runs here because MainLayout only mounts once the user is authenticated.
useIdleLogout()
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
