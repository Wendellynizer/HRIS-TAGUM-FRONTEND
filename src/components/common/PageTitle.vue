<template>
  <div class="row items-center justify-between q-mb-md">
    <div>
      <div class="text-h5 text-weight-semibold text-dark">{{ title }}</div>
      <div class="text-sm text-caption text-grey-7">{{ subtitle }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    required: true,
  },
})
</script>
