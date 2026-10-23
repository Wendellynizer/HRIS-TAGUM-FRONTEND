<template>
  <div class="skills-tab">
    <SkillsTable :skills-info="skillsInfo" :record-id="recordId" />
    <q-separator class="q-my-lg divider-soft" />
    <NonAcademicTable :skills-info="skillsInfo" :record-id="recordId" />
    <q-separator class="q-my-lg divider-soft" />
    <OrganizationTable :skills-info="skillsInfo" :record-id="recordId" />
  </div>
</template>

<script setup>
import SkillsTable from '@/components/pds/tables/SkillsTable.vue'
import NonAcademicTable from '@/components/pds/tables/NonAcademicTable.vue'
import OrganizationTable from '@/components/pds/tables/OrganizationTable.vue'

defineProps({
  skillsInfo: {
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
.divider-soft {
  background-color: #e5e7eb;
}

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
