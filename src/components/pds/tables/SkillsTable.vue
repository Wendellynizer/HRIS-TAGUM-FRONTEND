<template>
  <div class="section-block">
    <PDSSectionTitle
      title="Special Skills & Hobbies"
      icon="psychology"
      tooltip="Changes to special skills and hobbies are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="skillsRowsRef"
      :columns="skillCols"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No Skills Recorded.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No special skills or hobbies listed for this profile.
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

      <template #body-cell-skill_name="props">
        <q-td :props="props">
          <span class="text-weight-medium text-dark">{{ props.row.skill_name || '-' }}</span>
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

      <template v-if="canEditTable && skillsRowsRef.length > 0" #bottom-row>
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
      :title="isEditing ? 'Edit Skill' : 'Add Skill'"
      :subtitle="isEditing ? 'Update skill information' : 'Add new skill or hobby'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      :on-submit="submitForm"
    >
      <q-form ref="skillForm">
        <div class="q-gutter-md">
          <q-input
            v-model="form.skill_name"
            label="Skill / Hobby"
            outlined
            dense
            autofocus
            hide-bottom-space
            lazy-rules="ondemand"
            :rules="[(val) => !!val || 'Skill is required']"
            @update:model-value="(val) => (form.skill_name = (val || '').toUpperCase())"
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

const skillCols = [
  {
    name: 'skill_name',
    label: 'SKILLS AND HOBBIES',
    align: 'left',
    field: 'skill_name',
    style: 'width: 100%',
  },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const skillsRowsRef = computed(() => {
  return props.skillsInfo.skills_list || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  skill_name: '',
})
const skillForm = ref(null)

async function submitForm() {
  const success = await skillForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = { skill_name: '' }
  skillForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  skillForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateSkill(editingId.value, payload)
      if (response.data?.success) {
        const index = props.skillsInfo.skills_list.findIndex(
          (c) => (c.id || c._key) === editingId.value,
        )
        if (index !== -1) {
          Object.assign(props.skillsInfo.skills_list[index], response.data?.data || payload)
        }
        $q.notify({ type: 'positive', message: 'Skill updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.skillsInfo.skills_list) props.skillsInfo.skills_list = []
        props.skillsInfo.skills_list.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createSkill(props.recordId, payload)
      if (response.data?.success) {
        if (!props.skillsInfo.skills_list) props.skillsInfo.skills_list = []
        props.skillsInfo.skills_list.push(response.data.data || { ...payload, id: Date.now() })
        $q.notify({ type: 'positive', message: 'Skill added successfully.' })
        isDialogOpen.value = false
        form.value = { skill_name: '' }
      }
    }
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `Failed to ${isEditing.value ? 'update' : 'add'} skill.`,
    })
  }
}

function handleDelete(row) {
  $q.dialog({
    title: 'Confirm',
    message: `Are you sure you want to remove this skill?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      if (row.id && props.recordId) {
        const response = await pdsService.deleteSkill(row.id)
        if (response.data?.success) {
          const index = props.skillsInfo.skills_list.findIndex((e) => e.id === row.id)
          if (index !== -1) props.skillsInfo.skills_list.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Skill removed successfully.' })
        }
      } else {
        const index = props.skillsInfo.skills_list.findIndex((e) => e._key === row._key)
        if (index !== -1) props.skillsInfo.skills_list.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Skill removed successfully.' })
      }
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: 'Failed to delete skill.' })
    }
  })
}
</script>
