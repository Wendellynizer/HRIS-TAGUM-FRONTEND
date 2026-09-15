<template>
  <div class="voluntary-training-tab">
    <!-- Voluntary Work Section -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="volunteer_activism" size="18px" color="primary" />
          <div class="section-title">Voluntary Work</div>
        </div>
        <span class="text-caption text-grey-7">
          Total Organizations:
          <strong class="text-dark">{{ voluntaryInfo.ngo?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="voluntaryInfo.ngo || []"
        :columns="volColumns"
        row-key="org_name"
        hide-pagination
        no-data-label="No voluntary work recorded"
        class="clean-view-table"
      >
        <template #body-cell-org_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.org_name || '-' }}
          </q-td>
        </template>
        <template #body-cell-date_from="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_from ? date.formatDate(props.row.date_from, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-date_to="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_to ? date.formatDate(props.row.date_to, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-no_hours="props">
          <q-td :props="props" class="font-mono text-grey-9">
            {{ props.row.no_hours ? `${props.row.no_hours} hrs` : '-' }}
          </q-td>
        </template>
        <template #body-cell-org_position="props">
          <q-td :props="props">
            {{ props.row.org_position || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>

    <q-separator class="q-my-lg divider-soft" />

    <!-- Learning & Development (Trainings) Section -->
    <div class="section-block">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="model_training" size="18px" color="primary" />
          <div class="section-title">Learning & Development (L&D) Interventions</div>
        </div>
        <span class="text-caption text-grey-7">
          Total Programs:
          <strong class="text-dark">{{ voluntaryInfo.trainings?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="voluntaryInfo.trainings || []"
        :columns="trainingColumns"
        row-key="training_name"
        hide-pagination
        no-data-label="No training or learning interventions recorded"
        class="clean-view-table"
      >
        <template #body-cell-training_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.training_name || '-' }}
          </q-td>
        </template>
        <template #body-cell-date_from="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_from ? date.formatDate(props.row.date_from, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-date_to="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_to ? date.formatDate(props.row.date_to, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-num_hours="props">
          <q-td :props="props" class="font-mono text-grey-9">
            {{ props.row.num_hours ? `${props.row.num_hours} hrs` : '-' }}
          </q-td>
        </template>
        <template #body-cell-type="props">
          <q-td :props="props">
            {{ props.row.type || '-' }}
          </q-td>
        </template>
        <template #body-cell-conductor="props">
          <q-td :props="props" class="text-grey-8">
            {{ props.row.conductor || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
</template>

<script setup>
import { date } from 'quasar'

defineProps({
  voluntaryInfo: {
    type: Object,
    required: true,
  },
})

const volColumns = [
  { name: 'org_name', label: 'NAME & ADDRESS OF ORGANIZATION', align: 'left', field: 'org_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'no_hours', label: 'NUMBER OF HOURS', align: 'left', field: 'no_hours' },
  {
    name: 'org_position',
    label: 'POSITION / NATURE OF WORK',
    align: 'left',
    field: 'org_position',
  },
]

const trainingColumns = [
  { name: 'training_name', label: 'TITLE OF PROGRAM', align: 'left', field: 'training_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'num_hours', label: 'HOURS', align: 'left', field: 'num_hours' },
  { name: 'type', label: 'TYPE OF LD', align: 'left', field: 'type' },
  { name: 'conductor', label: 'CONDUCTED / SPONSORED BY', align: 'left', field: 'conductor' },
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

.divider-soft {
  background-color: #e5e7eb;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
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
