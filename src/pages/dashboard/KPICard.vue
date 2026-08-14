<template>
  <q-card class="kpi-card">
    <q-card-section>
      <div class="row items-center justify-between">
        <div>
          <div class="text-caption text-grey-6">
            {{ item.label }}
          </div>

          <div class="text-h4 text-weight-bold q-mt-sm">
            {{ item.value }}
          </div>
        </div>

        <q-avatar :icon="item.icon" size="46px" class="kpi-icon" />
      </div>

      <div class="text-caption text-grey-6 q-mt-md">Active employees</div>
    </q-card-section>
  </q-card>
</template>

<script setup>
defineProps({
  item: {
    type: {
      label: String,
      value: [String, Number],
      icon: String,
    },
  },
})
</script>

<style scoped>
.kpi-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.kpi-card {
  height: 100%;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.kpi-icon {
  background: #eef6f0;
  color: #176b2c;
}
</style>
