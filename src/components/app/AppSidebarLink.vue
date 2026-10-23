<template>
  <!-- Item with children -->
  <q-expansion-item
    v-if="item.children?.length"
    v-model="isOpen"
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
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  item: {
    icon: String,
    label: String,
    to: String,
  },
})

const route = useRoute()

const isActive = computed(() => Boolean(props.item.to && route.path === props.item.to))

const isChildActive = computed(() => props.item.children?.some((child) => route.path === child.to))

const isOpen = ref(isChildActive.value)

watch(isChildActive, (active) => {
  if (active) {
    isOpen.value = true
  }
})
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
  min-height: 40px;
  margin: 3px 10px;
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
  white-space: nowrap;
}

.sidebar-item:hover {
  background: #f6f8fb;
  color: #1976d2;
}

.sidebar-item-active {
  background: #eaf2fc;
  color: #1976d2;
  font-weight: 600;
}

.sidebar-item-active:hover {
  background: #eaf2fc;
}

/* Parent item when one of its children is active */
.sidebar-item-parent-active {
  color: #1976d2;
}

.sidebar-item-parent-active :deep(.q-expansion-item__container > .q-item) {
  background: #f4f7fb;
  color: #1976d2;
  font-weight: 600;
}

/* Expansion arrow */
:deep(.q-expansion-item__toggle-icon) {
  color: #98a2b3;
  font-size: 18px;
}

.sidebar-item-parent-active :deep(.q-expansion-item__toggle-icon) {
  color: #1976d2;
}

/* Child menu */
.sidebar-subitem {
  position: relative;

  min-height: 34px;
  margin: 2px 10px 2px 38px;
  padding: 0 12px 0 18px;

  border-radius: 7px;

  color: #667085;
  font-size: 13px;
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
  background: #1976d2;
}

.sidebar-subitem.sidebar-item-active::before {
  background: #1976d2;
}

:deep(.q-expansion-item__content) {
  padding-bottom: 3px;
}

:deep(.q-expansion-item__container > .q-item) {
  min-height: 40px;
  margin: 3px 10px;
  padding: 0 12px;

  border-radius: 9px;

  color: #667085;

  transition:
    background-color 0.18s ease,
    color 0.18s ease;
}

:deep(.q-expansion-item__container > .q-item:hover) {
  background: #f6f8fb;
  color: #1976d2;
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
