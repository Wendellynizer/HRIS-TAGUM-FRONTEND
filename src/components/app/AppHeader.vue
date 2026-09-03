<template>
  <q-header elevated class="bg-primary text-white">
    <q-toolbar>
      <q-btn
        flat
        dense
        round
        :icon="isDrawerOpen ? 'first_page' : 'last_page'"
        aria-label="Menu"
        @click="$emit('toggle-drawer')"
      />

      <q-space />

      <q-btn flat round class="avatar-btn">
        <q-avatar size="38px" class="user-avatar">
          <img v-if="photo" :src="photo" :alt="`${firstname} ${lastname}`" />
          <span v-else>{{ userInitials }}</span>
        </q-avatar>

        <ProfileDropdownMenu />
      </q-btn>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/userStore.js'
import ProfileDropdownMenu from '@/components/dashboard/ProfileDropdownMenu.vue'

defineProps({
  isDrawerOpen: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['toggle-drawer'])

const userStore = useUserStore()
const { photo, firstname, lastname } = storeToRefs(userStore)

const userInitials = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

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
