<template>
  <div class="section-block">
    <PDSSectionTitle
      title="References"
      icon="assignment_ind"
      tooltip="Changes to references are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="referenceRowsRef"
      :columns="refColumns"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No References Recorded.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No character or work references provided for this profile.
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

      <template #body-cell-name="props">
        <q-td :props="props">
          <span class="text-weight-medium text-dark">{{ props.row.name || '-' }}</span>
        </q-td>
      </template>

      <template #body-cell-address="props">
        <q-td :props="props">
          <span class="text-grey-8">{{ props.row.address || '-' }}</span>
        </q-td>
      </template>

      <template #body-cell-tel_no="props">
        <q-td :props="props">
          <span class="text-grey-9">{{ props.row.tel_no || '-' }}</span>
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

      <template v-if="canEditTable && referenceRowsRef.length > 0" #bottom-row>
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

    <!-- Add/Create Dialog -->
    <AppDialog
      v-model="isDialogOpen"
      :title="isEditing ? 'Edit Reference' : 'Add Reference'"
      :subtitle="isEditing ? 'Update reference information' : 'Add new character/work reference'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      :on-submit="submitForm"
    >
      <q-form ref="refForm">
        <div class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="Name"
            outlined
            dense
            autofocus
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.name = (val || '').toUpperCase())"
          />
          <q-input
            v-model="form.address"
            label="Address"
            outlined
            dense
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.address = (val || '').toUpperCase())"
          />
          <q-input
            v-model="form.tel_no"
            label="Tel. No. / Contact"
            outlined
            dense
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.tel_no = (val || '').replace(/[^0-9\-() ]/g, ''))"
          />
        </div>
      </q-form>
    </AppDialog>
  </div>
</template>

<script setup>
const pdsCanEdit = inject('pdsCanEdit', { value: true })
const draft = inject(EDITABLE_DRAFT_KEY, null)
const canEditTable = computed(() => Boolean(pdsCanEdit.value) && Boolean(draft?.isEditing?.value))
import { ref, computed, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'

const props = defineProps({
  referenceInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

const $q = useQuasar()

const refColumns = [
  {
    name: 'name',
    label: 'NAME',
    align: 'left',
    field: 'name',
  },
  {
    name: 'address',
    label: 'ADDRESS',
    align: 'left',
    field: 'address',
  },
  {
    name: 'tel_no',
    label: 'TEL. NO. / CONTACT',
    align: 'right',
    field: 'tel_no',
  },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const referenceRowsRef = computed(() => {
  return props.referenceInfo.references || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  name: '',
  address: '',
  tel_no: '',
})
const refForm = ref(null)

async function submitForm() {
  const success = await refForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', address: '', tel_no: '' }
  refForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  refForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateReference(editingId.value, payload)
      if (response.data?.success) {
        const index = props.referenceInfo.references.findIndex(
          (c) => (c.id || c._key) === editingId.value,
        )
        if (index !== -1) {
          Object.assign(props.referenceInfo.references[index], response.data?.data || payload)
        }
        $q.notify({ type: 'positive', message: 'Reference updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.referenceInfo.references) props.referenceInfo.references = []
        props.referenceInfo.references.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createReference(props.recordId, payload)
      if (response.data?.success) {
        if (!props.referenceInfo.references) props.referenceInfo.references = []
        props.referenceInfo.references.push(response.data.data || { ...payload, id: Date.now() })
        $q.notify({ type: 'positive', message: 'Reference added successfully.' })
        isDialogOpen.value = false
        form.value = { name: '', address: '', tel_no: '' }
      }
    }
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `Failed to ${isEditing.value ? 'update' : 'add'} reference.`,
    })
  }
}

function handleDelete(row) {
  $q.dialog({
    title: 'Confirm',
    message: `Are you sure you want to remove this reference?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      if (row.id && props.recordId) {
        const response = await pdsService.deleteReference(row.id)
        if (response.data?.success) {
          const index = props.referenceInfo.references.findIndex((e) => e.id === row.id)
          if (index !== -1) props.referenceInfo.references.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Reference removed successfully.' })
        }
      } else {
        const index = props.referenceInfo.references.findIndex((e) => e._key === row._key)
        if (index !== -1) props.referenceInfo.references.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Reference removed successfully.' })
      }
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: 'Failed to delete reference.' })
    }
  })
}
</script>

<style scoped>
.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}
</style>
