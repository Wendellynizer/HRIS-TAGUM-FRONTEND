<template>
  <div class="voluntary-training-tab">
    <NGOTable :voluntary-info="voluntaryInfo" :record-id="recordId" />
    <q-separator class="q-my-lg divider-soft" />
    <TrainingTable :voluntary-info="voluntaryInfo" :record-id="recordId" />
  </div>
</template>

<script setup>
import NGOTable from '@/components/pds/tables/NGOTable.vue'
import TrainingTable from '@/components/pds/tables/TrainingTable.vue'

defineProps({
  voluntaryInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})
</script>

<style scoped>
/* Tables */
:deep(.clean-view-table) {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.clean-view-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 10px 16px;
}

:deep(.clean-view-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}
</style>
