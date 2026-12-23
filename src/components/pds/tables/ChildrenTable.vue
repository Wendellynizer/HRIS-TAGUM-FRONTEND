<template>
  <div class="section-block">
    <PDSSectionTitle
      title="Children"
      icon="child_care"
      tooltip="Changes to children are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="children"
      :columns="CHILDREN_COLUMNS"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditChildDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No Children Records.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No dependent or child records found for this profile.
          </div>

          <q-btn
            v-if="canEditTable"
            unelevated
            color="primary"
            size="sm"
            label="Create"
            @click="openAddChildDialog"
          />
        </div>
      </template>

      <template #body-cell-child_name="props">
        <q-td :props="props">
          <span class="text-weight-medium text-dark">{{ props.row.child_name || '-' }}</span>
        </q-td>
      </template>

      <template #body-cell-birthdate="props">
        <q-td :props="props">
          <span class="text-weight-medium text-grey-9">{{
            formatChildBirthdate(props.row.birthdate)
          }}</span>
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
              @click.stop="openEditChildDialog(props.row)"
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
              @click.stop="handleDeleteChild(props.row)"
              ><q-tooltip>Remove</q-tooltip></q-btn
            >
          </div>
        </q-td>
      </template>

      <template v-if="canEditTable && children.length > 0" #bottom-row>
        <q-tr>
          <q-td colspan="100%" class="q-pa-none" style="padding: 0 !important">
            <q-btn
              flat
              no-caps
              square
              color="primary"
              icon="add"
              label="Add"
              align="left"
              class="full-width full-height"
              style="border-radius: 0 !important"
              @click="openAddChildDialog"
            />
          </q-td>
        </q-tr>
      </template>
    </q-table>

    <!-- Add/Create Dialog -->
    <AppDialog
      v-model="isAddChildDialogOpen"
      :title="isEditingChild ? 'Edit Child Record' : 'Add Child Record'"
      :subtitle="isEditingChild ? 'Update child information' : 'Add new child record'"
      :save-label="isEditingChild ? 'Save Changes' : 'Save'"
      :on-submit="submitForm"
    >
      <q-form ref="childForm">
        <div class="q-gutter-md">
          <q-input
            v-model="newChildForm.child_name"
            label="Name of Child"
            outlined
            dense
            autofocus
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Name is required']"
            @update:model-value="(val) => (newChildForm.child_name = val.toUpperCase())"
          />

          <q-input
            v-model="newChildForm.birthdate"
            label="Date of Birth"
            type="date"
            outlined
            dense
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Birthdate is required']"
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
import { useQuasar, date } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'
import { CHILDREN_COLUMNS } from '@/constants/columns'

const props = defineProps({
  children: {
    type: Array,
    required: true,
  },
  recordId: {
    type: [String, Number],
    required: true,
  },
})

const emit = defineEmits(['update:children'])
const $q = useQuasar()

const isAddChildDialogOpen = ref(false)
const isEditingChild = ref(false)
const editingChildId = ref(null)
const newChildForm = ref({
  child_name: '',
  birthdate: '',
})
const childForm = ref(null)

async function submitForm() {
  const success = await childForm.value?.validate()
  if (success) {
    await handleSaveChild()
  }
}

function openAddChildDialog() {
  isEditingChild.value = false
  editingChildId.value = null
  newChildForm.value = { child_name: '', birthdate: '' }
  childForm.value?.resetValidation()
  isAddChildDialogOpen.value = true
}

function openEditChildDialog(row) {
  isEditingChild.value = true
  editingChildId.value = row.id || row._key
  newChildForm.value = { ...row }
  childForm.value?.resetValidation()
  isAddChildDialogOpen.value = true
}

async function handleSaveChild() {
  const payload = { ...newChildForm.value }

  try {
    if (isEditingChild.value) {
      const original = props.children.find((c) => (c.id || c._key) === editingChildId.value)
      if (
        original &&
        original.child_name === payload.child_name &&
        original.birthdate === payload.birthdate
      ) {
        isAddChildDialogOpen.value = false
        return
      }

      const response = await pdsService.updateChildren(editingChildId.value, payload)
      if (response.data?.success) {
        const index = props.children.findIndex((c) => (c.id || c._key) === editingChildId.value)
        if (index !== -1) {
          const updatedChildren = [...props.children]
          Object.assign(updatedChildren[index], response.data?.data || payload)
          emit('update:children', updatedChildren)
        }
        $q.notify({ type: 'positive', message: 'Child updated successfully.' })
        isAddChildDialogOpen.value = false
      }
    } else {
      const response = await pdsService.createChild(props.recordId, payload)
      if (response.data?.success) {
        const updatedChildren = [...props.children, response.data.data]
        emit('update:children', updatedChildren)
        $q.notify({ type: 'positive', message: 'Child added successfully.' })
        isAddChildDialogOpen.value = false
        newChildForm.value = { child_name: '', birthdate: '' }
      }
    }
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `Failed to ${isEditingChild.value ? 'update' : 'add'} child.`,
    })
  }
}

function handleDeleteChild(row) {
  $q.dialog({
    title: 'Confirm',
    message: `Are you sure you want to remove ${row.child_name}?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      const response = await pdsService.deleteChildren(row.id)
      if (response.data?.success) {
        const updatedChildren = props.children.filter((c) => c.id !== row.id)
        emit('update:children', updatedChildren)
        $q.notify({ type: 'positive', message: 'Child removed successfully.' })
      }
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: 'Failed to delete child.' })
    }
  })
}

function formatChildBirthdate(val) {
  if (!val) return '-'
  return date.formatDate(val, 'MMMM D, YYYY')
}
</script>
