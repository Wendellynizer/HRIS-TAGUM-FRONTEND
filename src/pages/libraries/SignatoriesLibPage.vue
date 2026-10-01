<template>
  <div class="q-pa-md sig-page">
    <!-- Page header -->
    <div class="page-header q-mb-lg">
      <div class="page-title">Signatories</div>
      <div class="page-subtitle">
        Manage the names, positions, and signatures used on official documents
      </div>
    </div>

    <q-banner v-if="loadError" class="bg-red-1 text-negative q-mb-md" rounded>
      {{ loadError }}
    </q-banner>

    <q-card flat bordered class="sig-card">
      <div class="row no-wrap sig-layout" :class="{ 'sig-layout--stacked': isStacked }">
        <!-- Left rail -->
        <div class="sig-rail">
          <div class="rail-heading">Signatory Roles</div>
          <q-tabs
            v-model="activeTab"
            :vertical="!isStacked"
            :inline-label="isStacked"
            :outside-arrows="isStacked"
            :mobile-arrows="isStacked"
            align="left"
            active-color="primary"
            indicator-color="transparent"
            class="sig-tabs"
          >
            <q-tab
              v-for="tab in tabs"
              :key="tab.name"
              :name="tab.name"
              :icon="tab.icon"
              :label="tab.label"
              no-caps
              class="sig-tab"
            />
          </q-tabs>
        </div>

        <q-separator :vertical="!isStacked" />

        <!-- Right content -->
        <div class="sig-content col">
          <q-inner-loading :showing="loading" color="primary" />

          <q-tab-panels
            v-model="activeTab"
            animated
            transition-prev="fade"
            transition-next="fade"
            class="sig-panels"
          >
            <!-- Single-person roles (Mayor, Vice Mayor, Budget Officer, Accountant) -->
            <q-tab-panel
              v-for="tab in personTabs"
              :key="tab.name"
              :name="tab.name"
              class="sig-panel"
            >
              <div class="panel-head">
                <div class="panel-icon"><q-icon :name="tab.icon" size="22px" /></div>
                <div>
                  <div class="panel-title">{{ tab.label }}</div>
                  <div class="panel-caption">{{ tab.caption }}</div>
                </div>
              </div>

              <div class="row q-col-gutter-lg">
                <div class="col-12" :class="tab.signature ? 'col-md-7' : 'col-md-8'">
                  <div class="section-label">Details</div>
                  <q-input
                    v-model="models[tab.name].fullname"
                    outlined
                    dense
                    label="Full Name"
                    class="q-mb-md"
                  />
                  <q-input v-model="models[tab.name].position" outlined dense label="Position" />
                </div>

                <div v-if="tab.signature" class="col-12 col-md-5">
                  <div class="section-label">Signature</div>
                  <div class="signature-box q-mb-sm">
                    <img
                      v-if="models[tab.name].signature"
                      :src="signatureDataUrl(models[tab.name].signature)"
                      alt="Signature"
                    />
                    <div v-else class="signature-empty">
                      <q-icon name="draw" size="28px" color="grey-5" />
                      <div>No signature uploaded</div>
                    </div>
                  </div>
                  <q-file
                    outlined
                    dense
                    accept="image/*"
                    label="Upload signature"
                    :model-value="null"
                    @update:model-value="(file) => onSignatureSelected(tab.name, file)"
                  >
                    <template #prepend>
                      <q-icon name="upload" size="18px" />
                    </template>
                  </q-file>
                  <div class="text-caption text-grey-6 q-mt-xs">
                    PNG with a transparent background works best.
                  </div>
                </div>
              </div>

              <q-separator class="q-mt-lg q-mb-md" />
              <div class="row justify-end">
                <q-btn
                  unelevated
                  color="primary"
                  icon="save"
                  :label="`Save ${tab.label}`"
                  class="save-btn"
                  :loading="models[tab.name].saving"
                  :disable="!models[tab.name].fullname.trim() || !models[tab.name].position.trim()"
                  @click="saveTab(tab.name)"
                />
              </div>
            </q-tab-panel>

            <!-- Appointment -->
            <q-tab-panel name="appointment" class="sig-panel">
              <div class="panel-head">
                <div class="panel-icon"><q-icon name="assignment_ind" size="22px" /></div>
                <div>
                  <div class="panel-title">Appointment</div>
                  <div class="panel-caption">
                    Up to four signatories printed on appointment documents
                  </div>
                </div>
              </div>

              <div v-for="n in 4" :key="n" class="appointment-row">
                <div class="section-label">Signatory {{ n }}</div>
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-md-6">
                    <q-input
                      v-model="appointment[`signatory${n}`]"
                      outlined
                      dense
                      label="Full Name"
                    />
                  </div>
                  <div class="col-12 col-md-6">
                    <q-input
                      v-model="appointment[`position${n}`]"
                      outlined
                      dense
                      label="Position"
                    />
                  </div>
                </div>
              </div>

              <q-separator class="q-mt-lg q-mb-md" />
              <div class="row justify-end">
                <q-btn
                  unelevated
                  color="primary"
                  icon="save"
                  label="Save Appointment Signatories"
                  class="save-btn"
                  :loading="appointment.saving"
                  @click="saveTab('appointment')"
                />
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </div>
      </div>
    </q-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import libraryService from '@/services/libraryService'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref('mayor')
const loadError = ref('')
const loading = ref(false)

// Rail becomes horizontal tabs on small screens
const isStacked = computed(() => $q.screen.lt.md)

const tabs = [
  {
    name: 'mayor',
    label: 'Mayor',
    icon: 'account_balance',
    caption: 'Name, position, and signature of the Local Chief Executive',
    signature: true,
  },
  {
    name: 'viceMayor',
    label: 'Vice Mayor',
    icon: 'gavel',
    caption: 'Name, position, and signature of the Presiding Officer',
    signature: true,
  },
  {
    name: 'budget',
    label: 'Budget Officer',
    icon: 'request_quote',
    caption: 'Name and position of the Local Budget Officer',
    signature: false,
  },
  {
    name: 'accountant',
    label: 'Accountant',
    icon: 'calculate',
    caption: 'Name and position of the Local Accountant',
    signature: false,
  },
  { name: 'appointment', label: 'Appointment', icon: 'assignment_ind' },
]

const personTabs = tabs.filter((t) => t.name !== 'appointment')

const mayor = reactive({ fullname: '', position: '', signature: null, saving: false })
const viceMayor = reactive({ fullname: '', position: '', signature: null, saving: false })
const budget = reactive({ fullname: '', position: '', saving: false })
const accountant = reactive({ fullname: '', position: '', saving: false })
const appointment = reactive({
  signatory1: '',
  position1: '',
  signatory2: '',
  position2: '',
  signatory3: '',
  position3: '',
  signatory4: '',
  position4: '',
  saving: false,
})

const models = { mayor, viceMayor, budget, accountant, appointment }

const signatureDataUrl = (base64) => (base64 ? `data:image/png;base64,${base64}` : null)

function onSignatureSelected(tabKey, file) {
  if (!file) return
  const target = models[tabKey]
  const reader = new FileReader()
  reader.onload = (event) => {
    const result = event.target.result || ''
    target.signature = result.split(',')[1] || result
  }
  reader.readAsDataURL(file)
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function loadAll() {
  loadError.value = ''
  loading.value = true
  try {
    const [mayorRes, viceMayorRes, budgetRes, accountantRes, appointmentRes] = await Promise.all([
      libraryService.getMayor(),
      libraryService.getViceMayor(),
      libraryService.getBudget(),
      libraryService.getAccountant(),
      libraryService.getAppointment(),
    ])

    Object.assign(mayor, {
      fullname: mayorRes.data.fullname ?? '',
      position: mayorRes.data.position ?? '',
      signature: mayorRes.data.signature || null,
    })
    Object.assign(viceMayor, {
      fullname: viceMayorRes.data.fullname ?? '',
      position: viceMayorRes.data.position ?? '',
      signature: viceMayorRes.data.signature || null,
    })
    Object.assign(budget, {
      fullname: budgetRes.data.fullname ?? '',
      position: budgetRes.data.position ?? '',
    })
    Object.assign(accountant, {
      fullname: accountantRes.data.fullname ?? '',
      position: accountantRes.data.position ?? '',
    })
    Object.assign(appointment, {
      signatory1: appointmentRes.data.signatory1 ?? '',
      position1: appointmentRes.data.position1 ?? '',
      signatory2: appointmentRes.data.signatory2 ?? '',
      position2: appointmentRes.data.position2 ?? '',
      signatory3: appointmentRes.data.signatory3 ?? '',
      position3: appointmentRes.data.position3 ?? '',
      signatory4: appointmentRes.data.signatory4 ?? '',
      position4: appointmentRes.data.position4 ?? '',
    })
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load signatories.'
  } finally {
    loading.value = false
  }
}

const saveHandlers = {
  mayor: (data) =>
    libraryService.saveMayor({
      fullname: data.fullname.trim(),
      position: data.position.trim(),
      ...(data.signature ? { signature: data.signature } : {}),
    }),
  viceMayor: (data) =>
    libraryService.saveViceMayor({
      fullname: data.fullname.trim(),
      position: data.position.trim(),
      ...(data.signature ? { signature: data.signature } : {}),
    }),
  budget: (data) =>
    libraryService.saveBudget({ fullname: data.fullname.trim(), position: data.position.trim() }),
  accountant: (data) =>
    libraryService.saveAccountant({
      fullname: data.fullname.trim(),
      position: data.position.trim(),
    }),
  appointment: (data) =>
    libraryService.saveAppointment({
      signatory1: (data.signatory1 || '').trim(),
      position1: (data.position1 || '').trim(),
      signatory2: (data.signatory2 || '').trim(),
      position2: (data.position2 || '').trim(),
      signatory3: (data.signatory3 || '').trim(),
      position3: (data.position3 || '').trim(),
      signatory4: (data.signatory4 || '').trim(),
      position4: (data.position4 || '').trim(),
    }),
}

async function saveTab(tabKey) {
  const data = models[tabKey]
  data.saving = true
  try {
    await saveHandlers[tabKey](data)
    notify('positive', 'Signatory saved.', 'check_circle')
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to save signatory.', 'error')
  } finally {
    data.saving = false
  }
}

onMounted(() => {
  loadAll()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
</script>

<style scoped>
.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.page-subtitle {
  margin-top: 4px;
  font-size: 13px;
  color: #64748b;
}

/* ---------- Card & layout ---------- */
.sig-card {
  border-radius: 14px;
  border-color: #e2e8f0;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 8px 24px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

.sig-layout {
  min-height: 340px;
  max-height: auto;
}

.sig-layout--stacked {
  flex-direction: column;
  min-height: 0;
}

/* ---------- Left rail ---------- */
.sig-rail {
  width: 240px;
  flex-shrink: 0;
  background: #f8fafc;
  padding: 20px 12px;
}

.sig-layout--stacked .sig-rail {
  width: 100%;
  padding: 12px 8px 4px;
}

.rail-heading {
  padding: 0 12px 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #94a3b8;
}

.sig-layout--stacked .rail-heading {
  display: none;
}

.sig-tabs :deep(.q-tab) {
  justify-content: flex-start;
  min-height: 46px;
  margin-bottom: 4px;
  padding: 0 14px;
  border-radius: 10px;
  color: #475569;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.sig-tabs :deep(.q-tab__content) {
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.sig-tabs :deep(.q-tab__icon) {
  font-size: 20px;
}

.sig-tabs :deep(.q-tab__label) {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.sig-tabs :deep(.q-tab:hover) {
  background: #eef2f7;
}

.sig-tabs :deep(.q-tab--active) {
  background: #ffffff;
  color: var(--q-primary, #1976d2);
}

.sig-layout--stacked .sig-tabs :deep(.q-tab--active) {
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.08),
    inset 0 -3px 0 var(--q-primary, #1976d2);
}

/* ---------- Right content ---------- */
.sig-content {
  position: relative;
  min-width: 0;
  background: #ffffff;
}

.sig-panels {
  background: transparent;
}

.sig-panel {
  padding: 32px 36px;
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eef2f7;
}

.panel-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #eaeff6;
  color: var(--q-primary, #1976d2);
}

.panel-title {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.panel-caption {
  margin-top: 2px;
  font-size: 13px;
  color: #64748b;
}

.section-label {
  margin-bottom: 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: #94a3b8;
}

.appointment-row {
  margin-bottom: 22px;
}

/* ---------- Signature ---------- */
.signature-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 110px;
  padding: 12px;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
}

.signature-box img {
  max-width: 100%;
  max-height: 80px;
}

.signature-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #94a3b8;
}

/* ---------- Inputs & buttons ---------- */
.sig-panel :deep(.q-field--outlined .q-field__control) {
  border-radius: 8px;
}

.save-btn {
  border-radius: 8px;
  font-weight: 600;
  padding: 6px 18px;
  letter-spacing: 0.2px;
}

@media (max-width: 599px) {
  .sig-panel {
    padding: 20px 16px;
  }

  .page-title {
    font-size: 24px;
  }
}
</style>
