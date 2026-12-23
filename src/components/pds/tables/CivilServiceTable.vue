<template>
  <div class="section-block q-mb-xl">
    <PDSSectionTitle
      title="Civil Service Eligibility"
      icon="verified_user"
      tooltip="Changes to civil service eligibility are saved immediately and do not require clicking Save Changes."
    />

    <q-table
      flat
      dense
      :rows="civRowsRef"
      :columns="eligibilityColumns"
      row-key="id"
      hide-pagination
      class="clean-view-table"
      @row-click="(evt, row) => canEditTable && openEditDialog(row)"
    >
      <template #no-data>
        <div class="full-width column flex-center q-py-lg text-center">
          <div class="text-caption text-weight-medium text-grey-7">
            No Civil Service Eligibility Records.
          </div>

          <div class="text-caption text-grey-5 text-weight-regular q-mb-sm" style="font-size: 11px">
            No civil service records found for this profile.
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

      <template #body-cell-service="props">
        <q-td :props="props" class="text-weight-bold text-dark">{{
          props.row.service || '-'
        }}</q-td>
      </template>

      <template #body-cell-rates="props">
        <q-td :props="props" class="font-mono text-weight-bold text-primary">{{
          props.row.rates ? `${props.row.rates}%` : '-'
        }}</q-td>
      </template>

      <template #body-cell-dates="props">
        <q-td :props="props" class="text-grey-9">{{
          props.row.dates ? date.formatDate(props.row.dates, 'MMM DD, YYYY') : '-'
        }}</q-td>
      </template>
      <template #body-cell-place="props">
        <q-td :props="props">{{ props.row.place || '-' }}</q-td>
      </template>
      <template #body-cell-license_no="props">
        <q-td :props="props" class="font-mono">{{ props.row.license_no || '-' }}</q-td>
      </template>
      <template #body-cell-license_date="props">
        <q-td :props="props" class="text-grey-9">{{
          props.row.license_date ? date.formatDate(props.row.license_date, 'MMM DD, YYYY') : '-'
        }}</q-td>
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

      <template v-if="canEditTable && civRowsRef.length > 0" #bottom-row>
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
      :title="isEditing ? 'Edit Civil Service Eligibility' : 'Add Civil Service Eligibility'"
      :subtitle="isEditing ? 'Update eligibility record' : 'Add new eligibility record'"
      :save-label="isEditing ? 'Save Changes' : 'Save'"
      width="600px"
      :on-submit="submitForm"
    >
      <q-form ref="civilServiceForm">
        <div class="row q-col-gutter-y-md q-col-gutter-x-sm">
          <div class="col-12">
            <q-select
              v-model="form.service"
              label="Eligibility / Service"
              outlined
              dense
              clearable
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              :options="civilServiceOptions"
              option-label="description"
              option-value="description"
              emit-value
              map-options
              @filter="filterCivilServiceOptions"
              @update:model-value="onServiceChange"
              @input-value="
                (val) => {
                  if (!val) {
                    form.service = ''
                    form.code = ''
                  }
                }
              "
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-grey">
                    No matching options (press enter to use typed text)
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model.number="form.rates"
              type="number"
              step="0.01"
              label="Rating (%) (if applicable)"
              outlined
              dense
            />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model="form.dates"
              type="date"
              label="Date of Examination"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>

          <div class="col-12">
            <q-input
              v-model="form.place"
              label="Place of Examination"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              @update:model-value="(val) => (form.place = (val || '').toUpperCase())"
            />
          </div>

          <div class="col-12 col-sm-6">
            <q-input v-model="form.license_no" label="License Number" outlined dense />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model="form.license_date"
              type="date"
              label="Date of Validity"
              outlined
              dense
            />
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
import { computed, onMounted, ref, inject } from 'vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { date, useQuasar } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import pdsService from '@/services/pdsService'
import AppDialog from '@/components/common/AppDialog.vue'
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useLookupStore } from '@/stores/lookupStore'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'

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

const eligibilityColumns = [
  { name: 'service', label: 'CAREER SERVICE / BOARD', align: 'left', field: 'service' },
  { name: 'rates', label: 'RATING', align: 'right', field: 'rates' },
  { name: 'dates', label: 'DATE OF EXAM', align: 'left', field: 'dates' },
  { name: 'place', label: 'PLACE OF EXAM', align: 'left', field: 'place' },
  { name: 'license_no', label: 'LICENSE NUMBER', align: 'right', field: 'license_no' },
  { name: 'license_date', label: 'DATE OF VALIDITY', align: 'left', field: 'license_date' },
  { name: 'actions', label: '', align: 'right', style: 'width: 60px' },
]

const civRowsRef = computed(() => {
  return (props.educationWorkInfo.civil_service || []).map((row) => ({
    ...row,
    id: row.id || row._key || `temp-${Math.random()}`,
  }))
})

const getInitialForm = () => ({
  code: '',
  service: '',
  rates: 0,
  dates: '',
  place: '',
  license_no: '',
  license_date: '',
})

const isDialogOpen = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref(getInitialForm())

const lookupStore = useLookupStore()
const rawCivilServiceOptions = ref([])

const {
  filteredOptions: civilServiceOptions,
  filter: filterCivilServiceOptions,
  findCode: findCivilServiceCode,
} = useSelectFilter(rawCivilServiceOptions, 'description')

onMounted(async () => {
  rawCivilServiceOptions.value = await lookupStore.fetchCivilServices()
})

function onServiceChange(val) {
  const service = val?.trim() || ''
  form.value.service = service
  form.value.code = findCivilServiceCode(service)
}

const civilServiceForm = ref(null)

async function submitForm() {
  if (await civilServiceForm.value?.validate()) {
    await handleSaveEligibility()
  }
}

function openAddDialog() {
  isEditing.value = false
  editingId.value = null
  form.value = getInitialForm()
  civilServiceForm.value?.resetValidation()
  isDialogOpen.value = true
}

function openEditDialog(row) {
  isEditing.value = true
  editingId.value = row.id || row._key
  form.value = { ...row }
  civilServiceForm.value?.resetValidation()
  isDialogOpen.value = true
}

async function handleSaveEligibility() {
  const payload = { ...form.value }

  try {
    if (isEditing.value) {
      const response = await pdsService.updateCivilService(editingId.value, payload)
      if (response.data?.success) {
        const index = props.educationWorkInfo.civil_service.findIndex(
          (e) => (e.id || e._key) === editingId.value,
        )
        if (index !== -1) {
          if (response.data?.data) {
            Object.assign(props.educationWorkInfo.civil_service[index], response.data.data)
          } else {
            Object.assign(props.educationWorkInfo.civil_service[index], payload)
          }
        }
        $q.notify({ type: 'positive', message: 'Civil Service record updated successfully.' })
        isDialogOpen.value = false
      }
    } else {
      if (!props.recordId) {
        if (!props.educationWorkInfo.civil_service) props.educationWorkInfo.civil_service = []
        props.educationWorkInfo.civil_service.push({ ...payload, _key: Date.now() })
        isDialogOpen.value = false
        return
      }

      const response = await pdsService.createCivilService(props.recordId, payload)
      if (response.data?.success) {
        if (!props.educationWorkInfo.civil_service) props.educationWorkInfo.civil_service = []
        if (response.data?.data) {
          props.educationWorkInfo.civil_service.push(response.data.data)
        } else {
          props.educationWorkInfo.civil_service.push({
            ...payload,
            pds_id: props.recordId,
            id: Date.now(),
          })
        }
        $q.notify({ type: 'positive', message: 'Civil Service record added successfully.' })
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
        const res = await pdsService.deleteCivilService(row.id)
        if (res.data?.success) {
          props.educationWorkInfo.civil_service = props.educationWorkInfo.civil_service.filter(
            (e) => e.id !== row.id,
          )
          $q.notify({ type: 'positive', message: 'Record deleted.' })
        }
      } else {
        props.educationWorkInfo.civil_service = props.educationWorkInfo.civil_service.filter(
          (e) => e._key !== row._key,
        )
        $q.notify({ type: 'positive', message: 'Record removed.' })
      }
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Failed to delete record.' })
    }
  })
}
</script>
