<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: '',
  },
  iconSize: {
    type: String,
    default: '18px',
  },
  iconColor: {
    type: String,
    default: 'primary',
  },
  tooltip: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div class="section-header row items-start justify-between" :class="!subtitle ? 'q-mb-sm' : ''">
    <div class="column">
      <div class="row items-center q-gutter-xs">
        <slot name="icon">
          <q-icon v-if="icon" :name="icon" :size="iconSize" :color="iconColor" />
        </slot>
        <slot name="title">
          <div class="row items-center no-wrap">
            <div class="pds-section-title">{{ title }}</div>
            <q-icon
              v-if="tooltip"
              name="info_outline"
              size="16px"
              color="grey-6"
              class="cursor-pointer q-ml-xs"
            >
              <q-tooltip>{{ tooltip }}</q-tooltip>
            </q-icon>
          </div>
        </slot>
      </div>
      <slot>
        <div v-if="subtitle" class="text-caption text-muted q-mt-xs q-mb-sm">{{ subtitle }}</div>
      </slot>
    </div>
    <div v-if="$slots.actions" class="row items-center q-gutter-xs">
      <slot name="actions" />
    </div>
  </div>
</template>
