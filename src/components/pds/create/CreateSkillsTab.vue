<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue" class="step-skills q-gutter-y-lg">
      <!-- Skills, Distinctions, Memberships Row -->
      <div class="row q-col-gutter-lg">
        <!-- Special Skills and Hobbies -->
        <div class="col-12 col-md-4 column">
          <PDSSectionTitle title="SPECIAL SKILLS AND HOBBIES" icon="star" />
          <q-card flat bordered class="q-pa-md col">
            <AppFormSimpleList
              v-model="modelValue.skills_list"
              :new-item-factory="createSkill"
              add-label="Add Skill/Hobby"
            >
              <template #item="{ item: skill }">
                <q-input
                  v-model="skill.skill_name"
                  label="Skill / Hobby"
                  class="upper-field"
                  outlined
                  dense
                  autofocus
                  hide-bottom-space
                  @update:model-value="(val) => (skill.skill_name = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Required']"
                />
              </template>
            </AppFormSimpleList>
          </q-card>
        </div>

        <!-- Non-Academic Distinctions -->
        <div class="col-12 col-md-4 column">
          <PDSSectionTitle title="NON-ACADEMIC DISTINCTIONS" icon="emoji_events" />
          <q-card flat bordered class="q-pa-md col">
            <AppFormSimpleList
              v-model="modelValue.non_academic"
              :new-item-factory="createDistinction"
              add-label="Add Distinction"
            >
              <template #item="{ item: dist }">
                <q-input
                  v-model="dist.non_academic_name"
                  label="Non-Academic Distinction"
                  class="upper-field"
                  outlined
                  dense
                  autofocus
                  hide-bottom-space
                  @update:model-value="
                    (val) => (dist.non_academic_name = val ? val.toUpperCase() : val)
                  "
                  :rules="[(val) => !!val || 'Required']"
                />
              </template>
            </AppFormSimpleList>
          </q-card>
        </div>

        <!-- Membership in Association -->
        <div class="col-12 col-md-4 column">
          <PDSSectionTitle title="MEMBERSHIP IN ASSOCIATION" icon="groups" />
          <q-card flat bordered class="q-pa-md col">
            <AppFormSimpleList
              v-model="modelValue.organization"
              :new-item-factory="createOrganization"
              add-label="Add Membership"
            >
              <template #item="{ item: org }">
                <q-input
                  v-model="org.org_name"
                  label="Membership in Organization"
                  class="upper-field"
                  outlined
                  dense
                  autofocus
                  hide-bottom-space
                  @update:model-value="(val) => (org.org_name = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Required']"
                />
              </template>
            </AppFormSimpleList>
          </q-card>
        </div>
      </div>
    </div>
  </q-form>
</template>

<script setup>
import { ref } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import AppFormSimpleList from '@/components/common/AppFormSimpleList.vue'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const innerForm = ref(null)
defineExpose({ validate: () => innerForm.value?.validate() })

function createSkill() {
  return { skill_name: '' }
}

function createDistinction() {
  return { non_academic_name: '' }
}

function createOrganization() {
  return { org_name: '' }
}
</script>

<style scoped></style>
