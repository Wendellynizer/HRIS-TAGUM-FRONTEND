<template>
  <q-badge v-if="isFlagged" class="employee-age-flag" color="amber-2" text-color="brown-10">
    <q-icon name="warning_amber" size="14px" class="q-mr-xs" />
    {{ age }} years old
    <q-tooltip>Employee is {{ age }} years old. Please review before proceeding.</q-tooltip>
  </q-badge>
</template>

<script setup>
import { computed } from 'vue'
import { EMPLOYEE_AGE_FLAG_THRESHOLD, getEmployeeAge } from '@/utils/employeeAge'

const props = defineProps({
  employee: { type: Object, required: true },
})
const age = computed(() => getEmployeeAge(props.employee))
const isFlagged = computed(() => age.value !== null && age.value >= EMPLOYEE_AGE_FLAG_THRESHOLD)
</script>

<style scoped>
.employee-age-flag {
  width: fit-content;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
}
</style>
