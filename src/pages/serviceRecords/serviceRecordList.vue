<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <q-card flat bordered class="detail-card q-mb-none">
        <q-card-section class="detail-head">
          <div class="employee-header">
            <div class="employee-identity">
              <q-avatar
                size="64px"
                color="blue-grey-1"
                text-color="primary"
                class="employee-avatar"
              >
                <img
                  v-if="employeeProfilePicture"
                  :src="employeeProfilePicture"
                  alt="Employee profile"
                />
                <span v-else class="text-weight-bold text-h6">
                  {{ getInitials(employeeDisplayName) || '—' }}
                </span>
              </q-avatar>

              <div class="employee-copy">
                <div class="employee-title-row">
                  <div class="employee-name">
                    {{ employeeDisplayName || 'Employee information unavailable' }}
                  </div>
                </div>

                <div class="employee-meta">
                  <q-badge color="blue-1" text-color="primary" class="employee-id-badge">
                    ID #{{ employeeControlNumber || route.params.id }}
                  </q-badge>
                  <span class="employee-meta-item">
                    <q-icon name="cake" size="16px" />
                    {{ employeeBirthdate || 'No birthdate' }}
                  </span>
                  <span class="employee-meta-item">
                    <q-icon name="apartment" size="16px" />
                    {{ employeeBirthplace || 'No birthplace' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="employee-actions">
              <q-btn
                outline
                color="primary"
                icon="folder_open"
                label="Supporting Docs"
                no-caps
                class="create-btn"
                :disable="!documentControlNo"
                @click="openDocumentsDialog"
              >
                <q-tooltip>View supporting documents</q-tooltip>
              </q-btn>
              <q-btn
                v-if="canPrint"
                outline
                color="primary"
                icon="picture_as_pdf"
                class="create-btn"
                :disable="filteredServiceRows.length === 0"
                @click="openExportPreview"
              >
                <q-tooltip>Review PDF to export</q-tooltip>
              </q-btn>
              <q-btn
                v-if="canAdd"
                unelevated
                color="primary"
                icon="add"
                label="New Record"
                class="create-btn"
                @click="openAddDialog"
              />
            </div>
          </div>
        </q-card-section>
      </q-card>
      <!-- <div>
        <div class="text-h5 text-weight-bold text-dark">Service Record List</div>
        <div class="text-caption text-grey-7">
          {{ employeeTitle }}
        </div>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          v-if="canPrint"
          unelevated
          color="secondary"
          icon="picture_as_pdf"
          class="create-btn"
          :disable="filteredServiceRows.length === 0"
          @click="openExportPreview"
        >
          <q-tooltip>Review Pdf to export</q-tooltip>
        </q-btn>
        <q-btn
          v-if="canAdd"
          unelevated
          color="primary"
          icon="add"
          label="New Record"
          class="create-btn"
          @click="openAddDialog"
        />
      </div> -->
    </div>

    <q-card class="card">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4 justify-start">
            <q-input
              v-model="serviceSearchQuery"
              outlined
              dense
              clearable
              placeholder="Search service records..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-md">
            <div class="col-8 col-sm-4 col-md-3">
              <q-input
                v-model="dateRangeLabel"
                outlined
                dense
                readonly
                label="Date Range"
                class="search-input"
              >
                <template #prepend>
                  <q-icon name="event" color="grey-6" />
                </template>
                <template #append>
                  <q-icon
                    v-if="normalizedDateRange.from"
                    name="close"
                    class="cursor-pointer"
                    @click.stop="clearDateRange"
                  />
                </template>
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="filters.dateRange" range mask="YYYY-MM-DD">
                    <div class="row items-center justify-end q-gutter-sm">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-input>
            </div>
            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Status"
                :options="statusFilterOptions"
                class="search-input"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.pendingStatus"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Pending"
                :options="pendingStatusOptions"
                class="search-input"
              />
            </div>
            <div class="items-center justify-center">
              <q-btn flat round dense icon="restart_alt" color="grey-7" @click="resetFilters">
                <q-tooltip>Reset Filters</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <q-table
          flat
          :rows="filteredServiceRows"
          :columns="recordColumns"
          :row-key="getServiceRowKey"
          v-model:pagination="servicePagination"
          :rows-per-page-options="[5, 10, 25, 50]"
          :loading="loading"
          class="pds-table"
          :no-data-label="error || 'No service records found'"
        >
          <template #body-cell-charges="props">
            <q-td :props="props">
              <div :class="['control-badge', pendingBadgeClass(props.row)]">
                <q-icon name="receipt_long" size="14px" class="q-mr-xs text-primary" />
                <span :class="['text-dark', pendingNameClass(props.row)]">
                  {{ props.value || 'No charges' }}
                </span>
                <q-icon
                  v-if="getPendingType(props.row)"
                  :name="
                    getPendingType(props.row) === 'create'
                      ? 'add_circle'
                      : getPendingType(props.row) === 'delete'
                        ? 'remove_circle'
                        : 'create'
                  "
                  :color="
                    getPendingType(props.row) === 'create'
                      ? 'positive'
                      : getPendingType(props.row) === 'delete'
                        ? 'negative'
                        : 'warning'
                  "
                  size="14px"
                  class="q-ml-xs"
                >
                  <q-tooltip>{{ pendingTooltip(props.row) }}</q-tooltip>
                </q-icon>
              </div>
            </q-td>
          </template>

          <template #body-cell-plantcode="props">
            <q-td :props="props">
              <span v-if="props.value" class="font-mono text-weight-medium text-blue-grey-9">
                {{ props.value }}
              </span>
              <span v-else class="text-grey-5">—</span>
            </q-td>
          </template>

          <template #body-cell-status="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-xs no-wrap justify-center">
                <q-badge
                  :color="getStatusColor(props.value)"
                  :label="props.value || 'N/A'"
                  class="q-px-sm q-py-xs"
                  rounded
                />
                <q-icon
                  v-if="getPendingType(props.row)"
                  name="hourglass_top"
                  color="warning"
                  size="16px"
                >
                  <q-tooltip>{{ pendingTooltip(props.row) }}</q-tooltip>
                </q-icon>
              </div>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap q-gutter-xs justify-end">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="viewRecord(props.row)"
                >
                  <q-tooltip>View Service Record</q-tooltip>
                </q-btn>
                <q-btn
                  v-if="canEdit"
                  flat
                  round
                  dense
                  color="warning"
                  icon="edit"
                  :disable="isRowLocked(props.row)"
                  @click="editRecord(props.row)"
                >
                  <q-tooltip>
                    {{
                      isRowLocked(props.row)
                        ? 'Cannot edit while approval is pending'
                        : 'Edit Record'
                    }}
                  </q-tooltip>
                </q-btn>
                <q-btn
                  v-if="canDelete"
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  :disable="isRowLocked(props.row)"
                  @click="confirmDelete(props.row)"
                >
                  <q-tooltip>
                    {{
                      isRowLocked(props.row)
                        ? 'Cannot change while approval is pending'
                        : 'Delete Record'
                    }}
                  </q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </div>

  <ServiceRecordExportDialog
    v-model="exportPreviewOpen"
    :filtered-rows="filteredServiceRows"
    :all-rows="allServiceRows"
    :employee="employee"
  />

  <q-dialog
    v-model="serviceModalOpen"
    :persistent="isFormEditable"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
    @hide="onServiceModalHide"
  >
    <q-card
      class="pds-modal-card column no-wrap"
      :class="{
        'pds-modal-card--view': !isFormEditable,
        'pds-modal-card--with-docs': showDocsPane,
      }"
    >
      <q-card-section
        class="pds-modal-header row items-center justify-between no-wrap q-pa-md border-none"
      >
        <div class="row items-center q-gutter-sm no-wrap overflow-hidden">
          <q-avatar size="36px" class="pds-modal-avatar">
            <q-icon :name="modalIcon" size="20px" />
          </q-avatar>
          <div class="overflow-hidden">
            <div class="text-subtitle1 text-weight-bold text-white leading-tight ellipsis">
              {{ modalTitle }}
            </div>
            <div class="text-caption text-white modal-subtitle ellipsis">
              {{ employeeTitle }}
            </div>
          </div>
        </div>

        <div class="row items-center q-gutter-sm no-wrap">
          <q-btn
            flat
            dense
            no-caps
            color="white"
            :icon="showDocsPane ? 'chevron_right' : 'folder_open'"
            :label="docsToggleLabel"
            class="docs-toggle-btn"
            :class="{ 'docs-toggle-btn--active': showDocsPane }"
            @click="toggleDocsPane"
          >
            <q-tooltip>
              {{
                showDocsPane
                  ? 'Hide supporting documents panel'
                  : 'View supporting documents & browse folders'
              }}
            </q-tooltip>
          </q-btn>
          <q-btn flat round dense icon="close" color="white" @click="closeServiceModal" />
        </div>
      </q-card-section>

      <q-card-section class="col q-pa-none service-form-container row no-wrap relative-position">
        <q-inner-loading
          :showing="formLoading"
          color="primary"
          label="Loading service record..."
          label-class="text-primary text-weight-bold"
          style="z-index: 999; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(2px)"
        />

        <div
          class="col column no-wrap service-main-pane"
          :class="{ 'service-main-pane--hidden-mobile': showDocsPane }"
        >
          <div
            v-if="activePendingRequest"
            class="pending-status-line q-mx-xs q-mt-xs"
            :class="pendingBarClass"
          >
            <q-icon :name="pendingBarIcon" size="16px" class="q-mr-xs" />
            <span class="text-weight-bold">{{ pendingStatusLabel }}</span>
            <span class="text-caption q-ml-xs pending-status-sub"
              >— submitted {{ formatPendingDate(activePendingRequest.requestedAt) }}</span
            >
          </div>

          <div v-if="!isFormEditable" class="service-view">
            <div v-for="section in viewSections" :key="section.title" class="form-section">
              <div class="section-title">
                <q-icon :name="section.icon" size="16px" />
                {{ section.title }}
              </div>
              <div class="view-grid" :class="{ 'view-grid--salary': section.layout === 'salary' }">
                <div
                  v-for="field in section.fields"
                  :key="field.key"
                  class="view-field"
                  :class="{
                    'view-field-pending': isFieldPending(field.key),
                    'view-field--salary-info':
                      section.layout === 'salary' && ['salary_grade', 'step'].includes(field.key),
                    'view-field--rate':
                      section.layout === 'salary' &&
                      ['daily_rate', 'monthly_rate', 'annual_rate'].includes(field.key),
                  }"
                >
                  <div class="view-field-label">{{ field.label }}</div>
                  <div class="view-field-value">
                    {{ viewFieldValue(field.key) }}
                  </div>
                  <div v-if="isFieldPending(field.key)" class="view-field-was">
                    Was: {{ previousValueFor(field.key) }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <q-form v-else class="service-form" @submit.prevent="saveServiceRecord">
            <div class="form-section">
              <div class="section-title">
                <q-icon :name="serviceSectionIcons.assignment" size="16px" />
                Assignment Details
              </div>
              <div class="form-grid1">
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('from_date')" class="pds-field-was"
                    >Was: {{ previousValueFor('from_date') }}</span
                  >
                  <q-input
                    v-model="serviceForm.from_date"
                    outlined
                    dense
                    type="date"
                    label="Date From"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('from_date') }"
                    :readonly="!isFormEditable"
                  />
                </div>
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('to_date')" class="pds-field-was"
                    >Was: {{ previousValueFor('to_date') }}</span
                  >
                  <q-input
                    v-model="serviceForm.to_date"
                    outlined
                    dense
                    type="date"
                    label="Date To"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('to_date') }"
                    :readonly="!isFormEditable"
                  />
                </div>
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('status')" class="pds-field-was"
                    >Was: {{ previousValueFor('status') }}</span
                  >
                  <q-select
                    v-model="serviceForm.status"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Status"
                    :input-value="comboInputs.status"
                    :options="filteredStatusOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('status') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('status', $event)"
                    @update:model-value="selectComboOption('status', $event)"
                    @blur="commitComboInput('status')"
                    @popup-hide="commitComboInput('status')"
                  />
                </div>
                <div class="pds-field-wrap span-3">
                  <span v-if="isFieldPending('designation')" class="pds-field-was"
                    >Was: {{ previousValueFor('designation') }}</span
                  >
                  <q-select
                    v-model="serviceForm.designation"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Designation"
                    :input-value="comboInputs.designation"
                    :options="filteredDesignationOptions"
                    class="pds-field span-3"
                    :class="{ 'pds-field-pending': isFieldPending('designation') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('designation', $event)"
                    @update:model-value="selectComboOption('designation', $event)"
                    @blur="commitComboInput('designation')"
                    @popup-hide="commitComboInput('designation')"
                  />
                </div>
              </div>
              <div class="form-grid">
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('branch')" class="pds-field-was"
                    >Was: {{ previousValueFor('branch') }}</span
                  >
                  <q-select
                    v-model="serviceForm.branch"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Branch"
                    :input-value="comboInputs.branch"
                    :options="filteredBranchOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('branch') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('branch', $event)"
                    @update:model-value="selectComboOption('branch', $event)"
                    @blur="commitComboInput('branch')"
                    @popup-hide="commitComboInput('branch')"
                  />
                </div>
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('office')" class="pds-field-was"
                    >Was: {{ previousValueFor('office') }}</span
                  >
                  <q-select
                    v-model="serviceForm.office"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Office"
                    :input-value="comboInputs.office"
                    :options="filteredOfficeOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('office') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('office', $event)"
                    @update:model-value="selectComboOption('office', $event)"
                    @blur="commitComboInput('office')"
                    @popup-hide="commitComboInput('office')"
                  />
                </div>
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('division')" class="pds-field-was"
                    >Was: {{ previousValueFor('division') }}</span
                  >
                  <q-select
                    v-model="serviceForm.division"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Division"
                    :input-value="comboInputs.division"
                    :options="filteredDivisionOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('division') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('division', $event)"
                    @update:model-value="selectComboOption('division', $event)"
                    @blur="commitComboInput('division')"
                    @popup-hide="commitComboInput('division')"
                  />
                </div>
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('section')" class="pds-field-was"
                    >Was: {{ previousValueFor('section') }}</span
                  >
                  <q-select
                    v-model="serviceForm.section"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Section"
                    :input-value="comboInputs.section"
                    :options="filteredSectionOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('section') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('section', $event)"
                    @update:model-value="selectComboOption('section', $event)"
                    @blur="commitComboInput('section')"
                    @popup-hide="commitComboInput('section')"
                  />
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">
                <q-icon :name="serviceSectionIcons.salary" size="16px" />
                Salary Details
              </div>
              <div class="salary-grid">
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('salary_grade')" class="pds-field-was"
                    >Was: {{ previousValueFor('salary_grade') }}</span
                  >
                  <q-select
                    v-model="serviceForm.salary_grade"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="SG"
                    :input-value="comboInputs.salary_grade"
                    :options="filteredSalaryGradeOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('salary_grade') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('salary_grade', $event)"
                    @update:model-value="selectComboOption('salary_grade', $event)"
                    @blur="commitComboInput('salary_grade')"
                    @popup-hide="commitComboInput('salary_grade')"
                  />
                </div>

                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('step')" class="pds-field-was"
                    >Was: {{ previousValueFor('step') }}</span
                  >
                  <q-select
                    v-model="serviceForm.step"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Step"
                    :input-value="comboInputs.step"
                    :options="filteredStepOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('step') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('step', $event)"
                    @update:model-value="selectComboOption('step', $event)"
                    @blur="commitComboInput('step')"
                    @popup-hide="commitComboInput('step')"
                  />
                </div>

                <div class="pds-field-wrap span-2">
                  <span v-if="isFieldPending('daily_rate')" class="pds-field-was"
                    >Was: {{ previousValueFor('daily_rate') }}</span
                  >
                  <q-input
                    v-model.number="serviceForm.daily_rate"
                    outlined
                    dense
                    type="number"
                    step="0.01"
                    label="Daily Rate"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('daily_rate') }"
                    :readonly="!isFormEditable"
                    @update:model-value="lastRateInput = 'daily'"
                  />
                </div>

                <div class="pds-field-wrap span-2">
                  <span v-if="isFieldPending('monthly_rate')" class="pds-field-was"
                    >Was: {{ previousValueFor('monthly_rate') }}</span
                  >
                  <q-input
                    v-model.number="serviceForm.monthly_rate"
                    outlined
                    dense
                    type="number"
                    step="0.01"
                    label="Monthly Rate"
                    class="pds-field span-2"
                    :class="{ 'pds-field-pending': isFieldPending('monthly_rate') }"
                    :readonly="!isFormEditable"
                    @update:model-value="lastRateInput = 'monthly'"
                  />
                </div>
                <div class="pds-field-wrap span-2">
                  <span v-if="isFieldPending('annual_rate')" class="pds-field-was"
                    >Was: {{ previousValueFor('annual_rate') }}</span
                  >
                  <q-input
                    v-model.number="serviceForm.annual_rate"
                    outlined
                    dense
                    type="number"
                    step="0.01"
                    label="Yearly Rate"
                    class="pds-field span-2"
                    :class="{ 'pds-field-pending': isFieldPending('annual_rate') }"
                    :readonly="!isFormEditable"
                    @update:model-value="lastRateInput = 'annual'"
                  />
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">
                <q-icon :name="serviceSectionIcons.separation" size="16px" />
                Separation & Remarks
              </div>
              <div class="form-grid">
                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('SepDate')" class="pds-field-was"
                    >Was: {{ previousValueFor('SepDate') }}</span
                  >
                  <q-input
                    v-model="serviceForm.SepDate"
                    outlined
                    dense
                    type="date"
                    label="Sep. Date"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('SepDate') }"
                    :readonly="!isFormEditable"
                  />
                </div>

                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('SepCause')" class="pds-field-was"
                    >Was: {{ previousValueFor('SepCause') }}</span
                  >
                  <q-select
                    v-model="serviceForm.SepCause"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Sep. Cause"
                    :input-value="comboInputs.SepCause"
                    :options="filteredSeparationCauseOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('SepCause') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('SepCause', $event)"
                    @update:model-value="selectComboOption('SepCause', $event)"
                    @blur="commitComboInput('SepCause')"
                    @popup-hide="commitComboInput('SepCause')"
                  />
                </div>

                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('LVRemarks')" class="pds-field-was"
                    >Was: {{ previousValueFor('LVRemarks') }}</span
                  >
                  <q-input
                    v-model="serviceForm.LVRemarks"
                    outlined
                    dense
                    label="LV Remarks"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('LVRemarks') }"
                    :readonly="!isFormEditable"
                  />
                </div>

                <div class="pds-field-wrap">
                  <span v-if="isFieldPending('renew')" class="pds-field-was"
                    >Was: {{ previousValueFor('renew') }}</span
                  >
                  <q-input
                    v-model="serviceForm.renew"
                    outlined
                    dense
                    label="Renew"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('renew') }"
                    :readonly="!isFormEditable"
                  />
                </div>

                <div class="pds-field-wrap span-2">
                  <span v-if="isFieldPending('charges')" class="pds-field-was"
                    >Was: {{ previousValueFor('charges') }}</span
                  >
                  <q-select
                    v-model="serviceForm.charges"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Charges"
                    :input-value="comboInputs.charges"
                    :options="filteredChargesOptions"
                    class="pds-field"
                    :class="{ 'pds-field-pending': isFieldPending('charges') }"
                    :readonly="!isFormEditable"
                    @input-value="setComboInput('charges', $event)"
                    @update:model-value="selectComboOption('charges', $event)"
                    @blur="commitComboInput('charges')"
                    @popup-hide="commitComboInput('charges')"
                  />
                </div>
              </div>
            </div>

            <q-card-actions class="service-form-actions row justify-end q-pa-sm q-pb-none">
              <q-btn flat color="grey-8" label="CANCEL" @click="closeServiceModal" />

              <template v-if="canReviewPending">
                <q-btn flat color="negative" label="Reject" @click="openRejectDialog" />
                <q-btn
                  unelevated
                  color="positive"
                  icon="check_circle"
                  label="Approve"
                  :loading="approving"
                  @click="approvePending"
                />
              </template>

              <q-btn
                v-if="isFormEditable"
                unelevated
                color="primary"
                icon="save"
                :label="isCreate ? 'Save' : 'Update'"
                type="submit"
                :loading="saving"
              />
            </q-card-actions>
          </q-form>
        </div>

        <aside v-show="showDocsPane" class="service-docs-aside column no-wrap">
          <EmployeeSupportingDocsPane
            ref="supportingDocsPaneRef"
            :control-no="documentControlNo"
            default-category-key="service_record"
            class="col"
            @close="showDocsPane = false"
            @counts-updated="onSupportingDocCountsUpdated"
          />
        </aside>
      </q-card-section>
    </q-card>
  </q-dialog>

  <q-dialog v-model="confirmEditOpen" backdrop-filter="blur(4px)">
    <q-card style="width: 520px; max-width: 92vw">
      <q-card-section class="row items-center q-gutter-sm">
        <q-icon name="fact_check" color="primary" size="24px" />
        <span class="text-subtitle1 text-weight-bold"
          >Confirm changes before sending for approval</span
        >
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="text-caption text-grey-7 q-mb-sm">
          This won't apply until a superadmin approves it.
        </div>
        <div v-for="row in editDiff" :key="row.label" class="q-mb-sm">
          <div class="text-caption text-weight-bold text-grey-8">{{ row.label }}</div>
          <div class="row items-center q-gutter-sm">
            <div class="col text-negative" style="text-decoration: line-through">
              {{ row.before }}
            </div>
            <q-icon name="arrow_forward" size="16px" />
            <div class="col text-positive text-weight-bold">{{ row.after }}</div>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Back to editing" color="grey-7" @click="confirmEditOpen = false" />
        <q-btn
          unelevated
          color="primary"
          label="Submit for approval"
          :loading="saving"
          @click="confirmSubmitEdit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="deleteDialog" backdrop-filter="blur(4px)">
    <q-card style="width: 400px; max-width: 90vw" class="modal-card">
      <q-card-section class="row items-center q-pb-none">
        <q-avatar icon="warning" color="red-1" text-color="negative" />
        <span class="q-ml-sm text-subtitle1 text-weight-bold">Delete Record</span>
      </q-card-section>

      <q-card-section class="q-pt-sm text-body2 text-grey-8 q-mt-xs">
        <div class="q-px-md">Are you sure you want to delete this service record?</div>
        <div class="text-dark text-weight-bold q-mt-xs q-px-md">
          {{ recordToDelete?.designation || recordToDelete?.charges }}
        </div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <span class="text-caption text-grey-7 q-px-md">
          This won't apply until admin approves it.
        </span>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn v-close-popup flat label="Cancel" color="grey-7" />
        <q-btn
          unelevated
          label="REQUEST DELETE"
          color="negative"
          :loading="deleting"
          @click="executeDelete"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <EmployeeDocumentsDialog
    v-model="documentsDialogOpen"
    :control-no="documentControlNo"
    :employee-name="employeeDisplayName"
    default-category-key="service_record"
    readonly
    @update:model-value="onDocumentsDialogToggle"
  />
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'
import { getInitials } from '@/utils/stringUtils'
import { serviceRecordRates } from '@/utils/serviceRecordRates'
import {
  findLookupOption,
  findMatchingSalarySchedule,
  getSalaryGradeOptions,
  getStepOptions,
  itemCodes,
  lookupCode,
  lookupDescription,
  normalizeComparisonText,
  normalizeNumericKey,
} from '@/utils/serviceRecordLookups'
// import {usePaginatedTable} from '@/composables/usePaginatedTable'
import ServiceRecordExportDialog from '@/components/serviceRecords/ServiceRecordExportPreview.vue'
import EmployeeSupportingDocsPane from '@/components/employee/EmployeeSupportingDocsPane.vue'
import EmployeeDocumentsDialog from '@/components/employee/EmployeeDocumentsDialog.vue'

const route = useRoute()
const authStore = useAuthStore()
const $q = useQuasar()
const serviceRecordsStore = useServiceRecordsStore()
const { isSuperadmin } = storeToRefs(authStore)

const canAdd = computed(() => authStore.can('servicerecords', 'add'))
const canEdit = computed(() => authStore.can('servicerecords', 'edit'))
const canDelete = computed(() => authStore.can('servicerecords', 'delete'))
const canPrint = computed(() => authStore.can('servicerecords', 'print'))

const {
  employee,
  recordColumns,
  allServiceRows,
  loading,
  error,
  serviceSearchQuery,
  pendingCreates,
} = storeToRefs(serviceRecordsStore)

const { fetchServices, fetchServiceById } = serviceRecordsStore

const employeeProfile = computed(
  () =>
    employee.value?.personal_info ??
    employee.value?.personalInfo ??
    employee.value?.employee_profile ??
    employee.value?.employeeProfile ??
    employee.value,
)

function employeeValue(...keys) {
  for (const source of [employeeProfile.value, employee.value]) {
    for (const key of keys) {
      const value = source?.[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
      if (typeof value === 'number') return String(value)
    }
  }
  return ''
}

const employeeDisplayName = computed(() => {
  const profile = employeeProfile.value
  return (
    formatEmployeeName(profile) ||
    formatEmployeeName(profile?.name) ||
    employeeValue('fullname', 'full_name', 'FullName', 'name')
  )
})
const employeeControlNumber = computed(() =>
  employeeValue('control_no', 'ControlNo', 'controlNo', 'pmid', 'PMID'),
)
const employeeBirthdate = computed(() =>
  employeeValue('birthdate', 'birth_date', 'BirthDate', 'date_of_birth'),
)
const employeeBirthplace = computed(() =>
  employeeValue('birthplace', 'birth_place', 'BirthPlace', 'place_of_birth'),
)
const employeeProfilePicture = computed(() =>
  employeeValue('profile_picture', 'profilePicture', 'photo'),
)

const serviceModalOpen = ref(false)
const serviceModalMode = ref('view')
const selectedServiceId = ref(null)

const showDocsPane = ref(false)
const documentsDialogOpen = ref(false)
const serviceDocsCount = ref(null)
const supportingDocsPaneRef = ref(null)

const documentControlNo = computed(
  () =>
    employeeValue('control_no', 'ControlNo', 'controlNo') ||
    employeeControlNumber.value ||
    String(route.params.id ?? '').trim(),
)

const docsToggleLabel = computed(() => {
  if (showDocsPane.value) return 'Hide Docs'
  if (serviceDocsCount.value !== null) return `Supporting Docs (${serviceDocsCount.value})`
  return 'Supporting Docs'
})

function openDocumentsDialog() {
  if (!documentControlNo.value) return
  documentsDialogOpen.value = true
}

function onDocumentsDialogToggle(isOpen) {
  if (!isOpen) {
    supportingDocsPaneRef.value?.reload?.()
  }
}

function toggleDocsPane() {
  showDocsPane.value = !showDocsPane.value
}

function onSupportingDocCountsUpdated({ defaultCategoryCount }) {
  serviceDocsCount.value = Number.isFinite(defaultCategoryCount) ? defaultCategoryCount : 0
}

function onServiceModalHide() {
  showDocsPane.value = false
  supportingDocsPaneRef.value?.resetToDefaultCategory?.()
}

watch(documentControlNo, () => {
  serviceDocsCount.value = null
})
const formLoading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const deleteDialog = ref(false)
const recordToDelete = ref(null)
const lastRateInput = ref(null)
const originalSnapshot = ref(null)
const confirmEditOpen = ref(false)
const pendingPayload = ref(null)
const comboInputs = reactive({
  SepCause: '',
  charges: '',
  branch: '',
  office: '',
  status: '',
  designation: '',
  division: '',
  section: '',
  salary_grade: '',
  step: '',
})
const filters = reactive({
  dateRange: { from: '', to: '' },
  status: null,
  pendingStatus: null,
})
const servicePagination = ref({
  page: 1,
  rowsPerPage: 10,
  sortBy: 'dateFrom',
  descending: true,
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
      .split(/\s+-\s+/)
      .map((date) => date.trim())
    filters.dateRange = { from, to: to || from }
  },
})

function clearDateRange() {
  filters.dateRange = { from: '', to: '' }
}

const normalizedDateRange = computed(() => {
  const dateRange = filters.dateRange
  if (typeof dateRange === 'string') {
    return { from: dateRange, to: dateRange }
  }
  return {
    from: dateRange?.from || '',
    to: dateRange?.to || dateRange?.from || '',
  }
})

const mergedServiceRows = computed(() => {
  const profileIds = [
    route.params.id,
    employee.value?.id,
    employee.value?.employee_profile_id,
    employee.value?.employeeProfileId,
  ]
    .filter((value) => value !== null && value !== undefined && value !== '')
    .map(String)
  const controlNumbers = [
    employee.value?.control_no,
    employee.value?.ControlNo,
    employee.value?.pmid,
    employee.value?.PMID,
  ]
    .filter((value) => value !== null && value !== undefined && value !== '')
    .map(String)

  const creates = pendingCreates.value
    .filter((request) => {
      const requested = request.requested || {}
      const profileIdsForRequest = [
        request.employeeProfileId,
        request.employee?.id,
        request.employee?.employee_profile_id,
        requested.employee_profile_id,
        requested.employeeProfileId,
        requested.employee_id,
      ]
        .filter((value) => value !== null && value !== undefined && value !== '')
        .map(String)
      const controlNumbersForRequest = [
        request.controlNo,
        request.employee?.control_no,
        request.employee?.ControlNo,
        request.employee?.pmid,
        request.employee?.PMID,
        requested.control_no,
        requested.controlNo,
        requested.ControlNo,
      ]
        .filter((value) => value !== null && value !== undefined && value !== '')
        .map(String)

      return (
        profileIdsForRequest.some((id) => profileIds.includes(id)) ||
        controlNumbersForRequest.some((controlNo) => controlNumbers.includes(controlNo))
      )
    })
    .map((p) => ({
      ...p.requested,
      id: p.tempId,
      _pendingType: 'create',
      _tempId: p.tempId,
    }))

  return [...allServiceRows.value, ...creates]
})

const pendingStatusOptions = [
  { label: 'Pending Add', value: 'create' },
  { label: 'Pending Edit', value: 'edit' },
  { label: 'Pending Delete', value: 'delete' },
]

const serviceForm = reactive(createEmptyServiceForm())
const exportPreviewOpen = ref(false)

const isCreate = computed(() => serviceModalMode.value === 'create')
const isEdit = computed(() => serviceModalMode.value === 'edit')
const isFormEditable = computed(() => isCreate.value || isEdit.value)

const branchOptions = computed(() =>
  uniqueOptions(serviceRecordsStore.lookups.branches.map(lookupDescription)),
)
const officeOptions = computed(() =>
  uniqueOptions(serviceRecordsStore.lookups.offices.map(lookupDescription)),
)
function uniqueOptions(values) {
  const options = new Map()
  for (const value of values) {
    const label = String(value ?? '')
      .trim()
      .replace(/\s+/g, ' ')
    const key = normalizeComparisonText(label)
    if (label && !options.has(key)) options.set(key, label)
  }
  return [...options.values()]
}

const statusOptions = computed(() =>
  uniqueOptions(serviceRecordsStore.lookups.statuses.map(lookupDescription)),
)
const separationCauseOptions = computed(() =>
  uniqueOptions([...serviceRecordsStore.lookups.separationCauses, serviceForm.SepCause]),
)
const chargesOptions = computed(() =>
  uniqueOptions([
    ...mergedServiceRows.value.map((row) => serviceFieldValue(row, 'charges')),
    serviceForm.charges,
  ]),
)
const designationOptions = computed(() => {
  return uniqueOptions(
    serviceRecordsStore.lookups.statuses
      .filter(
        (s) =>
          normalizeComparisonText(lookupDescription(s)) ===
          normalizeComparisonText(serviceForm.status),
      )
      .flatMap((s) => (s.designations ?? []).map(lookupDescription)),
  )
})
const serviceRowsMatchingOtherFilters = computed(() => {
  const query = (serviceSearchQuery.value || '').toLowerCase().trim()
  const { from: filterFromDate, to: filterToDate } = normalizedDateRange.value

  return mergedServiceRows.value.filter((row) => {
    const serviceRow = row || {}
    const rowFromDate = normalizeDate(serviceValue(serviceRow, ['from_date', 'FromDate']))
    const rowToDate = normalizeDate(serviceValue(serviceRow, ['to_date', 'ToDate'])) || rowFromDate
    const matchesSearch =
      !query ||
      searchableValues(serviceRow)
        .filter((value) => value !== null && value !== undefined)
        .some((value) => String(value).toLowerCase().includes(query))
    const matchesFromDate = !filterFromDate || !rowToDate || rowToDate >= filterFromDate
    const matchesToDate = !filterToDate || !rowFromDate || rowFromDate <= filterToDate
    const matchesPendingStatus =
      !filters.pendingStatus || getPendingType(serviceRow) === filters.pendingStatus

    return matchesSearch && matchesFromDate && matchesToDate && matchesPendingStatus
  })
})

const statusFilterOptions = computed(() =>
  [...new Set(serviceRowsMatchingOtherFilters.value.map(getEmployeeStatus).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right))
    .map((status) => ({
      label: status,
      value: status,
    })),
)
const salaryGradeOptions = computed(() =>
  getSalaryGradeOptions(serviceRecordsStore.lookups.salarySchedules, serviceForm.status),
)
const stepOptions = computed(() =>
  getStepOptions(
    serviceRecordsStore.lookups.salarySchedules,
    serviceForm.status,
    serviceForm.salary_grade,
  ),
)

const selectedOffice = computed(() =>
  findLookupOption(serviceRecordsStore.lookups.offices, serviceForm.office, serviceForm.off_code),
)
const divisionOptions = computed(() =>
  uniqueOptions((selectedOffice.value?.divisions ?? []).map(lookupDescription)),
)
const sectionOptions = computed(() =>
  uniqueOptions(serviceRecordsStore.lookups.sections.map(lookupDescription)),
)

const filteredServiceRows = computed(() => {
  return serviceRowsMatchingOtherFilters.value.filter(
    (row) => !filters.status || getEmployeeStatus(row) === filters.status,
  )
})

function resetFilters() {
  filters.dateRange = { from: '', to: '' }
  filters.status = null
  filters.pendingStatus = null
  serviceSearchQuery.value = ''
  servicePagination.value.page = 1
}

function openExportPreview() {
  exportPreviewOpen.value = true
}

function serviceValue(row, fields) {
  const fieldList = Array.isArray(fields) ? fields : [fields]
  return fieldList
    .map((field) => row?.[field])
    .find((value) => value !== null && value !== undefined)
}

function getEmployeeStatus(row) {
  const status = serviceValue(row, ['status', 'Status', 'stat_code', 'StatCode'])
  if (status && typeof status === 'object') {
    return String(
      status.description ?? status.name ?? status.status_name ?? status.code ?? '',
    ).trim()
  }
  return String(status ?? '').trim()
}

function searchableValues(serviceRow) {
  return [
    serviceValue(serviceRow, ['plantcode', 'plant_code', 'PlantCode', 'plantCode']),
    serviceValue(serviceRow, ['charges', 'Charges']),
    serviceValue(serviceRow, ['from_date', 'FromDate']),
    serviceValue(serviceRow, ['to_date', 'ToDate']),
    serviceValue(serviceRow, ['designation', 'Designation']),
    serviceValue(serviceRow, ['desig_code', 'DesigCode']),
    serviceValue(serviceRow, ['status', 'Status']),
    serviceValue(serviceRow, ['stat_code', 'StatCode']),
    serviceValue(serviceRow, ['office', 'Office']),
    serviceValue(serviceRow, ['off_code', 'OffCode']),
    serviceValue(serviceRow, ['branch', 'Branch']),
    serviceValue(serviceRow, ['bran_code', 'BranCode']),
    serviceValue(serviceRow, ['division', 'divisions', 'Divisions']),
    serviceValue(serviceRow, ['section', 'sections', 'Sections']),
  ]
}

const modalTitle = computed(() => {
  if (isCreate.value) return 'Add Service Record'
  if (isEdit.value) return 'Edit Service Record'
  return 'View Service Record'
})

const serviceSectionIcons = {
  assignment: 'assignment_ind',
  salary: 'payments',
  separation: 'description',
}

const viewSections = [
  {
    title: 'Assignment Details',
    icon: serviceSectionIcons.assignment,
    fields: [
      { key: 'from_date', label: 'Date From' },
      { key: 'to_date', label: 'Date To' },
      { key: 'status', label: 'Status' },
      { key: 'designation', label: 'Designation' },
      { key: 'branch', label: 'Branch' },
      { key: 'office', label: 'Office' },
      { key: 'division', label: 'Division' },
      { key: 'section', label: 'Section' },
    ],
  },
  {
    title: 'Salary Details',
    icon: serviceSectionIcons.salary,
    layout: 'salary',
    fields: [
      { key: 'salary_grade', label: 'Salary Grade' },
      { key: 'step', label: 'Step' },
      { key: 'daily_rate', label: 'Daily Rate' },
      { key: 'monthly_rate', label: 'Monthly Rate' },
      { key: 'annual_rate', label: 'Yearly Rate' },
    ],
  },
  {
    title: 'Separation & Remarks',
    icon: serviceSectionIcons.separation,
    fields: [
      { key: 'SepDate', label: 'Sep. Date' },
      { key: 'SepCause', label: 'Sep. Cause' },
      { key: 'LVRemarks', label: 'LV Remarks' },
      { key: 'renew', label: 'Renew' },
      { key: 'charges', label: 'Charges' },
    ],
  },
]

const modalIcon = computed(() => {
  if (isCreate.value) return 'add_card'
  if (isEdit.value) return 'edit_note'
  return 'badge'
})

const employeeTitle = computed(() => {
  const fullName = formatEmployeeName(employee.value)
  const controlNo = employee.value?.ControlNo || employee.value?.control_no || employee.value?.pmid
  if (!fullName && !controlNo) return 'Employee service history'
  return [controlNo ? `PMID ${controlNo}` : '', fullName].filter(Boolean).join(' | ')
})

function createEmptyServiceForm() {
  return {
    from_date: '',
    to_date: '',
    branch: '',
    office: '',
    off_code: '',
    division: '',
    div_code: '',
    section: '',
    sec_code: '',
    status: '',
    designation: '',
    app_code: '0',
    salary_grade: '',
    step: '',
    daily_rate: 0,
    monthly_rate: 0,
    annual_rate: 0,
    SepDate: '',
    SepCause: '',
    LVRemarks: '',
    renew: '',
    charges: '',
  }
}

const fieldLabels = {
  from_date: 'Date From',
  to_date: 'Date To',
  branch: 'Branch',
  office: 'Office',
  division: 'Division',
  section: 'Section',
  status: 'Status',
  designation: 'Designation',
  salary_grade: 'SG',
  step: 'Step',
  daily_rate: 'Daily Rate',
  monthly_rate: 'Monthly Rate',
  annual_rate: 'Yearly Rate',
  SepDate: 'Sep. Date',
  SepCause: 'Sep. Cause',
  LVRemarks: 'LV Remarks',
  renew: 'Renew',
  charges: 'Charges',
}

function buildDiff(before, after) {
  if (!before || !after) return []

  return Object.keys(fieldLabels)
    .filter(
      (key) =>
        normalizeComparisonValue(serviceFieldValue(before, key), key) !==
        normalizeComparisonValue(serviceFieldValue(after, key), key),
    )
    .map((key) => ({
      key,
      label: fieldLabels[key],
      before: displayFieldValue(serviceFieldValue(before, key), key),
      after: displayFieldValue(serviceFieldValue(after, key), key),
    }))
}

const editDiff = computed(() =>
  originalSnapshot.value ? buildDiff(originalSnapshot.value, serviceForm) : [],
)

const suppressAutoRate = ref(false)

async function loadServiceForModal(row) {
  const serviceId = getServiceId(row)
  selectedServiceId.value = serviceId

  suppressAutoRate.value = true
  fillServiceForm(row)
  originalSnapshot.value = { ...serviceForm }

  if (!serviceId || row?._pendingType === 'create') {
    await nextTick()
    suppressAutoRate.value = false
    return
  }

  formLoading.value = true
  try {
    const response = await fetchServiceById(serviceId)
    const original = response.data || response.service || response
    fillServiceForm(original)
    originalSnapshot.value = { ...serviceForm }

    // If this record has a pending edit, show the requested (new) values in the
    // fields themselves — originalSnapshot above keeps the true original for the
    // "Was:" labels and for diffing.
    const pendingEdit = serviceRecordsStore.getPendingEdit(serviceId)
    if (pendingEdit?.type === 'edit' && pendingEdit.requested) {
      fillServiceForm({ ...original, ...pendingEdit.requested })
    }
  } catch (error) {
    console.error('Failed to load service record:', error)
    notify('negative', 'Failed to load service record details.', 'error')
  } finally {
    formLoading.value = false
    await nextTick()
    suppressAutoRate.value = false
  }
}

const activePendingRequest = computed(() => {
  if (!selectedServiceId.value) return null

  return (
    serviceRecordsStore.getPendingEdit(selectedServiceId.value) ||
    pendingCreates.value.find(
      (request) => String(request.tempId) === String(selectedServiceId.value),
    ) ||
    null
  )
})

const pendingRequestType = computed(() => {
  if (!selectedServiceId.value) return null

  const isPendingCreate = pendingCreates.value.some(
    (p) => String(p.tempId) === String(selectedServiceId.value),
  )
  if (isPendingCreate) return 'create'

  return serviceRecordsStore.getPendingEdit(selectedServiceId.value)?.type || null
})

const pendingStatusLabel = computed(() => {
  if (pendingRequestType.value === 'create') return 'Pending addition approval'
  if (pendingRequestType.value === 'delete') return 'Pending deletion approval'
  if (pendingRequestType.value === 'edit') return 'Pending edit approval'
  return 'Pending approval'
})

const pendingBarClass = computed(() => {
  if (pendingRequestType.value === 'create') return 'pending-status-line--create'
  if (pendingRequestType.value === 'delete') return 'pending-status-line--delete'
  return 'pending-status-line--edit'
})

const pendingBarIcon = computed(() => {
  if (pendingRequestType.value === 'create') return 'add_circle'
  if (pendingRequestType.value === 'delete') return 'remove_circle'
  return 'create'
})

// Only edit requests have a meaningful before/after pair.
// Creates have no "before", deletes have no "after" — both would mark every field.
const pendingDiffRows = computed(() => {
  const request = activePendingRequest.value
  if (!request || pendingRequestType.value !== 'edit') return []
  return buildDiff(request.original, request.requested)
})

function previousValueFor(key) {
  return displayFieldValue(serviceFieldValue(activePendingRequest.value?.original, key), key)
}

function viewFieldValue(key) {
  const value = serviceFieldValue(serviceForm, key)
  if (RATE_KEYS.includes(key)) {
    const num = Number(value)
    return Number.isFinite(num) && num > 0
      ? `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : '—'
  }
  return displayFieldValue(value, key)
}

const pendingFieldKeys = computed(() => new Set(pendingDiffRows.value.map((row) => row.key)))

function isFieldPending(key) {
  return pendingRequestType.value === 'edit' && pendingFieldKeys.value.has(key)
}

function formatPendingDate(iso) {
  return iso ? new Date(iso).toLocaleString() : ''
}

const RATE_KEYS = ['daily_rate', 'monthly_rate', 'annual_rate']

function normalizeComparisonValue(value, key) {
  if (key === 'from_date' || key === 'to_date' || key === 'SepDate') {
    return normalizeComparisonText(normalizeDate(value))
  }
  if (RATE_KEYS.includes(key)) {
    const num = Number(value)
    return Number.isFinite(num) ? num.toFixed(2) : normalizeComparisonText(value)
  }
  return normalizeComparisonText(value)
}

const fieldAliases = {
  from_date: ['from_date', 'FromDate'],
  to_date: ['to_date', 'ToDate'],
  branch: ['branch', 'branch_name', 'bran_code', 'branch_code', 'Branch', 'BranCode'],
  office: ['office', 'office_name', 'off_code', 'office_code', 'Office', 'OffCode'],
  division: [
    'division',
    'divisions',
    'division_name',
    'div_code',
    'division_code',
    'Division',
    'Divisions',
  ],
  section: [
    'section',
    'sections',
    'section_name',
    'sec_code',
    'section_code',
    'Section',
    'Sections',
  ],
  status: ['status', 'status_name', 'stat_code', 'status_code', 'Status', 'StatCode'],
  designation: [
    'designation',
    'designation_name',
    'desig_code',
    'designation_code',
    'Designation',
    'DesigCode',
  ],
  salary_grade: ['salary_grade', 'salaryGrade', 'grades', 'sg', 'grade'],
  step: ['step', 'steps', 'step_no', 'step_number'],
  daily_rate: ['daily_rate', 'rate_day', 'daily', 'rateDay'],
  monthly_rate: ['monthly_rate', 'rate_mon', 'rate_month', 'monthly', 'salary'],
  annual_rate: ['annual_rate', 'rate_year', 'rate_annual', 'annual'],
  SepDate: ['SepDate', 'separation_date', 'sep_date', 'sepDate'],
  SepCause: ['SepCause', 'separation_cause', 'sep_cause', 'sepCause'],
  LVRemarks: ['LVRemarks', 'leave_remarks', 'lv_remarks', 'lvRemarks'],
  renew: ['renew'],
  charges: ['charges', 'Charges'],
}

function serviceFieldValue(source, key) {
  return (fieldAliases[key] || [key])
    .map((field) => source?.[field])
    .find((value) => value !== null && value !== undefined)
}

function cleanLookupCode(value) {
  const text = String(value ?? '').trim()
  return !text || text.toUpperCase() === 'N/A' ? '' : text
}

function formatGradeOrStep(value) {
  if (value === null || value === undefined || value === '') return ''
  return String(value).trim()
}

function displayFieldValue(value, key) {
  if (value === null || value === undefined || value === '') return '—'
  if (key === 'from_date' || key === 'to_date' || key === 'SepDate') return normalizeDate(value)
  return value
}

function resetServiceForm() {
  Object.assign(serviceForm, createEmptyServiceForm())
  lastRateInput.value = null
  resetComboInputs()
}

function fillServiceForm(row = {}) {
  Object.assign(serviceForm, {
    from_date: normalizeDate(serviceFieldValue(row, 'from_date')),
    to_date: normalizeDate(serviceFieldValue(row, 'to_date')),
    branch: serviceFieldValue(row, 'branch') || 'LGU-TAGUM',
    office: serviceFieldValue(row, 'office') || '',
    off_code: cleanLookupCode(row.off_code ?? row.OffCode ?? row.office_code),
    division: serviceFieldValue(row, 'division') || '',
    div_code: cleanLookupCode(row.div_code ?? row.DivCode ?? row.division_code),
    section: serviceFieldValue(row, 'section') || '',
    sec_code: cleanLookupCode(row.sec_code ?? row.SecCode ?? row.section_code),
    status: serviceFieldValue(row, 'status') || '',
    designation: serviceFieldValue(row, 'designation') || '',
    app_code: stringCode(row.app_code),
    salary_grade: formatGradeOrStep(serviceFieldValue(row, 'salary_grade')),
    step: formatGradeOrStep(serviceFieldValue(row, 'step')),
    ...serviceRecordRates(row),
    SepDate: normalizeDate(serviceFieldValue(row, 'SepDate')),
    SepCause: serviceFieldValue(row, 'SepCause') || '',
    LVRemarks: serviceFieldValue(row, 'LVRemarks') || '',
    renew: row.renew || '',
    charges: row.charges || '',
  })
  lastRateInput.value = null
  resetComboInputs()
}

function resetComboInputs() {
  Object.keys(comboInputs).forEach((field) => {
    comboInputs[field] = ''
  })
}

function setComboInput(field, value) {
  comboInputs[field] = value || ''
}

const RATE_TRIGGER_FIELDS = ['status', 'salary_grade', 'step']

function selectComboOption(field, value) {
  const previous = serviceForm[field]
  serviceForm[field] = value || ''
  comboInputs[field] = ''

  if (
    isFormEditable.value &&
    RATE_TRIGGER_FIELDS.includes(field) &&
    normalizeComparisonText(previous) !== normalizeComparisonText(value)
  ) {
    applySalaryFromSchedule()
  }
}

function commitComboInput(field) {
  const value = comboInputs[field]?.trim()
  if (value) {
    serviceForm[field] = value
  }
  comboInputs[field] = ''
}

function commitAllComboInputs() {
  Object.keys(comboInputs).forEach(commitComboInput)
}

function normalizeDate(value) {
  if (!value) return ''
  return String(value).split('T')[0]
}

function formatEmployeeName(row) {
  if (!row) return ''
  const firstMiddle = [row.Firstname || row.firstname, row.Middlename || row.middlename]
    .filter(Boolean)
    .join(' ')
  return [row.Surname || row.surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
}

function getServiceId(row) {
  return row?.service_id || row?.ServiceID || row?.id || row?.pmid || row?.PMID
}

function getPendingType(row) {
  if (row?._pendingType === 'create') return 'create'
  const serviceId = getServiceId(row)
  const pending = serviceRecordsStore.getPendingEdit(serviceId)
  return pending?.type || null // 'edit' | 'delete' | null
}

function isRowLocked(row) {
  return getPendingType(row) !== null
}

function pendingNameClass(row) {
  const type = getPendingType(row)
  if (type === 'delete') return 'text-negative text-weight-bold'
  if (type === 'create') return 'text-positive text-weight-bold'
  if (type === 'edit') return 'text-pending text-weight-bold'
  return ''
}

function pendingBadgeClass(row) {
  const type = getPendingType(row)
  if (type === 'delete') return 'control-badge--delete'
  if (type === 'create') return 'control-badge--create'
  if (type === 'edit') return 'control-badge--edit'
  return ''
}

function pendingTooltip(row) {
  const type = getPendingType(row)
  if (type === 'delete') return 'Pending deletion approval'
  if (type === 'create') return 'Pending addition approval'
  if (type === 'edit') return 'Pending edit approval'
  return ''
}

function getServiceRowKey(row) {
  return getServiceId(row) || `${row?.from_date || ''}-${row?.designation || ''}`
}

function getStatusColor(status) {
  switch (status) {
    case 'Permanent':
      return 'positive'
    case 'Job Order':
      return 'info'
    case 'Casual':
      return 'secondary'
    case 'Contractual':
      return 'warning'
    case 'Honorarium':
      return 'purple'
    default:
      return 'grey-7'
  }
}

function buildPayload() {
  commitAllComboInputs()

  const branch = requiredText(serviceForm.branch, 'LGU-TAGUM')
  const office = requiredText(serviceForm.office)
  const division = requiredText(serviceForm.division)
  const section = requiredText(serviceForm.section)
  const status = requiredText(serviceForm.status)
  const designation = requiredText(serviceForm.designation)
  const grade = requiredText(serviceForm.salary_grade)
  const step = requiredText(serviceForm.step)
  const branchCode = lookupCode(serviceRecordsStore.lookups.branches, branch) || branch
  const officeOption = findLookupOption(
    serviceRecordsStore.lookups.offices,
    office,
    serviceForm.off_code,
  )
  const officeCode = itemCodes(officeOption)[0] || cleanLookupCode(serviceForm.off_code)
  const statusOption = findLookupOption(serviceRecordsStore.lookups.statuses, status)
  const designationCode =
    lookupCode(statusOption?.designations, designation) || serviceForm.designation_code
  const divisionOption = findLookupOption(
    officeOption?.divisions ?? [],
    division,
    serviceForm.div_code,
  )
  const sectionOption = findLookupOption(
    serviceRecordsStore.lookups.sections,
    section,
    serviceForm.sec_code,
  )
  const divisionCode = itemCodes(divisionOption)[0] || cleanLookupCode(serviceForm.div_code)
  const sectionCode = itemCodes(sectionOption)[0] || cleanLookupCode(serviceForm.sec_code)
  const monthlyRate = moneyValue(serviceForm.monthly_rate)

  return {
    employee_profile_id: route.params.id,
    from_date: serviceForm.from_date,
    to_date: serviceForm.to_date,
    branch,
    office,
    division,
    divisions: division,
    section,
    sections: section,
    status,
    designation,
    salary_grade: grade,
    step,
    daily_rate: moneyValue(serviceForm.daily_rate),
    monthly_rate: moneyValue(serviceForm.monthly_rate),
    annual_rate: moneyValue(serviceForm.annual_rate),
    sep_date: serviceForm.SepDate,
    sep_cause: serviceForm.SepCause,
    lv_remarks: serviceForm.LVRemarks,
    SepDate: serviceForm.SepDate,
    SepCause: serviceForm.SepCause,
    LVRemarks: serviceForm.LVRemarks,
    separation_date: serviceForm.SepDate,
    separation_cause: serviceForm.SepCause,
    leave_remarks: serviceForm.LVRemarks,
    renew: serviceForm.renew,
    charges: serviceForm.charges,
    designation_code: limitedCode(designationCode),
    status_code: limitedCode(
      lookupCode([statusOption], status) || serviceForm.status_code || status,
    ),
    office_code: limitedCode(officeCode || office),
    branch_code: limitedCode(branchCode),
    rate_month: monthlyRate,
    division_code: limitedCode(divisionCode || division),
    section_code: limitedCode(sectionCode || section),
    grade,
    desig_code: designation,
    stat_code: status,
    off_code: officeCode,
    bran_code: branchCode,
    app_code: stringCode(serviceForm.app_code),
    div_code: limitedCode(divisionCode || division),
    sec_code: limitedCode(sectionCode || section),
    grades: grade,
    steps: step,
    rate_day: moneyValue(serviceForm.daily_rate),
    rate_mon: monthlyRate,
    rate_year: moneyValue(serviceForm.annual_rate),
  }
}

function requiredText(value, fallback = 'N/A') {
  const text = String(value ?? '').trim()
  return text || fallback
}

function moneyValue(value) {
  return Number(value || 0).toFixed(2)
}

function stringCode(value) {
  const text = String(value ?? '').trim()
  return text || '0'
}

function limitedCode(value, fallback = 'N/A', maxLength = 50) {
  return requiredText(value, fallback).slice(0, maxLength)
}

function notify(type, message, icon) {
  $q.notify({
    type,
    icon,
    message,
    position: 'top',
    timeout: 2500,
  })
}

async function refreshServices() {
  await fetchServices(route.params.id)
}

function openAddDialog() {
  selectedServiceId.value = null
  serviceModalMode.value = 'create'
  resetServiceForm()
  originalSnapshot.value = null
  serviceModalOpen.value = true
}

async function viewRecord(row) {
  serviceModalMode.value = 'view'
  serviceModalOpen.value = true
  await loadServiceForModal(row)
}

async function editRecord(row) {
  const serviceId = getServiceId(row)
  if (serviceRecordsStore.hasPendingEdit(serviceId)) {
    notify(
      'warning',
      'This record already has a pending approval. Wait for approval before making changes.',
      'hourglass_top',
    )
    return
  }

  serviceModalMode.value = 'edit'
  serviceModalOpen.value = true
  await loadServiceForModal(row)
}

function closeServiceModal() {
  serviceModalOpen.value = false
}

function computeRates() {
  const source = getRateSource()
  if (source === 'daily') {
    computeFromDaily()
    return
  }
  if (source === 'monthly') {
    computeFromMonthly()
    return
  }
  computeFromAnnual()
}

function findSalarySchedule() {
  return findMatchingSalarySchedule(serviceRecordsStore.lookups.salarySchedules, {
    status: serviceForm.status,
    salaryGrade: serviceForm.salary_grade,
    step: serviceForm.step,
  })
}

function applySalaryFromSchedule() {
  if (!isFormEditable.value) return

  const schedule = findSalarySchedule()
  if (!schedule) return

  const monthly = Number(schedule.rate) || 0
  serviceForm.monthly_rate = monthly
  lastRateInput.value = 'monthly'
  computeFromMonthly()
}

function getRateSource() {
  if (lastRateInput.value && Number(serviceForm[`${lastRateInput.value}_rate`]) > 0) {
    return lastRateInput.value
  }
  if (Number(serviceForm.daily_rate) > 0) return 'daily'
  if (Number(serviceForm.monthly_rate) > 0) return 'monthly'
  return 'annual'
}

function computeFromDaily() {
  const daily = Number(serviceForm.daily_rate) || 0
  serviceForm.monthly_rate = Number((daily * 22).toFixed(2))
  serviceForm.annual_rate = Number((serviceForm.monthly_rate * 12).toFixed(2))
}

function computeFromMonthly() {
  const monthly = Number(serviceForm.monthly_rate) || 0
  serviceForm.daily_rate = Number((monthly / 22).toFixed(2))
  serviceForm.annual_rate = Number((monthly * 12).toFixed(2))
}

function computeFromAnnual() {
  const annual = Number(serviceForm.annual_rate) || 0
  serviceForm.monthly_rate = Number((annual / 12).toFixed(2))
  serviceForm.daily_rate = Number((serviceForm.monthly_rate / 22).toFixed(2))
}

function makeFilteredOptions(sourceOptionsRef, inputKey) {
  return computed(() => {
    const rawInput = comboInputs[inputKey] || ''
    const query = rawInput.toLowerCase().trim()
    const source = sourceOptionsRef.value
    if (
      !query ||
      normalizeComparisonText(rawInput) === normalizeComparisonText(serviceForm[inputKey])
    ) {
      return source
    }
    return source.filter((option) => String(option).toLowerCase().includes(query))
  })
}

const filteredBranchOptions = makeFilteredOptions(branchOptions, 'branch')
const filteredOfficeOptions = makeFilteredOptions(officeOptions, 'office')
const filteredDivisionOptions = makeFilteredOptions(divisionOptions, 'division')
const filteredSectionOptions = makeFilteredOptions(sectionOptions, 'section')
const filteredStatusOptions = makeFilteredOptions(statusOptions, 'status')
const filteredSeparationCauseOptions = makeFilteredOptions(separationCauseOptions, 'SepCause')
const filteredChargesOptions = makeFilteredOptions(chargesOptions, 'charges')
const filteredDesignationOptions = makeFilteredOptions(designationOptions, 'designation')
const filteredSalaryGradeOptions = makeFilteredOptions(salaryGradeOptions, 'salary_grade')
const filteredStepOptions = makeFilteredOptions(stepOptions, 'step')

async function saveServiceRecord() {
  commitAllComboInputs()
  computeRates()

  if (isEdit.value) {
    const diff = buildDiff(originalSnapshot.value, serviceForm)
    if (diff.length === 0) {
      notify('info', 'No changes to submit.', 'info')
      return
    }
    pendingPayload.value = buildPayload()
    confirmEditOpen.value = true
    return
  }

  await doSave(buildPayload())
}

async function doSave(payload) {
  saving.value = true
  try {
    if (isCreate.value && isSuperadmin.value) {
      await serviceRecordsStore.createService(route.params.id, payload)
      notify('positive', 'Service record created.', 'check_circle')
      serviceModalOpen.value = false
      await refreshServices()
    } else if (isCreate.value) {
      await serviceRecordsStore.submitCreateRequest(route.params.id, payload)
      notify('info', 'Add request submitted for review.', 'hourglass_top')
      serviceModalOpen.value = false
    } else if (isSuperadmin.value) {
      await serviceRecordsStore.updateService(selectedServiceId.value, payload)
      notify('positive', 'Service record updated.', 'check_circle')
      serviceModalOpen.value = false
      await refreshServices()
    } else {
      await serviceRecordsStore.submitEditRequest(
        selectedServiceId.value,
        originalSnapshot.value,
        payload,
      )
      notify('info', 'Edit submitted for review.', 'hourglass_top')
      serviceModalOpen.value = false
    }
  } catch (error) {
    console.error('Failed to save service record:', error)
    notify('negative', error.response?.data?.message || 'Failed to save service record.', 'error')
  } finally {
    saving.value = false
    confirmEditOpen.value = false
  }
}

async function confirmSubmitEdit() {
  await doSave(pendingPayload.value)
}

function confirmDelete(row) {
  if (serviceRecordsStore.hasPendingEdit(getServiceId(row))) {
    notify(
      'warning',
      'This record already has a pending approval. Wait for approval before making changes.',
      'hourglass_top',
    )
    return
  }
  recordToDelete.value = row
  deleteDialog.value = true
}

async function executeDelete() {
  const serviceId = getServiceId(recordToDelete.value)
  if (!serviceId) return

  deleting.value = true
  try {
    if (isSuperadmin.value) {
      await serviceRecordsStore.deleteService(serviceId)
      notify('positive', 'Service record deleted.', 'check_circle')
      await refreshServices()
    } else {
      await serviceRecordsStore.submitDeleteRequest(serviceId, recordToDelete.value)
      notify('info', 'Delete request submitted for review.', 'hourglass_top')
    }
    deleteDialog.value = false
    recordToDelete.value = null
  } catch (error) {
    console.error('Failed to delete service record:', error)
    notify('negative', error.response?.data?.message || 'Failed to delete service record.', 'error')
  } finally {
    deleting.value = false
  }
}

function getRequestId(request) {
  return request?.changeRequestId ?? request?.id ?? null
}

const approving = ref(false)
const rejectDialogOpen = ref(false)
const rejectRemarks = ref('')

async function approvePending() {
  const id = getRequestId(activePendingRequest.value)
  if (!id) return

  approving.value = true
  try {
    await serviceRecordsStore.approveChangeRequest(id)
    notify('positive', 'Request approved.', 'check_circle')
    closeServiceModal()
    await refreshServices()
    if (isSuperadmin.value) await serviceRecordsStore.fetchChangeRequests()
  } catch (error) {
    notify('negative', error.response?.data?.message || 'Failed to approve request.', 'error')
  } finally {
    approving.value = false
  }
}

function openRejectDialog() {
  rejectRemarks.value = ''
  rejectDialogOpen.value = true
}

const canReviewPending = computed(
  () => isSuperadmin.value && !!activePendingRequest.value && serviceModalMode.value === 'view',
)

onMounted(async () => {
  await refreshServices()
  await serviceRecordsStore.fetchLookups()
  await serviceRecordsStore.fetchOwnedChangeRequests()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) route.push('/login')
  },
)

function syncOfficeDivisionAndSections() {
  if (!serviceModalOpen.value) return

  const officeMatch = findLookupOption(
    serviceRecordsStore.lookups.offices,
    serviceForm.office,
    serviceForm.off_code,
  )
  const resolvedOfficeCode =
    itemCodes(officeMatch)[0] || (serviceForm.office ? cleanLookupCode(serviceForm.off_code) : '')
  serviceForm.off_code = resolvedOfficeCode

  const divisionMatch = findLookupOption(
    officeMatch?.divisions ?? [],
    serviceForm.division,
    serviceForm.div_code,
  )
  const resolvedDivisionCode =
    itemCodes(divisionMatch)[0] ||
    (!officeMatch && serviceForm.division ? cleanLookupCode(serviceForm.div_code) : '')
  serviceForm.div_code = resolvedDivisionCode

  serviceRecordsStore.fetchSections(resolvedOfficeCode, resolvedDivisionCode)
}

watch(
  [
    () => serviceModalOpen.value,
    () => serviceForm.office,
    () => serviceForm.division,
    () => serviceRecordsStore.lookups.offices,
  ],
  syncOfficeDivisionAndSections,
)

watch(
  () => serviceForm.status,
  () => {
    if (suppressAutoRate.value) return
    const currentGrade = normalizeNumericKey(serviceForm.salary_grade)
    if (
      currentGrade &&
      !salaryGradeOptions.value.some((option) => normalizeNumericKey(option) === currentGrade)
    ) {
      serviceForm.salary_grade = ''
    }
  },
)

watch(
  () => [serviceForm.status, serviceForm.salary_grade],
  () => {
    if (suppressAutoRate.value) return
    const currentStep = normalizeNumericKey(serviceForm.step)
    if (
      currentStep &&
      !stepOptions.value.some((option) => normalizeNumericKey(option) === currentStep)
    ) {
      serviceForm.step = ''
    }
  },
)

watch(
  () => [serviceForm.status, serviceForm.salary_grade, serviceForm.step],
  () => {
    if (!isFormEditable.value || suppressAutoRate.value) return
    applySalaryFromSchedule()
  },
)

watch([() => serviceForm.section, () => serviceRecordsStore.lookups.sections], ([newSection]) => {
  const sectionMatch = findLookupOption(
    serviceRecordsStore.lookups.sections,
    newSection,
    serviceForm.sec_code,
  )
  serviceForm.sec_code = itemCodes(sectionMatch)[0] || ''
})

let serviceSearchTimeout = null
watch(serviceSearchQuery, () => {
  clearTimeout(serviceSearchTimeout)
  serviceSearchTimeout = setTimeout(() => {
    servicePagination.value.page = 1
  }, 300)
})

watch(filters, () => {
  servicePagination.value.page = 1
})

watch(filteredServiceRows, () => {
  const perPage = Number(servicePagination.value.rowsPerPage) || 0
  const lastPage =
    perPage > 0 ? Math.max(1, Math.ceil(filteredServiceRows.value.length / perPage)) : 1
  if (servicePagination.value.page > lastPage) {
    servicePagination.value.page = lastPage
  }
})
</script>

<style scoped>
.employee-profile-page {
  min-height: 100%;
}

.detail-card {
  width: 100%;
  overflow: hidden;
  border-color: #e3e8ef;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.05);
}

/* .detail-head {
  padding: 18px 20px;
} */

.employee-header,
.employee-identity,
.employee-title-row,
.employee-meta,
.employee-meta-item,
.employee-actions {
  display: flex;
  align-items: center;
}

.employee-header {
  justify-content: space-between;
  gap: 24px;
}

.employee-identity {
  min-width: 0;
  gap: 16px;
}

.employee-avatar {
  flex: 0 0 auto;
  border: 1px solid #dbeafe;
  border-radius: 50%;
}

.employee-avatar :deep(img) {
  object-fit: cover;
}

.employee-copy {
  min-width: 0;
}

.employee-title-row {
  flex-wrap: wrap;
  gap: 8px 12px;
}

.employee-name {
  color: #172033;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
}

.employee-id-badge {
  padding: 5px 8px;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.25px;
}

.employee-meta {
  flex-wrap: wrap;
  gap: 6px 18px;
  margin-top: 8px;
}

.employee-meta-item {
  min-width: 0;
  gap: 6px;
  color: #667085;
  font-size: 12px;
  line-height: 1.4;
}

.employee-meta-item .q-icon {
  flex: 0 0 auto;
  color: #98a2b3;
}

.employee-actions {
  flex: 0 0 auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.create-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 4px 8px;
}

@media (max-width: 700px) {
  .detail-head {
    padding: 16px;
  }

  .employee-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .employee-identity {
    align-items: flex-start;
    gap: 12px;
  }

  .employee-avatar {
    width: 52px;
    height: 52px;
    min-width: 52px;
    border-radius: 10px;
  }

  .employee-name {
    font-size: 17px;
  }

  .employee-meta {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .employee-actions {
    width: 100%;
    justify-content: flex-start;
  }
}

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 4px;
  border-radius: 6px;
  /* background: #eaeff6;
  border: 1px solid #f2f4f8; */
}

.control-badge--edit {
  background: #fef3c7;
  border-color: #fcd34d;
}

.control-badge--create {
  background: #eaf6ee;
  border-color: #a7d7b5;
}

.control-badge--delete {
  background: #f6eaea;
  border-color: #e2b5b5;
}

.font-mono {
  font-family: monospace;
}

.actions-cell {
  white-space: nowrap;
}

.pending-changes-panel {
  padding: 12px 14px;
  border: 1px solid #fcd34d;
  border-radius: 4px;
  background: #fffbeb;
}

.pending-change-row {
  padding: 8px 0;
  border-top: 1px solid #fde68a;
}

:deep(.pds-table .q-table__top) {
  padding: 12px 16px;
}

:deep(.pds-table thead tr th) {
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
}

.export-modal {
  background: #eef2f7;
}

.export-modal-header {
  min-height: 64px;
  border-bottom: 1px solid #d7dde7;
  background: #ffffff;
}

.export-modal-body {
  flex: 1;
  min-height: 0;
}

.export-sidebar {
  width: 310px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-right: 1px solid #d7dde7;
  background: #ffffff;
  overflow-y: auto;
}

.settings-title {
  color: #00572a;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.export-preview-wrap {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 24px;
}

.service-record-preview {
  width: 816px;
  min-height: 1248px;
  margin: 0 auto;
  padding: 34px 54px;
  color: #000000;
  background: #ffffff;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10px;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.pending-edit-banner {
  border: 1px solid #fde68a;
  border-radius: 8px;
  background: #fffbeb;
}

.text-pending {
  color: #b45309;
}

.pds-field-pending :deep(.q-field__control) {
  border: 1.5px solid #ef4444 !important;
  background: #fff5f5;
}

.pds-field-wrap {
  position: relative;
}

.pds-field-was {
  position: absolute;
  top: -6px;
  right: 12px;
  z-index: 1;
  padding: 0 4px;
  background: #ffffff;
  color: #b45309;
  font-size: 11px;
  line-height: 1;
}

.service-view {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-left: 14px;
  padding-right: 16px;
  padding-top: 8px;
}

.service-view .form-section {
  margin-bottom: 10px;
}

.service-view .section-title {
  padding: 7px 12px;
  font-size: 11.5px;
  letter-spacing: 0.4px;
}

.view-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 20px;
  padding: 12px;
}

.view-grid--salary {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.view-field {
  min-width: 0;
  padding-bottom: 4px;
  border-bottom: 1px dashed #e2e6ec;
}

.view-field--salary-info {
  grid-column: span 1;
}

.view-field--rate {
  grid-column: span 1;
}

.view-field-label {
  color: #6b7280;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.view-field-value {
  margin-top: 1px;
  color: #1f2937;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  word-break: break-word;
  white-space: pre-wrap;
}

.view-field-was {
  margin-top: 1px;
  color: #b45309;
  font-size: 10.5px;
}

.view-field-pending .view-field-value {
  color: #b45309;
}

.bio-grid {
  display: grid;
  grid-template-columns: 40px 1fr 1fr 1fr;
  gap: 4px 8px;
  align-items: end;
  margin-bottom: 18px;
  font-weight: 700;
}

.bio-line {
  min-height: 15px;
  border-bottom: 1px solid #000000;
  text-align: center;
}

.bio-caption {
  text-align: center;
  font-weight: 400;
}

.cert-text {
  width: 88%;
  margin: 0 auto 10px;
  text-align: justify;
  font-weight: 700;
  line-height: 1.3;
}

.export-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.export-table th,
.export-table td {
  border: 1px solid #000000;
  padding: 2px 3px;
  text-align: center;
  vertical-align: middle;
  line-height: 1.12;
  overflow-wrap: anywhere;
}

.export-table th {
  font-size: 8px;
  font-weight: 900;
}

.export-table th span,
.export-table td {
  font-size: 7px;
}

.preview-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 8px;
  font-size: 10px;
}

.purpose-row {
  display: grid;
  grid-template-columns: 62px 1fr;
  margin-top: 8px;
  font-weight: 900;
}

.detail-card,
.review-card,
.empty-card {
  border-color: #dfe7f0;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
}

.detail-head {
  padding: 12px;
  background: linear-gradient(90deg, rgba(25, 118, 210, 0.1), rgba(255, 255, 255, 0) 52%), #ffffff;
}

.employee-avatar {
  border: 3px solid #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.purpose-row span {
  display: block;
  border-bottom: 1px solid #000000;
  text-align: center;
}

.purpose-row em {
  display: block;
  margin-top: 4px;
  padding-top: 2px;
  border-top: 1px solid #000000;
  font-style: normal;
}

.certified-block {
  text-align: center;
  font-weight: 900;
}

.certified-block strong {
  display: block;
  margin-top: 22px;
  border-bottom: 1px solid #000000;
}

.certified-block span {
  display: block;
  font-size: 10px;
}

.pds-modal-card {
  width: 980px;
  max-width: 95vw;
  height: auto;
  min-height: 733px;
  max-height: calc(100vh - 32px);
  overflow: hidden;
  background: #f5f7fa;
  transition: width 0.24s ease;
}

.pds-modal-card--view {
  width: 900px;
  min-height: unset;
}

.pds-modal-card--with-docs {
  width: min(1320px, calc(100vw - 32px));
  max-width: calc(100vw - 32px);
  height: min(780px, calc(100vh - 32px));
  min-height: min(733px, calc(100vh - 32px));
}

.docs-toggle-btn {
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 7px;
  padding: 4px 10px;
  font-size: 12.5px;
  font-weight: 700;
  transition: background 0.18s ease;
}

.docs-toggle-btn:hover,
.docs-toggle-btn--active {
  background: rgba(255, 255, 255, 0.26);
}

.service-main-pane {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.service-docs-aside {
  width: 420px;
  flex-shrink: 0;
  min-height: 0;
  border-left: 1px solid #dfe5ec;
  background: #f8fafc;
}

@media (max-width: 960px) {
  .pds-modal-card--with-docs {
    width: 96vw;
  }

  .service-main-pane--hidden-mobile {
    display: none !important;
  }

  .service-docs-aside {
    width: 100%;
    border-left: 0;
  }
}

.pds-modal-card--view .pds-modal-header {
  padding: 8px 12px;
}

.pds-modal-card--view .pds-modal-avatar {
  width: 30px;
  height: 30px;
  min-width: 30px;
  font-size: 17px;
}

.pds-modal-card--view .pds-modal-header .text-subtitle1 {
  font-size: 15px;
}

.pds-modal-card--view .pending-status-line {
  padding: 6px 10px;
  font-size: 11.5px;
  margin: 8px 16px;
}

.pds-modal-header {
  background: linear-gradient(135deg, #1b8a3e, #44b868);
  flex-shrink: 0;
}

.pds-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.modal-subtitle {
  opacity: 0.82;
}

.action-btn {
  border-radius: 8px;
  font-weight: 600;
}

.pending-status-line {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
  margin: 10px 20px;
}

.pending-status-sub {
  opacity: 0.75;
}

.pending-status-line--edit {
  background: #fef3c7;
  color: #b45309;
}

.pending-status-line--create {
  background: #dcfce7;
  color: #15803d;
}

.pending-status-line--delete {
  background: #fee2e2;
  color: #b91c1c;
}

.service-form-container {
  flex: 1;
  overflow: hidden;
}

.service-form {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding-left: 18px;
  padding-right: 20px;
  padding-top: 10px;
}

.form-section {
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  color: #004d25;
  background: #eaeff6;
  border-bottom: 1px solid #f2f4f8;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.form-grid1 {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  padding-top: 14px;
  padding-left: 14px;
  padding-right: 14px;
}

.salary-grid {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.span-2 {
  grid-column: span 2;
}

.span-3 {
  grid-column: span 3;
}

.pds-field :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
  background: #ffffff;
}

.pds-field :deep(.q-field__native),
.pds-field :deep(.q-field__input) {
  font-weight: 600;
  color: #1f2937;
}

.service-form-actions {
  position: sticky;
  bottom: 0;
  margin: 0 -20px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

@media (max-width: 700px) {
  .export-modal-body {
    flex-direction: column;
  }

  .export-sidebar {
    width: 100%;
    max-height: 42vh;
    border-right: 0;
    border-bottom: 1px solid #d7dde7;
  }

  .export-preview-wrap {
    padding: 14px;
  }

  .service-record-preview {
    width: 816px;
    margin: 0;
  }

  .pds-modal-card {
    height: auto;
    min-height: calc(100vh - 32px);
  }

  .form-grid,
  .salary-grid,
  .sg-step-row,
  .rate-row,
  .view-grid--salary {
    grid-template-columns: 1fr;
  }

  .view-field--salary-info,
  .view-field--rate {
    grid-column: span 1;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
