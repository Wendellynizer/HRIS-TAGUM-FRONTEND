<template>
  <div class="step-family-bg q-gutter-y-md">
    <div class="text-subtitle1 text-weight-bold text-uppercase section-title">
      Family Background
    </div>

    <!-- Spouse -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.spouseSurname"
          label="SPOUSE'S SURNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.spouseMiddlename"
          label="SPOUSE'S MIDDLENAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12">
        <q-input
          v-model="modelValue.spouseFirstname"
          label="SPOUSE'S FIRSTNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Spouse Details -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-3">
        <q-input
          v-model="modelValue.occupation"
          label="OCCUPATION"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-3">
        <q-input
          v-model="modelValue.employerBusinessName"
          label="EMPLOYER / BUSINESS NAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-3">
        <q-input
          v-model="modelValue.businessAddress"
          label="BUSINESS ADDRESS"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-3">
        <q-input
          v-model="modelValue.telephoneNumber"
          label="Telephone Number"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Father -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.fatherSurname"
          label="FATHER'S SURNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.fatherMiddlename"
          label="FATHER'S MIDDLENAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12">
        <q-input
          v-model="modelValue.fatherFirstname"
          label="FATHER'S FIRSTNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Mother -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.motherMaidenSurname"
          label="MOTHER'S MAIDEN SURNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.motherFirstname"
          label="MOTHER'S FIRSTNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.motherMaidenMiddlename"
          label="MOTHER'S MAIDEN MIDDLENAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Children Table -->
    <q-card class="card q-mt-md" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold">CHILDREN NAMES</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddChildDialog = true"
        />
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :rows="modelValue.children || []"
        :columns="childColumns"
        row-key="name"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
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
              @click="removeChild(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Dialog for Adding Child -->
    <q-dialog v-model="showAddChildDialog">
      <q-card style="min-width: 350px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Child</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>

        <q-card-section class="q-gutter-y-sm">
          <q-input v-model="newChild.name" label="Name of Child" outlined dense />
          <q-input v-model="newChild.dob" label="Date of Birth (YYYY-MM-DD)" outlined dense />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addChild" />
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

const showAddChildDialog = ref(false)
const newChild = ref({ name: '', dob: '' })

const childColumns = [
  { name: 'name', label: 'NAME OF CHILDREN', align: 'left', field: 'name' },
  { name: 'dob', label: 'DATE OF BIRTH', align: 'left', field: 'dob' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

function addChild() {
  if (!newChild.value.name) return
  if (!props.modelValue.children) {
    props.modelValue.children = []
  }
  props.modelValue.children.push({ ...newChild.value })
  newChild.value = { name: '', dob: '' }
  showAddChildDialog.value = false
}

function removeChild(index) {
  props.modelValue.children.splice(index, 1)
}
</script>

<style scoped>
.section-title {
  color: #2c3e50;
  letter-spacing: 0.5px;
}
.pds-field :deep(.q-field__control) {
  background: #f8fafc;
}
</style>
