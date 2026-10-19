<template>
  <q-page class="reports-page q-pa-md q-pa-lg-lg">
    <!-- Page Header -->
    <div class="row items-center justify-between q-mb-md">
      <PageTitle
        title="Reports"
        subtitle="Generate and export personnel reports"
        class="q-mb-none"
      />

      <!-- Header Actions -->
      <div class="row items-center q-gutter-sm">
        <q-btn
          outline
          color="primary"
          :label="`Columns (${activeColumns.length})`"
          class="column-picker-btn text-weight-medium"
          @click="columnDrawerOpen = true"
        >
        </q-btn>

        <q-btn
          unelevated
          color="primary"
          icon="download"
          label="Export to Excel (.xlsx)"
          :disable="loading || activeColumns.length === 0 || totalRecords === 0"
          class="export-btn text-weight-bold"
          @click="openExportDialog"
        >
          <q-tooltip v-if="activeColumns.length === 0">Select at least one column</q-tooltip>
          <q-tooltip v-else-if="totalRecords === 0">No records match current criteria</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Filter Controls Card -->
    <div class="report-filters-card q-mb-md q-pa-md">
      <!-- Filter Input Fields -->
      <div class="row q-col-gutter-sm q-pt-xs">
        <!-- Office / Department -->
        <div class="col-12 col-sm-6 col-md-4">
          <q-select
            v-model="filters.office"
            dense
            outlined
            clearable
            options-dense
            use-input
            input-debounce="0"
            emit-value
            map-options
            :option-label="
              (opt) =>
                typeof opt === 'string' ? opt : opt?.description || opt?.name || opt?.label || ''
            "
            :option-value="
              (opt) =>
                typeof opt === 'string' ? opt : opt?.description || opt?.name || opt?.value || ''
            "
            label="Office"
            class="bg-white"
            :options="filteredOfficeOptions"
            @filter="filterOffices"
            @update:model-value="fetchPreviewData"
          >
            <template #no-option>
              <q-item>
                <q-item-section class="text-grey-6 text-caption">No offices found</q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>

        <!-- Employment Status -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="filters.status"
            dense
            outlined
            clearable
            options-dense
            emit-value
            map-options
            :option-label="
              (opt) =>
                typeof opt === 'string' ? opt : opt?.description || opt?.name || opt?.label || ''
            "
            :option-value="
              (opt) =>
                typeof opt === 'string' ? opt : opt?.description || opt?.name || opt?.value || ''
            "
            label="Employment Status"
            class="bg-white"
            :options="statusOptions"
            @update:model-value="fetchPreviewData"
          />
        </div>

        <!-- Sex Filter -->
        <div class="col-12 col-sm-6 col-md-2">
          <q-select
            v-model="filters.sex"
            dense
            outlined
            clearable
            options-dense
            label="Sex"
            class="bg-white"
            :options="['Male', 'Female']"
            @update:model-value="fetchPreviewData"
          />
        </div>

        <!-- Date Range (Appointment/From - To) -->
        <div class="col-12 col-sm-6 col-md-3">
          <q-input
            v-model="dateRangeLabel"
            dense
            outlined
            readonly
            label="Appointment Date Range"
            class="bg-white cursor-pointer"
          >
            <template #prepend>
              <q-icon name="event" size="18px" color="grey-6" />
            </template>

            <template #append>
              <q-icon
                v-if="normalizedDateRange.from || normalizedDateRange.to"
                name="close"
                size="16px"
                class="cursor-pointer"
                @click.stop="clearFilter('date')"
              />
            </template>

            <q-popup-proxy transition-show="scale" transition-hide="scale">
              <q-date
                v-model="filters.dateRange"
                range
                mask="YYYY-MM-DD"
                color="primary"
                @update:model-value="fetchPreviewData"
              >
                <div class="row items-center justify-end q-gutter-sm">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-input>
        </div>
      </div>

      <!-- Active Filter Chips Row -->
      <div v-if="activeFilterCount > 0" class="row items-center q-gutter-xs q-mt-sm">
        <span class="text-caption text-grey-6 text-weight-medium q-mr-xs">Active Filters:</span>

        <q-chip
          v-if="filters.office"
          removable
          dense
          color="blue-1"
          text-color="blue-9"
          class="filter-chip"
          @remove="clearFilter('office')"
        >
          {{
            typeof filters.office === 'object'
              ? filters.office?.description || filters.office?.name
              : filters.office
          }}
        </q-chip>

        <q-chip
          v-if="filters.status"
          removable
          dense
          color="amber-1"
          text-color="amber-10"
          class="filter-chip"
          @remove="clearFilter('status')"
        >
          {{
            typeof filters.status === 'object'
              ? filters.status?.description || filters.status?.name
              : filters.status
          }}
        </q-chip>

        <q-chip
          v-if="filters.sex"
          removable
          dense
          color="purple-1"
          text-color="purple-9"
          class="filter-chip"
          @remove="clearFilter('sex')"
        >
          {{ filters.sex }}
        </q-chip>

        <q-chip
          v-if="normalizedDateRange.from || normalizedDateRange.to"
          removable
          dense
          color="teal-1"
          text-color="teal-9"
          class="filter-chip"
          @remove="clearFilter('date')"
        >
          {{ formattedDateRange }}
        </q-chip>
      </div>
    </div>

    <!-- Main Workspace Surface -->
    <div class="report-workspace-card">
      <!-- Preview Subheader / Meta Bar -->
      <div class="table-meta-bar row items-center justify-between q-px-md q-py-sm">
        <div class="row items-center q-gutter-x-sm">
          <template v-if="loading && previewRows.length === 0">
            <q-skeleton type="text" width="220px" height="20px" animation="wave" />
          </template>
          <template v-else>
            <span>
              Showing preview of <strong>{{ previewRows.length }}</strong> of
              <strong>{{ totalRecords.toLocaleString() }}</strong> matching records
            </span>
            <span v-if="totalRecords > 50" class="text-caption text-grey-6">
              (Excel export includes all {{ totalRecords.toLocaleString() }} records)
            </span>
          </template>
        </div>

        <div class="row items-center q-gutter-sm">
          <q-btn
            flat
            dense
            round
            icon="refresh"
            color="grey-7"
            :loading="loading"
            class="refresh-btn"
            @click="fetchPreviewData"
          >
            <q-tooltip>Refresh preview data</q-tooltip>
          </q-btn>
        </div>
      </div>

      <!-- Interactive Preview Table -->
      <div class="table-container">
        <q-table
          v-if="loading || activeColumns.length > 0"
          flat
          dense
          v-model:pagination="tablePagination"
          :rows="displayRows"
          :columns="tableColumns"
          row-key="control_no"
          :loading="loading"
          :rows-per-page-options="[25, 50]"
          class="report-preview-table"
          no-data-label="No records match current criteria."
        >
          <!-- Custom Header -->
          <template #header="props">
            <q-tr :props="props" class="table-header-row">
              <q-th
                v-for="col in props.cols"
                :key="col.name"
                :props="props"
                class="table-header-cell"
                :style="
                  col.name === 'id'
                    ? 'width: 54px; min-width: 54px; max-width: 54px; text-align: center;'
                    : ''
                "
              >
                {{ col.label }}
              </q-th>
            </q-tr>
          </template>

          <!-- Custom Loading Skeleton Rows -->
          <template #body="props">
            <q-tr v-if="loading" :props="props" class="table-skeleton-row">
              <q-td
                v-for="col in props.cols"
                :key="col.name"
                :props="props"
                class="q-pa-sm"
                :style="
                  col.name === 'id' ? 'width: 54px; min-width: 54px; text-align: center;' : ''
                "
              >
                <div v-if="col.name === 'id'" class="flex flex-center">
                  <q-skeleton type="rect" width="22px" height="14px" animation="wave" />
                </div>
                <div v-else-if="col.type === 'currency'" class="row items-center justify-end">
                  <q-skeleton type="text" width="75px" height="16px" animation="wave" />
                </div>
                <div v-else-if="col.name === 'status'" class="row items-center justify-start">
                  <q-skeleton type="QBadge" width="68px" height="20px" animation="wave" />
                </div>
                <div v-else class="row items-center">
                  <q-skeleton
                    type="text"
                    :width="
                      col.name.startsWith('name')
                        ? '140px'
                        : col.name === 'office'
                          ? '120px'
                          : '85px'
                    "
                    height="16px"
                    animation="wave"
                  />
                </div>
              </q-td>
            </q-tr>

            <q-tr v-else :props="props" class="table-body-row">
              <q-td
                v-for="col in props.cols"
                :key="col.name"
                :props="props"
                :class="{
                  'text-center font-mono text-grey-8': col.name === 'id',
                  'text-right num-cell': col.type === 'currency',
                  'font-mono text-grey-9 text-weight-medium': col.name === 'control_no',
                }"
                :style="col.name === 'id' ? 'width: 54px; min-width: 54px; max-width: 54px' : ''"
              >
                <template v-if="col.name === 'id'">
                  {{
                    col.value ||
                    (props.pageIndex !== undefined ? props.pageIndex + 1 : props.rowIndex + 1)
                  }}
                </template>
                <template v-else-if="col.name === 'status'">
                  <span :class="getStatusBadgeClass(col.value)">
                    {{ col.value || '—' }}
                  </span>
                </template>
                <template v-else-if="col.type === 'currency'">
                  {{ formatCurrency(col.value) }}
                </template>
                <template v-else>
                  {{ col.value || '—' }}
                </template>
              </q-td>
            </q-tr>
          </template>

          <!-- Empty State -->
          <template #no-data>
            <div v-if="!loading" class="empty-state-box full-width column items-center q-py-xl">
              <div class="empty-icon-circle q-mb-sm">
                <q-icon name="search_off" size="32px" class="text-grey-5" />
              </div>
              <div class="text-subtitle1 text-weight-bold text-grey-8">No matching records</div>
              <div class="text-caption text-grey-6 q-mb-md">
                Try adjusting or clearing your active filters.
              </div>
              <q-btn
                v-if="activeFilterCount > 0"
                unelevated
                dense
                no-caps
                color="primary"
                icon="filter_alt_off"
                label="Clear All Filters"
                class="q-px-md"
                @click="resetFilters"
              />
            </div>
          </template>
        </q-table>

        <!-- Empty State: Zero Columns Selected -->
        <div
          v-else-if="!loading && activeColumns.length === 0"
          class="empty-state-box full-width column items-center q-py-xl"
        >
          <div class="empty-icon-circle q-mb-sm">
            <q-icon name="view_column" size="32px" class="text-grey-5" />
          </div>
          <div class="text-subtitle1 text-weight-bold text-grey-8">No columns selected</div>
          <div class="text-caption text-grey-6 q-mb-md">
            Select at least one column to display and preview personnel records.
          </div>
          <div class="row items-center q-gutter-sm">
            <q-btn
              unelevated
              dense
              no-caps
              color="primary"
              icon="view_column"
              label="Choose Columns"
              class="q-px-md"
              @click="columnDrawerOpen = true"
            />
            <q-btn
              flat
              dense
              no-caps
              color="grey-8"
              label="Restore Defaults"
              class="q-px-sm"
              @click="restoreDefaultColumns"
            />
          </div>
        </div>
      </div>

      <!-- Sticky Table Footer with Summary Aggregates -->
      <!-- <div
        v-if="previewRows.length > 0"
        class="workspace-footer row items-center justify-between q-px-md q-py-sm"
      >
        <div class="text-caption text-grey-8">
          Total Matching Records: <strong>{{ totalRecords.toLocaleString() }}</strong>
        </div>
        <div v-if="isColumnActive('rate_mon')" class="text-caption text-grey-8">
          Preview Monthly Salary Sum:
          <strong class="num-cell">{{ formatCurrency(previewMonthlyTotal) }}</strong>
        </div>
      </div> -->
    </div>

    <!-- Column Customization Drawer (Right Slide-over) -->
    <q-dialog
      v-model="columnDrawerOpen"
      position="right"
      maximized
      transition-show="slide-left"
      transition-hide="slide-right"
    >
      <q-card class="column-drawer-panel column no-wrap">
        <!-- Drawer Header -->
        <div class="drawer-header row items-center justify-between q-pa-md border-bottom">
          <div>
            <div class="text-subtitle1 text-weight-bold text-grey-9">Column Settings</div>
            <div class="text-caption text-grey-6">
              {{ activeColumns.length }} of {{ availableColumns.length }} columns selected for
              export
            </div>
          </div>
          <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
        </div>

        <!-- Template Preset Selector Section -->
        <div class="drawer-template-section q-pa-md bg-grey-1 border-bottom">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-weight-bold text-grey-8 row items-center q-gutter-x-xs">
              <span>Report Template</span>
              <span v-if="isPresetModified" class="preset-modified-chip">Modified</span>

              <q-btn
                v-if="isPresetModified"
                flat
                dense
                round
                size="xs"
                icon="undo"
                color="grey-7"
                class="q-ml-xs"
                @click="applyPreset(selectedPreset)"
              >
                <q-tooltip>Revert back to original template layout</q-tooltip>
              </q-btn>
            </span>

            <div class="row items-center q-gutter-x-xs">
              <q-btn
                v-if="selectedPreset && selectedPreset !== 'custom' && isPresetModified"
                flat
                dense
                no-caps
                size="sm"
                color="positive"
                icon="save"
                label="Update"
                class="q-px-xs"
                :disable="activeColumns.length === 0"
                @click="updateExistingTemplate"
              >
                <q-tooltip v-if="activeColumns.length === 0"
                  >Select at least one column to save</q-tooltip
                >
                <q-tooltip v-else>Overwrite this template with current columns & filters</q-tooltip>
              </q-btn>
              <q-btn
                v-if="!selectedPreset || selectedPreset === 'custom'"
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                icon="bookmark_add"
                label="Save as New"
                class="q-px-xs"
                :disable="activeColumns.length === 0"
                @click="openSaveTemplateDialog"
              >
                <q-tooltip v-if="activeColumns.length === 0"
                  >Select at least one column to save</q-tooltip
                >
                <q-tooltip v-else>Save current columns and filters as a new template</q-tooltip>
              </q-btn>
            </div>
          </div>

          <q-select
            v-model="selectedPreset"
            dense
            outlined
            options-dense
            :options="presetOptions"
            emit-value
            map-options
            clearable
            placeholder="Select a saved template..."
            class="template-select-field bg-white no-uppercase"
            popup-content-class="no-uppercase"
            @update:model-value="applyPreset"
          >
            <template #prepend>
              <q-icon name="layers" size="18px" color="primary" />
            </template>

            <template #option="scope">
              <q-item v-bind="scope.itemProps" class="items-center">
                <q-item-section>
                  <q-item-label class="text-body2 text-grey-9">{{ scope.opt.label }}</q-item-label>
                  <q-item-label caption class="text-grey-6">
                    {{ scope.opt.columnsCount }} columns
                    <span v-if="scope.opt.hasFilters">• with filters</span>
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    v-if="!scope.opt.isCustomDefault"
                    flat
                    round
                    dense
                    size="xs"
                    icon="delete_outline"
                    color="negative"
                    @click.stop="confirmDeleteTemplate(scope.opt)"
                  >
                    <q-tooltip>Delete template</q-tooltip>
                  </q-btn>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>

        <!-- Drawer Navigation Tabs -->
        <q-tabs
          v-model="drawerTab"
          dense
          class="text-grey-7 bg-grey-1"
          active-color="primary"
          indicator-color="primary"
          align="justify"
        >
          <q-tab
            name="order"
            label="Column Order"
            :badge="activeColumns.length ? String(activeColumns.length) : ''"
          />
          <q-tab name="categories" label="Browse All Fields" />
        </q-tabs>

        <q-separator />

        <!-- Tab Panels -->
        <q-tab-panels v-model="drawerTab" animated class="col scroll q-pa-none">
          <!-- Tab 1: Reorder Active Columns -->
          <q-tab-panel name="order" class="q-pa-md">
            <div class="row items-center justify-between q-mb-sm">
              <span class="text-caption text-weight-bold text-uppercase text-grey-7">
                <!-- Column Order (Left to Right) -->
              </span>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="negative"
                label="Clear All"
                @click="deselectAllColumns"
              />
            </div>

            <div v-if="activeColumns.length === 0" class="text-center q-py-xl text-grey-6">
              <q-icon name="view_column" size="36px" class="text-grey-4 q-mb-sm" />
              <div class="text-caption">No columns currently active.</div>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                label="Restore Defaults"
                class="q-mt-xs"
                @click="restoreDefaultColumns"
              />
            </div>

            <div
              v-else
              class="column-order-list"
              :class="{ 'is-dragging': draggedIndex !== null }"
              @dragover.prevent="onContainerDragOver"
              @drop.prevent="onContainerDrop"
            >
              <div
                v-for="(col, index) in activeColumns"
                :key="col.key"
                draggable="true"
                class="column-order-row row items-center justify-between q-py-xs q-px-sm rounded-borders"
                :class="{
                  'dragging-row': draggedIndex === index,
                  'drag-over-row': dragOverIndex === index,
                }"
                @dragstart="onDragStart($event, index)"
                @dragover.prevent="onDragOver($event, index)"
                @dragenter.prevent="dragOverIndex = index"
                @dragleave="onDragLeave($event, index)"
                @drop="onDrop(index)"
                @dragend="onDragEnd"
              >
                <div class="row items-center q-gutter-x-sm col ellipsis q-mr-sm">
                  <div class="drag-handle-container flex flex-center">
                    <q-icon name="drag_indicator" size="18px" class="drag-handle" />
                  </div>
                  <span class="column-rank-pill">{{ index + 1 }}</span>
                  <span class="text-body2 text-grey-9 text-weight-medium ellipsis">{{
                    getColumnDisplayLabel(col)
                  }}</span>
                  <span
                    v-if="getColumnHint(col)"
                    class="text-caption text-grey-6 font-mono ellipsis"
                    style="font-size: 11px"
                  >
                    ({{ getColumnHint(col) }})
                  </span>
                </div>
                <div class="row items-center q-gutter-x-none no-wrap action-buttons">
                  <q-btn
                    flat
                    dense
                    round
                    size="xs"
                    icon="keyboard_arrow_up"
                    color="grey-8"
                    :disable="index === 0"
                    @click="moveColumn(index, -1)"
                  >
                    <q-tooltip>Shift earlier</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    dense
                    round
                    size="xs"
                    icon="keyboard_arrow_down"
                    color="grey-8"
                    :disable="index === activeColumns.length - 1"
                    @click="moveColumn(index, 1)"
                  >
                    <q-tooltip>Shift later</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    dense
                    round
                    size="xs"
                    icon="close"
                    color="negative"
                    @click="toggleColumn(col.key)"
                  >
                    <q-tooltip>Remove column</q-tooltip>
                  </q-btn>
                </div>
              </div>
            </div>
          </q-tab-panel>

          <!-- Tab 2: Categorized Column Tree -->
          <q-tab-panel name="categories" class="q-pa-md">
            <!-- Search & Bulk Controls -->
            <q-input
              v-model="columnSearch"
              dense
              outlined
              clearable
              placeholder="Search column names or keys..."
              class="q-mb-sm bg-white"
            >
              <template #prepend>
                <q-icon name="search" size="18px" color="grey-6" />
              </template>
            </q-input>

            <!-- Polished Quick Actions Bar -->
            <div class="field-actions-bar row items-center justify-between q-mb-sm q-px-xs">
              <div class="row items-center q-gutter-x-xs">
                <q-btn
                  flat
                  dense
                  no-caps
                  size="sm"
                  color="primary"
                  icon="select_all"
                  label="Select All"
                  class="action-pill-btn"
                  @click="selectAllColumns"
                >
                  <q-tooltip>Select all available fields</q-tooltip>
                </q-btn>
                <span class="action-bar-divider" />
                <q-btn
                  flat
                  dense
                  no-caps
                  size="sm"
                  color="grey-7"
                  icon="deselect"
                  label="Deselect All"
                  class="action-pill-btn"
                  @click="deselectAllColumns"
                >
                  <q-tooltip>Clear all selected fields</q-tooltip>
                </q-btn>
              </div>

              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="grey-8"
                icon="restart_alt"
                label="Reset"
                class="action-pill-btn reset-btn"
                @click="restoreDefaultColumns"
              >
                <q-tooltip>Restore default column layout</q-tooltip>
              </q-btn>
            </div>

            <!-- Categories Group List matching userAccessPage style -->
            <div v-if="filteredCategories.length > 0" class="field-categories-wrap">
              <div
                v-for="category in filteredCategories"
                :key="category.id"
                class="field-category-group"
              >
                <!-- Group Header Row with Expand Chevron & Tri-state Checkbox -->
                <div
                  class="module-group-row row items-center justify-between no-wrap"
                  @click="toggleCategory(category.id)"
                >
                  <div class="row items-center no-wrap col ellipsis">
                    <q-icon
                      name="chevron_right"
                      size="18px"
                      class="module-group-arrow q-mr-sm"
                      :class="{ 'module-group-arrow--open': expandedCategories[category.id] }"
                    />
                    <q-checkbox
                      dense
                      size="sm"
                      color="primary"
                      class="q-mr-sm pds-checkbox"
                      :model-value="
                        categoryIndeterminate(category) ? null : categoryAllChecked(category)
                      "
                      @click.stop="toggleCategoryAll(category)"
                    >
                      <q-tooltip>
                        {{
                          categoryAllChecked(category)
                            ? `Deselect all fields in ${category.label}`
                            : `Select all fields in ${category.label}`
                        }}
                      </q-tooltip>
                    </q-checkbox>
                    <span class="module-group-title text-weight-bold ellipsis">{{
                      category.label
                    }}</span>
                  </div>

                  <div class="text-caption text-grey-6 font-mono text-weight-medium q-ml-sm">
                    {{ countActiveInCategory(category) }}/{{ category.columns.length }}
                  </div>
                </div>

                <!-- Field items in Category -->
                <q-slide-transition>
                  <div v-show="expandedCategories[category.id]" class="category-fields-list">
                    <div
                      v-for="col in category.columns"
                      :key="col.key"
                      class="module-row row items-center justify-between cursor-pointer"
                      :class="{ 'module-row--active': isColumnActive(col.key) }"
                      @click="toggleColumn(col.key)"
                    >
                      <div class="row items-center q-gutter-x-sm col ellipsis q-mr-sm">
                        <q-checkbox
                          :model-value="isColumnActive(col.key)"
                          dense
                          size="sm"
                          color="primary"
                          class="pds-checkbox no-pointer-events"
                        />
                        <span class="text-body2 text-grey-9 ellipsis text-weight-medium">
                          {{ getColumnDisplayLabel(col) }}
                        </span>
                        <span
                          v-if="getColumnHint(col)"
                          class="text-caption text-grey-6 ellipsis"
                          style="font-size: 11px"
                        >
                          ({{ getColumnHint(col) }})
                        </span>
                      </div>
                    </div>
                  </div>
                </q-slide-transition>
              </div>
            </div>

            <!-- Empty Search State -->
            <div v-else class="text-center q-py-xl text-grey-6">
              <q-icon name="search_off" size="32px" class="text-grey-4 q-mb-sm" />
              <div class="text-caption">
                No fields match "<strong>{{ columnSearch }}</strong
                >"
              </div>
              <q-btn
                flat
                dense
                no-caps
                size="sm"
                color="primary"
                label="Clear search"
                class="q-mt-xs"
                @click="columnSearch = ''"
              />
            </div>
          </q-tab-panel>
        </q-tab-panels>

        <!-- Drawer Footer -->
        <q-separator />
        <div class="row items-center justify-between q-pa-md bg-grey-1">
          <span
            :class="
              activeColumns.length > 0
                ? 'text-caption text-grey-7'
                : 'text-caption text-negative text-weight-medium'
            "
          >
            {{
              activeColumns.length > 0
                ? `${activeColumns.length} column${activeColumns.length === 1 ? '' : 's'} ready`
                : 'Select at least 1 column'
            }}
          </span>
          <q-btn
            unelevated
            color="primary"
            label="Apply"
            :disable="activeColumns.length === 0"
            v-close-popup
          />
        </div>
      </q-card>
    </q-dialog>

    <!-- Export Confirmation & Options Modal -->
    <q-dialog v-model="exportModalOpen">
      <q-card style="width: 460px; max-width: 95vw" class="rounded-dialog-card">
        <q-card-section class="row items-center justify-between border-bottom q-py-sm q-px-md">
          <div class="row items-center q-gutter-x-sm">
            <q-icon name="description" size="20px" class="text-primary" />
            <span class="text-subtitle1 text-weight-bold text-grey-9">Export Settings (.xlsx)</span>
          </div>
          <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-md q-gutter-y-sm">
          <q-input
            v-model="exportOptions.title"
            dense
            outlined
            label="Report Title"
            placeholder="e.g. Personnel Records & Service History"
            class="bg-white"
          />

          <q-input
            v-model="exportOptions.fileName"
            dense
            outlined
            label="File Name"
            placeholder="Export file name"
            class="bg-white"
          >
            <template #append>
              <span class="text-caption text-grey-6">.xlsx</span>
            </template>
          </q-input>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md bg-grey-1">
          <q-btn flat label="Cancel" color="grey-8" v-close-popup />
          <q-btn
            unelevated
            color="primary"
            :label="exporting ? 'Exporting...' : 'Download'"
            :loading="exporting"
            :disable="
              !exportOptions.fileName ||
              !exportOptions.fileName.trim() ||
              activeColumns.length === 0
            "
            @click="executeExport"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Save Report Template Dialog -->
    <q-dialog v-model="saveCustomPresetDialog">
      <q-card style="min-width: 400px; max-width: 95vw" class="rounded-dialog-card">
        <q-card-section class="row items-center justify-between border-bottom q-py-sm q-px-md">
          <div class="text-subtitle1 text-weight-bold text-grey-9">Save Report Template</div>
          <q-btn flat round dense icon="close" color="grey-7" v-close-popup />
        </q-card-section>
        <q-card-section class="q-pa-md">
          <p class="text-caption text-grey-7 q-mb-sm">
            Save current {{ activeColumns.length }} selected columns and arrangement for quick
            access.
          </p>

          <q-input
            v-model="newPresetName"
            dense
            outlined
            autofocus
            label="Template Name"
            placeholder="e.g. Monthly Remittance Roster"
            class="bg-white q-mb-sm no-uppercase"
          />

          <q-checkbox
            v-model="saveTemplateWithFilters"
            dense
            label="Include currently active filters in template"
            color="primary"
            class="text-caption text-grey-8"
          />
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat label="Cancel" color="grey-8" v-close-popup />
          <q-btn
            unelevated
            color="primary"
            label="Save Template"
            :loading="savingTemplate"
            :disable="!newPresetName.trim() || activeColumns.length === 0"
            @click="saveNewTemplate"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useQuasar, date } from 'quasar'
import PageTitle from '@/components/common/PageTitle.vue'
import { useReportsStore } from '@/stores/reportsStore'
import reportService from '@/services/reportService'
import lookupService from '@/services/lookupService'
import { exportToExcel } from '@/utils/excelExport'

const $q = useQuasar()
const reportsStore = useReportsStore()

// State
const loading = ref(true)
const exporting = ref(false)
const columnDrawerOpen = ref(false)
const exportModalOpen = ref(false)
const saveCustomPresetDialog = ref(false)
const newPresetName = ref('')
const saveTemplateWithFilters = ref(true)
const savingTemplate = ref(false)
const columnSearch = ref('')
const drawerTab = ref('order')

const selectedPreset = ref('custom')

// Unified Schema from backend
const rawSchema = ref(null)

// Active column keys in order
const activeColumnKeys = ref([])

// Filters
const filters = ref({
  office: null,
  status: null,
  sex: null,
  civil_status: null,
  dateRange: { from: '', to: '' },
})

const normalizedDateRange = computed(() => {
  const dr = filters.value.dateRange
  if (typeof dr === 'string') {
    return { from: dr, to: dr }
  }
  return {
    from: dr?.from || '',
    to: dr?.to || dr?.from || '',
  }
})

function formatDateStr(dateStr) {
  if (!dateStr) return ''
  const parsed = date.extractDate(dateStr, 'YYYY-MM-DD')
  return date.isValid(parsed) ? date.formatDate(parsed, 'MMM D, YYYY') : dateStr
}

const formattedDateRange = computed(() => {
  const { from, to } = normalizedDateRange.value
  if (!from && !to) return ''
  const formattedFrom = formatDateStr(from)
  const formattedTo = formatDateStr(to)
  if (formattedFrom && formattedTo && formattedFrom !== formattedTo) {
    return `${formattedFrom} to ${formattedTo}`
  }
  return formattedFrom || formattedTo
})

const dateRangeLabel = computed({
  get() {
    const { from, to } = normalizedDateRange.value
    if (!from && !to) return ''
    if (from && to && from !== to) return `${from} - ${to}`
    return from || to
  },
  set(value) {
    const [from = '', to = ''] = String(value || '')
      .split(/\s*-\s*/)
      .map((date) => date.trim())
    filters.value.dateRange = { from, to: to || from }
  },
})

// Export Options Modal state
const exportOptions = ref({
  title: 'Personnel Records & Service History',
  fileName: '',
  includeBanner: true,
  includeFilters: true,
})

// Lookup options
const officeOptions = ref([])
const filteredOfficeOptions = ref([])
const statusOptions = ref(['Regular', 'Casual', 'Contractual', 'Honorarium'])

// Data Preview
const previewRows = ref([])
const totalRecords = ref(0)
const tablePagination = ref({
  sortBy: null,
  descending: false,
  page: 1,
  rowsPerPage: 25,
})

// When loading, provide skeletal rows so table structure and columns render smoothly
const displayRows = computed(() => {
  if (loading.value) {
    const skeletonCount = previewRows.value.length > 0 ? Math.min(previewRows.value.length, 10) : 8
    return Array.from({ length: skeletonCount }, (_, i) => ({
      control_no: `__skeleton_${i}`,
      id: i + 1,
    }))
  }
  return previewRows.value
})

function sortRows(rows, sortBy, descending) {
  if (!sortBy || !Array.isArray(rows) || rows.length <= 1) {
    return rows
  }
  const colDef = availableColumns.value.find((c) => c.key === sortBy)
  const isCurrencyOrNumber = colDef?.type === 'currency' || colDef?.type === 'number'

  return [...rows].sort((a, b) => {
    let valA = a[sortBy]
    let valB = b[sortBy]

    if (valA === valB) return 0
    if (valA === null || valA === undefined || valA === '') return 1
    if (valB === null || valB === undefined || valB === '') return -1

    const comparison = isCurrencyOrNumber
      ? (Number(valA) || 0) - (Number(valB) || 0)
      : String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: 'base',
        })

    return descending ? -comparison : comparison
  })
}

// Saved custom presets in LocalStorage
const customPresets = ref([])

// All available columns in flat array
const availableColumns = computed(() => {
  if (!rawSchema.value || !rawSchema.value.categories) return []
  const cols = []
  rawSchema.value.categories.forEach((cat) => {
    cat.columns.forEach((col) => {
      cols.push(col)
    })
  })
  return cols
})

// Active column definitions in ordered array
const activeColumns = computed(() => {
  const map = new Map(availableColumns.value.map((c) => [c.key, c]))
  return activeColumnKeys.value.map((k) => map.get(k)).filter(Boolean)
})

// QTable Columns definition
const tableColumns = computed(() => {
  if (activeColumns.value.length > 0) {
    return activeColumns.value.map((col) => ({
      name: col.key,
      label: col.key === 'id' ? '' : getColumnDisplayLabel(col),
      field: col.key,
      align: col.key === 'id' ? 'center' : col.type === 'currency' ? 'right' : 'left',
      sortable: col.key !== 'id',
    }))
  }

  // During initial mount while schema is loading, provide placeholder columns for the skeleton table
  if (loading.value) {
    return [
      { name: 'id', label: '', field: 'id', align: 'center', sortable: false },
      {
        name: 'control_no',
        label: 'Control No.',
        field: 'control_no',
        align: 'left',
        sortable: true,
      },
      { name: 'name1', label: 'Name', field: 'name1', align: 'left', sortable: true },
      {
        name: 'designation',
        label: 'Designation',
        field: 'designation',
        align: 'left',
        sortable: true,
      },
      {
        name: 'status',
        label: 'Employment Status',
        field: 'status',
        align: 'left',
        sortable: true,
      },
      { name: 'office', label: 'Office', field: 'office', align: 'left', sortable: true },
      {
        name: 'rate_mon',
        label: 'Monthly Rate',
        field: 'rate_mon',
        align: 'right',
        sortable: true,
        type: 'currency',
      },
    ]
  }

  return []
})

// Categories filtered by column search in drawer
const filteredCategories = computed(() => {
  if (!rawSchema.value || !rawSchema.value.categories) return []
  const search = columnSearch.value.trim().toLowerCase()
  if (!search) return rawSchema.value.categories

  return rawSchema.value.categories
    .map((cat) => {
      const matchedCols = cat.columns.filter(
        (c) => c.label.toLowerCase().includes(search) || c.key.toLowerCase().includes(search),
      )
      return { ...cat, columns: matchedCols }
    })
    .filter((cat) => cat.columns.length > 0)
})

// Active Filter Count
const activeFilterCount = computed(() => {
  let count = 0
  if (filters.value.office) count++
  if (filters.value.status) count++
  if (filters.value.sex) count++
  if (normalizedDateRange.value.from || normalizedDateRange.value.to) count++
  return count
})

// Aggregate preview monthly salary
// const previewMonthlyTotal = computed(() => {
//   return previewRows.value.reduce((sum, row) => sum + (Number(row.rate_mon) || 0), 0)
// })

// Presets list options
const presetOptions = computed(() => {
  const customOption = {
    label: 'Custom',
    value: 'custom',
    columnsCount: activeColumnKeys.value.length,
    hasFilters: false,
    isCustomDefault: true,
  }

  const saved = customPresets.value.map((p) => ({
    label: p.name,
    value: p.id,
    columnsCount: Array.isArray(p.columns) ? p.columns.length : 0,
    hasFilters: Boolean(
      p.filters &&
      (p.filters.office ||
        p.filters.status ||
        p.filters.sex ||
        p.filters.civil_status ||
        p.filters.dateRange?.from ||
        p.filters.dateRange?.to),
    ),
    isCustomDefault: false,
  }))

  return [customOption, ...saved]
})

// Methods
function isColumnActive(key) {
  return activeColumnKeys.value.includes(key)
}

function countActiveInCategory(category) {
  return category.columns.filter((col) => isColumnActive(col.key)).length
}

const expandedCategories = reactive({})

watch(
  filteredCategories,
  (categories) => {
    categories.forEach((cat) => {
      if (!(cat.id in expandedCategories)) {
        expandedCategories[cat.id] = true
      }
    })
  },
  { immediate: true },
)

function toggleCategory(catId) {
  expandedCategories[catId] = !expandedCategories[catId]
}

function categoryAllChecked(category) {
  if (!category || !category.columns || category.columns.length === 0) return false
  return category.columns.every((col) => isColumnActive(col.key))
}

function categoryIndeterminate(category) {
  if (!category || !category.columns || category.columns.length === 0) return false
  const activeCount = countActiveInCategory(category)
  return activeCount > 0 && activeCount < category.columns.length
}

function toggleCategoryAll(category) {
  if (!category || !category.columns) return
  const willSelectAll = !categoryAllChecked(category)
  bulkToggleCategory(category, willSelectAll)
}

function toggleColumn(key) {
  const current = [...activeColumnKeys.value]
  const index = current.indexOf(key)
  if (index > -1) {
    current.splice(index, 1)
  } else {
    if (key === 'id') {
      current.unshift(key)
    } else {
      current.push(key)
    }
  }
  activeColumnKeys.value = current
}

function bulkToggleCategory(category, enable) {
  if (!category || !category.columns) return
  const current = [...activeColumnKeys.value]
  category.columns.forEach((col) => {
    const idx = current.indexOf(col.key)
    if (enable && idx === -1) {
      if (col.key === 'id') {
        current.unshift(col.key)
      } else {
        current.push(col.key)
      }
    } else if (!enable && idx > -1) {
      current.splice(idx, 1)
    }
  })
  activeColumnKeys.value = current
}

function moveColumn(index, offset) {
  const newIndex = index + offset
  if (newIndex < 0 || newIndex >= activeColumnKeys.value.length) return
  const item = activeColumnKeys.value.splice(index, 1)[0]
  activeColumnKeys.value.splice(newIndex, 0, item)
}

// Drag and Drop state for column reordering
const draggedIndex = ref(null)
const dragOverIndex = ref(null)

function onDragStart(event, index) {
  draggedIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function onDragOver(event, index) {
  event.preventDefault()
  if (draggedIndex.value === null) return
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
  if (draggedIndex.value !== index) {
    dragOverIndex.value = index
  }
}

function onContainerDragOver(event) {
  event.preventDefault()
  if (draggedIndex.value === null) return
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

function onContainerDrop() {
  if (draggedIndex.value === null) return
  // If dropped directly onto the container rather than a row, place at the end or preserve target
  if (dragOverIndex.value !== null) {
    onDrop(dragOverIndex.value)
  } else {
    onDragEnd()
  }
}

function onDragLeave(event, index) {
  if (dragOverIndex.value === index) {
    dragOverIndex.value = null
  }
}

function onDrop(targetIndex) {
  const fromIndex = draggedIndex.value
  if (fromIndex !== null && fromIndex !== targetIndex) {
    const item = activeColumnKeys.value.splice(fromIndex, 1)[0]
    activeColumnKeys.value.splice(targetIndex, 0, item)
  }
  draggedIndex.value = null
  dragOverIndex.value = null
}

function onDragEnd() {
  draggedIndex.value = null
  dragOverIndex.value = null
}

function getColumnDisplayLabel(col) {
  if (!col || !col.key) return ''
  if (col.key === 'id') return 'Row No.'
  if (/^name[1-4]$/i.test(col.key)) return 'Name'
  return col.label || col.key
}

function getColumnHint(col) {
  if (!col || !col.key) return ''
  const k = col.key.toLowerCase()
  if (k === 'name1') return 'Last, First Middle'
  if (k === 'name2') return 'First Middle Last'
  if (k === 'name3') return 'Last, First M.'
  if (k === 'name4') return 'First M. Last'
  return ''
}

function selectAllColumns() {
  activeColumnKeys.value = [...new Set(availableColumns.value.map((c) => c.key))]
}

function deselectAllColumns() {
  activeColumnKeys.value = []
}

function restoreDefaultColumns() {
  if (rawSchema.value && rawSchema.value.default_columns) {
    activeColumnKeys.value = [...rawSchema.value.default_columns]
  }
}

function resetFilters() {
  filters.value = {
    office: null,
    status: null,
    sex: null,
    civil_status: null,
    dateRange: { from: '', to: '' },
  }
  fetchPreviewData()
}

function clearFilter(key) {
  if (key === 'date') {
    filters.value.dateRange = { from: '', to: '' }
  } else {
    filters.value[key] = null
  }
  fetchPreviewData()
}

const isPresetModified = computed(() => {
  if (!selectedPreset.value || selectedPreset.value === 'custom') return false
  const preset = customPresets.value.find((p) => String(p.id) === String(selectedPreset.value))
  if (!preset) return false

  const colsMatch = JSON.stringify(preset.columns || []) === JSON.stringify(activeColumnKeys.value)

  if (!colsMatch) return true

  // If preset has saved filters, compare them as well
  if (preset.filters) {
    const pf = preset.filters
    if (filters.value.office !== (pf.office ?? null)) return true
    if (filters.value.status !== (pf.status ?? null)) return true
    if (filters.value.sex !== (pf.sex ?? null)) return true
    if (filters.value.civil_status !== (pf.civil_status ?? null)) return true

    const pFrom = pf.dateRange?.from || ''
    const pTo = pf.dateRange?.to || ''
    const { from: cFrom, to: cTo } = normalizedDateRange.value
    if (cFrom !== pFrom || cTo !== pTo) return true
  }

  return false
})

function applyPreset(presetId) {
  if (!presetId || presetId === 'custom') {
    selectedPreset.value = 'custom'
    return
  }
  const found = customPresets.value.find((p) => String(p.id) === String(presetId))
  if (found) {
    if (Array.isArray(found.columns) && found.columns.length > 0) {
      activeColumnKeys.value = [...found.columns]
    }
    if (found.filters && typeof found.filters === 'object') {
      filters.value = {
        office: found.filters.office ?? null,
        status: found.filters.status ?? null,
        sex: found.filters.sex ?? null,
        civil_status: found.filters.civil_status ?? null,
        dateRange: found.filters.dateRange ? { ...found.filters.dateRange } : { from: '', to: '' },
      }
      fetchPreviewData()
    }
  }
}

function openSaveTemplateDialog() {
  newPresetName.value = ''
  saveTemplateWithFilters.value = true
  saveCustomPresetDialog.value = true
}

async function saveNewTemplate() {
  const name = newPresetName.value.trim()
  if (!name || activeColumns.value.length === 0) return

  savingTemplate.value = true
  try {
    const payload = {
      name,
      columns: [...activeColumnKeys.value],
      filters: saveTemplateWithFilters.value ? { ...filters.value } : null,
    }

    const res = await reportService.createTemplate(payload)
    const created = res.data?.data || res.data

    await loadSavedPresets()
    selectedPreset.value = created?.id || null
    saveCustomPresetDialog.value = false
    newPresetName.value = ''

    $q.notify({
      type: 'positive',
      message: `Template "${name}" saved!`,
      position: 'top-right',
    })
  } catch (err) {
    console.error('Failed to save template', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to save template.',
      position: 'top-right',
    })
  } finally {
    savingTemplate.value = false
  }
}

async function updateExistingTemplate() {
  if (!selectedPreset.value || activeColumns.value.length === 0) return
  const preset = customPresets.value.find((p) => String(p.id) === String(selectedPreset.value))
  if (!preset) return

  try {
    const payload = {
      name: preset.name,
      columns: [...activeColumnKeys.value],
      filters: { ...filters.value },
    }

    await reportService.updateTemplate(preset.id, payload)
    await loadSavedPresets()

    $q.notify({
      type: 'positive',
      message: `Template "${preset.name}" updated!`,
      position: 'top-right',
    })
  } catch (err) {
    console.error('Failed to update template', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to update template.',
      position: 'top-right',
    })
  }
}

function confirmDeleteTemplate(opt) {
  $q.dialog({
    title: 'Delete Template',
    message: `Are you sure you want to delete "${opt.label}"?`,
    cancel: true,
    persistent: true,
    ok: {
      label: 'Delete',
      color: 'negative',
      flat: true,
    },
  }).onOk(async () => {
    try {
      await reportService.deleteTemplate(opt.value)
      if (String(selectedPreset.value) === String(opt.value)) {
        selectedPreset.value = null
      }
      await loadSavedPresets()
      $q.notify({
        type: 'positive',
        message: 'Template deleted.',
        position: 'top-right',
      })
    } catch (err) {
      console.error('Failed to delete template', err)
      $q.notify({
        type: 'negative',
        message: err.response?.data?.message || 'Failed to delete template.',
        position: 'top-right',
      })
    }
  })
}

async function loadSavedPresets() {
  try {
    const res = await reportService.getTemplates()
    customPresets.value = res.data?.data || res.data || []
  } catch (err) {
    console.error('Failed to load templates from server', err)
    customPresets.value = []
  }
}

async function loadSchema() {
  try {
    const data = await reportsStore.fetchSchema()
    if (data) {
      rawSchema.value = data
      restoreDefaultColumns()
    }
  } catch (err) {
    console.error('Failed to load report schema', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to initialize report schema.',
      position: 'top-right',
    })
  }
}

async function loadLookups() {
  try {
    const [officesRes, statusRes] = await Promise.allSettled([
      lookupService.getOffices(),
      lookupService.getEmploymentStatus(),
    ])

    if (officesRes.status === 'fulfilled') {
      const raw = officesRes.value?.data?.data || officesRes.value?.data || []
      if (Array.isArray(raw)) {
        const mapped = raw
          .map((o) =>
            typeof o === 'string'
              ? o.trim()
              : (o?.description || o?.office_name || o?.name || o?.Office || '').trim(),
          )
          .filter(Boolean)
        if (mapped.length > 0) {
          officeOptions.value = [...new Set(mapped)].sort((a, b) => a.localeCompare(b))
          filteredOfficeOptions.value = [...officeOptions.value]
        }
      }
    }

    if (statusRes.status === 'fulfilled') {
      const raw = statusRes.value?.data?.data || statusRes.value?.data || []
      if (Array.isArray(raw)) {
        const mapped = raw
          .map((s) =>
            typeof s === 'string'
              ? s.trim()
              : (s?.description || s?.status_name || s?.name || s?.Status || '').trim(),
          )
          .filter(Boolean)
        if (mapped.length > 0) {
          statusOptions.value = [...new Set(mapped)].sort((a, b) => a.localeCompare(b))
        }
      }
    }
  } catch (err) {
    console.warn('Failed loading lookup options', err)
  }
}

function filterOffices(val, update) {
  if (!val) {
    update(() => {
      filteredOfficeOptions.value = officeOptions.value
    })
    return
  }
  update(() => {
    const needle = val.toLowerCase()
    filteredOfficeOptions.value = officeOptions.value.filter((v) => {
      const text = typeof v === 'string' ? v : v?.description || v?.name || ''
      return text.toLowerCase().includes(needle)
    })
  })
}

async function fetchPreviewData() {
  loading.value = true
  try {
    const { from: dateFrom, to: dateTo } = normalizedDateRange.value
    const officeParam =
      typeof filters.value.office === 'object' && filters.value.office !== null
        ? filters.value.office?.description || filters.value.office?.name
        : filters.value.office || undefined

    const statusParam =
      typeof filters.value.status === 'object' && filters.value.status !== null
        ? filters.value.status?.description || filters.value.status?.name
        : filters.value.status || undefined

    const params = {
      mode: 'preview',
      office: officeParam,
      status: statusParam,
      sex: filters.value.sex || undefined,
      civil_status: filters.value.civil_status || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    }

    const res = await reportService.getData(params)
    previewRows.value = res.data.rows || []
    totalRecords.value = res.data.total || 0
  } catch (err) {
    console.error('Failed to fetch preview data', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to fetch report preview.',
      position: 'top-right',
    })
  } finally {
    loading.value = false
  }
}

function openExportDialog() {
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  exportOptions.value.fileName = `HRIS_Personnel_Report_${dateStamp}`
  exportModalOpen.value = true
}

async function executeExport() {
  const fileName = exportOptions.value.fileName?.trim()
  if (!fileName) {
    $q.notify({
      type: 'warning',
      message: 'Please provide a file name.',
      position: 'top-right',
    })
    return
  }

  if (activeColumns.value.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Please select at least one column for export.',
      position: 'top-right',
    })
    return
  }

  exporting.value = true
  try {
    const { from: dateFrom, to: dateTo } = normalizedDateRange.value
    const officeParam =
      typeof filters.value.office === 'object' && filters.value.office !== null
        ? filters.value.office?.description || filters.value.office?.name
        : filters.value.office || undefined

    const statusParam =
      typeof filters.value.status === 'object' && filters.value.status !== null
        ? filters.value.status?.description || filters.value.status?.name
        : filters.value.status || undefined

    const params = {
      mode: 'export',
      office: officeParam,
      status: statusParam,
      sex: filters.value.sex || undefined,
      civil_status: filters.value.civil_status || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    }

    const res = await reportService.getData(params)
    const rawRows = res.data.rows || []
    const allRows = sortRows(
      rawRows,
      tablePagination.value.sortBy,
      tablePagination.value.descending,
    ).map((row, idx) => ({
      ...row,
      id: idx + 1,
    }))

    const exportedFileName = exportToExcel({
      rows: allRows,
      columns: activeColumns.value,
      title: exportOptions.value.title?.trim() || '',
      datasetName: exportOptions.value.fileName || 'HRIS_Personnel_Report',
    })

    exportModalOpen.value = false

    $q.notify({
      type: 'positive',
      icon: 'file_download_done',
      message: `Exported ${allRows.length.toLocaleString()} records to ${exportedFileName}`,
      position: 'top-right',
    })
  } catch (err) {
    console.error('Export failed', err)
    $q.notify({
      type: 'negative',
      message: err.message || 'Export failed. Please check criteria.',
      position: 'top-right',
    })
  } finally {
    exporting.value = false
  }
}

function formatCurrency(val) {
  if (val === null || val === undefined || isNaN(val) || val === 0) return '—'
  return (
    '₱ ' +
    Number(val).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  )
}

function getStatusBadgeClass(status) {
  if (!status) return 'status-pill-default'
  const s = String(status).toLowerCase()
  if (s.includes('regular') || s.includes('permanent')) return 'status-pill-regular'
  if (s.includes('casual')) return 'status-pill-casual'
  if (s.includes('contractual') || s.includes('job order')) return 'status-pill-contractual'
  if (s.includes('honorarium')) return 'status-pill-honorarium'
  return 'status-pill-default'
}

onMounted(async () => {
  loadSavedPresets()
  await Promise.all([loadSchema(), loadLookups()])
  await fetchPreviewData()
})
</script>

<style scoped>
.reports-page {
  background-color: #f8fafc;
  min-height: 100vh;
}

/* Header Elements */
.header-icon-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: #eaf6ed;
  border: 1px solid #d5ead9;
  border-radius: 8px;
}

.column-picker-btn {
  border-radius: 8px;
  height: 38px;
}

.export-btn {
  border-radius: 8px;
  height: 38px;
  box-shadow: 0 1px 3px rgba(23, 107, 44, 0.25);
  transition: all 0.2s ease;
}

.export-btn:hover {
  box-shadow: 0 4px 6px -1px rgba(23, 107, 44, 0.35);
}

/* Main Filter & Workspace Cards */
.report-filters-card,
.report-workspace-card {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.04);
}

.filter-chip :deep(.q-chip__icon--remove) {
  color: #64748b;
  opacity: 0.75;
  transition:
    opacity 0.15s ease,
    color 0.15s ease;
}

.filter-chip :deep(.q-chip__icon--remove:hover) {
  color: #334155;
  opacity: 1;
}

.report-workspace-card {
  overflow: hidden;
}

.drawer-template-section {
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.template-select-field {
  width: 100%;
}

.table-meta-bar {
  background-color: #ffffff;
  border-bottom: 1px solid #f1f5f9;
}

.preview-badge {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  color: #334155;
  background-color: #f1f5f9;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.table-container {
  overflow-x: auto;
  min-height: 320px;
  max-height: calc(100vh - 320px);
}

.report-preview-table :deep(table) {
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
}

.table-header-row th {
  position: sticky;
  top: 0;
  z-index: 2;
  background-color: #f8fafc;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 10px 14px;
  border-bottom: 2px solid #e2e8f0;
}

.report-preview-table :deep(td) {
  font-size: 13px;
  padding: 8px 14px;
  border-bottom: 1px solid #f1f5f9;
}

.report-preview-table :deep(tr:hover td) {
  background-color: #f8fafc;
}

.report-preview-table :deep(.q-table__bottom) {
  position: sticky;
  bottom: 0;
  z-index: 2;
  background-color: #ffffff;
  border-top: 1px solid #e2e8f0;
}

/* Numeric & Monospace Cells */
.num-cell {
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
  font-weight: 500;
}

.font-mono {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
}

/* Status Pill Styling (subtle, non-jarring tints) */
.status-pill-regular {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background-color: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.status-pill-casual {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background-color: #eff6ff;
  color: #1e40af;
  border: 1px solid #bfdbfe;
}

.status-pill-contractual {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background-color: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
}

.status-pill-honorarium {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background-color: #faf5ff;
  color: #6b21a8;
  border: 1px solid #e9d5ff;
}

.status-pill-default {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  background-color: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
}

/* Workspace Footer */
.workspace-footer {
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

/* Drawer Styling */
.column-drawer-panel {
  width: 480px;
  max-width: 92vw;
  background-color: #ffffff;
}

.column-order-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.column-order-row {
  position: relative;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: grab;
  cursor: -webkit-grab;
  transition: transform 0.18s cubic-bezier(0.2, 0, 0, 1),
              box-shadow 0.18s cubic-bezier(0.2, 0, 0, 1),
              background-color 0.15s ease,
              border-color 0.15s ease,
              opacity 0.15s ease;
  user-select: none;
}

.column-order-row:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.column-order-list.is-dragging,
.column-order-list.is-dragging * {
  cursor: grabbing !important;
  cursor: -webkit-grabbing !important;
}

.column-order-row:active,
.column-order-row:active * {
  cursor: grabbing !important;
  cursor: -webkit-grabbing !important;
}

.column-order-row .action-buttons {
  cursor: default;
}

.drag-handle-container {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  cursor: grab;
  cursor: -webkit-grab;
  transition: background-color 0.15s ease;
}

.drag-handle-container:hover {
  background-color: #f1f5f9;
}

.drag-handle {
  color: #94a3b8;
  cursor: grab;
  cursor: -webkit-grab;
  user-select: none;
  transition: color 0.15s ease;
}

.column-order-row:hover .drag-handle {
  color: #475569 !important;
}

.column-order-row.dragging-row {
  opacity: 0.35;
  background-color: #f8fafc;
  border: 1px dashed #94a3b8 !important;
  transform: scale(0.99);
  cursor: grabbing !important;
  cursor: -webkit-grabbing !important;
}

.column-order-row.dragging-row * {
  cursor: grabbing !important;
  cursor: -webkit-grabbing !important;
}

.column-order-row.drag-over-row {
  border-color: var(--q-primary, #1976d2) !important;
  background-color: rgba(25, 118, 210, 0.05) !important;
  box-shadow: 0 0 0 1px var(--q-primary, #1976d2), 0 4px 12px rgba(25, 118, 210, 0.08) !important;
  transform: translateY(-2px);
}

.column-rank-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.02em;
  transition: all 0.15s ease;
}

.column-order-row:hover .column-rank-pill {
  background-color: #e2e8f0;
  color: #1e293b;
}

/* Polished Bulk Actions Bar */
.field-actions-bar {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 4px 8px;
}

.action-pill-btn {
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 6px;
  padding: 3px 8px;
  transition: all 0.15s ease;
}

.action-pill-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.action-bar-divider {
  display: inline-block;
  width: 1px;
  height: 14px;
  background: #cbd5e1;
  margin: 0 4px;
}

.reset-btn {
  color: #64748b;
}

.reset-btn:hover {
  color: #334155;
}

/* Category Group & Field List (matching userAccessPage componentry) */
.field-categories-wrap {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.field-category-group {
  border-bottom: 1px solid #e5e7eb;
}

.field-category-group:last-child {
  border-bottom: none;
}

.module-group-row {
  cursor: pointer;
  user-select: none;
  background: #fafbfc;
  padding: 10px 14px;
  transition: background-color 0.15s ease;
}

.module-group-row:hover {
  background: #f3f4f6;
}

.module-group-title {
  font-size: 12.5px;
  color: #1f2937;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.module-group-arrow {
  color: #94a3b8;
  transition: transform 0.18s ease;
}

.module-group-arrow--open {
  transform: rotate(90deg);
  color: #1f2937;
}

.module-group-count {
  font-size: 11px;
  font-weight: 700;
  min-width: 22px;
  padding: 2px 7px;
  background: #e2e8f0;
  color: #475569;
}

/* Neutral, monochrome checkbox styling matching userAccessPage */
.pds-checkbox :deep(.q-checkbox__inner) {
  color: #cbd5e1;
}

.pds-checkbox :deep(.q-checkbox__inner--truthy),
.pds-checkbox :deep(.q-checkbox__inner--indet) {
  color: #1f2937;
}

.category-fields-list {
  background: #ffffff;
}

.module-row {
  padding: 8px 14px 8px 40px;
  border-top: 1px solid #f0f2f4;
  transition: background-color 0.12s ease;
  user-select: none;
}

.module-row:hover {
  background: #fafbfc;
}

.module-row--active {
  background: #f8fafc;
}

/* Empty State */
.empty-icon-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #f1f5f9;
}

.export-summary-box {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.rounded-dialog-card {
  border-radius: 12px;
  overflow: hidden;
}

.border-bottom {
  border-bottom: 1px solid #f1f5f9;
}

.preset-modified-chip {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
  line-height: 1;
}

/* Custom Themed Scrollbars */
.table-container::-webkit-scrollbar,
.column-drawer-panel :deep(.scroll)::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.table-container::-webkit-scrollbar-track,
.column-drawer-panel :deep(.scroll)::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.table-container::-webkit-scrollbar-thumb,
.column-drawer-panel :deep(.scroll)::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.table-container::-webkit-scrollbar-thumb:hover,
.column-drawer-panel :deep(.scroll)::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Caret and Selection Theming */
.reports-page ::selection {
  background-color: #dcfce7;
  color: #14532d;
}
</style>
