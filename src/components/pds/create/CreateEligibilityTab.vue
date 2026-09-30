<template>
  <q-form ref="formRef" @submit.prevent>
    <div v-if="modelValue" class="q-gutter-y-md">
      <PDSSectionTitle title="Civil Service Eligibility" icon="verified" />

      <AppFormListCard
        v-model="modelValue.civil_service"
        :new-item-factory="createEligibility"
        :item-title="getEligibilityTitle"
        add-label="Add Eligibility"
      >
        <template #item="{ item: eligibility }">
            <q-select
              v-model="eligibility.service"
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
              @update:model-value="(val) => onServiceChange(val, eligibility)"
              @input-value="
                (val) => {
                  if (!val) {
                    eligibility.service = ''
                    eligibility.code = ''
                  }
                }
              "
              hide-bottom-space
              :rules="[(val) => !!val || 'Required']"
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
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="eligibility.rates"
                  type="number"
                  step="0.01"
                  label="Rating (if applicable)"
                  outlined
                  dense
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibility.dates"
                  type="date"
                  label="Date of Examination"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
            </div>

            <q-input
              v-model="eligibility.place"
              label="Place of Examination"
              class="upper-field"
              outlined
              dense
              hide-bottom-space
              @update:model-value="(val) => (eligibility.place = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Required']"
            />

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibility.license_no"
                  label="License Number"
                  outlined
                  dense
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibility.license_date"
                  type="date"
                  label="Date of Validity"
                  outlined
                  dense
                />
              </div>
            </div>
        </template>
      </AppFormListCard>
    </div>
  </q-form>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import AppFormListCard from '@/components/common/AppFormListCard.vue'
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useLookupStore } from '@/stores/lookupStore'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const formRef = ref(null)
defineExpose({ validate: () => formRef.value?.validate() })

const lookupStore = useLookupStore()
const rawCivilServiceOptions = ref([])

const {
  filteredOptions: civilServiceOptions,
  filter: filterCivilServiceOptions,
  findCode: findCivilServiceCode,
} = useSelectFilter(rawCivilServiceOptions, 'description')

function getEligibilityTitle(eligibility, index) {
  return eligibility?.service || `Eligibility ${index + 1}`
}

function onServiceChange(val, eligibility) {
  const service = val?.trim() || ''
  eligibility.service = service
  eligibility.code = findCivilServiceCode(service)
}

function createEligibility() {
  return {
    code: '',
    service: '',
    dates: '',
    rates: 0,
    place: '',
    license_no: '',
    license_date: '',
  }
}

onMounted(async () => {
  rawCivilServiceOptions.value = await lookupStore.fetchCivilServices()
})
</script>
