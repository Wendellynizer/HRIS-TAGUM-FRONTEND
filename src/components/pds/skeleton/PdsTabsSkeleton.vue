<template>
  <div class="column q-gutter-y-xs">
    <div
      v-for="i in count"
      :key="`skel-tab-${i}`"
      class="row items-center q-px-sm q-py-xs skeleton-tab-item no-wrap"
    >
      <q-skeleton type="QAvatar" size="18px" class="q-mr-sm" animation="wave" />
      <q-skeleton type="text" class="col" height="18px" animation="wave" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    default: 8,
  },
})
</script>

<style scoped>
.skeleton-tab-item {
  height: 32px;
  border-radius: 4px;
  margin-bottom: 4px;
  padding: 2px 12px 2px 8px;
}
</style>
