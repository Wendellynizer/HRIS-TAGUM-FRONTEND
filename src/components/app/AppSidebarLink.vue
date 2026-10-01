<template>
  <q-item
    clickable
    v-ripple
    :to="item.to"
    :active="isActive"
    active-class="sidebar-item-active"
    class="sidebar-item"
  >
    <q-item-section side>
      <q-icon :name="item.icon" size="21px" color="inherit" :class="!isActive || 'text-primary'" />
    </q-item-section>

    <q-item-section>
      <q-item-label class="text-weight-medium">{{ item.label }}</q-item-label>
    </q-item-section>
  </q-item>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const route = useRoute()
const isActive = computed(() => {
  if (props.item.to === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(props.item.to)
})
</script>

<style lang="scss" scoped>
// .sidebar-item {
//   min-height: 36px;
//   margin: 3px 10px;
//   border-radius: 4px;
//   color: #5f6b63;
//   transition:
//     background 0.2s ease,
//     color 0.2s ease;
// }

// .sidebar-item-active {
//   background-color: #1976d2;
//   color: white;
// }

// .sidebar-item-active .q-icon {
//   color: white !important;
// }

.sidebar-item {
  color: #5f6b63;
  min-height: 36px;
  margin: 2px 0px;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.sidebar-item-active {
  background-color: var(--q-primary-50) !important;
  color: var(--q-primary);
}

.sidebar-item-active .q-icon {
  color: var(--q-primary);
}
</style>
