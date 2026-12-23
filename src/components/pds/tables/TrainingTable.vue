<template>
  <div class="section-block">
    <PDSSectionTitle
      title="Learning & Development (L&D) Interventions"
      icon="model_training"
      tooltip="Changes to training records are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="trainingRowsRef"
      :columns="trainingColumns"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">
            No training or learning interventions recorded
          </div>
          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No training seminars or learning intervention history found.
          </div>
          <q-btn
            v-if="canEditTable"
            unelevated
            color="primary"
            size="sm"
            label="Create"
            @click="openAddDialog"
          />
        </div>
      </template>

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
      <template #body-cell-actions="props">
        <q-td :props="props" class="text-right action-cell">
          <div class="action-btns">
            <q-btn
              v-if="canEditTable"
              flat
              round
              dense
              icon="edit"
              size="sm"
              color="primary"
              @click.stop="openEditDialog(props.row)"
              ><q-tooltip>Edit</q-tooltip></q-btn
            >
            <q-btn
              v-if="canEditTable"
              flat
              round
              dense
              icon="delete"
              size="sm"
              color="negative"
              @click.stop="handleDelete(props.row)"
              ><q-tooltip>Remove</q-tooltip></q-btn
            >
          </div>
        </q-td>
      </template>

      <template v-if="canEditTable && trainingRowsRef.length > 0" #bottom-row>
        <q-tr>
          <q-td colspan="100%" class="q-pa-none" style="padding: 0 !important">
            <q-btn
              v-if="canEditTable"
              flat
              no-caps
              square
              color="primary"
              icon="add"
              label="Add"
              align="left"
              class="full-width full-height"
              style="border-radius: 0 !important"
              @click="openAddDialog"
            />
          </q-td>
        </q-tr>
      </template>
    </q-table>

    <AppDialog
      v-model="isDialogOpen"
      :title="isEditing ? 'Edit Training' : 'Add Training'"
      :subtitle="isEditing ? 'Update training record' : 'Add new training record'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      width="600px"
      :on-submit="submitForm"
    >
      <q-form ref="trainingForm" @submit="handleSave">
        <div class="q-col-gutter-y-md">
          <q-input
            v-model="form.training_name"
            label="Title of Learning and Development Interventions/Training Programs"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.training_name = (val || '').toUpperCase())"
          />

          <div class="row q-col-gutter-x-sm">
            <div class="col-6">
              <q-input
                v-model="form.date_from"
                label="From"
                type="date"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
              />
            </div>
            <div class="col-6">
              <q-input
                v-model="form.date_to"
                label="To"
                type="date"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-x-sm">
            <div class="col-6">
              <q-input
                v-model="form.num_hours"
                label="Number of Hours"
                type="number"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
              />
            </div>
            <div class="col-6">
              <q-select
                v-model="form.type"
                :options="filteredLdTypes"
                label="Type of LD"
                outlined
                dense
                hide-bottom-space
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                @filter="filterLdTypes"
                @input-value="(val) => (form.type = (val || '').toUpperCase())"
              />
            </div>
          </div>

          <q-input
            v-model="form.conductor"
            label="Conducted / Sponsored by"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.conductor = (val || '').toUpperCase())"
          />
        </div>
      </q-form>
    </AppDialog>
  </div>
</template>

<script setup>
import { computed, ref, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { date, useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'
import { LD_TYPE_OPTIONS } from '@/constants/pdsOptions'

const props = defineProps({
  voluntaryInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

const $q = useQuasar()
const pdsCanEdit = inject('pdsCanEdit', { value: true })
const draft = inject(EDITABLE_DRAFT_KEY, null)
const canEditTable = computed(() => Boolean(pdsCanEdit.value) && Boolean(draft?.isEditing?.value))

const filteredLdTypes = ref(LD_TYPE_OPTIONS)

function filterLdTypes(val, update) {
  update(() => {
    const needle = (val || '').trim().toUpperCase()
    const matches = needle
      ? LD_TYPE_OPTIONS.filter((opt) => opt.includes(needle))
      : LD_TYPE_OPTIONS
    filteredLdTypes.value = matches.length ? matches : LD_TYPE_OPTIONS
  })
}

const trainingColumns = [
  { name: 'training_name', label: 'TITLE OF PROGRAM', align: 'left', field: 'training_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'num_hours', label: 'HOURS', align: 'left', field: 'num_hours' },
  { name: 'type', label: 'TYPE OF LD', align: 'left', field: 'type' },
  { name: 'conductor', label: 'CONDUCTED / SPONSORED BY', align: 'left', field: 'conductor' },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const trainingRowsRef = computed(() => {
  return props.voluntaryInfo.trainings || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  training_name: '',
  date_from: '',
  date_to: '',
  num_hours: '',
  type: '',
  conductor: '',
})

const trainingForm = ref(null)

async function submitForm() {
  const success = await trainingForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = {
    training_name: '',
    date_from: '',
    date_to: '',
    num_hours: '',
    type: '',
    conductor: '',
  }
  trainingForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  trainingForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateTraining(editingId.value, payload)
      if (response.data?.success) {
        const index = props.voluntaryInfo.trainings.findIndex(
          (e) => (e.id || e._key) === editingId.value,
        )
        if (index !== -1) {
          if (response.data?.data) {
            Object.assign(props.voluntaryInfo.trainings[index], response.data.data)
          } else {
            Object.assign(props.voluntaryInfo.trainings[index], payload)
          }
        }
        $q.notify({ type: 'positive', message: 'Training record updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.voluntaryInfo.trainings) props.voluntaryInfo.trainings = []
        props.voluntaryInfo.trainings.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createTraining(props.recordId, payload)
      if (response.data?.success) {
        if (!props.voluntaryInfo.trainings) props.voluntaryInfo.trainings = []
        if (response.data?.data) {
          props.voluntaryInfo.trainings.push(response.data.data)
        } else {
          props.voluntaryInfo.trainings.push({
            ...payload,
            pds_id: props.recordId,
            id: Date.now(),
          })
        }
        $q.notify({ type: 'positive', message: 'Training record added successfully.' })
        isDialogOpen.value = false
      }
    }
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Failed to save record.' })
  }
}

async function handleDelete(row) {
  $q.dialog({
    title: 'Confirm Deletion',
    message: 'Are you sure you want to delete this record?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      if (row.id && props.recordId) {
        const res = await pdsService.deleteTraining(row.id)
        if (res.data?.success) {
          const index = props.voluntaryInfo.trainings.findIndex(
            (e) => (e.id || e._key) === (row.id || row._key),
          )
          if (index !== -1) props.voluntaryInfo.trainings.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Record deleted.' })
        }
      } else {
        const index = props.voluntaryInfo.trainings.findIndex(
          (e) => (e.id || e._key) === (row.id || row._key),
        )
        if (index !== -1) props.voluntaryInfo.trainings.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Record removed.' })
      }
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Failed to delete record.' })
    }
  })
}
</script>
