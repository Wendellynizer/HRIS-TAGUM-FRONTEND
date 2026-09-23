<template>
  <div class="reference-tab">
    <div class="section-block">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="assignment_ind" size="18px" color="primary" />
          <div class="section-title">References</div>
        </div>
        <span class="text-caption text-grey-7">
          Total References:
          <strong class="text-dark">{{ referenceInfo.references?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="referenceInfo.references || []"
        :columns="refColumns"
        row-key="name"
        hide-pagination
        no-data-label="No references listed"
        class="clean-view-table"
      >
        <template #body-cell-name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.name || '-' }}
          </q-td>
        </template>
        <template #body-cell-address="props">
          <q-td :props="props" class="text-grey-8">
            {{ props.row.address || '-' }}
          </q-td>
        </template>
        <template #body-cell-tel_no="props">
          <q-td :props="props" class="font-mono text-grey-9">
            {{ props.row.tel_no || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  referenceInfo: {
    type: Object,
    required: true,
  },
})

const refColumns = [
  { name: 'name', label: 'NAME', align: 'left', field: 'name' },
  { name: 'address', label: 'ADDRESS', align: 'left', field: 'address' },
  { name: 'tel_no', label: 'TEL. NO. / CONTACT', align: 'right', field: 'tel_no' },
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
