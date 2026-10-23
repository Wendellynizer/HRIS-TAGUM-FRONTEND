<template>
  <div>
    <div v-for="(item, index) in list" :key="index" class="row items-start no-wrap q-mb-sm">
      <div class="col">
        <slot name="item" :item="item" :index="index"></slot>
      </div>
      <q-btn
        flat
        round
        dense
        icon="delete"
        color="negative"
        class="q-ml-sm q-mt-xs"
        @click="removeItem(index)"
      >
        <q-tooltip>Remove</q-tooltip>
      </q-btn>
    </div>

    <q-btn
      unelevated
      flat
      color="primary"
      icon="add"
      :label="addLabel"
      @click="addItem"
      dense
      class="q-mt-sm"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    required: true,
  },
  newItemFactory: {
    type: Function,
    required: true,
  },
  addLabel: {
    type: String,
    default: 'Add Item',
  },
})

const emit = defineEmits(['update:modelValue'])

const list = computed({
  get: () => props.modelValue || [],
  set: (val) => emit('update:modelValue', val),
})

function addItem() {
  const newList = [...list.value]
  newList.push(props.newItemFactory())
  list.value = newList
}

function removeItem(index) {
  const newList = [...list.value]
  newList.splice(index, 1)
  list.value = newList
}
</script>
