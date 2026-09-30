<template>
  <div class="pds-view-skeleton">
    <!-- Top Employee Header Skeleton Card -->
    <q-card class="employee-header-card q-mb-md" flat bordered>
      <div class="q-pa-md">
        <PdsHeaderSkeleton />
      </div>
    </q-card>

    <!-- Main Navigation & Content Layout Skeleton -->
    <div class="row no-wrap items-start relative-position">
      <div class="tabs-nav-column col-auto">
        <PdsTabsSkeleton />
      </div>

      <div class="col q-ml-md main-panels-card">
        <PdsContentSkeleton />
      </div>
    </div>
  </div>
</template>

<script setup>
import PdsHeaderSkeleton from './PdsHeaderSkeleton.vue'
import PdsTabsSkeleton from './PdsTabsSkeleton.vue'
import PdsContentSkeleton from './PdsContentSkeleton.vue'
</script>

<style scoped>
.employee-header-card {
  border-radius: 8px;
  background: #ffffff;
  border-color: #e2e8f0;
}

.tabs-nav-column {
  width: 240px;
}

.main-panels-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  min-height: 480px;
}
</style>
