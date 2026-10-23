<template>
  <q-card
    class="card kpi-card"
    :class="{ 'kpi-card--clickable': clickable }"
    tabindex="0"
    role="button"
    @click="$emit('select', item)"
    @keyup.enter="$emit('select', item)"
    @keyup.space.prevent="$emit('select', item)"
  >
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

      <!-- <div class="text-caption text-grey-6 q-mt-xs">{{ item.caption || 'Active employees' }}</div> -->
        <div class="text-caption text-grey-6 q-mt-xs">{{ item.caption || 'Active employees' }}</div>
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
      caption: String,
    },
  },
  clickable: {
    type: Boolean,
    default: true,
  },
})

defineEmits(['select'])
</script>

<style scoped>
.kpi-card {
  height: 120px;
  min-height: 120px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.kpi-card :deep(.q-card__section) {
  padding: 14px 16px 12px;
  height: 100%;
}

.kpi-card :deep(.text-h4) {
  font-size: 2rem;
  line-height: 1.1;
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.kpi-card--clickable {
  cursor: pointer;
}

.kpi-card--clickable:focus-visible {
  outline: 2px solid var(--q-primary);
  outline-offset: 2px;
}

.kpi-icon {
  background: #ddeaff;
  color: #3188f5;
  width: 60px;
  height: 60px;
  min-width: 60px;
}
</style>
