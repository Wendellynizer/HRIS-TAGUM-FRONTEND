<template>
  <q-form ref="formRef" @submit.prevent>
    <div v-if="modelValue" class="q-gutter-y-md">
      <PDSSectionTitle title="Work Experience" icon="work" />

      <AppFormListCard
        v-model="modelValue.experience"
        :new-item-factory="createWorkExperience"
        :item-title="getWorkExperienceTitle"
        add-label="Add Work Experience"
      >
        <template #item="{ item: work }">
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="work.date_from"
                type="date"
                label="Date From"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Required']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="work.date_to"
                type="date"
                label="Date To"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Required']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-8">
              <q-input
                v-model="work.position"
                label="Position Title"
                class="upper-field"
                outlined
                dense
                hide-bottom-space
                @update:model-value="(val) => (work.position = val ? val.toUpperCase() : val)"
                :rules="[(val) => !!val || 'Required']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-select
                v-model="work.is_government"
                :options="['YES', 'NO']"
                label="Gov't Service"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || 'Required']"
              />
            </div>
          </div>

          <q-input
            v-model="work.company"
            label="Department / Agency / Company"
            class="upper-field"
            outlined
            dense
            hide-bottom-space
            @update:model-value="(val) => (work.company = val ? val.toUpperCase() : val)"
            :rules="[(val) => !!val || 'Required']"
          />

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <!-- <q-input
                v-model.number="work.salary"
                type="number"
                label="Monthly Salary"
                outlined
                dense
                hide-bottom-space
                mask="#,###,###,###.##"
                reverse-fill-mask
                :rules="[(val) => !!val || 'Required']"
              /> -->
              <q-input
                v-model="work.salary"
                label="Monthly Salary (₱)"
                outlined
                dense
                hide-bottom-space
                mask="#,###,###,###.##"
                reverse-fill-mask
                input-class="text-right"
                :rules="[(val) => !!val || 'Required']"
                @keydown="
                  (e) => {
                    if ((e.key === 'Backspace' || e.key === 'Delete') && work.salary === '0.00')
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
                v-model="work.grade"
                label="Salary Grade"
                class="upper-field"
                outlined
                dense
                @update:model-value="(val) => (work.grade = val ? val.toUpperCase() : val)"
              />
            </div>
          </div>

          <q-input
            v-model="work.status"
            label="Status of Appointment"
            class="upper-field"
            outlined
            dense
            hide-bottom-space
            @update:model-value="(val) => (work.status = val ? val.toUpperCase() : val)"
            :rules="[(val) => !!val || 'Required']"
          />
        </template>
      </AppFormListCard>
    </div>
  </q-form>
</template>

<script setup>
import { ref } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import AppFormListCard from '@/components/common/AppFormListCard.vue'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const formRef = ref(null)
defineExpose({ validate: () => formRef.value?.validate() })

function getWorkExperienceTitle(work, index) {
  return work?.position || `Work Experience ${index + 1}`
}

function createWorkExperience() {
  return {
    date_from: '',
    date_to: '',
    position: '',
    company: '',
    salary: '',
    grade: '',
    status: '',
    is_government: 'YES',
  }
}
</script>
