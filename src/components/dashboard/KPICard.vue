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
      <div class="kpi-content">
        <div class="kpi-copy">
          <div class="kpi-label text-caption text-grey-6">
            {{ item.label }}
          </div>

          <div class="kpi-value text-h4 text-weight-bold q-mt-sm">
            {{ item.value }}
          </div>
        </div>

        <q-avatar :icon="item.icon" size="32px" class="kpi-icon" />
      </div>

      <!-- <div class="text-caption text-grey-6 q-mt-xs">{{ item.caption || 'Active employees' }}</div> -->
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
  min-height: 105px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.kpi-card :deep(.q-card__section) {
  padding: 12px;
  height: 100%;
}

.kpi-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.kpi-copy {
  display: contents;
}

.kpi-label {
  grid-column: 1 / -1;
}

.kpi-value {
  margin-top: 0;
}

.kpi-label,
.kpi-value {
  overflow-wrap: anywhere;
}

.kpi-card :deep(.text-h4) {
  font-size: 1.75rem;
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
  flex-shrink: 0;
  background: #e6f3eb;
  color: #006430;
}
</style>
