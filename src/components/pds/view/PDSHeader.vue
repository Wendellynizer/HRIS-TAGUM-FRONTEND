<template>
  <q-card class="employee-header-card q-mb-md" :class="{ 'is-sticky': isEditing }" flat bordered>
    <div class="row items-center justify-between q-pa-md">
      <div class="row items-center q-gutter-md">
        <!-- Image Profile -->
        <div
          class="avatar-wrapper relative-position"
          :class="{ 'cursor-pointer': canEdit }"
          @mouseover="hoverAvatar = true"
          @mouseleave="hoverAvatar = false"
          @click="canEdit && triggerFileInput()"
        >
          <q-avatar size="58px" color="grey-2" text-color="primary" class="employee-avatar">
            <img v-if="personalInfo.profile_pic" :src="personalInfo.profile_pic" alt="Profile" />
            <q-icon v-else name="person" size="32px" />
          </q-avatar>

          <q-btn
            v-if="canEdit"
            :class="[
              'absolute-bottom-right edit-avatar-btn',
              { 'show-edit-btn': hoverAvatar || uploadingAvatar },
            ]"
            round
            dense
            icon="edit"
            color="primary"
            size="8px"
            :loading="uploadingAvatar"
            @click.stop="triggerFileInput"
          />
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            accept="image/*"
            @change="onFileSelected"
          />
        </div>

        <!-- Name and Details -->
        <div>
          <div class="row items-center q-gutter-xs">
            <span class="text-h6 text-weight-bolder text-dark">
              {{ formattedName }}
            </span>
          </div>
          <div class="row items-center q-gutter-x-md text-caption text-grey-7 q-mt-xs">
            <div class="row items-center q-gutter-xs">
              <q-icon name="badge" size="15px" color="primary" />
              <span>
                Control No:
                <strong class="text-dark font-mono">{{ personalInfo.control_no || '-' }}</strong>
              </span>
            </div>
            <div class="row items-center q-gutter-xs">
              <q-icon name="mail" size="15px" color="grey-6" />
              <span>{{ personalInfo.personal_addt?.email_add || '-' }}</span>
            </div>
            <div class="row items-center q-gutter-xs">
              <q-icon name="phone" size="15px" color="grey-6" />
              <span>{{ personalInfo.personal_addt?.mobile_no || '-' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="row items-center q-gutter-sm">
        <q-btn
          :outline="!showDocsPane"
          :unelevated="showDocsPane"
          :color="showDocsPane ? 'primary' : 'grey-8'"
          :icon="showDocsPane ? 'chevron_right' : 'folder_open'"
          :label="docsToggleLabel"
          no-caps
          class="q-px-sm"
          :disable="!documentControlNo"
          @click="emit('toggle-docs')"
        >
          <q-tooltip>
            {{
              showDocsPane ? 'Hide supporting documents panel' : 'Open supporting documents panel'
            }}
          </q-tooltip>
        </q-btn>

        <q-btn
          v-if="!isEditing"
          unelevated
          icon="mode"
          label="Edit"
          color="warning"
          @click="emit('edit')"
        />

        <q-btn
          v-if="isEditing"
          outline
          unelevated
          label="Cancel"
          color="dark"
          :disable="saving"
          @click="emit('cancel')"
        />

        <q-btn
          v-if="isEditing"
          unelevated
          icon="check"
          label="Save Changes"
          color="primary"
          :loading="saving"
          :disable="!hasChanges || hasErrors"
          @click="emit('save')"
        />

        <q-btn
          v-if="canPrint && !isEditing"
          unelevated
          icon="print"
          label="Print"
          color="blue"
          @click="emit('print')"
        />
      </div>
    </div>
  </q-card>
</template>

<script setup>
import { shallowRef, computed, useTemplateRef } from 'vue'

const props = defineProps({
  personalInfo: {
    type: Object,
    required: true,
  },
  canEdit: {
    type: Boolean,
    default: false,
  },
  canPrint: {
    type: Boolean,
    default: false,
  },
  uploadingAvatar: {
    type: Boolean,
    default: false,
  },
  isEditing: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
  hasChanges: {
    type: Boolean,
    default: false,
  },
  hasErrors: {
    type: Boolean,
    default: false,
  },
  showDocsPane: {
    type: Boolean,
    default: false,
  },
  docsCount: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['toggle-docs', 'edit', 'cancel', 'save', 'print', 'photo-selected'])

const hoverAvatar = shallowRef(false)
const fileInput = useTemplateRef('fileInput')

const documentControlNo = computed(() => String(props.personalInfo?.control_no ?? '').trim())

const docsToggleLabel = computed(() => {
  if (props.showDocsPane) return 'Hide Documents'
  if (props.docsCount !== null) return `Documents (${props.docsCount})`
  return 'Supporting Docs'
})

const formattedName = computed(() => {
  const p = props.personalInfo
  if (!p) return '-'
  const firstMiddle = [p.firstname, p.middlename].filter(Boolean).join(' ')
  const full = [p.surname, firstMiddle].filter(Boolean).join(', ')
  return full || '-'
})

function triggerFileInput() {
  if (!props.canEdit || props.uploadingAvatar) return
  fileInput.value?.click()
}

function onFileSelected(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  emit('photo-selected', file)
}
</script>

<style scoped>
.employee-header-card {
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.employee-header-card.is-sticky {
  position: sticky;
  top: 52px;
  z-index: 20;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.employee-avatar {
  border: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.edit-avatar-btn {
  opacity: 0;
  transform: scale(0.7) translate(10%, 10%);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
  pointer-events: none;
}

.edit-avatar-btn.show-edit-btn {
  opacity: 1;
  transform: scale(1) translate(10%, 10%);
  pointer-events: auto;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}
</style>
