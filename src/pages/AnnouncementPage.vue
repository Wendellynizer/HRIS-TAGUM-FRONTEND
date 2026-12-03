<template>
  <div class="q-pa-md announcement-page">
    <div class="page-heading">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Announcements</div>
        <div class="text-caption text-grey-7">
          Create dashboard announcements and attach a supporting file when needed.
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="New Announcement"
        class="primary-action"
        @click="openCreateDialog"
      />
    </div>

    <div class="announcement-layout">
      <q-card class="list-card">
        <q-card-section>
          <div class="row items-center justify-between q-col-gutter-md">
            <div class="col-12 col-sm-7 col-md-5">
              <q-input
                v-model="searchQuery"
                outlined
                dense
                clearable
                placeholder="Search announcements..."
                class="search-input"
              >
                <template #prepend>
                  <q-icon name="search" color="grey-6" />
                </template>
              </q-input>
            </div>

            <q-btn
              flat
              round
              color="primary"
              icon="refresh"
              :loading="loading"
              @click="fetchAnnouncements"
            >
              <q-tooltip>Refresh</q-tooltip>
            </q-btn>
          </div>
        </q-card-section>

        <q-table
          flat
          :rows="announcements"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :filter="searchQuery"
          :rows-per-page-options="[5, 10, 20]"
          no-data-label="No announcements available"
          class="announcement-table"
        >
          <template #body-cell-announcement="props">
            <q-td :props="props">
              <div class="announcement-text">{{ props.row.announcement }}</div>
            </q-td>
          </template>

          <template #body-cell-date="props">
            <q-td :props="props">
              {{ formatAnnouncementDate(props.row.date) }}
            </q-td>
          </template>

          <template #body-cell-attachment="props">
            <q-td :props="props">
              <q-chip
                v-if="props.row.attachmentUrl"
                dense
                clickable
                icon="attach_file"
                color="blue-1"
                text-color="primary"
                @click="openAttachment(props.row.attachmentUrl)"
              >
                View file
              </q-chip>
              <span v-else class="text-grey-6">None</span>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" auto-width>
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                :disable="props.row.id == null || deletingId === props.row.id"
                @click="openEditDialog(props.row)"
              >
                <q-tooltip>Edit announcement</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                :loading="deletingId === props.row.id"
                :disable="
                  props.row.id == null || (deletingId !== null && deletingId !== props.row.id)
                "
                @click="confirmDelete(props.row)"
              >
                <q-tooltip>Delete announcement</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>
  </div>

  <q-dialog v-model="formDialogOpen" @hide="resetForm">
    <q-card class="form-card">
      <q-card-section class="row items-center q-gutter-sm">
        <q-avatar size="36px" class="form-icon">
          <q-icon name="campaign" size="20px" />
        </q-avatar>
        <div>
          <div class="text-subtitle1 text-weight-bold">
            {{ editingAnnouncement ? 'Edit Announcement' : 'Announcement Details' }}
          </div>
          <div class="text-caption text-grey-7">This will appear on the dashboard.</div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="q-gutter-md">
        <q-input
          v-model="form.announcement"
          outlined
          autogrow
          autofocus
          label="Announcement"
          placeholder="Write the announcement here..."
          :error="!!formErrors.announcement"
          :error-message="formErrors.announcement"
          class="announcement-input"
        />

        <q-input
          v-model="form.date"
          outlined
          readonly
          label="Announcement date"
          :error="!!formErrors.date"
          :error-message="formErrors.date"
        >
          <template #prepend>
            <q-icon name="event" />
          </template>
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="form.date" mask="YYYY-MM-DD" today-btn>
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-input>

        <q-file
          v-model="form.attachment"
          outlined
          clearable
          counter
          label="Supporting file"
          accept="image/*,.pdf,.doc,.docx"
          :error="!!formErrors.attachment"
          :error-message="formErrors.attachment"
        >
          <template #prepend>
            <q-icon name="attach_file" />
          </template>
        </q-file>

        <q-chip
          v-if="editingAnnouncement?.attachmentUrl"
          dense
          clickable
          icon="attach_file"
          color="blue-1"
          text-color="primary"
          @click="openAttachment(editingAnnouncement.attachmentUrl)"
        >
          Current file
        </q-chip>

        <div v-if="attachmentPreview" class="attachment-preview">
          <img
            v-if="attachmentPreview.isImage"
            :src="attachmentPreview.url"
            alt="Announcement attachment preview"
          />
          <div v-else class="file-preview">
            <q-icon name="description" size="32px" />
            <span>{{ form.attachment?.name }}</span>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="form-actions">
        <q-btn flat color="grey-7" label="Cancel" :disable="submitting" v-close-popup />
        <q-btn
          unelevated
          color="primary"
          icon="save"
          :label="editingAnnouncement ? 'Update' : 'Save'"
          :loading="submitting"
          :disable="!form.announcement.trim()"
          @click="submitAnnouncement"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="attachmentDialogOpen">
    <q-card class="attachment-dialog-card">
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold">Announcement attachment</div>
        <q-btn flat round dense icon="close" aria-label="Close attachment" v-close-popup />
      </q-card-section>
      <q-separator />

      <q-card-section class="attachment-dialog-content">
        <q-img
          v-if="attachmentPreviewType === 'image'"
          :src="selectedAttachmentUrl"
          fit="contain"
          class="attachment-dialog-image"
        />
        <iframe
          v-else-if="attachmentPreviewType === 'pdf'"
          :src="selectedAttachmentUrl"
          title="Announcement attachment PDF"
          class="attachment-dialog-pdf"
        />
        <div v-else class="attachment-unavailable">
          <q-icon name="description" size="48px" color="blue-grey-5" />
          <div class="text-body1 text-weight-medium q-mt-sm">
            This file type cannot be previewed here.
          </div>
          <q-btn
            tag="a"
            :href="selectedAttachmentUrl"
            :download="attachmentFileName"
            unelevated
            color="primary"
            icon="download"
            label="Download file"
            class="q-mt-md"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import announcementService from '@/services/announcementService'

const $q = useQuasar()

const formDialogOpen = ref(false)
const attachmentDialogOpen = ref(false)
const selectedAttachmentUrl = ref('')
const loading = ref(false)
const submitting = ref(false)
const announcements = ref([])
const searchQuery = ref('')
const form = reactive({
  announcement: '',
  date: getTodayDate(),
  attachment: null,
})
const formErrors = reactive({
  announcement: '',
  date: '',
  attachment: '',
})
const previewUrl = ref('')

const columns = [
  {
    name: 'announcement',
    label: 'Announcement Name',
    field: 'announcement',
    align: 'left',
    sortable: true,
  },
  {
    name: 'date',
    label: 'Date',
    field: 'date',
    align: 'left',
    sortable: true,
  },
  {
    name: 'attachment',
    label: 'Supporting File',
    field: 'attachmentUrl',
    align: 'left',
  },
  {
    name: 'actions',
    label: 'Actions',
    field: 'id',
    align: 'center',
  },
]

const editingAnnouncement = ref(null)
const deletingId = ref(null)
const attachmentPreview = computed(() => {
  if (!form.attachment || !previewUrl.value) return null
  return {
    url: previewUrl.value,
    isImage: form.attachment.type?.startsWith('image/'),
  }
})
const attachmentPreviewType = computed(() => {
  const path = selectedAttachmentUrl.value.split(/[?#]/, 1)[0].toLowerCase()
  if (/\.(png|jpe?g|gif|webp|bmp|svg)$/.test(path)) return 'image'
  if (/\.pdf$/.test(path)) return 'pdf'
  return 'other'
})
const attachmentFileName = computed(() => {
  const path = selectedAttachmentUrl.value.split(/[?#]/, 1)[0]
  return path.split('/').pop() || 'announcement-attachment'
})

function resetErrors() {
  formErrors.announcement = ''
  formErrors.date = ''
  formErrors.attachment = ''
}

function resetForm() {
  editingAnnouncement.value = null
  form.announcement = ''
  form.date = getTodayDate()
  form.attachment = null
  resetErrors()
}

function openCreateDialog() {
  resetForm()
  formDialogOpen.value = true
}

function openEditDialog(announcement) {
  resetForm()
  editingAnnouncement.value = announcement
  form.announcement = announcement.announcement
  form.date = announcement.date?.slice(0, 10) || getTodayDate()
  formDialogOpen.value = true
}

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatAnnouncementDate(date) {
  if (!date) return 'Date not set'
  const [year, month, day] = String(date).slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return 'Date not set'

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function normalizeAnnouncementDate(value) {
  if (!value) return null

  const text = String(value).trim()
  const isoDate = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/)
  const namedDate = text.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/)
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]
  if (!isoDate && !namedDate) return null

  const year = Number(isoDate ? isoDate[1] : namedDate[3])
  const month = isoDate ? Number(isoDate[2]) : months.indexOf(namedDate[1]) + 1
  const day = Number(isoDate ? isoDate[3] : namedDate[2])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function normalizeAnnouncement(item) {
  const attachment = item.img || item.attachment || item.document || ''
  const announcement = item.Announcement ?? item.announcement ?? ''
  const separatorIndex = announcement.indexOf(' - ')
  const savedDate =
    separatorIndex >= 0 ? normalizeAnnouncementDate(announcement.slice(0, separatorIndex)) : null

  return {
    id: item.ID ?? item.id,
    announcement: savedDate ? announcement.slice(separatorIndex + 3) : announcement,
    date: normalizeAnnouncementDate(item.announcement_date ?? item.date) ?? savedDate,
    attachment,
    attachmentUrl: buildAttachmentUrl(attachment),
  }
}

function buildAttachmentUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path

  const baseUrl = import.meta.env.APP_BASE_URL || ''
  const normalizedPath = String(path).replace(/^\/+/, '')
  if (!baseUrl) return `/${normalizedPath}`

  return `${baseUrl.replace(/\/+$/, '')}/storage/${normalizedPath}`
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

function openAttachment(url) {
  selectedAttachmentUrl.value = url
  attachmentDialogOpen.value = true
}

async function fetchAnnouncements() {
  loading.value = true
  try {
    const response = await announcementService.list()
    const payload = response?.data
    const rows = Array.isArray(payload) ? payload : (payload?.data ?? [])
    announcements.value = rows.map(normalizeAnnouncement)
  } catch (error) {
    announcements.value = []
    notify('negative', error.response?.data?.message || 'Failed to load announcements.', 'error')
  } finally {
    loading.value = false
  }
}

async function submitAnnouncement() {
  resetErrors()
  if (!form.announcement.trim()) {
    formErrors.announcement = 'Announcement is required.'
    return
  }

  const payload = new FormData()
  payload.append('announcement', form.announcement.trim())
  payload.append('date', form.date)
  if (form.attachment) payload.append('img', form.attachment)

  submitting.value = true
  try {
    if (editingAnnouncement.value) {
      await announcementService.update(editingAnnouncement.value.id, payload)
      notify('positive', 'Announcement updated.', 'check_circle')
    } else {
      await announcementService.create(payload)
      notify('positive', 'Announcement added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchAnnouncements()
  } catch (error) {
    const errors = error.response?.data?.errors || {}
    formErrors.announcement = errors.Announcement?.[0] || errors.announcement?.[0] || ''
    formErrors.date = errors.date?.[0] || errors.announcement_date?.[0] || ''
    formErrors.attachment = errors.img?.[0] || ''
    if (!formErrors.announcement && !formErrors.date && !formErrors.attachment) {
      notify('negative', error.response?.data?.message || 'Failed to save announcement.', 'error')
    }
  } finally {
    submitting.value = false
  }
}

function confirmDelete(announcement) {
  $q.dialog({
    title: 'Delete announcement?',
    message: 'This announcement will be permanently deleted.',
    cancel: {
      label: 'Cancel',
      flat: true,
    },
    ok: {
      label: 'Delete',
      color: 'negative',
      unelevated: true,
    },
    persistent: true,
  }).onOk(() => deleteAnnouncement(announcement))
}

async function deleteAnnouncement(announcement) {
  deletingId.value = announcement.id
  try {
    await announcementService.delete(announcement.id)
    notify('positive', 'Announcement deleted.', 'check_circle')
    await fetchAnnouncements()
  } catch (error) {
    notify('negative', error.response?.data?.message || 'Failed to delete announcement.', 'error')
  } finally {
    deletingId.value = null
  }
}

watch(
  () => form.attachment,
  (file) => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = file ? URL.createObjectURL(file) : ''
  },
)

onMounted(fetchAnnouncements)

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<style scoped>
.announcement-page {
  min-height: calc(100vh - 80px);
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.primary-action {
  border-radius: 8px;
  font-weight: 700;
}

.form-card {
  width: 560px;
  max-width: 92vw;
}

.attachment-dialog-card {
  width: 900px;
  max-width: 94vw;
}

.attachment-dialog-content {
  min-height: 240px;
  padding: 16px;
  background: #f8fafc;
}

.attachment-dialog-image {
  height: min(72vh, 680px);
  background: #ffffff;
}

.attachment-dialog-pdf {
  display: block;
  width: 100%;
  height: min(72vh, 680px);
  border: 0;
  background: #ffffff;
}

.attachment-unavailable {
  display: flex;
  min-height: 240px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #475569;
  text-align: center;
}

.list-card {
  border-radius: 10px;
  border: 1px solid #eef0f2;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
}

.form-icon {
  background: #e3f2fd;
  color: #1565c0;
}

.announcement-input :deep(textarea) {
  min-height: 120px;
}

.attachment-preview {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #f8fafc;
}

.attachment-preview img {
  display: block;
  width: 100%;
  max-height: 260px;
  object-fit: contain;
}

.file-preview {
  min-height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px;
  color: #475569;
}

.form-actions {
  border-top: 1px solid #eef0f2;
  padding: 12px 16px;
}

.announcement-text {
  max-width: 680px;
  white-space: pre-wrap;
}

:deep(.announcement-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.announcement-table tbody tr:hover) {
  background: #f7faff;
}

@media (max-width: 960px) {
  .page-heading,
  .announcement-layout {
    grid-template-columns: 1fr;
  }

  .page-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
