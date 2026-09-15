<template>
  <div class="skills-tab">
    <!-- Special Skills and Hobbies -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="psychology" size="18px" color="primary" />
          <div class="section-title">Special Skills & Hobbies</div>
        </div>
        <span class="text-caption text-grey-7">
          Total: <strong class="text-dark">{{ skillsInfo.skills_list?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="skillsInfo.skills_list || []"
        :columns="skillCols"
        row-key="skill_name"
        hide-pagination
        no-data-label="No skills recorded"
        class="clean-view-table"
      >
        <template #body-cell-skill_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.skill_name || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>

    <q-separator class="q-my-lg divider-soft" />

    <!-- Non-Academic Distinctions -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="military_tech" size="18px" color="primary" />
          <div class="section-title">Non-Academic Distinctions</div>
        </div>
        <span class="text-caption text-grey-7">
          Total: <strong class="text-dark">{{ skillsInfo.non_academic?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="skillsInfo.non_academic || []"
        :columns="distCols"
        row-key="non_academic_name"
        hide-pagination
        no-data-label="No distinctions recorded"
        class="clean-view-table"
      >
        <template #body-cell-non_academic_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.non_academic_name || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>

    <q-separator class="q-my-lg divider-soft" />

    <!-- Membership in Association -->
    <div class="section-block">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="groups" size="18px" color="primary" />
          <div class="section-title">Membership in Association</div>
        </div>
        <span class="text-caption text-grey-7">
          Total: <strong class="text-dark">{{ skillsInfo.organization?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="skillsInfo.organization || []"
        :columns="memberCols"
        row-key="org_name"
        hide-pagination
        no-data-label="No memberships recorded"
        class="clean-view-table"
      >
        <template #body-cell-org_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.org_name || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  skillsInfo: {
    type: Object,
    required: true,
  },
})

const skillCols = [
  { name: 'skill_name', label: 'SKILLS AND HOBBIES', align: 'left', field: 'skill_name' },
]

const distCols = [
  {
    name: 'non_academic_name',
    label: 'NON-ACADEMIC DISTINCTIONS / RECOGNITION',
    align: 'left',
    field: 'non_academic_name',
  },
]

const memberCols = [
  {
    name: 'org_name',
    label: 'MEMBERSHIP IN ASSOCIATION / ORGANIZATION',
    align: 'left',
    field: 'org_name',
  },
]
</script>

<style scoped>
/* Section Headings */
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

/* Tables */
.clean-view-table {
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
