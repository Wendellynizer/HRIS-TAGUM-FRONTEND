<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="handleUpdateModelValue"
    persistent
    backdrop-filter="blur(4px)"
  >
    <q-card :style="{ width: width, maxWidth: maxWidth }">
      <slot name="header">
        <q-card-section class="row items-start q-py-sm">
          <div class="col">
            <div class="text-h6">{{ title }}</div>
            <div v-if="subtitle" class="text-caption text-grey-7">{{ subtitle }}</div>
          </div>
          <div class="col-auto">
            <q-btn icon="close" size="12px" flat round dense @click="handleCancel" />
          </div>
        </q-card-section>
      </slot>

      <q-separator />

      <q-card-section class="q-pt-md">
        <slot></slot>
      </q-card-section>

      <q-separator />

      <slot name="footer">
        <q-card-actions align="right" class="q-pa-sm">
          <q-btn
            flat
            :label="cancelLabel"
            @click="handleCancel"
            :disable="loading"
            text-color="grey-7"
          />

          <q-btn
            unelevated
            :label="saveLabel"
            color="primary"
            @click="handleSubmit"
            :loading="loading"
            :disable="disableSave || loading"
          />
        </q-card-actions>
      </slot>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  saveLabel: {
    type: String,
    default: 'Save',
  },
  cancelLabel: {
    type: String,
    default: 'Cancel',
  },
  width: {
    type: String,
    default: '400px',
  },
  maxWidth: {
    type: String,
    default: '90vw',
  },
  disableSave: {
    type: Boolean,
    default: false,
  },
  onSubmit: {
    type: Function,
    default: null,
  },
  onCancel: {
    type: Function,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'submit', 'cancel'])
const loading = ref(false)

async function handleSubmit() {
  if (props.onSubmit) {
    loading.value = true
    try {
      await props.onSubmit()
    } catch (err) {
      console.error(err)
    } finally {
      loading.value = false
    }
  } else {
    emit('submit')
  }
}

async function handleCancel() {
  if (props.onCancel) {
    await props.onCancel()
  } else {
    emit('cancel')
  }
  closeDialog()
}

function handleUpdateModelValue(val) {
  if (!val) {
    handleCancel()
  } else {
    emit('update:modelValue', val)
  }
}

function closeDialog() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
/* Optional styling */
</style>
