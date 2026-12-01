<template>
  <q-dialog v-model="dialogOpen" @show="loadDocuments">
    <q-card class="documents-dialog no-shadow">
      <q-card-section class="dialog-header row items-center no-wrap">
        <div class="header-mark">
          <q-icon name="folder_open" size="22px" />
        </div>
        <div class="q-ml-md">
          <div class="dialog-title">Employee documents</div>
          <div class="dialog-subtitle">{{ employeeName || 'Employee' }}</div>
        </div>
        <q-space />
        <q-btn
          v-close-popup
          flat
          round
          dense
          icon="close"
          class="close-button"
          aria-label="Close documents"
        />
      </q-card-section>

      <q-separator />

      <q-card-section class="upload-section">
        <div class="upload-label">Add documents</div>
        <div class="row items-stretch q-col-gutter-sm no-wrap">
          <q-file
            v-model="selectedFiles"
            class="col document-picker"
            borderless
            multiple
            use-chips
            dense
            clearable
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            label="Select documents"
            :max-files="10"
            :disable="uploading"
          >
            <template #prepend>
              <q-icon name="attach_file" size="20px" />
            </template>
          </q-file>
          <q-btn
            class="upload-button"
            unelevated
            icon="upload"
            label="Upload"
            no-caps
            :disable="!selectedFiles?.length"
            :loading="uploading"
            @click="uploadDocuments"
          />
        </div>
        <div class="upload-hint">PDF, JPG, PNG, DOC, or DOCX · up to 10 MB each</div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-pa-none">
        <q-inner-loading :showing="loading">
          <q-spinner color="primary" size="32px" />
        </q-inner-loading>

        <q-list v-if="documents.length" separator>
          <q-item v-for="document in documents" :key="document.id" class="document-row">
            <q-item-section avatar>
              <q-icon :name="documentIcon(document.mime_type)" color="primary" size="26px" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ document.document_name }}</q-item-label>
              <q-item-label caption>
                {{ document.original_name }} · {{ formatSize(document.size) }}
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row items-center q-gutter-xs">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  :href="document.url"
                  target="_blank"
                  :aria-label="`View ${document.document_name}`"
                >
                  <q-tooltip>View document</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete"
                  :loading="deletingId === document.id"
                  :aria-label="`Delete ${document.document_name}`"
                  @click="deleteDocument(document)"
                >
                  <q-tooltip>Delete document</q-tooltip>
                </q-btn>
              </div>
            </q-item-section>
          </q-item>
        </q-list>

        <div v-else-if="!loading" class="empty-state text-center">
          <div class="empty-icon"><q-icon name="folder_off" size="30px" /></div>
          <div class="empty-title">No documents yet</div>
          <div class="empty-copy">Upload employee records to keep them in one place.</div>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import employeeProfileService from '@/services/employeeProfileService'

const props = defineProps({
  modelValue: Boolean,
  profileId: {
    type: [String, Number],
    default: null,
  },
  employeeName: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()
const selectedFiles = ref(null)
const documents = ref([])
const loading = ref(false)
const uploading = ref(false)
const deletingId = ref(null)

const dialogOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

async function loadDocuments() {
  if (!props.profileId) return

  loading.value = true
  try {
    const response = await employeeProfileService.listDocuments(props.profileId)
    documents.value = response.data?.data || []
  } catch (error) {
    documents.value = []
    notifyError(error, 'Failed to load employee documents')
  } finally {
    loading.value = false
  }
}

async function uploadDocuments() {
  if (!props.profileId || !selectedFiles.value?.length) return

  uploading.value = true
  try {
    const payload = new FormData()
    selectedFiles.value.forEach((file) => {
      payload.append('documents[]', file)
      payload.append('document_names[]', file.name)
    })

    const response = await employeeProfileService.uploadDocuments(props.profileId, payload)
    documents.value = [...(response.data?.data || []), ...documents.value]
    selectedFiles.value = null
    $q.notify({
      type: 'positive',
      message: 'Employee documents uploaded successfully',
      position: 'top',
    })
  } catch (error) {
    notifyError(error, 'Failed to upload employee documents')
  } finally {
    uploading.value = false
  }
}

function deleteDocument(document) {
  $q.dialog({
    title: 'Delete document?',
    message: `Remove “${document.document_name}” permanently?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    deletingId.value = document.id
    try {
      await employeeProfileService.deleteDocument(props.profileId, document.id)
      documents.value = documents.value.filter((item) => item.id !== document.id)
      $q.notify({ type: 'positive', message: 'Employee document deleted', position: 'top' })
    } catch (error) {
      notifyError(error, 'Failed to delete employee document')
    } finally {
      deletingId.value = null
    }
  })
}

function documentIcon(mimeType = '') {
  if (mimeType === 'application/pdf') return 'picture_as_pdf'
  if (mimeType.startsWith('image/')) return 'image'
  return 'description'
}

function formatSize(bytes = 0) {
  if (!bytes) return '0 KB'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`
}

function notifyError(error, fallback) {
  $q.notify({
    type: 'negative',
    message: error?.response?.data?.message || fallback,
    position: 'top',
  })
}
</script>

<style scoped>
.documents-dialog {
  width: min(640px, calc(100vw - 32px));
  max-height: min(760px, calc(100vh - 32px));
  border: 1px solid #e4e9e5;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
}

.dialog-header {
  min-height: 68px;
  padding: 14px 22px;
}

.header-mark,
.empty-icon {
  display: grid;
  place-items: center;
  color: #1c7c54;
  background: #eaf6ef;
  border-radius: 10px;
}

.header-mark {
  width: 40px;
  height: 40px;
}

.dialog-title {
  color: #1e2933;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.dialog-subtitle,
.upload-hint {
  color: #7a8580;
  font-size: 12px;
  margin-top: 3px;
}

.close-button {
  color: #59645f;
}

.upload-section {
  padding: 14px 22px 13px;
}

.upload-label {
  margin-bottom: 9px;
  color: #33413b;
  font-size: 12px;
  font-weight: 600;
}

.document-picker {
  min-height: 48px;
  border: 1px dashed #b9c8bf;
  border-radius: 8px;
  background: #fbfdfb;
  margin-right: 4px;
}

.document-picker :deep(.q-field__control),
.document-picker :deep(.q-field__control-container) {
  min-height: 46px;
  height: 46px;
}

.document-picker :deep(.q-field__native),
.document-picker :deep(.q-field__label) {
  color: #53615a;
  font-size: 13px;
}

.upload-button {
  align-self: stretch;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 8px;
  color: #fff;
  background: #1c7c54;
  font-weight: 600;
}

.upload-hint {
  margin-top: 8px;
}

.document-row {
  min-height: 68px;
  padding: 10px 22px;
}

.empty-state {
  padding: 30px 24px 32px;
}

.empty-icon {
  width: 44px;
  height: 44px;
  margin: 0 auto 10px;
  color: #8a9990;
  background: #f1f5f2;
  border-radius: 50%;
}

.empty-title {
  color: #36433d;
  font-size: 14px;
  font-weight: 600;
}

.empty-copy {
  max-width: 270px;
  margin: 5px auto 0;
  color: #7a8580;
  font-size: 12px;
  line-height: 1.5;
}
</style>
