<template>
  <q-item
    clickable
    v-ripple
    :to="item.to"
    :active="isActive"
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
.sidebar-item {
  min-height: 36px;
  margin: 3px 10px;
  border-radius: 4px;
  color: #5f6b63;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.sidebar-item:hover {
  background: #eaeff6;
  color: #1976d2;
}

.sidebar-item-active {
  background: #eaeff6;
  color: #1976d2;
  font-weight: 600;
}
</style>
