<template>
  <q-table
    wrap-cells
    flat
    dense
    :rows="rows"
    :columns="internalColumns"
    row-key="id"
    hide-pagination
    class="inline-edit-table"
  >
    <!-- No Data View -->
    <template #no-data>
      <div class="full-width column flex-center q-py-lg text-center">
        <div class="text-caption text-weight-medium text-grey-7">{{ noDataLabel }}</div>

        <div
          v-if="noDataSubLabel"
          class="text-caption text-grey-5 text-weight-regular"
          style="font-size: 11px"
        >
          {{ noDataSubLabel }}
        </div>
      </div>
    </template>

    <!-- Handle Dynamic Columns -->
    <template
      v-for="col in columns.filter((column) => column.name !== 'actions')"
      :key="col.name"
      #[`body-cell-${col.name}`]="props"
    >
      <q-td :props="props" :class="[col.tdClass, 'cursor-pointer']">
        <!-- Display Slot or Default Value -->
        <slot
          :name="`display-${col.name}`"
          :row="props.row"
          :col="col"
          :value="props.row[col.field]"
        >
          {{ props.row[col.field] || '-' }}
        </slot>

        <!-- Inline Editor (Popup Edit) if column is editable -->
        <q-popup-edit
          v-if="col.editable !== false"
          v-model="props.row[col.field]"
          buttons
          :validate="col.validate"
          v-slot="scope"
          @save="(val, initialValue) => $emit('save', { val, initialValue, row: props.row, col })"
        >
          <!-- Editor Slot -->
          <slot :name="`editor-${col.name}`" :scope="scope" :row="props.row" :col="col">
            <!-- Default fallback input if no slot provided -->
            <q-input
              v-model="scope.value"
              dense
              autofocus
              hide-bottom-space
              @keyup.enter="scope.set"
            />
          </slot>
        </q-popup-edit>
      </q-td>
    </template>

    <!-- Actions Column (Auto-Generated) -->
    <template v-if="!hideActions" #body-cell-actions="props">
      <q-td :props="props" class="text-right">
        <q-btn
          flat
          round
          dense
          icon="delete"
          size="sm"
          color="negative"
          @click="$emit('delete', props.row)"
        >
          <q-tooltip>Remove</q-tooltip>
        </q-btn>
      </q-td>
    </template>

    <!-- Bottom Add Row -->
    <template v-if="!hideAdd" #bottom-row>
      <q-tr class="cursor-pointer add-row" @click="$emit('add')">
        <q-td colspan="100%" class="q-pa-none">
          <div class="row items-center">
            <q-btn flat dense icon="add" color="grey-7" size="sm" />
          </div>
        </q-td>
      </q-tr>
    </template>
  </q-table>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rows: {
    type: Array,
    required: true,
  },
  columns: {
    type: Array,
    required: true,
  },
  noDataLabel: {
    type: String,
    default: 'No records found',
  },
  noDataSubLabel: {
    type: String,
    default: '',
  },
  hideAdd: {
    type: Boolean,
    default: false,
  },
  hideActions: {
    type: Boolean,
    default: false,
  },
})

const internalColumns = computed(() => {
  if (props.hideActions) return props.columns
  const hasActions = props.columns.find((c) => c.name === 'actions')
  if (hasActions) return props.columns
  return [...props.columns, { name: 'actions', label: '', align: 'right', style: 'width: 60px' }]
})
</script>

<style scoped>
.inline-edit-table {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.inline-edit-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 8px 16px;
}

:deep(.inline-edit-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}

.add-row {
  transition: background-color 0.2s ease;
}

.add-row:hover {
  background-color: rgba(0, 0, 0, 0.03);
}
</style>
