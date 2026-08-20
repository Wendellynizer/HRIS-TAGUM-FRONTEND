<template>
  <div class="step-other-info q-gutter-y-md">
    <div class="text-caption text-grey-8 text-uppercase text-weight-bold">Other Information</div>

    <div class="row q-col-gutter-md">
      <!-- Special Skills and Hobbies -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">SPECIAL SKILLS AND HOBBIES</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              icon="add"
              label="ADD"
              class="q-px-xs"
              @click="showAddSkillDialog = true"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.skillsHobbies || []"
            :columns="skillColumns"
            row-key="id"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <q-icon size="1.5em" name="warning" color="warning" />
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="removeSkill(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Non-Academic Distinctions -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">NON-ACADEMIC DISTINCTIONS</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              icon="add"
              label="ADD"
              class="q-px-xs"
              @click="showAddDistDialog = true"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.nonAcademicDistinctions || []"
            :columns="distColumns"
            row-key="id"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <q-icon size="1.5em" name="warning" color="warning" />
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="removeDist(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Membership in Association -->
      <div class="col-12 col-md-4">
        <q-card class="card full-height" flat bordered>
          <q-card-section class="row items-center justify-between q-py-sm">
            <div class="text-subtitle2 text-weight-bold">MEMBERSHIP IN ASSOCIATION</div>
            <q-btn
              v-if="!readonly"
              unelevated
              outline
              dense
              color="primary"
              icon="add"
              label="ADD"
              class="q-px-xs"
              @click="showAddMemberDialog = true"
            />
          </q-card-section>
          <q-separator />
          <q-table
            flat
            :rows="modelValue.memberships || []"
            :columns="memberColumns"
            row-key="id"
            hide-pagination
            no-data-label="NO DATA AVAILABLE"
          >
            <template #no-data="{ message }">
              <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
                <q-icon size="1.5em" name="warning" color="warning" />
                <span>{{ message }}</span>
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right">
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  icon="delete"
                  color="negative"
                  @click="removeMember(cellProps.rowIndex)"
                />
              </q-td>
            </template>
          </q-table>
        </q-card>
      </div>
    </div>

    <!-- Dialogs -->
    <q-dialog v-model="showAddSkillDialog">
      <q-card style="min-width: 320px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Skill / Hobby</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section>
          <q-input v-model="newSkill.skill" label="Skill / Hobby" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addSkill" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showAddDistDialog">
      <q-card style="min-width: 320px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Distinction</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section>
          <q-input v-model="newDist.distinction" label="Non-Academic Distinction" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addDist" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showAddMemberDialog">
      <q-card style="min-width: 320px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Membership</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section>
          <q-input
            v-model="newMember.organization"
            label="Membership in Organization"
            outlined
            dense
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addMember" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

const showAddSkillDialog = ref(false)
const showAddDistDialog = ref(false)
const showAddMemberDialog = ref(false)

const newSkill = ref({ skill: '' })
const newDist = ref({ distinction: '' })
const newMember = ref({ organization: '' })

const skillColumns = [
  { name: 'skill', label: 'SKILLS AND HOBBIES', align: 'left', field: 'skill' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

const distColumns = [
  { name: 'distinction', label: 'NON-ACADEMIC DISTINCTION', align: 'left', field: 'distinction' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

const memberColumns = [
  {
    name: 'organization',
    label: 'MEMBERSHIP IN ORGANIZATION',
    align: 'left',
    field: 'organization',
  },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

function addSkill() {
  if (!props.modelValue.skillsHobbies) props.modelValue.skillsHobbies = []
  props.modelValue.skillsHobbies.push({ ...newSkill.value, id: Date.now() })
  newSkill.value = { skill: '' }
  showAddSkillDialog.value = false
}
function removeSkill(index) {
  props.modelValue.skillsHobbies.splice(index, 1)
}

function addDist() {
  if (!props.modelValue.nonAcademicDistinctions) props.modelValue.nonAcademicDistinctions = []
  props.modelValue.nonAcademicDistinctions.push({ ...newDist.value, id: Date.now() })
  newDist.value = { distinction: '' }
  showAddDistDialog.value = false
}
function removeDist(index) {
  props.modelValue.nonAcademicDistinctions.splice(index, 1)
}

function addMember() {
  if (!props.modelValue.memberships) props.modelValue.memberships = []
  props.modelValue.memberships.push({ ...newMember.value, id: Date.now() })
  newMember.value = { organization: '' }
  showAddMemberDialog.value = false
}
function removeMember(index) {
  props.modelValue.memberships.splice(index, 1)
}
</script>
