<template>
  <div class="section-block">
    <PDSSectionTitle
      title="Membership in Association"
      icon="groups"
      tooltip="Changes to association memberships are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="organizationRowsRef"
      :columns="memberCols"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No Memberships Recorded.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No association or organization memberships listed for this profile.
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
        <q-td :props="props">
          <span class="text-weight-medium text-dark">{{ props.row.org_name || '-' }}</span>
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

      <template v-if="canEditTable && organizationRowsRef.length > 0" #bottom-row>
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
      :title="isEditing ? 'Edit Membership' : 'Add Membership'"
      :subtitle="isEditing ? 'Update membership information' : 'Add new association membership'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      :on-submit="submitForm"
    >
      <q-form ref="orgForm">
        <div class="q-gutter-md">
          <q-input
            v-model="form.org_name"
            label="Membership in Association / Organization"
            outlined
            dense
            autofocus
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.org_name = (val || '').toUpperCase())"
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
  skillsInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

const $q = useQuasar()

const memberCols = [
  {
    name: 'org_name',
    label: 'MEMBERSHIP IN ASSOCIATION / ORGANIZATION',
    align: 'left',
    field: 'org_name',
    style: 'width: 100%',
  },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const organizationRowsRef = computed(() => {
  return props.skillsInfo.organization || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  org_name: '',
})
const orgForm = ref(null)

async function submitForm() {
  const success = await orgForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = { org_name: '' }
  orgForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  orgForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateOrganization(editingId.value, payload)
      if (response.data?.success) {
        const index = props.skillsInfo.organization.findIndex(
          (c) => (c.id || c._key) === editingId.value,
        )
        if (index !== -1) {
          Object.assign(props.skillsInfo.organization[index], response.data?.data || payload)
        }
        $q.notify({ type: 'positive', message: 'Membership updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.skillsInfo.organization) props.skillsInfo.organization = []
        props.skillsInfo.organization.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createOrganization(props.recordId, payload)
      if (response.data?.success) {
        if (!props.skillsInfo.organization) props.skillsInfo.organization = []
        props.skillsInfo.organization.push(response.data.data || { ...payload, id: Date.now() })
        $q.notify({ type: 'positive', message: 'Membership added successfully.' })
        isDialogOpen.value = false
        form.value = { org_name: '' }
      }
    }
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `Failed to ${isEditing.value ? 'update' : 'add'} membership.`,
    })
  }
}

function handleDelete(row) {
  $q.dialog({
    title: 'Confirm',
    message: `Are you sure you want to remove this membership?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      if (row.id && props.recordId) {
        const response = await pdsService.deleteOrganization(row.id)
        if (response.data?.success) {
          const index = props.skillsInfo.organization.findIndex((e) => e.id === row.id)
          if (index !== -1) props.skillsInfo.organization.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Membership removed successfully.' })
        }
      } else {
        const index = props.skillsInfo.organization.findIndex((e) => e._key === row._key)
        if (index !== -1) props.skillsInfo.organization.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Membership removed successfully.' })
      }
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: 'Failed to delete membership.' })
    }
  })
}
</script>
