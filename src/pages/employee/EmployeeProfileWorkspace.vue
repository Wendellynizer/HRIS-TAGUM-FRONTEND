<template>
  <div class="employee-workspace q-pa-md">
    <div class="workspace-heading">
      <div>
        <div class="text-h6 text-weight-semibold workspace-title">Employee Profile</div>
        <div class="text-caption text-grey-7">
          View each employee's profile, personal data sheet, and service records from one directory.
        </div>
      </div>

      <q-btn
        v-if="can('employeesPDS', 'add')"
        no-caps
        unelevated
        color="primary"
        icon="add"
        label="New PDS"
        @click="router.push('/pds/create')"
      />
    </div>

    <EmployeeProfilePage embedded />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import EmployeeProfilePage from '@/pages/employee/EmployeeProfilePage.vue'
import { usePermissions } from '@/composables/usePermissions'

const router = useRouter()
const { can } = usePermissions()
</script>

<style scoped>
.employee-workspace {
  min-height: 100%;
}

.workspace-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.workspace-title {
  color: #143d26;
  letter-spacing: -0.025em;
}
</style>
