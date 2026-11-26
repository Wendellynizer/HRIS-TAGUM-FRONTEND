<template>
  <div class="loading-screen" role="status" aria-live="polite">
    <div class="loading-box">
      <div v-if="label" class="loading-label">{{ label }}</div>
      <q-linear-progress indeterminate rounded size="4px" color="primary" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    default: 'Loading...',
  },
})
</script>

<style scoped>
.loading-screen {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f5f7fa;
}

.loading-box {
  width: 100%;
  max-width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.loading-label {
  font-size: 13.5px;
  font-weight: 500;
  color: #475569;
}
</style>
