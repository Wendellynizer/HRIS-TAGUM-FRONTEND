<template>
  <div class="pds-loading-state" :class="{ 'pds-loading-state--dense': dense }">
    <q-card class="employee-header-card q-mb-md" flat bordered>
      <PDSHeaderSkeleton class="q-pa-md" />
    </q-card>

    <div class="row no-wrap items-start relative-position">
      <div class="tabs-nav-column col-auto">
        <PDSTabsSkeleton />
      </div>

      <div class="col q-ml-md main-panels-card">
        <PDSContentSkeleton />
      </div>
    </div>
  </div>
</template>

<script setup>
import { PDSHeaderSkeleton, PDSTabsSkeleton, PDSContentSkeleton } from '@/components/pds/skeleton'

defineProps({
  dense: {
    type: Boolean,
    default: false,
  },
})
</script>

<style scoped>
.employee-header-card {
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.tabs-nav-column {
  width: 260px;
}

.pds-loading-state--dense .tabs-nav-column {
  width: 225px;
}

.main-panels-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  min-height: 540px;
}
</style>
