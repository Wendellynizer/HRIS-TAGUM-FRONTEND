<template>
  <div class="family-background-tab">
    <!-- Spouse Information -->
    <div class="section-block q-mb-lg">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="favorite" size="18px" color="primary" />
        <div class="section-title">Spouse Information</div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">SPOUSE'S SURNAME</span>
            <p class="field-value">{{ familyInfo.spouse_surname || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">SPOUSE'S FIRST NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.spouse_firstname || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">SPOUSE'S MIDDLE NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.spouse_middlename || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-md-3">
          <div class="data-field">
            <span class="field-label">OCCUPATION</span>
            <p class="field-value">{{ familyInfo.spouse_occupation || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="data-field">
            <span class="field-label">EMPLOYER / BUSINESS NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.spouse_employer || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="data-field">
            <span class="field-label">BUSINESS ADDRESS</span>
            <p class="field-value">
              {{ familyInfo.personal_addt?.spouse_employer_address || '-' }}
            </p>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="data-field">
            <span class="field-label">TELEPHONE NUMBER</span>
            <p class="field-value font-mono">
              {{ familyInfo.personal_addt?.spouse_telephone_no || '-' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Parents Information -->
    <div class="section-block q-mb-lg">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="diversity_1" size="18px" color="primary" />
        <div class="section-title">Parents Information</div>
      </div>

      <!-- Father -->
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">FATHER'S SURNAME</span>
            <p class="field-value">{{ familyInfo.father_name || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">FATHER'S FIRST NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.father_firstname || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">FATHER'S MIDDLE NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.father_middlename || '-' }}</p>
          </div>
        </div>
      </div>

      <!-- Mother -->
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">MOTHER'S MAIDEN SURNAME</span>
            <p class="field-value">{{ familyInfo.maidenname || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">MOTHER'S FIRST NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.mother_firstname || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">MOTHER'S MAIDEN MIDDLE NAME</span>
            <p class="field-value">{{ familyInfo.personal_addt?.mother_middlename || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Children Information -->
    <div class="section-block">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="child_care" size="18px" color="primary" />
          <div class="section-title">Children</div>
        </div>
        <span class="text-caption text-grey-7">
          Total: <strong class="text-dark">{{ familyInfo.children?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="familyInfo.children || []"
        :columns="childColumns"
        row-key="child_name"
        hide-pagination
        no-data-label="No children recorded"
        class="children-view-table"
      >
        <template #body-cell-child_name="props">
          <q-td :props="props" class="text-weight-medium text-dark">
            {{ props.row.child_name || '-' }}
          </q-td>
        </template>

        <template #body-cell-birthdate="props">
          <q-td :props="props" class="text-weight-medium text-grey-9">
            {{ props.row.birthdate || '-' }}
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
</template>

<script setup>
defineProps({
  familyInfo: {
    type: Object,
    required: true,
  },
})

const childColumns = [
  { name: 'child_name', label: 'NAME OF CHILD', align: 'left', field: 'child_name' },
  { name: 'birthdate', label: 'DATE OF BIRTH', align: 'left', field: 'birthdate' },
]
</script>

<style scoped>
/* Section Headings */
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

.divider-soft {
  background-color: #e5e7eb;
}

/* Plain Text Data Fields (No Box / No Background) */
.data-field {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  min-height: auto;
  display: flex;
  flex-direction: column;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 3px;
}

.field-value {
  font-size: 14.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

/* Children Table */
.children-view-table {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.children-view-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 8px 16px;
}

:deep(.children-view-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}
</style>
