<template>
  <q-menu :anchor="anchor" :self="self" :offset="offset">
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
  </q-menu>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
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

function logout() {
  router.push('/login')
}
</script>

<style lang="scss" scoped></style>
