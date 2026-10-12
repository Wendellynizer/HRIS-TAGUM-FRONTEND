<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <q-btn flat dense round icon="menu" aria-label="Menu" @click="$emit('toggle-drawer')" />

      <q-space />

      <q-btn flat round class="avatar-btn" to="/profile" aria-label="Open profile">
        <q-avatar size="38px" class="user-avatar bg-white">
          <img v-if="photo" :src="photo" :alt="`${firstname} ${lastname}`" />
          <span v-else class="text-primary">{{ userInitials }}</span>
        </q-avatar>
        <div class="menu-name-container q-ml-sm">
          <p class="name q-mb-none">{{ fullName }}</p>
          <p class="q-mb-none text-white text-caption text-capitalize text-left">{{ role }}</p>
        </div>
      </q-btn>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/userStore.js'

defineProps({
  isDrawerOpen: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['toggle-drawer'])

const userStore = useUserStore()
const { photo, role, fullName, firstname, lastname } = storeToRefs(userStore)

const userInitials = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})
</script>

<style scoped>
.avatar-btn {
  color: transparent;
}

.user-avatar {
  font-size: 14px;
  font-weight: 700;
  border: 1px solid #d5ead9;
}

.menu-name-container {
  line-height: 16px;
  overflow: hidden;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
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
