<template>
  <div class="education-work-tab">
    <EducationTable :educationWorkInfo="educationWorkInfo" :recordId="recordId" />

    <CivilServiceTable :educationWorkInfo="educationWorkInfo" :recordId="recordId" />

    <q-separator class="q-my-lg divider-soft" />

    <WorkExperienceTable :educationWorkInfo="educationWorkInfo" :recordId="recordId" />
  </div>
</template>

<script setup>
import EducationTable from '@/components/pds/tables/EducationTable.vue'
import CivilServiceTable from '@/components/pds/tables/CivilServiceTable.vue'
import WorkExperienceTable from '@/components/pds/tables/WorkExperienceTable.vue'

defineProps({
  educationWorkInfo: {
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
:deep(.section-title) {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--q-primary);
}

:deep(.divider-soft) {
  background-color: #e5e7eb;
}

:deep(.font-mono) {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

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

:deep(.edit-table tbody tr td) {
  padding: 6px 12px;
}

.edit-hover-btn {
  opacity: 0.7;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.edit-hover-btn:hover {
  opacity: 1;
  transform: scale(1.1);
}

.action-btn {
  transition: transform 0.15s ease;
}
.action-btn:hover {
  transform: scale(1.1);
}

:deep(.inline-q-input .q-field__control) {
  height: 32px;
  min-height: 32px;
  font-size: 13px;
}

:deep(.uppercase-input input) {
  text-transform: uppercase;
}
</style>
