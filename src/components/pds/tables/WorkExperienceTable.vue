<template>
  <div class="section-block">
    <PDSSectionTitle
      title="Work Experience"
      icon="work"
      tooltip="Changes to work experience are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="expRowsRef"
      :columns="workColumns"
      :row-key="(row) => row.id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No Work Experience Records.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No work experience records found for this profile.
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

      <template #body-cell-date_from="props">
        <q-td :props="props" class="text-grey-9">{{
          props.row.date_from ? date.formatDate(props.row.date_from, 'MMM DD, YYYY') : '-'
        }}</q-td>
      </template>

      <template #body-cell-date_to="props">
        <q-td :props="props" class="text-grey-9">
          <span v-if="props.row.date_to === 'PRESENT'"> PRESENT </span>
          <span v-else-if="props.row.date_to">
            {{ date.formatDate(props.row.date_to, 'MMM DD, YYYY') }}
          </span>
          <span v-else>-</span>
        </q-td>
      </template>

      <template #body-cell-position="props">
        <q-td :props="props">{{ props.row.position || '-' }}</q-td>
      </template>

      <template #body-cell-company="props">
        <q-td :props="props">{{ props.row.company || '-' }}</q-td>
      </template>

      <template #body-cell-salary="props">
        <q-td :props="props">{{
          props.row.salary ? `₱${Number(props.row.salary).toLocaleString()}` : '-'
        }}</q-td>
      </template>
      <template #body-cell-grade="props">
        <q-td :props="props" class="text-grey-9">{{ props.row.grade || '-' }}</q-td>
      </template>
      <template #body-cell-status="props">
        <q-td :props="props">{{ props.row.status || '-' }}</q-td>
      </template>
      <template #body-cell-is_government="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.is_government === 'YES' ? 'green-1' : 'grey-3'"
            :text-color="props.row.is_government === 'YES' ? 'primary' : 'grey-8'"
            class="text-weight-bold q-px-sm"
            >{{ props.row.is_government || '-' }}</q-badge
          >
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

      <template v-if="canEditTable && expRowsRef.length > 0" #bottom-row>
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

    <!-- Add/Edit Dialog -->
    <AppDialog
      v-model="isDialogOpen"
      :title="isEditing ? 'Edit Work Experience' : 'Add Work Experience'"
      :subtitle="isEditing ? 'Update work experience record' : 'Add new work experience record'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      width="600px"
      :on-submit="submitForm"
    >
      <q-form ref="workExperienceForm" @submit="handleSave">
        <div class="q-col-gutter-y-md">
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
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.position"
                label="Position Title"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
                @update:model-value="(val) => (form.position = (val || '').toUpperCase())"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.is_government"
                :options="['YES', 'NO']"
                label="Gov't Service"
                outlined
                dense
                emit-value
                map-options
              />
            </div>
          </div>

          <q-input
            v-model="form.company"
            label="Department / Agency / Office / Company"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.company = (val || '').toUpperCase())"
          />

          <div class="row q-col-gutter-x-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.salary"
                label="Monthly Salary (₱)"
                outlined
                dense
                mask="#,###,###,###.##"
                reverse-fill-mask
                input-class="text-right"
                @keydown="
                  (e) => {
                    if ((e.key === 'Backspace' || e.key === 'Delete') && form.salary === '0.00')
                      e.preventDefault()
                  }
                "
                @update:model-value="
                  (val) => {
                    if (!val) {
                      form.salary = '0.00'
                      return
                    }
                    let str = val.replace(/^[0,]+/, '')
                    if (str.startsWith('.')) {
                      str = '0' + str
                    } else if (str === '') {
                      str = '0.00'
                    }
                    if (val !== str) {
                      form.salary = str
                    }
                  }
                "
                @blur="
                  () => {
                    if (!form.salary) form.salary = '0.00'
                  }
                "
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.grade"
                label="Salary Grade"
                outlined
                dense
                @update:model-value="(val) => (form.grade = (val || '').toUpperCase())"
              />
            </div>
          </div>

          <q-input
            v-model="form.status"
            label="Status of Appointment"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field is required']"
            @update:model-value="(val) => (form.status = (val || '').toUpperCase())"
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
import { computed, ref, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { date, useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'

const props = defineProps({
  educationWorkInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

const $q = useQuasar()

const workColumns = [
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  {
    name: 'position',
    label: 'POSITION TITLE',
    align: 'center',
    field: 'position',
    style: 'min-width: 200px; max-width: 200px; white-space: normal;',
    headerStyle: 'min-width: 200px; max-width: 200px; white-space: normal;',
  },
  {
    name: 'company',
    label: 'DEPARTMENT / AGENCY / OFFICE / COMPANY',
    align: 'center',
    field: 'company',
    style: 'min-width: 300px; max-width: 300px; white-space: normal;',
    headerStyle: 'min-width: 200px; max-width: 200px; white-space: normal;',
  },
  { name: 'salary', label: 'MONTHLY SALARY', align: 'right', field: 'salary' },
  {
    name: 'grade',
    label: 'SALARY GRADE',
    align: 'left',
    field: 'grade',
  },
  { name: 'status', label: 'STATUS OF APPOINTMENT', align: 'left', field: 'status' },
  { name: 'is_government', label: "GOV'T SERVICE", align: 'center', field: 'is_government' },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const expRowsRef = computed(() => {
  return props.educationWorkInfo.experience || []
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({
  date_from: '',
  date_to: '',
  position: '',
  company: '',
  salary: '0.00',
  grade: '',
  status: '',
  is_government: 'NO',
})

const workExperienceForm = ref(null)

async function submitForm() {
  const success = await workExperienceForm.value?.validate()
  if (success) {
    await handleSave()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = {
    date_from: '',
    date_to: '',
    position: '',
    company: '',
    salary: '0.00',
    grade: '',
    status: '',
    is_government: 'NO',
  }
  workExperienceForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  form.value.salary = row.salary ? Number(row.salary).toFixed(2) : '0.00'
  workExperienceForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSave() {
  const payload = { ...form.value }
  payload.salary = parseFloat(String(payload.salary).replace(/,/g, '')) || 0

  try {
    if (isEditing.value) {
      const response = await pdsService.updateWorkExperience(editingId.value, payload)
      if (response.data?.success) {
        const index = props.educationWorkInfo.experience.findIndex(
          (e) => (e.id || e._key) === editingId.value,
        )
        if (index !== -1) {
          if (response.data?.data) {
            Object.assign(props.educationWorkInfo.experience[index], response.data.data)
          } else {
            Object.assign(props.educationWorkInfo.experience[index], payload)
          }
        }
        $q.notify({ type: 'positive', message: 'Work Experience record updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.educationWorkInfo.experience) props.educationWorkInfo.experience = []
        props.educationWorkInfo.experience.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createWorkExperience(props.recordId, payload)
      if (response.data?.success) {
        if (!props.educationWorkInfo.experience) props.educationWorkInfo.experience = []
        if (response.data?.data) {
          props.educationWorkInfo.experience.push(response.data.data)
        } else {
          props.educationWorkInfo.experience.push({
            ...payload,
            pds_id: props.recordId,
            id: Date.now(),
          })
        }
        $q.notify({ type: 'positive', message: 'Work Experience record added successfully.' })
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
        const res = await pdsService.deleteWorkExperience(row.id)
        if (res.data?.success) {
          const index = props.educationWorkInfo.experience.findIndex(
            (e) => (e.id || e._key) === (row.id || row._key),
          )
          if (index !== -1) props.educationWorkInfo.experience.splice(index, 1)
          $q.notify({ type: 'positive', message: 'Record deleted.' })
        }
      } else {
        const index = props.educationWorkInfo.experience.findIndex(
          (e) => (e.id || e._key) === (row.id || row._key),
        )
        if (index !== -1) props.educationWorkInfo.experience.splice(index, 1)
        $q.notify({ type: 'positive', message: 'Record removed.' })
      }
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Failed to delete record.' })
    }
  })
}
</script>
