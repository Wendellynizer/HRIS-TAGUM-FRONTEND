<template>
  <div class="q-pa-lg flex flex-center">
    <q-card
      class="card pds-upload-card q-pa-md"
      flat
      bordered
      style="width: 100%; max-width: 520px"
    >
      <q-card-section class="q-pb-none">
        <div class="text-h6 text-weight-bold text-dark">Image File Upload</div>
        <div class="text-caption text-grey-7">
          Upload image with drag & drop zone and category selector
        </div>
      </q-card-section>

      <q-separator class="q-my-md" />

      <q-form @submit="onSubmit" class="q-gutter-y-md">
        <!-- Category / Type Dropdown -->
        <q-select
          v-model="imageCategory"
          :options="categoryOptions"
          label="Select Image Category"
          outlined
          dense
          emit-value
          map-options
          :rules="[(val) => !!val || 'Category is required']"
        >
          <template #prepend>
            <q-icon name="category" />
          </template>
        </q-select>

        <!-- Drag & Drop Dropzone Box -->
        <div
          class="dropzone-area column flex-center cursor-pointer relative-position"
          :class="{ 'dropzone-active': isDragging, 'has-preview': !!imagePreview }"
          @dragover.prevent="onDragOver"
          @dragenter.prevent="onDragEnter"
          @dragleave.prevent="onDragLeave"
          @drop.prevent="onDrop"
          @click="triggerFileInput"
        >
          <input
            ref="fileInputRef"
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            class="hidden"
            @change="onFileSelected"
          />

          <!-- Preview State -->
          <div v-if="imagePreview" class="column items-center q-pa-sm full-width text-center">
            <div class="preview-wrapper relative-position q-mb-sm">
              <img :src="imagePreview" alt="Upload Preview" class="preview-image" />
              <q-btn
                round
                dense
                color="negative"
                icon="close"
                size="sm"
                class="absolute-top-right remove-btn"
                @click.stop="clearImage"
              >
                <q-tooltip>Remove image</q-tooltip>
              </q-btn>
            </div>
            <div class="text-caption text-weight-medium ellipsis full-width">
              {{ selectedFile?.name }}
            </div>
            <div class="text-caption text-grey-6">{{ formattedFileSize }}</div>
            <div class="text-caption text-primary q-mt-xs">Click or drop new file to replace</div>
          </div>

          <!-- Empty State -->
          <div v-else class="column items-center q-pa-lg text-center">
            <q-icon
              :name="isDragging ? 'file_download' : 'cloud_upload'"
              size="48px"
              :color="isDragging ? 'primary' : 'grey-6'"
              class="q-mb-sm transition-icon"
            />
            <div class="text-subtitle2 text-weight-bold text-grey-9">
              {{ isDragging ? 'Drop image here' : 'Drag & drop image here' }}
            </div>
            <div class="text-caption text-grey-6 q-mt-xs">
              or <span class="text-primary text-weight-bold">browse</span> from your computer
            </div>
            <div class="text-caption text-grey-5 q-mt-xs">
              Supports: PNG, JPG, JPEG, WEBP (Max: 5MB)
            </div>
          </div>
        </div>

        <!-- Optional Description / Caption -->
        <q-input
          v-model="description"
          label="Description / Caption (Optional)"
          outlined
          dense
          type="textarea"
          rows="2"
        />

        <!-- Action Buttons -->
        <div class="row items-center justify-end q-gutter-sm q-pt-sm">
          <q-btn
            flat
            label="Reset"
            color="grey-7"
            :disable="uploading || (!selectedFile && !description && !imageCategory)"
            @click="resetForm"
          />
          <q-btn
            unelevated
            type="submit"
            color="primary"
            icon="cloud_upload"
            label="Upload Image"
            :loading="uploading"
            :disable="!selectedFile"
          />
        </div>
      </q-form>
    </q-card>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/boot/api'

const $q = useQuasar()

// Form Data
const selectedFile = ref(null)
const imagePreview = ref('')
const isDragging = ref(false)
const uploading = ref(false)
const description = ref('')
const imageCategory = ref('profile_pic')
const fileInputRef = ref(null)

const categoryOptions = [
  { label: 'Profile Picture', value: 'profile_pic' },
  { label: 'Government ID', value: 'government_id' },
  { label: 'Certificate / Diploma', value: 'certificate' },
  { label: 'Signature Specimen', value: 'signature' },
  { label: 'Other Attachment', value: 'other' },
]

const formattedFileSize = computed(() => {
  if (!selectedFile.value?.size) return ''
  const bytes = selectedFile.value.size
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
})

function triggerFileInput() {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

function processFile(file) {
  if (!file) return

  if (!file.type.startsWith('image/')) {
    $q.notify({
      type: 'negative',
      message: 'Please select a valid image file (PNG, JPG, WEBP).',
      position: 'top',
    })
    return
  }

  // Max 5MB check
  if (file.size > 5 * 1024 * 1024) {
    $q.notify({
      type: 'negative',
      message: 'File size exceeds 5MB limit.',
      position: 'top',
    })
    return
  }

  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value)
  }

  selectedFile.value = file
  imagePreview.value = URL.createObjectURL(file)
}

function onFileSelected(event) {
  const file = event.target?.files?.[0]
  if (file) processFile(file)
}

function onDragOver(e) {
  e.dataTransfer.dropEffect = 'copy'
  isDragging.value = true
}

function onDragEnter() {
  isDragging.value = true
}

function onDragLeave() {
  isDragging.value = false
}

function onDrop(e) {
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) processFile(file)
}

function clearImage() {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value)
  }
  selectedFile.value = null
  imagePreview.value = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function resetForm() {
  clearImage()
  description.value = ''
  imageCategory.value = 'profile_pic'
}

onUnmounted(() => {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value)
  }
})

async function onSubmit() {
  if (!selectedFile.value) {
    $q.notify({
      type: 'warning',
      message: 'Please select or drop an image file first.',
      position: 'top',
    })
    return
  }

  uploading.value = true

  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    formData.append('category', imageCategory.value)
    if (description.value) {
      formData.append('description', description.value)
    }

    const response = await api.post('/test-file-upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    $q.notify({
      type: 'positive',
      icon: 'cloud_done',
      message: response.data?.message || 'File uploaded successfully!',
      position: 'top',
    })
  } catch (error) {
    console.error('File upload error:', error)
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to upload image.',
      position: 'top',
    })
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.pds-upload-card {
  background: #ffffff;
  border-radius: 8px;
}

.dropzone-area {
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  min-height: 180px;
  transition: all 0.2s ease-in-out;
}

.dropzone-area:hover {
  border-color: var(--q-primary);
  background: #f1f5f9;
}

.dropzone-active {
  border-color: var(--q-primary) !important;
  background: #e0f2fe !important;
  transform: scale(1.01);
}

.has-preview {
  border-style: solid;
  border-color: #e2e8f0;
  background: #ffffff;
}

.preview-wrapper {
  width: 140px;
  height: 140px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  top: 4px;
  right: 4px;
}

.transition-icon {
  transition: transform 0.2s ease;
}

.dropzone-active .transition-icon {
  transform: scale(1.15);
}
</style>
