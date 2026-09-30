<template>
  <q-menu :anchor="anchor" :self="self" :offset="offset" transition-duration="100">
    <q-list class="user-menu" style="min-width: 180px" dense>
      <div class="q-pa-sm row items-center">
        <q-avatar class="user-avatar">
          <img v-if="photo" :src="photo" :alt="fullName" />
          <span v-else class="text-primary">{{ userInitials }}</span>
        </q-avatar>

        <div class="menu-name-container q-ml-md">
          <p class="name q-mb-none">{{ fullName }}</p>
          <p class="q-mb-none text-grey-6 text-caption">{{ role }}</p>
        </div>
      </div>

      <q-separator />

      <q-item clickable v-close-popup to="/profile">
        <q-item-section avatar>
          <q-icon name="person" />
        </q-item-section>

        <q-item-section>View Profile</q-item-section>
      </q-item>

      <q-separator />

      <q-item clickable v-close-popup class="logout-item" @click="logout">
        <q-item-section avatar>
          <q-icon name="logout" class="text-red" />
        </q-item-section>

        <q-item-section>Logout</q-item-section>
      </q-item>
    </q-list>
  </q-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/userStore.js'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()
const { photo, role, fullName, firstname, lastname } = storeToRefs(userStore)

defineProps({
  self: {
    type: String,
    default: 'top right',
  },
  offset: {
    type: Array,
    default: () => [0, 8],
  },
  anchor: {
    type: String,
    default: 'bottom right',
  },
})

const userInitials = computed(() => {
  const firstInitial = firstname.value?.charAt(0) || ''
  const lastInitial = lastname.value?.charAt(0) || ''

  return `${firstInitial}${lastInitial}`.toUpperCase()
})

async function logout() {
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.user-avatar {
  font-size: 38px;
  font-weight: 700;
  border: 1px solid #d5ead9;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.menu-name-container {
  line-height: 16px;
}

.name {
  font-size: 16px;
  font-weight: bolder;
}
</style>
