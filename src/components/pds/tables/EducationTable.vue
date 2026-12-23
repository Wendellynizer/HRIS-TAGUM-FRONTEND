<template>
  <!-- Educational Background Section -->
  <div class="section-block q-mb-xl">
    <PDSSectionTitle
      title="Educational Background"
      icon="school"
      tooltip="Changes to educational background are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="educationRowsRef"
      :columns="EDUCATION_COLUMNS"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">No Educational Records.</div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No educational records found for this profile.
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

      <template #body-cell-education="props">
        <q-td :props="props">
          <span class="text-weight-bold text-dark">{{ props.row.education || '-' }}</span>
        </q-td>
      </template>
      <template #body-cell-school="props">
        <q-td :props="props">
          <span class="text-weight-medium">{{ props.row.school || '-' }}</span>
        </q-td>
      </template>
      <template #body-cell-date_from="props">
        <q-td :props="props">
          <span class="text-grey-9">{{ props.row.date_from || '-' }}</span>
        </q-td>
      </template>
      <template #body-cell-date_to="props">
        <q-td :props="props">
          <span class="text-grey-9">{{ props.row.date_to || '-' }}</span>
        </q-td>
      </template>
      <template #body-cell-num_units="props">
        <q-td :props="props">
          <span class="text-grey-9">
            {{
              props.row.graduated === 'NO'
                ? props.row.num_units || props.row.year_level || '-'
                : '-'
            }}
          </span>
        </q-td>
      </template>
      <template #body-cell-year_graduated="props">
        <q-td :props="props">
          <span class="3text-grey-9">
            {{ props.row.graduated === 'YES' ? props.row.date_to || '-' : '-' }}
          </span>
        </q-td>
      </template>
      <template #body-cell-honors="props">
        <q-td :props="props">
          <span class="text-grey-9">{{ props.row.honors || '-' }}</span>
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
              @click.stop="handleDeleteEducation(props.row)"
              ><q-tooltip>Remove</q-tooltip></q-btn
            >
          </div>
        </q-td>
      </template>

      <template v-if="canEditTable && educationRowsRef.length > 0" #bottom-row>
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
  </div>

  <!-- Add Education Dialog -->
  <AppDialog
    v-model="isAddEducationDialogOpen"
    :title="isEditing ? 'Edit Education Record' : 'Add Education Record'"
    :subtitle="isEditing ? 'Update education record' : 'Add new education record'"
    :save-label="isEditing ? 'Save Changes' : 'Create'"
    width="600px"
    :on-submit="submitForm"
  >
    <q-form ref="educationForm" @submit="handleSaveEducation">
      <div class="q-col-gutter-y-md">
        <div class="row q-col-gutter-x-sm">
          <q-select
            v-model="newEducationForm.education"
            :options="EDUCATION_LEVEL_OPTIONS"
            label="Level"
            outlined
            dense
            hide-bottom-space
            class="col-4"
            :rules="[(val) => !!val || 'Level is required']"
          />

          <q-input
            v-model="newEducationForm.school"
            label="Name of School"
            outlined
            dense
            hide-bottom-space
            class="col-8"
            :rules="[(val) => !!val || 'School name is required']"
            @update:model-value="(val) => (newEducationForm.school = val.toUpperCase())"
          />
        </div>

        <q-select
          v-model="newEducationForm.degree"
          class="col"
          label="Basic Education / Degree / Course"
          outlined
          dense
          use-input
          hide-selected
          fill-input
          input-debounce="0"
          new-value-mode="add-unique"
          :options="educationOptions"
          option-label="description"
          option-value="description"
          emit-value
          map-options
          @filter="filterEducationOptions"
          @update:model-value="onDegreeChange"
          @input-value="
            (val) => {
              if (!val) {
                newEducationForm.degree = ''
                newEducationForm.code = ''
              }
            }
          "
          hide-bottom-space
          :rules="[(val) => !!val || 'Degree is required']"
        >
          <template #no-option>
            <q-item>
              <q-item-section class="text-grey">
                No matching options (press enter to use typed text)
              </q-item-section>
            </q-item>
          </template>
        </q-select>

        <div class="row q-col-gutter-sm">
          <div class="col-6">
            <q-input
              v-model="newEducationForm.date_from"
              label="From (Year)"
              mask="####"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || 'From (Year) is required']"
            />
          </div>
          <div class="col-6">
            <q-input
              v-model="newEducationForm.date_to"
              label="To (Year)"
              mask="####"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || 'To (Year) is required']"
              @update:model-value="(val) => (newEducationForm.year_level = val)"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <q-select
            v-model="newEducationForm.graduated"
            :options="['YES', 'NO']"
            label="Graduated"
            outlined
            dense
            :class="{
              'col-4': newEducationForm.graduated === 'NO',
              'col-12': newEducationForm.graduated === 'YES',
            }"
            @update:model-value="
              (val) => {
                if (val === 'YES') {
                  newEducationForm.num_units = ''
                  newEducationForm.year_level = ''
                }
              }
            "
          />

          <template v-if="newEducationForm.graduated === 'NO'">
            <q-input
              v-model="highestLevelUnits"
              label="Highest Level / Units Earned"
              outlined
              dense
              class="col-8"
            />
          </template>
        </div>

        <q-input v-model="newEducationForm.honors" label="Honors" outlined dense />
      </div>
    </q-form>
  </AppDialog>

  <q-separator class="q-my-lg divider-soft" />
</template>

<script setup>
const pdsCanEdit = inject('pdsCanEdit', { value: true })
const draft = inject(EDITABLE_DRAFT_KEY, null)
const canEditTable = computed(() => Boolean(pdsCanEdit.value) && Boolean(draft?.isEditing?.value))
import { computed, ref, onMounted, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import { EDUCATION_LEVEL_OPTIONS } from '@/constants/pdsOptions'
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useLookupStore } from '@/stores/lookupStore'
import AppDialog from '@/components/common/AppDialog.vue'
import { EDUCATION_COLUMNS } from '@/constants/columns'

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
const lookupStore = useLookupStore()

const rawEducationOptions = ref([])

const {
  filteredOptions: educationOptions,
  filter: filterEducationOptions,
  findCode: findEducationCode,
} = useSelectFilter(rawEducationOptions, 'description')

onMounted(async () => {
  rawEducationOptions.value = await lookupStore.fetchEducations()
})

const educationRowsRef = computed(() => {
  return (props.educationWorkInfo.education || []).map((row) => {
    let date_from = row.date_from || ''
    let date_to = row.date_to || ''

    if (!date_from && !date_to && row.date_attended) {
      if (row.date_attended.includes('-')) {
        const parts = row.date_attended.split('-')

        date_from = parts[0].trim()
        date_to = parts[1].trim() || '-'
      } else {
        date_from = row.date_attended.trim()
        date_to = '-'
      }
    }
    return { ...row, date_from, date_to, id: row.id || row._key || `temp-${Math.random()}` }
  })
})

const isAddEducationDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const newEducationForm = ref({
  education: '',
  school: '',
  degree: '',
  code: '',
  date_from: '',
  date_to: '',
  num_units: '',
  year_level: '',
  honors: '',
  graduated: 'YES',
})

function onDegreeChange(val) {
  const degree = val?.trim() || 'NONE'
  newEducationForm.value.degree = degree
  newEducationForm.value.code = findEducationCode(degree)
}

const highestLevelUnits = computed({
  get() {
    return newEducationForm.value.num_units || newEducationForm.value.year_level || ''
  },
  set(val) {
    if (!val) {
      newEducationForm.value.num_units = ''
      newEducationForm.value.year_level = ''
      return
    }
    if (!isNaN(val) && val.trim() !== '') {
      newEducationForm.value.num_units = val
      newEducationForm.value.year_level = ''
    } else {
      newEducationForm.value.year_level = val.toUpperCase()
      newEducationForm.value.num_units = ''
    }
  },
})

const educationForm = ref(null)

async function submitForm() {
  const success = await educationForm.value?.validate()
  if (success) {
    await handleSaveEducation()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  newEducationForm.value = {
    education: '',
    school: '',
    degree: 'NONE',
    code: findEducationCode('NONE'),
    date_from: '',
    date_to: '',
    num_units: '',
    year_level: '',
    honors: '',
    graduated: 'YES',
  }
  educationForm.value?.resetValidation()
  isAddEducationDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  newEducationForm.value = { ...row }
  educationForm.value?.resetValidation()
  isAddEducationDialogOpen.value = true
}

async function handleSaveEducation() {
  const payload = { ...newEducationForm.value }

  payload.date_attended = payload.date_from
    ? payload.date_to && payload.date_to !== '-'
      ? `${payload.date_from} - ${payload.date_to}`
      : payload.date_from
    : ''

  try {
    if (isEditing.value) {
      const response = await pdsService.updateEducation(editingId.value, payload)
      if (response.data?.success) {
        const index = props.educationWorkInfo.education.findIndex(
          (e) => (e.id || e._key) === editingId.value,
        )
        if (index !== -1) {
          if (response.data?.data) {
            Object.assign(props.educationWorkInfo.education[index], response.data.data)
          } else {
            Object.assign(props.educationWorkInfo.education[index], payload)
          }
        }
        $q.notify({ type: 'positive', message: 'Education updated successfully.' })
        isAddEducationDialogOpen.value = false
      }
    } else {
      const response = await pdsService.createEducation(props.recordId, payload)
      if (response.data?.success) {
        if (!props.educationWorkInfo.education) {
          props.educationWorkInfo.education = []
        }
        props.educationWorkInfo.education.push(response.data.data)
        $q.notify({ type: 'positive', message: 'Education added successfully.' })
        isAddEducationDialogOpen.value = false
      }
    }
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `Failed to ${isEditing.value ? 'update' : 'add'} education.`,
    })
  }
}

function handleDeleteEducation(row) {
  $q.dialog({
    title: 'Confirm',
    message: `Are you sure you want to remove this education record?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      const response = await pdsService.deleteEducation(row.id)

      if (response.data?.success) {
        const index = props.educationWorkInfo.education.findIndex(
          (e) => (e.id || e._key) === (row.id || row._key),
        )
        if (index !== -1) {
          props.educationWorkInfo.education.splice(index, 1)
        }

        $q.notify({ type: 'positive', message: 'Education removed successfully.' })
      }
    } catch (error) {
      console.error(error)
      $q.notify({ type: 'negative', message: 'Failed to delete education.' })
    }
  })
}
</script>
