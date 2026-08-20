<template>
  <div class="step-personal-info q-gutter-y-md">
    <div class="text-subtitle1 text-weight-bold text-uppercase section-title">
      Personal Information
    </div>

    <!-- Names -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.lastname"
          label="LASTNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.middlename"
          label="MIDDLENAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12">
        <q-input
          v-model="modelValue.firstname"
          label="FIRSTNAME"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- DOB, POB -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.dob"
          label="Date of Birth"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        >
          <template #append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy v-if="!readonly" cover transition-show="scale" transition-hide="scale">
                <q-date v-model="modelValue.dob" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div class="col-12 col-md-6">
        <q-input
          v-model="modelValue.pob"
          label="PLACE OF BIRTH"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Sex & Civil Status -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-select
          v-model="modelValue.sex"
          :options="['MALE', 'FEMALE']"
          label="Sex"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6">
        <q-select
          v-model="modelValue.civilStatus"
          :options="['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED', 'OTHER']"
          label="Civil Status"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Gender Preference, Height, Weight -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <q-select
          v-model="modelValue.genderPreference"
          :options="['MAN', 'WOMAN', 'LGBTQ+', 'PREFER NOT TO SAY']"
          label="Gender Preference"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.height"
          label="Height (m)"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.weight"
          label="Weight (kg)"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Blood type, Telephone, Cellphone, Email -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-sm-6 col-md-2">
        <q-select
          v-model="modelValue.bloodType"
          :options="['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']"
          label="BLOOD TYPE"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-2">
        <q-input
          v-model="modelValue.telephoneNumber"
          label="Telephone Number"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-4">
        <q-input
          v-model="modelValue.cellphoneNumber"
          label="Cellphone Number"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-4">
        <q-input
          v-model="modelValue.emailAddress"
          label="Email Address"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Government IDs Row 1 -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.gsisIdNo"
          label="GSIS ID NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.pagibigIdNo"
          label="PAGIBIG ID NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.philhealthIdNo"
          label="PHILHEALTH ID NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Government IDs Row 2 -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.sssNo"
          label="SSS NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.tinNo"
          label="TIN NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.philsysNumber"
          label="PHILSYS NUMBER(PSN):"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-input
          v-model="modelValue.agencyEmployeeNo"
          label="AGENCY EMPLOYEE NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Citizenship -->
    <div class="row q-col-gutter-sm items-center">
      <div class="col-12 col-md-6">
        <q-select
          v-model="modelValue.citizenship"
          :options="['FILIPINO', 'DUAL CITIZENSHIP']"
          label="Citizenship"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6 row items-center q-gutter-md q-pl-sm">
        <q-radio
          v-model="modelValue.citizenshipType"
          val="by birth"
          label="by birth"
          :disable="readonly"
        />
        <q-radio
          v-model="modelValue.citizenshipType"
          val="by naturalization"
          label="by naturalization"
          :disable="readonly"
        />
      </div>
    </div>

    <!-- Religious Sector -->
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <div class="text-caption text-weight-medium q-mb-xs">Religious Sector:</div>
        <q-select
          v-model="modelValue.religiousSector"
          :options="[
            'ROMAN CATHOLIC',
            'ISLAM',
            'IGLESIA NI CRISTO',
            'OTHER RELIGIOUS AFFILIATIONS',
          ]"
          label="Religious Sector"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-6 flex items-end">
        <q-input
          v-model="modelValue.otherReligiousAffiliations"
          label="OTHER RELIGIOUS AFFILIATIONS"
          outlined
          dense
          :readonly="readonly"
          class="pds-field full-width"
        />
      </div>
    </div>

    <!-- Residential Address -->
    <q-separator class="q-my-sm" />
    <div class="text-subtitle2 text-weight-bold">Residential Address:</div>
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-select
          v-model="modelValue.residentialAddress.region"
          :options="['REGION XI', 'REGION XII', 'NCR']"
          label="Region"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.province"
          label="Province"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.cityMunicipality"
          label="City/Municipality"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.barangay"
          label="Barangay"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.subdivision"
          label="SUBDIVISION/VILLAGE"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.streetPurok"
          label="STREET/PUROK"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-8">
        <q-input
          v-model="modelValue.residentialAddress.houseBlockLotNo"
          label="HOUSE/BLOCK/LOT NO."
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.residentialAddress.zipCode"
          label="ZIP CODE"
          outlined
          dense
          :readonly="readonly"
          class="pds-field"
        />
      </div>
    </div>

    <!-- Permanent Address -->
    <q-separator class="q-my-sm" />
    <div class="row items-center justify-between">
      <div class="text-subtitle2 text-weight-bold">Permanent Address:</div>
      <q-checkbox
        v-model="modelValue.sameAsResidential"
        label="Same as Residential Address"
        :disable="readonly"
        dense
        @update:model-value="copyResidential"
      />
    </div>

    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-select
          v-model="modelValue.permanentAddress.region"
          :options="['REGION XI', 'REGION XII', 'NCR']"
          label="Region"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.province"
          label="Province"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.cityMunicipality"
          label="City/Municipality"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
    </div>

    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.barangay"
          label="Barangay"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.subdivision"
          label="SUBDIVISION/VILLAGE"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.streetPurok"
          label="STREET/PUROK"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
    </div>

    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-8">
        <q-input
          v-model="modelValue.permanentAddress.houseBlockLotNo"
          label="HOUSE/BLOCK/LOT NO."
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
      <div class="col-12 col-md-4">
        <q-input
          v-model="modelValue.permanentAddress.zipCode"
          label="ZIP CODE"
          outlined
          dense
          :readonly="readonly || modelValue.sameAsResidential"
          class="pds-field"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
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

function copyResidential(val) {
  if (val) {
    props.modelValue.permanentAddress = JSON.parse(
      JSON.stringify(props.modelValue.residentialAddress),
    )
  }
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
