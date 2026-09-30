<template>
  <div class="reference-tab">
    <ReferenceTable :reference-info="referenceInfo" :record-id="recordId" />
  </div>
</template>

<script setup>
import ReferenceTable from '@/components/pds/tables/ReferenceTable.vue'

defineProps({
  referenceInfo: {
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
