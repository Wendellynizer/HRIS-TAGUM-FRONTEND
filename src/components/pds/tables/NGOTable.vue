<template>
  <div class="section-block q-mb-xl">
    <PDSSectionTitle
      title="Voluntary Work"
      icon="volunteer_activism"
      tooltip="Changes to voluntary work are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="ngoRowsRef"
      :columns="volColumns"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No voluntary work recorded</div>
          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No voluntary work or civic organization involvement found.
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

      <template v-if="canEditTable && ngoRowsRef.length > 0" #bottom-row>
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
      :title="isEditing ? 'Edit Voluntary Work' : 'Add Voluntary Work'"
      :subtitle="isEditing ? 'Update voluntary work record' : 'Add new voluntary work record'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      width="600px"
      :on-submit="submitForm"
    >
      <q-form ref="ngoForm" @submit="handleSave">
        <div class="q-col-gutter-y-md">
          <q-input
            v-model="form.org_name"
            label="Name & Address of Organization"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.org_name = (val || '').toUpperCase())"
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
                v-model="form.no_hours"
                label="Number of Hours"
                type="number"
                outlined
                dense
                hide-bottom-space
              />
            </div>
            <div class="col-6">
              <q-input
                v-model="form.org_position"
                label="Position / Nature of Work"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
                @update:model-value="(val) => (form.org_position = (val || '').toUpperCase())"
              />
            </div>
          </div>
        </div>
      </q-form>
    </AppDialog>
  </div>
</template>

<script setup>
const pdsCanEdit = inject('pdsCanEdit', { value: true })
const draft = inject(EDITABLE_DRAFT_KEY, null)
const canEditTable = computed(() => Boolean(pdsCanEdit.value) && Boolean(draft?.isEditing?.value))
import { computed, ref, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { date, useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'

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

const volColumns = [
  { name: 'org_name', label: 'NAME & ADDRESS OF ORGANIZATION', align: 'left', field: 'org_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'no_hours', label: 'NUMBER OF HOURS', align: 'left', field: 'no_hours' },
  {
    name: 'org_position',
    label: 'POSITION',
    align: 'left',
    field: 'org_position',
  },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const ngoRowsRef = computed(() => {
  return props.voluntaryInfo.ngo || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  org_name: '',
  date_from: '',
  date_to: '',
  no_hours: '',
  org_position: '',
})

const ngoForm = ref(null)

async function submitForm() {
  const success = await ngoForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = {
    org_name: '',
    date_from: '',
    date_to: '',
    no_hours: '',
    org_position: '',
  }
  ngoForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  ngoForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateNgo(editingId.value, payload)
      if (response.data?.success) {
        const index = props.voluntaryInfo.ngo.findIndex((e) => (e.id || e._key) === editingId.value)
        if (index !== -1) {
          if (response.data?.data) {
            Object.assign(props.voluntaryInfo.ngo[index], response.data.data)
          } else {
            Object.assign(props.voluntaryInfo.ngo[index], payload)
          }
        }
        $q.notify({ type: 'positive', message: 'Voluntary Work record updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.voluntaryInfo.ngo) props.voluntaryInfo.ngo = []
        props.voluntaryInfo.ngo.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createNgo(props.recordId, payload)
      if (response.data?.success) {
        if (!props.voluntaryInfo.ngo) props.voluntaryInfo.ngo = []
        if (response.data?.data) {
          props.voluntaryInfo.ngo.push(response.data.data)
        } else {
          props.voluntaryInfo.ngo.push({
            ...payload,
            pds_id: props.recordId,
            id: Date.now(),
          })
        }
        $q.notify({ type: 'positive', message: 'Voluntary Work record added successfully.' })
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
        const res = await pdsService.deleteNgo(row.id)
        if (res.data?.success) {
          const index = props.voluntaryInfo.ngo.findIndex((e) => e.id === row.id)
          if (index !== -1) props.voluntaryInfo.ngo.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Record deleted.' })
        }
      } else {
        const index = props.voluntaryInfo.ngo.findIndex((e) => e.id === row.id)
        if (index !== -1) props.voluntaryInfo.ngo.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Record removed.' })
      }
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Failed to delete record.' })
    }
  })
}
</script>
