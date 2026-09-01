<template>
  <div v-if="modelValue && modelValue.personal_addt" class="step-family-bg q-gutter-y-md">
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Family Background</div>
      </q-card-section>
      <q-separator />

      <q-card-section class="q-gutter-y-md q-pt-md">
        <!-- Spouse -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.spouse_surname"
              label="SPOUSE'S SURNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.spouse_firstname"
              label="SPOUSE'S FIRSTNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.spouse_middlename"
              label="SPOUSE'S MIDDLENAME"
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
              v-model="modelValue.spouse_occupation"
              label="OCCUPATION"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_employer"
              label="EMPLOYER / BUSINESS NAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_employer_address"
              label="BUSINESS ADDRESS"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_telephone_no"
              label="Telephone Number"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
        </div>

        <q-separator class="q-my-sm" />

        <!-- Father -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.father_name"
              label="FATHER'S SURNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.father_firstname"
              label="FATHER'S FIRSTNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.father_middlename"
              label="FATHER'S MIDDLENAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
        </div>

        <q-separator class="q-my-sm" />

        <!-- Mother -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.maidenname"
              label="MOTHER'S MAIDEN SURNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.mother_firstname"
              label="MOTHER'S FIRSTNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.mother_middlename"
              label="MOTHER'S MAIDEN MIDDLENAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Children Table -->
    <q-card class="card q-mt-md" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">CHILDREN NAMES</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="childDialog.open"
        />
      </q-card-section>

      <q-separator />

      <q-table
        flat
        dense
        :rows="modelValue.children || []"
        :columns="CHILD_COLUMNS"
        row-key="child_name"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>

        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="childDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="childDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Dialog for Adding / Editing Child -->
    <q-dialog persistent v-model="childDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="childDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">{{ childDialog.isEditing ? 'Edit Child' : 'Add Child' }}</div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="childDialog.form.child_name"
                label="Name of Child"
                outlined
                dense
                class="upper-field"
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div class="col-12">
              <q-input
                v-model="childDialog.form.birthdate"
                type="date"
                label="Date of Birth"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                class="upper-field"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="childDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { useFormTableDialog } from '@/composables/useFormTableDialog'
import { CHILD_COLUMNS } from '@/constants/columns'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'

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

const childDialog = useFormTableDialog(
  () => ({ child_name: '', birthdate: '' }),
  () => (props.modelValue.children ||= []),
  (payload) => ({
    ...payload,
    child_name: (payload.child_name || '').trim().toUpperCase(),
  }),
)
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
