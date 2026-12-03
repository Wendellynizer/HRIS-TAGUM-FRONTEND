<template>
  <!-- Item with children -->
  <q-expansion-item
    v-if="item.children?.length"
    :model-value="modelValue"
    @update:model-value="handleToggle"
    dense
    expand-separator
    header-class="sidebar-item"
    :class="{ 'sidebar-item-parent-active': isChildActive }"
  >
    <template #header>
      <q-item-section side>
        <q-icon
          :name="item.icon"
          size="21px"
          color="inherit"
          :class="!isChildActive || 'text-primary'"
        />
      </q-item-section>

      <q-item-section>
        <q-item-label class="sidebar-item-label text-weight-medium">{{ item.label }}</q-item-label>
      </q-item-section>
    </template>

    <q-item
      v-for="child in item.children"
      :key="child.to"
      clickable
      v-ripple
      :to="child.to"
      exact
      active-class="sidebar-item-active"
      class="sidebar-item sidebar-subitem"
    >
      <q-item-section>
        <q-item-label class="sidebar-item-label">{{ child.label }}</q-item-label>
      </q-item-section>

      <q-item-section v-if="child.badge > 0" side>
        <q-badge
          rounded
          color="grey-2"
          text-color="grey-8"
          class="sidebar-badge sidebar-badge--muted"
        >
          {{ child.badge }}
        </q-badge>
      </q-item-section>
    </q-item>
  </q-expansion-item>

  <!-- Plain link item -->
  <q-item
    v-else
    clickable
    v-ripple
    :to="item.to"
    :active="isActive"
    active-class="sidebar-item-active"
    class="sidebar-item"
  >
    <q-item-section side>
      <q-icon :name="item.icon" size="21px" color="inherit" :class="!isActive || 'text-primary'" />
    </q-item-section>

    <q-item-section>
      <q-item-label class="text-weight-medium">{{ item.label }}</q-item-label>
    </q-item-section>

    <q-item-section v-if="item.badge > 0" side>
      <q-badge rounded color="negative" class="sidebar-badge">{{ item.badge }}</q-badge>
    </q-item-section>
  </q-item>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  item: {
    icon: String,
    label: String,
    to: String,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])
const route = useRoute()

const isActive = computed(() => {
  if (props.item.activePaths) {
    return props.item.activePaths.some(
      (path) => route.path === path || route.path.startsWith(`${path}/`),
    )
  }

  return Boolean(props.item.to && route.path === props.item.to)
})

const isChildActive = computed(() => props.item.children?.some((child) => route.path === child.to))

function handleToggle(value) {
  emit('update:modelValue', value)
}

watch(
  isChildActive,
  (active) => {
    if (active) {
      emit('update:modelValue', true)
    }
  },
  { immediate: true },
)
</script>

<style lang="scss" scoped>
// .sidebar-item {
//   min-height: 36px;
//   margin: 3px 10px;
//   border-radius: 4px;
//   color: #5f6b63;
//   transition:
//     background 0.2s ease,
//     color 0.2s ease;
// }

// .sidebar-item-active {
//   background-color: #1976d2;
//   color: white;
// }

// .sidebar-item-active .q-icon {
//   color: white !important;
// }

.sidebar-item {
  min-height: 36px;
  margin: 1px 10px;
  padding: 0 12px;

  border-radius: 9px;

  color: #667085;

  font-size: 13.5px;
  font-weight: 500;

  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    transform 0.18s ease;
}

.sidebar-item-label {
  font-size: 13.5px;
  white-space: nowrap;
}

.sidebar-item:hover {
  background: #f6f8fb;
  color: #006430;
}

.sidebar-item-active {
  background: #e6f3eb;
  color: #006430;
  font-weight: 600;
}

.sidebar-item-active:hover {
  background: #e6f3eb;
}

/* Parent item when one of its children is active */
.sidebar-item-parent-active {
  color: #006430;
}

.sidebar-item-parent-active :deep(.q-expansion-item__container > .q-item) {
  background: #f4f7fb;
  color: #006430;
  font-weight: 600;
}

/* Expansion arrow */
:deep(.q-expansion-item__toggle-icon) {
  color: #98a2b3;
  font-size: 18px;
}

.sidebar-item-parent-active :deep(.q-expansion-item__toggle-icon) {
  color: #1b7f3a;
}

/* Child menu */
.sidebar-subitem {
  position: relative;

  min-height: 30px;
  margin: 1px 10px 1px 38px;
  padding: 0 12px 0 18px;

  border-radius: 7px;

  color: #667085;
  font-size: 13.5px;
  font-weight: 400;

  display: flex;
  align-items: center;
}

/* Bullet */
.sidebar-subitem::before {
  content: '';

  position: absolute;
  left: 7px;
  top: 50%;
  transform: translateY(-50%);

  width: 5px;
  height: 5px;

  border-radius: 50%;
  background: #cbd5e1;
}

.sidebar-subitem:hover::before {
  background: #006430;
}

.sidebar-subitem.sidebar-item-active::before {
  background: #d5a600;
}

:deep(.q-expansion-item__content) {
  padding-bottom: 1px;
}

:deep(.q-expansion-item__container > .q-item) {
  min-height: 36px;
  margin: 1px 10px;
  padding: 0 12px;

  border-radius: 9px;

  color: #667085;
  font-size: 13.5px;

  transition:
    background-color 0.18s ease,
    color 0.18s ease;
}

:deep(.q-expansion-item__container > .q-item:hover) {
  background: #f6f8fb;
  color: #006430;
}

.sidebar-badge {
  min-width: 10px;
  padding: 2px 6px;

  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.2;
}

.sidebar-badge--muted {
  border: 1px solid #e5e7eb;
}
</style>
