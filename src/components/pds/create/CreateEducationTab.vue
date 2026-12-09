<template>
  <q-form ref="formRef" @submit.prevent>
    <div v-if="modelValue" class="q-gutter-y-md">
      <PDSSectionTitle title="Educational Background" icon="school" />

      <AppFormListCard
        v-model="modelValue.education"
        :new-item-factory="createSchool"
        :item-title="getSchoolTitle"
        add-label="Add School"
        has-order-field
      >
        <template #item="{ item: school }">
          <q-select
            v-model="school.education"
            :options="EDUCATION_LEVEL_OPTIONS"
            label="Level"
            outlined
            dense
            hide-bottom-space
            :rules="[(val) => !!val || 'Field required']"
          />

          <q-input
            v-model="school.school"
            label="Name of School"
            placeholder="Full name — do not abbreviate"
            class="upper-field"
            outlined
            dense
            hide-bottom-space
            @update:model-value="(val) => (school.school = val ? val.toUpperCase() : val)"
            :rules="[(val) => !!val || 'Field required']"
          />

          <q-select
            v-model="school.degree"
            label="Basic Education / Degree / Course"
            placeholder="e.g. PRIMARY EDUCATION, BS PSYCHOLOGY"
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
            @update:model-value="(val) => onDegreeChange(val, school)"
            @input-value="
              (val) => {
                if (!val) {
                  school.degree = ''
                  school.code = ''
                }
              }
            "
            hide-bottom-space
            :rules="[(val) => !!val || 'Field required']"
          >
            <template #no-option>
              <q-item
                ><q-item-section class="text-grey"
                  >No matching options (press enter to use typed text)</q-item-section
                ></q-item
              >
            </template>
          </q-select>

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="school.date_from"
                label="Attended From"
                placeholder="yyyy"
                mask="####"
                outlined
                dense
                hide-bottom-space
                @update:model-value="
                  () =>
                    (school.date_attended = [school.date_from, school.date_to]
                      .filter(Boolean)
                      .join(' - '))
                "
                :rules="[(val) => !!val || 'Field required']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="school.date_to"
                label="Attended To"
                placeholder="yyyy"
                mask="####"
                outlined
                dense
                hide-bottom-space
                @update:model-value="
                  () =>
                    (school.date_attended = [school.date_from, school.date_to]
                      .filter(Boolean)
                      .join(' - '))
                "
                :rules="[(val) => !!val || 'Field required']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm">
            <q-select
              v-model="school.graduated"
              :options="['YES', 'NO']"
              label="Graduated"
              outlined
              dense
              hide-bottom-space
              :class="{
                'col-12 col-sm-4': school.graduated === 'NO',
                'col-12': school.graduated === 'YES',
              }"
              @update:model-value="
                (val) => {
                  if (val === 'YES') {
                    school.highest_level = ''
                  }
                }
              "
            />

            <template v-if="school.graduated === 'NO'">
              <div class="col-12 col-sm-8">
                <q-input
                  v-model="school.highest_level"
                  label="Highest Level / Units Earned"
                  class="upper-field"
                  outlined
                  dense
                  hide-bottom-space
                  @update:model-value="
                    (val) => (school.highest_level = val ? val.toUpperCase() : val)
                  "
                />
              </div>
            </template>
          </div>

          <q-input
            v-model="school.honors"
            label="Scholarship / Academic Honors Received"
            class="upper-field"
            outlined
            dense
            hide-bottom-space
            @update:model-value="(val) => (school.honors = val ? val.toUpperCase() : val)"
          />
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
import { EDUCATION_LEVEL_OPTIONS } from '@/constants/pdsOptions'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const formRef = ref(null)
defineExpose({ validate: () => formRef.value?.validate() })

const lookupStore = useLookupStore()
const rawEducationOptions = ref([])

const {
  filteredOptions: educationOptions,
  filter: filterEducationOptions,
  findCode: findEducationCode,
} = useSelectFilter(rawEducationOptions, 'description')

function getSchoolTitle(school, index) {
  return school?.school || `School ${index + 1}`
}

function onDegreeChange(val, school) {
  const degree = val?.trim() || 'NONE'
  school.degree = degree
  school.code = findEducationCode(degree)
}

function createSchool(currentIndex) {
  return {
    education: '',
    school: '',
    code: '',
    degree: '',
    date_from: '',
    date_to: '',
    date_attended: '',
    honors: '',
    graduated: 'YES',
    highest_level: '',
    year_level: '',
    orders: currentIndex + 1,
  }
}

onMounted(async () => {
  rawEducationOptions.value = await lookupStore.fetchEducations()
})
</script>
