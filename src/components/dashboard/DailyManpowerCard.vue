<template>
  <q-card class="card manpower-card shadow-2">
    <q-card-section class="manpower-header">
      <div class="row items-center no-wrap q-gutter-sm">
        <q-avatar size="34px" class="manpower-icon">
          <q-icon name="groups" size="19px" />
        </q-avatar>
        <div class="col">
          <div class="text-subtitle1 text-weight-bold">Daily Manpower</div>
          <div class="text-caption text-grey-6">{{ displayDate }}</div>
        </div>
      </div>
    </q-card-section>

    <q-card-section class="manpower-body">
      <div class="donut-wrap" :aria-busy="loading">
        <svg
          viewBox="0 0 120 120"
          class="donut"
          :class="{ 'donut--loading': loading }"
          role="img"
          :aria-label="loading ? 'Loading daily manpower' : ariaLabel"
        >
          <circle cx="60" cy="60" :r="radius" :pathLength="circumference" class="donut-track" />
          <circle
            v-if="loading"
            cx="60"
            cy="60"
            :r="radius"
            :pathLength="circumference"
            class="donut-loading-arc"
            :stroke-dasharray="`${circumference * 0.28} ${circumference}`"
          />
          <template v-else>
            <circle
              v-for="segment in displayedSegments"
              :key="segment.key"
              cx="60"
              cy="60"
              :r="radius"
              :pathLength="circumference"
              class="donut-segment"
              :class="{
                active: focusedSegmentKey === segment.key,
                dimmed: Boolean(focusedSegmentKey) && focusedSegmentKey !== segment.key,
              }"
              :stroke="segment.color"
              :stroke-dasharray="`${ringAnimated ? segment.length : 0} ${circumference}`"
              :stroke-dashoffset="-segment.offset"
              tabindex="0"
              role="button"
              :aria-label="
                isLeaveMode
                  ? `${segment.label}: ${segment.displayCount}`
                  : `${segment.label}: ${segment.displayValue} (${formatPercent(segment.percent)}%)`
              "
              @click="handleSegmentClick(segment.key)"
              @keydown.enter.prevent="handleSegmentClick(segment.key)"
              @keydown.space.prevent="handleSegmentClick(segment.key)"
              @mouseenter="handleSegmentHover(segment.key)"
              @mouseleave="handleSegmentHover('')"
            />
          </template>
        </svg>
        <div class="donut-center">
          <div v-if="loading" class="donut-loading-text">Loading</div>
          <template v-else>
            <div
              class="donut-value"
              :class="{ 'donut-value--compact': String(centerDisplay).length >= 5 }"
              :style="{ color: centerColor }"
            >
              {{ centerDisplay }}
            </div>
            <div class="donut-label" :style="{ color: centerLabelColor }">
              <span
                v-if="showCenterDot"
                class="donut-label-dot"
                :style="{ background: centerDotColor }"
              />
              <span class="donut-label-text">{{ centerLabel }}</span>
            </div>
          </template>
        </div>
      </div>

      <div class="manpower-legend">
        <div
          v-for="item in items"
          :key="item.key"
          class="legend-row"
          :class="{
            active: activeStatusKey === item.key,
            selected: selected === item.key,
          }"
          :style="
            activeStatusKey === item.key
              ? { background: item.softBg, borderColor: item.softBorder }
              : undefined
          "
          role="button"
          tabindex="0"
          :aria-pressed="selected === item.key"
          :aria-expanded="item.key === 'on_leave' ? isLeaveMode : undefined"
          @click="toggleStatus(item.key)"
          @keydown.enter.prevent="toggleStatus(item.key)"
          @keydown.space.prevent="toggleStatus(item.key)"
          @mouseenter="hovered = item.key"
          @mouseleave="hovered = ''"
        >
          <div class="row items-center justify-between no-wrap">
            <div class="row items-center no-wrap q-gutter-xs">
              <q-icon :name="item.icon" size="15px" :style="{ color: item.color }" />
              <span
                class="legend-label"
                :style="activeStatusKey === item.key ? { color: item.textColor } : undefined"
              >
                {{ item.label }}
              </span>
              <q-icon
                v-if="item.key === 'on_leave'"
                name="expand_more"
                size="16px"
                class="leave-expand-icon"
                :class="{ 'leave-expand-icon--open': isLeaveMode }"
              />
            </div>
            <span
              class="legend-value"
              :style="activeStatusKey === item.key ? { color: item.textColor } : undefined"
            >
              {{ item.displayValue }}
            </span>
          </div>

          <div class="legend-bar">
            <span
              class="legend-bar-fill"
              :class="{ 'legend-bar-fill--min': animated && item.value > 0 }"
              :style="{ width: animated ? `${item.barPercent}%` : '0%', background: item.color }"
            />
          </div>

          <div
            v-if="item.key === 'on_leave' && isLeaveMode"
            class="leave-breakdown"
            @click.stop
            @keydown.enter.stop
            @keydown.space.stop
          >
            <template v-if="leaveItems.length">
              <div class="leave-color-bar" aria-hidden="true">
                <span
                  v-for="leave in leaveItems"
                  :key="`${leave.key}-bar`"
                  class="leave-color-bar-segment"
                  :class="{
                    dimmed: Boolean(activeLeaveKey) && activeLeaveKey !== leave.key,
                  }"
                  :style="{
                    flexGrow: Math.max(leave.count, 1),
                    background: leave.color,
                  }"
                />
              </div>

              <div class="leave-breakdown-list">
                <button
                  v-for="leave in leaveItems"
                  :key="leave.key"
                  type="button"
                  class="leave-breakdown-item"
                  :class="{
                    active: activeLeaveKey === leave.key,
                    selected: selectedLeave === leave.key,
                  }"
                  :style="
                    activeLeaveKey === leave.key
                      ? { background: leave.softBg, borderColor: leave.softBorder }
                      : undefined
                  "
                  :aria-pressed="selectedLeave === leave.key"
                  @click="toggleLeave(leave.key)"
                  @mouseenter="hoveredLeave = leave.key"
                  @mouseleave="hoveredLeave = ''"
                >
                  <span class="leave-breakdown-name">
                    <span class="leave-color-dot" :style="{ background: leave.color }" />
                    <span
                      class="leave-type-label"
                      :style="activeLeaveKey === leave.key ? { color: leave.textColor } : undefined"
                    >
                      {{ leave.label }}
                    </span>
                  </span>
                  <span
                    class="leave-type-count"
                    :style="activeLeaveKey === leave.key ? { color: leave.textColor } : undefined"
                  >
                    {{ leave.displayCount }}
                  </span>
                </button>
              </div>
            </template>

            <div v-else class="leave-breakdown-empty">No employees on leave</div>
          </div>
        </div>
      </div>
    </q-card-section>

    <q-separator />

    <q-card-section class="manpower-footer">
      <span class="text-caption text-grey-7">Total workforce</span>
      <span class="text-body2 text-weight-bold">{{ total.toLocaleString('en-US') }}</span>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { normalizeLeaveBreakdown } from '@/utils/dashboardData'

const props = defineProps({
  date: { type: String, default: '' },
  // Backend dtr_today summary.
  data: { type: Object, default: null },
  // Optional explicit leave breakdown array or object override.
  leaveBreakdown: { type: [Array, Object], default: null },
  loading: { type: Boolean, default: false },
})

const radius = 46
const circumference = 2 * Math.PI * radius
const segmentGap = 3
const minSegmentLength = 8

const animated = ref(false)
const ringAnimated = ref(false)
const selected = ref('')
const hovered = ref('')
const selectedLeave = ref('')
const hoveredLeave = ref('')
const counts = ref({ present: 0, absent: 0, on_leave: 0 })
const displayCounts = ref({ present: 0, absent: 0, on_leave: 0 })
let frame = null
let ringFrameA = null
let ringFrameB = null

const config = [
  {
    key: 'present',
    percentKey: 'present_percentage',
    label: 'Present',
    color: '#2e9e5b',
    textColor: '#1f7a45',
    softBg: '#eaf8ef',
    softBorder: '#c6ebd3',
    icon: 'check_circle',
  },
  {
    key: 'absent',
    percentKey: 'absent_percentage',
    label: 'Absent',
    color: '#e5484d',
    textColor: '#c93338',
    softBg: '#fef1f2',
    softBorder: '#f9cfd2',
    icon: 'cancel',
  },
  {
    key: 'on_leave',
    percentKey: 'on_leave_percentage',
    label: 'On Leave',
    color: '#f5a524',
    textColor: '#b76e00',
    softBg: '#fff8eb',
    softBorder: '#fae0a8',
    icon: 'beach_access',
  },
]

const isLeaveMode = computed(() => selected.value === 'on_leave')
const activeStatusKey = computed(() => selected.value || hovered.value)
const activeLeaveKey = computed(() => selectedLeave.value || hoveredLeave.value)

const countTotal = computed(() =>
  Object.values(counts.value).reduce((sum, count) => sum + count, 0),
)
// Older API deployments may omit total_active. The three status counts still
// provide the correct denominator because they account for the full workforce.
const total = computed(() => Number(props.data?.total_active) || countTotal.value)

function resolveBackendPercent(percentKey, value) {
  const backendValue = props.data?.[percentKey]
  if (backendValue !== undefined && backendValue !== null && backendValue !== '') {
    const parsed = Number(backendValue)
    if (Number.isFinite(parsed)) return parsed
  }
  return total.value ? Number(((value / total.value) * 100).toFixed(2)) : 0
}

function formatPercent(percent) {
  if (!Number.isFinite(percent) || percent <= 0) return '0'
  return String(Number(percent.toFixed(2)))
}

const items = computed(() =>
  config.map((item) => {
    const value = counts.value[item.key]
    const percent = resolveBackendPercent(item.percentKey, value)
    return {
      ...item,
      value,
      displayValue: displayCounts.value[item.key].toLocaleString('en-US'),
      percent,
      barPercent: Math.min(Math.max(percent, 0), 100),
    }
  }),
)

const leaveItems = computed(() => normalizeLeaveBreakdown(props.data, props.leaveBreakdown))

watch(leaveItems, (nextLeaves) => {
  if (selectedLeave.value && !nextLeaves.some((item) => item.key === selectedLeave.value)) {
    selectedLeave.value = ''
  }
  if (hoveredLeave.value && !nextLeaves.some((item) => item.key === hoveredLeave.value)) {
    hoveredLeave.value = ''
  }
})

function buildSegments(sourceItems) {
  const activeItems = sourceItems.filter((item) => item.value > 0)
  if (activeItems.length === 0) return []
  if (activeItems.length === 1) {
    return [{ ...activeItems[0], offset: 0, length: circumference }]
  }

  const gapTotal = activeItems.length * segmentGap
  const available = Math.max(circumference - gapTotal, 0)
  const lengths = new Array(activeItems.length).fill(0)
  const locked = new Array(activeItems.length).fill(false)

  let remainingSpace = available
  let unlockedPercentSum = activeItems.reduce((sum, item) => sum + Math.max(item.percent, 0), 0)

  for (let pass = 0; pass < activeItems.length; pass++) {
    let changed = false
    const unlockedCount = locked.filter((isLocked) => !isLocked).length
    for (let i = 0; i < activeItems.length; i++) {
      if (locked[i]) continue
      const weight = Math.max(activeItems[i].percent, 0)
      const share =
        unlockedPercentSum > 0
          ? (weight / unlockedPercentSum) * remainingSpace
          : remainingSpace / Math.max(unlockedCount, 1)
      if (share < minSegmentLength) {
        lengths[i] = minSegmentLength
        locked[i] = true
        remainingSpace = Math.max(remainingSpace - minSegmentLength, 0)
        unlockedPercentSum = Math.max(unlockedPercentSum - weight, 0)
        changed = true
      }
    }
    if (!changed) break
  }

  const unlockedIndices = activeItems.map((_, idx) => idx).filter((idx) => !locked[idx])
  for (const idx of unlockedIndices) {
    const weight = Math.max(activeItems[idx].percent, 0)
    lengths[idx] =
      unlockedPercentSum > 0
        ? (weight / unlockedPercentSum) * remainingSpace
        : remainingSpace / unlockedIndices.length
  }

  let offset = 0
  return activeItems.map((item, idx) => {
    const segment = { ...item, offset, length: lengths[idx] }
    offset += lengths[idx] + segmentGap
    return segment
  })
}

const workforceSegments = computed(() => buildSegments(items.value))
const leaveSegments = computed(() => buildSegments(leaveItems.value))
const displayedSegments = computed(() =>
  isLeaveMode.value ? leaveSegments.value : workforceSegments.value,
)
const focusedSegmentKey = computed(() =>
  isLeaveMode.value ? activeLeaveKey.value : activeStatusKey.value,
)

const focusWorkforceItem = computed(
  () => items.value.find((item) => item.key === activeStatusKey.value) || items.value[0],
)
const focusLeaveItem = computed(
  () => leaveItems.value.find((item) => item.key === activeLeaveKey.value) || null,
)
const onLeaveConfig = config[2]

const centerDisplay = computed(() => {
  if (!animated.value) return isLeaveMode.value ? '0' : '0%'
  if (isLeaveMode.value) {
    if (focusLeaveItem.value) return focusLeaveItem.value.displayCount
    return counts.value.on_leave.toLocaleString('en-US')
  }
  return `${formatPercent(focusWorkforceItem.value.percent)}%`
})

const centerLabel = computed(() => {
  if (isLeaveMode.value) {
    return focusLeaveItem.value ? focusLeaveItem.value.label : onLeaveConfig.label
  }
  return focusWorkforceItem.value.label
})

const centerDotColor = computed(() => {
  if (isLeaveMode.value) {
    return focusLeaveItem.value ? focusLeaveItem.value.color : onLeaveConfig.color
  }
  return focusWorkforceItem.value.color
})

const showCenterDot = computed(() => {
  if (isLeaveMode.value) return counts.value.on_leave > 0 || Boolean(focusLeaveItem.value)
  return total.value > 0 || Boolean(activeStatusKey.value)
})

const centerColor = computed(() => {
  if (isLeaveMode.value) {
    if (focusLeaveItem.value) return focusLeaveItem.value.textColor
    return counts.value.on_leave > 0 ? onLeaveConfig.textColor : '#1e293b'
  }
  return total.value > 0 || activeStatusKey.value ? focusWorkforceItem.value.textColor : '#1e293b'
})

const centerLabelColor = computed(() => {
  if (isLeaveMode.value) {
    if (focusLeaveItem.value) return focusLeaveItem.value.textColor
    return counts.value.on_leave > 0 ? onLeaveConfig.textColor : '#64748b'
  }
  return total.value > 0 || activeStatusKey.value ? focusWorkforceItem.value.textColor : '#64748b'
})

const displayDate = computed(() => {
  const parsed = props.date ? new Date(`${props.date}T00:00:00`) : new Date()
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
})

const ariaLabel = computed(() => {
  if (isLeaveMode.value && leaveItems.value.length) {
    return `On Leave breakdown — ${leaveItems.value.map((item) => `${item.label}: ${item.count}`).join(', ')}`
  }
  return items.value.map((item) => `${item.label}: ${item.value}`).join(', ')
})

function cancelRingFrames() {
  if (ringFrameA) cancelAnimationFrame(ringFrameA)
  if (ringFrameB) cancelAnimationFrame(ringFrameB)
  ringFrameA = null
  ringFrameB = null
}

function triggerRingAnimation() {
  cancelRingFrames()
  ringAnimated.value = false
  ringFrameA = requestAnimationFrame(() => {
    ringFrameB = requestAnimationFrame(() => {
      ringAnimated.value = true
    })
  })
}

function toggleStatus(key) {
  selectedLeave.value = ''
  hoveredLeave.value = ''
  selected.value = selected.value === key ? '' : key
}

function toggleLeave(key) {
  selectedLeave.value = selectedLeave.value === key ? '' : key
}

function handleSegmentClick(key) {
  if (isLeaveMode.value) {
    toggleLeave(key)
  } else {
    toggleStatus(key)
  }
}

function handleSegmentHover(key) {
  if (isLeaveMode.value) {
    hoveredLeave.value = key
  } else {
    hovered.value = key
  }
}

watch(isLeaveMode, () => {
  if (animated.value) {
    triggerRingAnimation()
  }
})

function countUp(target) {
  if (frame) cancelAnimationFrame(frame)
  const start = performance.now()
  const duration = 900
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - t, 3)
    displayCounts.value = Object.fromEntries(
      Object.entries(target).map(([key, value]) => [key, Math.round(value * eased)]),
    )
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

function load() {
  cancelRingFrames()
  if (frame) cancelAnimationFrame(frame)
  animated.value = false
  ringAnimated.value = false
  if (props.loading) {
    counts.value = { present: 0, absent: 0, on_leave: 0 }
    displayCounts.value = { present: 0, absent: 0, on_leave: 0 }
    return
  }
  counts.value = props.data
    ? {
        present: Number(props.data.present_count) || 0,
        absent: Number(props.data.absent_count) || 0,
        on_leave: Number(props.data.on_leave_count) || 0,
      }
    : { present: 0, absent: 0, on_leave: 0 }
  // Let the reset render first so the ring and bars animate from zero.
  ringFrameA = requestAnimationFrame(() => {
    ringFrameB = requestAnimationFrame(() => {
      animated.value = true
      ringAnimated.value = true
      countUp(counts.value)
    })
  })
}

watch(() => [props.date, props.data, props.loading], load, { immediate: true, deep: true })

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  cancelRingFrames()
})
</script>

<style scoped>
.manpower-card {
  overflow: hidden;
}

.manpower-header {
  padding: 14px 16px 6px;
  background: linear-gradient(110deg, #e9f7ef 0%, #f6fbf8 60%, #ffffff 100%);
}

.manpower-icon {
  color: #1f7a45;
  background: #d6efdf;
}

.manpower-body {
  display: grid;
  grid-template-columns: 162px minmax(0, 1fr);
  align-items: center;
  gap: 20px;
  padding: 18px 16px 20px;
  background: linear-gradient(180deg, #f6fbf8 0%, #ffffff 100%);
}

.donut-wrap {
  position: relative;
  width: 162px;
  height: 162px;
}

.donut {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.donut--loading {
  animation: donut-spin 0.95s linear infinite;
}

.donut-track {
  fill: none;
  stroke: #eef2f5;
  stroke-width: 12;
}

.donut-loading-arc {
  fill: none;
  stroke: #2e9e5b;
  stroke-width: 12;
  stroke-linecap: round;
  opacity: 0.9;
}

@keyframes donut-spin {
  from {
    transform: rotate(-90deg);
  }
  to {
    transform: rotate(270deg);
  }
}

.donut-segment {
  fill: none;
  stroke-width: 12;
  stroke-linecap: butt;
  cursor: pointer;
  outline: none;
  transition:
    stroke-dasharray 0.85s cubic-bezier(0.22, 1, 0.36, 1),
    stroke 0.25s ease,
    opacity 0.2s ease,
    stroke-width 0.2s ease;
}

.donut-segment:hover,
.donut-segment:focus-visible,
.donut-segment.active {
  stroke-width: 15;
}

.donut-segment.dimmed {
  opacity: 0.24;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 22px;
  text-align: center;
  pointer-events: none;
}

.donut-loading-text {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.02em;
}

.donut-value {
  font-size: 25px;
  font-weight: 800;
  line-height: 1.05;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
  transition: color 0.2s ease;
}

.donut-value--compact {
  font-size: 20px;
}

.donut-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  max-width: 100%;
  margin-top: 5px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.2;
  color: #64748b;
  transition: color 0.2s ease;
}

.donut-label-text {
  overflow-wrap: anywhere;
}

.donut-label-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.manpower-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.legend-row {
  padding: 6px 9px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  user-select: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.legend-row:hover {
  background: #f8fafc;
  border-color: #e2e8f0;
}

.legend-row:focus-visible {
  outline: 2px solid #2e9e5b;
  outline-offset: 2px;
}

.legend-row.selected {
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
}

.legend-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  transition: color 0.2s ease;
}

.leave-expand-icon {
  color: #94a3b8;
  transition:
    transform 0.22s ease,
    color 0.2s ease;
}

.legend-row.active .leave-expand-icon,
.leave-expand-icon--open {
  color: #b76e00;
}

.leave-expand-icon--open {
  transform: rotate(180deg);
}

.legend-value {
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
  transition: color 0.2s ease;
}

.legend-bar {
  height: 5px;
  margin-top: 4px;
  border-radius: 999px;
  background: #eef2f5;
  overflow: hidden;
}

.legend-bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: width 1s cubic-bezier(0.22, 1, 0.36, 1);
}

.legend-bar-fill--min {
  min-width: 6px;
}

.leave-breakdown {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed rgba(183, 110, 0, 0.24);
  cursor: default;
}

.leave-color-bar {
  display: flex;
  gap: 2px;
  height: 4px;
  margin-bottom: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.6);
}

.leave-color-bar-segment {
  height: 100%;
  min-width: 6px;
  border-radius: 999px;
  transition: opacity 0.2s ease;
}

.leave-color-bar-segment.dimmed {
  opacity: 0.28;
}

.leave-breakdown-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-height: 156px;
  overflow-y: auto;
}

.leave-breakdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 4px 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  text-align: left;
  transition:
    background 0.18s ease,
    border-color 0.18s ease;
}

.leave-breakdown-item:hover {
  background: #ffffff;
  border-color: #f1dec0;
}

.leave-breakdown-item:focus-visible {
  outline: 2px solid #f5a524;
  outline-offset: 1px;
}

.leave-breakdown-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.leave-color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.leave-type-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.leave-type-count {
  font-size: 12px;
  font-weight: 800;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.leave-breakdown-empty {
  padding: 2px 4px;
  font-size: 11.5px;
  font-weight: 500;
  color: #78716c;
}

.manpower-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
}

@media (max-width: 440px) {
  .manpower-body {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 14px;
  }

  .manpower-legend {
    width: 100%;
  }
}
</style>
