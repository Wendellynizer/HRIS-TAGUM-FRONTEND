<template>
  <q-item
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
</template>

<script setup>
defineProps({
  item: {
    icon: String,
    label: String,
    to: String,
  },
})
</script>

<style lang="scss" scoped>
.sidebar-item {
  min-height: 36px;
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
</style>
