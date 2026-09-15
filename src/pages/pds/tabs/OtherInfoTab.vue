<template>
  <div class="other-info-tab">
    <!-- Statutory Declarations / Questions 34 to 40 -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center q-gutter-xs q-mb-md">
        <q-icon name="quiz" size="18px" color="primary" />
        <div class="section-title">
          Statutory Declarations & Background Information (Items 34–40)
        </div>
      </div>

      <div class="questions-list q-gutter-y-md">
        <!-- Q34 -->
        <div class="q-item-view">
          <div class="q-title">
            34. Are you related by consanguinity or affinity to the appointing or recommending
            authority, or to the chief of bureau/office, or immediate supervisor:
          </div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <span class="field-label">a. Within the third degree?</span>
              <p class="field-value">
                <span
                  :class="otherInfo.q1 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q1 || '-' }}
                </span>
              </p>
            </div>
            <div class="col-12 col-md-6">
              <span class="field-label"
                >b. Within the fourth degree (for LGU Career Employees)?</span
              >
              <p class="field-value">
                <span
                  :class="otherInfo.q11 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q11 || '-' }}
                </span>
                <span v-if="otherInfo.q11 === 'YES' && otherInfo.r1" class="text-grey-7 q-ml-sm">
                  — {{ otherInfo.r1 }}
                </span>
              </p>
            </div>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q35 -->
        <div class="q-item-view">
          <div class="q-title">35. Administrative & Criminal Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <span class="field-label"
                >a. Have you ever been found guilty of any administrative offense?</span
              >
              <p class="field-value">
                <span
                  :class="otherInfo.q2 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q2 || '-' }}
                </span>
                <span v-if="otherInfo.q2 === 'YES' && otherInfo.r2" class="text-grey-7 q-ml-sm">
                  — {{ otherInfo.r2 }}
                </span>
              </p>
            </div>
            <div class="col-12 col-md-6">
              <span class="field-label">b. Have you been criminally charged before any court?</span>
              <p class="field-value">
                <span
                  :class="otherInfo.q22 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q22 || '-' }}
                </span>
                <span v-if="otherInfo.q22 === 'YES'" class="text-grey-7 q-ml-sm">
                  (Date: {{ otherInfo.personal_addt?.date_filed || '-' }}, Status:
                  {{ otherInfo.r11 || '-' }})
                </span>
              </p>
            </div>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q36 -->
        <div class="q-item-view">
          <div class="q-title">
            36. Have you ever been convicted of any crime or violation of any law, decree, ordinance
            or regulation?
          </div>
          <div class="q-mt-xs q-pl-md">
            <p class="field-value">
              <span
                :class="otherInfo.q3 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
              >
                {{ otherInfo.q3 || '-' }}
              </span>
              <span v-if="otherInfo.q3 === 'YES' && otherInfo.r3" class="text-grey-7 q-ml-sm">
                — Details: {{ otherInfo.r3 }}
              </span>
            </p>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q37 -->
        <div class="q-item-view">
          <div class="q-title">
            37. Have you ever been separated from the service (resignation, dismissal, dropped,
            phased out, etc.)?
          </div>
          <div class="q-mt-xs q-pl-md">
            <p class="field-value">
              <span
                :class="otherInfo.q4 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
              >
                {{ otherInfo.q4 || '-' }}
              </span>
              <span v-if="otherInfo.q4 === 'YES' && otherInfo.r4" class="text-grey-7 q-ml-sm">
                — Details: {{ otherInfo.r4 }}
              </span>
            </p>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q38 -->
        <div class="q-item-view">
          <div class="q-title">38. Election & Campaign Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <span class="field-label"
                >a. Candidate in any national or local election in the last year?</span
              >
              <p class="field-value">
                <span
                  :class="otherInfo.q5 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q5 || '-' }}
                </span>
                <span v-if="otherInfo.q5 === 'YES' && otherInfo.r5" class="text-grey-7 q-ml-sm">
                  — {{ otherInfo.r5 }}
                </span>
              </p>
            </div>
            <div class="col-12 col-md-6">
              <span class="field-label"
                >b. Resigned to campaign for candidate within 3 months of election?</span
              >
              <p class="field-value">
                <span
                  :class="otherInfo.q6 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
                >
                  {{ otherInfo.q6 || '-' }}
                </span>
                <span v-if="otherInfo.q6 === 'YES' && otherInfo.r6" class="text-grey-7 q-ml-sm">
                  — {{ otherInfo.r6 }}
                </span>
              </p>
            </div>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q39 -->
        <div class="q-item-view">
          <div class="q-title">
            39. Have you acquired the status of an immigrant or permanent resident of another
            country?
          </div>
          <div class="q-mt-xs q-pl-md">
            <p class="field-value">
              <span
                :class="otherInfo.q7 === 'YES' ? 'text-negative text-weight-bold' : 'text-dark'"
              >
                {{ otherInfo.q7 || '-' }}
              </span>
              <span v-if="otherInfo.q7 === 'YES' && otherInfo.r7" class="text-grey-7 q-ml-sm">
                — Country: {{ otherInfo.r7 }}
              </span>
            </p>
          </div>
        </div>

        <q-separator class="divider-soft" />

        <!-- Q40 -->
        <div class="q-item-view">
          <div class="q-title">
            40. Statutory Welfare & Protections (RA 8371 / RA 7277 / RA 8972):
          </div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-4">
              <span class="field-label">a. Indigenous Group Member?</span>
              <p class="field-value">
                {{ otherInfo.personal_addt?.ip || '-' }}
                <span v-if="otherInfo.personal_addt?.ip === 'YES'" class="text-grey-7 q-ml-sm">
                  ({{ otherInfo.personal_addt?.ipr || 'Unspecified' }})
                </span>
              </p>
            </div>
            <div class="col-12 col-md-4">
              <span class="field-label">b. Person with Disability (PWD)?</span>
              <p class="field-value">
                {{ otherInfo.personal_addt?.pwd || '-' }}
              </p>
            </div>
            <div class="col-12 col-md-4">
              <span class="field-label">c. Solo Parent?</span>
              <p class="field-value">
                {{ otherInfo.personal_addt?.solo_p || '-' }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  otherInfo: {
    type: Object,
    required: true,
  },
})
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

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

.q-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
  display: block;
  margin-bottom: 2px;
}

.field-value {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
}

/* Tables */
.clean-view-table {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.clean-view-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 10px 16px;
}

:deep(.clean-view-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}
</style>
