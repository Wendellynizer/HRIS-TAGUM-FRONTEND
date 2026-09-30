<template>
  <div>
    <div v-for="(item, index) in list" :key="index" class="q-mb-md">
      <q-card flat bordered class="q-pa-none overflow-hidden">
        <q-card-section
          class="form-list-header row items-center justify-between q-pa-sm bg-grey-1 cursor-pointer"
          @click="toggleItem(index)"
        >
          <div class="text-subtitle2 text-weight-medium text-grey-8">
            {{ itemTitle(item, index) }}
          </div>

          <div class="row no-wrap items-center">
            <q-btn
              flat
              round
              dense
              :icon="isExpanded(index) ? 'visibility' : 'visibility_off'"
              size="sm"
              color="grey-7"
              @click.stop="toggleItem(index)"
            />
            <q-btn
              v-if="index > 0"
              flat
              round
              dense
              icon="keyboard_arrow_up"
              size="sm"
              color="grey-7"
              @click.stop="moveUp(index)"
            />
            <q-btn
              v-if="index < list.length - 1"
              flat
              round
              dense
              icon="keyboard_arrow_down"
              size="sm"
              color="grey-7"
              @click.stop="moveDown(index)"
            />
            <q-btn
              flat
              round
              dense
              icon="delete"
              size="sm"
              color="negative"
              class="q-ml-sm"
              @click.stop="removeItem(index)"
            />
          </div>
        </q-card-section>

        <q-slide-transition>
          <div v-show="isExpanded(index)">
            <q-separator />
            <q-card-section class="q-gutter-y-md">
              <slot name="item" :item="item" :index="index"></slot>
            </q-card-section>
          </div>
        </q-slide-transition>
      </q-card>
    </div>

    <q-btn unelevated flat color="primary" icon="add" :label="addLabel" @click="addItem" dense />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    required: true,
  },
  newItemFactory: {
    type: Function,
    required: true,
  },
  itemTitle: {
    type: Function,
    default: (item, index) => `Item ${index + 1}`,
  },
  addLabel: {
    type: String,
    default: 'Add Item',
  },
  hasOrderField: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const list = computed({
  get: () => props.modelValue || [],
  set: (val) => emit('update:modelValue', val),
})

const expandedItems = ref({})

function toggleItem(index) {
  expandedItems.value[index] = !isExpanded(index)
}

function isExpanded(index) {
  return expandedItems.value[index] !== false
}

function updateOrders(currentList) {
  if (props.hasOrderField && currentList) {
    currentList.forEach((item, idx) => {
      item.orders = idx + 1
    })
  }
}

function addItem() {
  const newList = [...list.value]
  newList.push(props.newItemFactory(newList.length))
  updateOrders(newList)
  list.value = newList

  // Expand new item automatically
  expandedItems.value[newList.length - 1] = true
}

function removeItem(index) {
  const newList = [...list.value]
  newList.splice(index, 1)
  updateOrders(newList)
  list.value = newList

  // Shift expanded state down
  const newExpanded = {}
  newList.forEach((_, idx) => {
    let oldIdx = idx >= index ? idx + 1 : idx
    newExpanded[idx] = isExpanded(oldIdx)
  })
  expandedItems.value = newExpanded
}

function moveUp(index) {
  if (index > 0) {
    const newList = [...list.value]
    const temp = newList[index]
    newList[index] = newList[index - 1]
    newList[index - 1] = temp

    updateOrders(newList)
    list.value = newList

    // Swap expanded state
    const exp1 = isExpanded(index)
    const exp2 = isExpanded(index - 1)
    expandedItems.value[index] = exp2
    expandedItems.value[index - 1] = exp1
  }
}

function moveDown(index) {
  if (index < list.value.length - 1) {
    const newList = [...list.value]
    const temp = newList[index]
    newList[index] = newList[index + 1]
    newList[index + 1] = temp

    updateOrders(newList)
    list.value = newList

    // Swap expanded state
    const exp1 = isExpanded(index)
    const exp2 = isExpanded(index + 1)
    expandedItems.value[index] = exp2
    expandedItems.value[index + 1] = exp1
  }
}
</script>

<style scoped>
.form-list-header {
  transition: background-color 0.2s ease;
}

.form-list-header:hover {
  background-color: #e5e7eb !important;
}
</style>
