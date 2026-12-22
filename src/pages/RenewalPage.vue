<template>
  <div class="q-pa-md renewal-page">
    <div class="page-heading q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold page-title">Renewals</div>
        <div class="text-caption text-grey-7">
          Prepare and manage employee renewal appointments.
        </div>
      </div>

      <div class="header-actions">
        <q-btn
          v-if="['CASUAL', 'CONTRACTUAL', 'HONORARIUM'].includes(filters.status)"
          flat
          dense
          color="primary"
          icon="picture_as_pdf"
          label="Preview export"
          :loading="preparingExport"
          :disable="preparingExport"
          @click="openExportPreview"
        />
        <q-btn
          flat
          dense
          color="primary"
          icon="folder_open"
          :label="`Drafts${drafts.length ? ` (${drafts.length})` : ''}`"
          @click="draftsDialogOpen = true"
        />
        <q-btn
          outline
          color="primary"
          icon="save_as"
          :label="currentDraftId ? 'Update draft' : 'Save as draft'"
          @click="saveDraft"
        />
        <q-btn
          unelevated
          color="primary"
          icon="check"
          label="Save renewal"
          :disable="!requiredFiltersComplete || overviewListActive || refreshing"
          @click="saveRenewal"
        >
          <q-tooltip v-if="!requiredFiltersComplete || overviewListActive">
            Complete Status, Office, Division, Section, and applicable Charges before saving.
          </q-tooltip>
        </q-btn>
      </div>
    </div>

    <section class="renewal-overview q-mb-md" aria-label="Renewal overview">
      <!-- <div class="overview-intro">
        <div class="overview-eyebrow"><q-icon name="insights" /> RENEWAL OVERVIEW</div>
        <div class="overview-title">Appointments approaching expiry</div>
        <div class="overview-caption">
          Active appointments ending within the next two months.
        </div>
      </div> -->
      <div class="overview-cards">
        <component
          v-for="card in renewalSummaryCards"
          :key="card.key"
          :is="card.key === 'all' ? 'div' : 'button'"
          :type="card.key === 'all' ? undefined : 'button'"
          :disabled="card.key !== 'all' && overviewLoading"
          class="overview-card"
          :class="[
            `overview-card--${card.key}`,
            { 'overview-card--active': overviewListActive && selectedOverviewKey === card.key },
          ]"
          @click="card.key !== 'all' && openRenewalOverview(card)"
        >
          <span class="overview-card-icon">
            <q-icon :name="card.icon" size="20px" />
          </span>
          <span class="overview-card-copy">
            <span class="overview-card-label">{{ card.label }}</span>
          </span>
          <span class="overview-card-count">
            <q-spinner v-if="overviewLoading" size="22px" />
            <template v-else>{{ card.count }}</template>
          </span>
          <q-icon
            v-if="card.key !== 'all'"
            name="arrow_forward"
            size="16px"
            class="overview-card-arrow"
          />
        </component>
      </div>
    </section>
    <section class="renewal-workspace">
      <aside class="renewal-details">
        <div class="document-heading">
          <q-avatar size="34px" class="document-icon"
            ><q-icon name="description" size="18px"
          /></q-avatar>
          <div>
            <div class="section-heading">Renewal document</div>
            <div class="text-caption">Document details and signatories</div>
          </div>
        </div>
        <div class="document-fields">
          <q-select
            v-if="showOfficeAssignment"
            :model-value="document.officeAssignment"
            :options="filteredOfficeAssignments"
            outlined
            dense
            clearable
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            new-value-mode="add-unique"
            label="Office assignment"
            :input-value="officeAssignmentInput"
            @update:model-value="updateOfficeAssignment"
            @filter="filterOfficeAssignments"
            @new-value="addCustomOfficeAssignment"
            @input-value="officeAssignmentInput = $event"
            @blur="commitCustomOfficeAssignment"
            @popup-hide="commitCustomOfficeAssignment"
          >
            <template #no-option>
              <q-item
                v-if="officeAssignmentInput.trim()"
                clickable
                @click="commitCustomOfficeAssignment"
              >
                <q-item-section class="text-caption">
                  Use "{{ officeAssignmentInput.trim() }}"
                </q-item-section>
              </q-item>
              <q-item v-else>
                <q-item-section class="text-grey-7 text-caption">
                  Type an office assignment
                </q-item-section>
              </q-item>
            </template>
          </q-select>
          <q-select
            v-model="document.fund"
            :options="fundOptions"
            outlined
            dense
            emit-value
            map-options
            label="Fund"
          />
          <q-input v-model="document.head" outlined dense label="Head" />
          <q-input v-model="document.hrm" outlined dense label="HRM" readonly />
          <q-input v-model="document.mayor" outlined dense label="Mayor" readonly />

          <div class="document-group-label">Document dates</div>
          <div class="document-dates">
            <q-input
              v-model="document.datePrepared"
              outlined
              dense
              type="date"
              label="Date prepared"
            />
            <q-input v-model="document.dateIssued" outlined dense type="date" label="Date issued" />
          </div>

          <div class="document-group-label">New appointment period</div>
          <div class="document-dates">
            <q-input
              v-model="document.renewalFrom"
              outlined
              dense
              type="date"
              label="New appointment from"
              @update:model-value="document.renewalTo = getAppointmentEndDate($event)"
            />
            <q-input
              v-model="document.renewalTo"
              outlined
              dense
              type="date"
              label="New appointment to"
              :disable="!getAppointmentEndDate(document.renewalFrom)"
              :min="document.renewalFrom || undefined"
              :max="document.renewalFrom ? `${document.renewalFrom.slice(0, 4)}-12-31` : undefined"
            />
          </div>
        </div>
      </aside>
      <main class="renewal-main">
        <section class="renewal-filters">
          <div class="filter-title-row">
            <div class="section-heading">
              <q-icon name="filter_alt" size="17px" /> Renewal selection
            </div>
            <q-btn
              flat
              round
              dense
              icon="refresh"
              color="primary"
              :loading="refreshing"
              @click="resetFiltersAndRefresh"
            >
              <q-tooltip>Clear filters and refresh table</q-tooltip>
            </q-btn>
          </div>
          <div class="filters-stack">
            <div
              class="filters-grid filters-grid--top"
              :class="{ 'filters-grid--casual': filters.status === 'CASUAL' }"
            >
              <q-select
                v-model="filters.status"
                :options="statusOptions"
                outlined
                dense
                emit-value
                map-options
                label="Employee status"
              />
              <q-input
                :model-value="filters.appointmentFrom"
                outlined
                dense
                type="date"
                label="Previous appointment from"
                :max="filters.appointmentTo || undefined"
                @update:model-value="handlePreviousAppointmentFromChange"
              />
              <q-input
                v-model="filters.appointmentTo"
                outlined
                dense
                type="date"
                label="Previous appointment to"
                :min="filters.appointmentFrom || undefined"
              />
              <q-select
                v-if="filters.status !== 'CASUAL'"
                v-model="filters.charges"
                :options="chargeOptions"
                :loading="loadingCharges"
                :disable="!filters.status"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                label="Charges"
                @filter="filterCharges"
              />
            </div>
            <div class="filters-grid filters-grid--placement">
              <q-select
                v-model="filters.office"
                :options="officeOptions"
                outlined
                dense
                emit-value
                map-options
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                label="Office"
                @filter="filterOffices"
              />
              <q-select
                v-model="filters.division"
                :options="divisionOptions"
                outlined
                dense
                emit-value
                map-options
                label="Division"
                :disable="!filters.office"
              />
              <q-select
                v-model="filters.section"
                :options="sectionOptions"
                outlined
                dense
                emit-value
                map-options
                label="Section"
                :disable="!filters.division"
              />
            </div>
          </div>
          <div class="filter-status q-mt-sm">
            <q-icon name="tune" size="15px" />
            <span v-if="!activeFilters.length">No filter selected</span>
            <div v-else class="active-filter-list">
              <span v-for="filter in activeFilters" :key="filter.key" class="active-filter">
                {{ filter.value }}
                <q-btn
                  flat
                  round
                  dense
                  size="xs"
                  icon="close"
                  class="active-filter-remove"
                  :aria-label="`Remove ${filter.label} filter`"
                  @click="removeFilter(filter.key)"
                />
              </span>
            </div>
          </div>
        </section>
        <section class="employee-renewals q-mt-md">
          <div class="row items-center">
            <div class="section-heading">
              <q-icon name="groups" size="17px" />
              {{
                overviewListActive
                  ? `${overviewListLabel} employees nearing expiry`
                  : 'Employees for renewal'
              }}
            </div>
            <q-space />
            <span class="text-caption text-primary q-mx-sm" role="status" aria-live="polite">
              {{ selectedEmployeeCount }} of {{ employeeRows.length }} selected
            </span>
            <q-btn
              flat
              dense
              color="primary"
              icon="person_add"
              label="Insert"
              :disable="overviewListActive || !requiredFiltersComplete || refreshing"
              @click="openEmployeePicker"
            /><q-btn
              flat
              dense
              color="negative"
              icon="remove_circle_outline"
              label="Remove"
              :disable="overviewListActive"
              @click="removeSelected"
            />
          </div>
          <div
            v-if="employeeRows.length && !requiredFiltersComplete"
            class="text-caption text-grey-7 q-mt-sm"
          >
            Showing the card list filtered by the selections available so far. Complete the filters
            to load the final list.
          </div>
          <q-markup-table flat bordered dense class="renewal-table q-mt-sm"
            ><thead>
              <tr>
                <th class="select-cell">
                  <q-checkbox
                    :model-value="allEmployeesSelected"
                    :indeterminate="someEmployeesSelected"
                    dense
                    color="primary"
                    :disable="overviewListActive"
                    aria-label="Select all employees"
                    @update:model-value="setAllEmployeesSelected"
                  />
                </th>
                <th class="text-left">PMIS No.</th>
                <th class="text-left">Name</th>
                <th class="text-left">Office</th>
                <th class="text-left">Designation</th>
                <th>Date from</th>
                <th>Date to</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="employee in employeeRows"
                :key="employee.id"
                :class="{ selected: selectedIds.includes(employee.id) }"
                @click="!overviewListActive && toggleEmployee(employee.id)"
              >
                <td class="select-cell">
                  <q-checkbox
                    :model-value="selectedIds.includes(employee.id)"
                    dense
                    color="primary"
                    :disable="overviewListActive"
                    @click.stop="!overviewListActive && toggleEmployee(employee.id)"
                  />
                </td>
                <td>{{ employee.pmis }}</td>
                <td class="text-weight-medium">
                  <div class="employee-name-cell">
                    <span>{{ employee.name }}</span>
                    <q-badge
                      v-if="employee.renewal_edited"
                      color="green-1"
                      text-color="positive"
                      class="edited-badge"
                    >
                      Edited
                    </q-badge>
                  </div>
                  <EmployeeAgeFlag :employee="employee" />
                </td>
                <td>{{ employee.office }}</td>
                <td>{{ employee.designation }}</td>
                <td>{{ employee.dateFrom }}</td>
                <td>{{ employee.dateTo }}</td>
                <td class="text-center action-cell" @click.stop>
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    color="primary"
                    icon="edit"
                    :disable="overviewListActive"
                    aria-label="Edit employee renewal details"
                    @click="openEmployeeEdit(employee)"
                  >
                    <q-tooltip>
                      {{
                        overviewListActive
                          ? 'Complete filters to edit employee details'
                          : 'Edit renewal details'
                      }}
                    </q-tooltip>
                  </q-btn>
                </td>
              </tr>
              <tr v-if="!employeeRows.length">
                <td colspan="8" class="empty-row">
                  <q-spinner v-if="refreshing" color="primary" size="28px" />
                  <q-icon v-else name="event_repeat" size="28px" /><span>{{
                    refreshing
                      ? 'Loading employees matching your filters…'
                      : overviewListActive
                        ? 'No employees are due for renewal in this category.'
                        : requiredFiltersComplete
                          ? 'No employees match the selected filters.'
                          : 'Choose Status, Office, Division, Section, and applicable Charges to load employees.'
                  }}</span>
                </td>
              </tr>
            </tbody></q-markup-table
          >
        </section>
      </main>
    </section>

    <q-dialog v-model="renewalOverviewOpen">
      <q-card class="renewal-overview-dialog">
        <q-card-section class="overview-dialog-header row items-center no-wrap">
          <q-avatar
            size="42px"
            :class="`overview-dialog-icon overview-dialog-icon--${selectedOverview.key}`"
          >
            <q-icon :name="selectedOverview.icon" size="22px" />
          </q-avatar>
          <div class="q-ml-md col">
            <div class="text-subtitle1 text-weight-bold">{{ selectedOverview.label }}</div>
            <div class="text-caption">
              {{ overviewPeriodLabel }} · {{ selectedOverview.count }} employee{{
                selectedOverview.count === 1 ? '' : 's'
              }}
            </div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close renewal overview" />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-pa-md overview-dialog-body">
          <div v-if="overviewLoading" class="overview-loading">
            <q-spinner color="primary" size="28px" />
          </div>
          <template v-else>
            <div v-if="selectedOverview.employees.length" class="overview-employee-list">
              <article
                v-for="employee in selectedOverview.employees"
                :key="employee.id"
                class="overview-employee"
              >
                <q-avatar size="36px" class="overview-employee-avatar">{{
                  employeeInitials(employee.name)
                }}</q-avatar>
                <div class="overview-employee-main">
                  <div class="text-weight-medium">{{ employee.name }}</div>
                  <div class="overview-employee-meta">
                    {{ employee.designation || '—' }} · {{ employee.office || '—' }}
                  </div>
                </div>
                <div class="overview-employee-date">
                  <div class="overview-date-label">Ends</div>
                  <div>{{ formatOverviewDate(employee.date_to) }}</div>
                </div>
              </article>
            </div>
            <div v-else class="overview-empty">
              <q-icon name="event_available" size="34px" />
              <div class="text-weight-medium q-mt-sm">No employees due for renewal</div>
              <div class="text-caption">There are no matching appointments in this period.</div>
            </div>
          </template>
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md"
          ><q-btn v-close-popup flat label="Close"
        /></q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="employeePickerOpen" transition-show="scale" transition-hide="scale">
      <q-card class="employee-picker-dialog">
        <q-card-section class="picker-header row items-center no-wrap">
          <q-avatar size="38px" class="picker-icon"><q-icon name="group_add" /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold">Add employees</div>
            <div class="text-caption text-grey-7">Search and select employees for renewal.</div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-pa-md q-pb-sm">
          <q-input
            v-model="employeeSearch"
            outlined
            dense
            clearable
            debounce="180"
            :loading="loadingAvailableEmployees"
            placeholder="Search PMIS number or employee name"
            @update:model-value="loadAvailableEmployees"
            ><template #prepend><q-icon name="search" /></template
          ></q-input>
          <div class="picker-meta q-mt-sm">
            <span>{{
              loadingAvailableEmployees
                ? 'Loading employees…'
                : `${filteredAvailableEmployees.length} available`
            }}</span
            ><span>{{ pendingEmployeeIds.length }} selected</span>
          </div>
          <q-markup-table flat bordered dense class="picker-table q-mt-sm"
            ><thead>
              <tr>
                <th class="select-cell"></th>
                <th class="text-left">PMIS No.</th>
                <th class="text-left">Employee</th>
                <th class="text-left">Designation</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="employeeLookupError">
                <td colspan="4" class="text-center text-negative q-pa-md">
                  {{ employeeLookupError }}
                  <q-btn
                    flat
                    dense
                    color="primary"
                    label="Retry"
                    @click="loadAvailableEmployees()"
                  />
                </td>
              </tr>
              <tr v-else-if="!loadingAvailableEmployees && !filteredAvailableEmployees.length">
                <td colspan="4" class="text-center text-grey-7 q-pa-md">
                  No available employees match your search.
                </td>
              </tr>
              <tr
                v-for="employee in filteredAvailableEmployees"
                :key="employee.id"
                :class="{ selected: pendingEmployeeIds.includes(employee.id) }"
                @click="togglePendingEmployee(employee.id)"
              >
                <td class="select-cell">
                  <q-checkbox
                    :model-value="pendingEmployeeIds.includes(employee.id)"
                    dense
                    color="primary"
                    @click.stop="togglePendingEmployee(employee.id)"
                  />
                </td>
                <td>{{ employee.pmis }}</td>
                <td>
                  {{ employee.name }}
                  <EmployeeAgeFlag :employee="employee" class="q-ml-sm" />
                </td>
                <td>{{ employee.designation }}</td>
              </tr>
            </tbody></q-markup-table
          >
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md"
          ><q-btn v-close-popup flat label="Cancel" /><q-btn
            unelevated
            color="primary"
            icon="person_add"
            :label="`Add ${pendingEmployeeIds.length || ''} employee${pendingEmployeeIds.length === 1 ? '' : 's'}`"
            :disable="loadingAvailableEmployees || !pendingEmployeeIds.length"
            @click="addSelectedEmployees"
        /></q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="draftsDialogOpen">
      <q-card class="drafts-dialog">
        <q-card-section class="drafts-header row items-center no-wrap">
          <q-avatar size="40px" class="drafts-icon"
            ><q-icon name="folder_open" size="21px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold">Renewal drafts</div>
            <div class="text-caption">Continue a prepared renewal before finalizing it.</div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close drafts" />
        </q-card-section>
        <q-separator />

        <q-card-section v-if="drafts.length" class="q-pa-md drafts-list">
          <article v-for="draft in drafts" :key="draft.id" class="draft-item">
            <div class="draft-item-main">
              <div class="draft-item-title-row">
                <div class="draft-item-title">{{ draft.title }}</div>
                <q-badge
                  v-if="draft.flaggedCount"
                  class="draft-age-flag"
                  color="amber-2"
                  text-color="brown-10"
                >
                  <q-icon name="warning_amber" size="13px" class="q-mr-xs" />
                  {{ draft.flaggedCount }}
                  {{ draft.flaggedCount === 1 ? 'employee' : 'employees' }} 65+
                  <q-tooltip>
                    This draft includes {{ draft.flaggedCount }} employee{{
                      draft.flaggedCount === 1 ? '' : 's'
                    }}
                    aged 65 or older.
                  </q-tooltip>
                </q-badge>
              </div>
              <div class="draft-item-meta">
                {{ draft.employeeCount }} employee{{ draft.employeeCount === 1 ? '' : 's' }} ·
                {{ draft.periodLabel }}
              </div>
              <div class="draft-item-updated">Last updated {{ draft.updatedAt }}</div>
            </div>
            <div class="draft-item-actions">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="edit"
                label="Edit"
                @click="openDraft(draft)"
              />
              <q-btn
                flat
                round
                dense
                color="grey-7"
                icon="delete_outline"
                aria-label="Delete draft"
                @click="deleteDraft(draft.id)"
              >
                <q-tooltip>Delete draft</q-tooltip>
              </q-btn>
            </div>
          </article>
        </q-card-section>

        <q-card-section v-else class="drafts-empty">
          <q-icon name="edit_note" size="34px" />
          <div class="text-weight-medium q-mt-sm">No saved drafts</div>
          <div class="text-caption">
            Prepare a renewal in advance, then save it here to continue later.
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn v-close-popup flat label="Close" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <AppointmentExportPreview
      v-model="exportDialog"
      :employees="exportEmployees"
      :status="exportStatus"
      :appointment-details="exportAppointmentDetails"
    />

    <RenewalEmployeeEditDialog
      v-model="employeeEditDialogOpen"
      :employee="editingEmployee"
      :loading="loadingEmployeeSalary"
      :status="filters.status || ''"
      :salaries="salaries"
      :salary-schedules="salarySchedules"
      :employment-statuses="employmentStatuses"
      :default-office="resolveOfficeLabel(filters.office)"
      :default-division="filters.division || ''"
      :default-section="filters.section || ''"
      @save="saveEmployeeEdit"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'
import lookupService from '@/services/lookupService'
import renewalService from '@/services/renewalService'
import draftService from '@/services/draftService'
import libraryService from '@/services/libraryService'
import { getAppointmentEndDate, getCurrentHalfYearRange } from '@/utils/appointmentDates'
import { fetchAllPages } from '@/utils/fetchAllPages'
import AppointmentExportPreview from '@/components/appointments/AppointmentExportPreview.vue'
import EmployeeAgeFlag from '@/components/appointments/EmployeeAgeFlag.vue'
import RenewalEmployeeEditDialog from '@/components/renewals/RenewalEmployeeEditDialog.vue'
import { countFlaggedEmployees, getEmployeeAgeData } from '@/utils/employeeAge'
import { extractLookupArray, normalizeSalarySchedules } from '@/utils/serviceRecordLookups'
import {
  applyRenewalEmployeeEdits,
  buildRenewalEmployeeOverride,
  cleanRenewalField,
  extractEmployeeRates,
} from '@/utils/renewalEmployeeEdit'
const $q = useQuasar()
const today = new Date().toISOString().slice(0, 10)
const document = ref({
  fund: null,
  head: '',
  hrm: '',
  mayor: '',
  datePrepared: today,
  dateIssued: today,
  autoUpdate: false,
  officeAssignment: '',
  renewalFrom: '',
  renewalTo: '',
})
const officeAssignmentValues = ref([])
const filteredOfficeAssignments = ref([])
const officeAssignmentInput = ref('')
function filterOfficeAssignments(value, update) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  update(() => {
    filteredOfficeAssignments.value = !needle
      ? [...officeAssignmentValues.value]
      : officeAssignmentValues.value.filter((item) => item.toLowerCase().includes(needle))
  })
}
function registerOfficeAssignment(value) {
  const normalized = String(value || '').trim()
  if (!normalized) return ''
  const existing = officeAssignmentValues.value.find(
    (item) => item.toLowerCase() === normalized.toLowerCase(),
  )
  if (existing) return existing
  officeAssignmentValues.value = [...officeAssignmentValues.value, normalized].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  )
  filteredOfficeAssignments.value = [...officeAssignmentValues.value]
  return normalized
}
function addCustomOfficeAssignment(value, done) {
  const entry = registerOfficeAssignment(value)
  officeAssignmentInput.value = ''
  done(entry || undefined, 'add-unique')
}
function commitCustomOfficeAssignment() {
  if (!showOfficeAssignment.value) {
    officeAssignmentInput.value = ''
    return
  }
  const entry = registerOfficeAssignment(officeAssignmentInput.value)
  if (entry) document.value.officeAssignment = entry
  officeAssignmentInput.value = ''
}
function updateOfficeAssignment(value) {
  document.value.officeAssignment = value ? registerOfficeAssignment(value) : ''
  officeAssignmentInput.value = ''
}
const defaultPreviousAppointmentRange = getCurrentHalfYearRange()
const filters = ref({
  status: null,
  charges: null,
  office: null,
  division: null,
  section: null,
  appointmentFrom: defaultPreviousAppointmentRange.from,
  appointmentTo: defaultPreviousAppointmentRange.to,
})
const showOfficeAssignment = computed(
  () => !['CASUAL', 'HONORARIUM'].includes(filters.value.status),
)
const requiredFiltersComplete = computed(() =>
  Boolean(
    filters.value.status &&
    filters.value.office &&
    filters.value.division &&
    filters.value.section &&
    (filters.value.status === 'CASUAL' || filters.value.charges),
  ),
)
let renewalEmployeeRequest = 0
let renewalChargesRequest = 0
let renewalOfficesRequest = 0
let renewalSectionsRequest = 0
let officeAssignmentsRequest = 0
let renewalEmployeeController
let displayedEmployeeStatus = null
let openDraftRequest = 0
const overviewEmployees = ref([])
const allOffices = ref([]),
  offices = ref([]),
  filteredOffices = ref([]),
  sections = ref([]),
  employeeRows = ref([]),
  selectedIds = ref([]),
  employeePickerOpen = ref(false),
  employeeSearch = ref(''),
  pendingEmployeeIds = ref([]),
  refreshing = ref(false),
  loadingCharges = ref(false),
  exportDialog = ref(false),
  exportEmployees = ref([]),
  exportStatus = ref(null),
  exportAppointmentDetails = ref(null),
  preparingExport = ref(false),
  drafts = ref([]),
  draftsDialogOpen = ref(false),
  currentDraftId = ref(null),
  restoringDraft = ref(false),
  overviewLoading = ref(false),
  renewalOverviewOpen = ref(false),
  renewalOverview = ref({ cards: [], period: null }),
  selectedOverviewKey = ref('all'),
  overviewListActive = ref(false),
  overviewListLabel = ref(''),
  applyingOverviewStatus = ref(false),
  employeeEditDialogOpen = ref(false),
  editingEmployee = ref(null),
  loadingEmployeeSalary = ref(false),
  salaries = ref([]),
  salarySchedules = ref([]),
  employmentStatuses = ref([])
let editSalaryRequest = 0
const fundOptions = ref([])
const chargeValues = ref([])
const chargeOptions = ref([])
function filterCharges(value, update) {
  update(() => {
    chargeOptions.value = chargeValues.value.filter((charge) =>
      charge.toLowerCase().includes(value.toLowerCase()),
    )
  })
}
const statusOptions = [
  { label: 'Casual', value: 'CASUAL' },
  { label: 'Job Order', value: 'CONTRACTUAL' },
  { label: 'Honorarium', value: 'HONORARIUM' },
]
const overviewCardConfig = {
  all: { label: 'Total due for renewal', icon: 'event_repeat' },
  casual: { label: 'Casual', icon: 'groups', status: 'CASUAL' },
  contractual: {
    label: 'Job Order',
    icon: 'badge',
    status: 'CONTRACTUAL',
  },
  honorarium: { label: 'Honorarium', icon: 'workspace_premium', status: 'HONORARIUM' },
}
const renewalSummaryCards = computed(() =>
  ['all', 'casual', 'contractual', 'honorarium'].map((key) => {
    const data = renewalOverview.value.cards.find((card) => card.key === key) || {
      count: 0,
      employees: [],
    }
    return { key, ...overviewCardConfig[key], ...data }
  }),
)
const selectedOverview = computed(
  () =>
    renewalSummaryCards.value.find((card) => card.key === selectedOverviewKey.value) ||
    renewalSummaryCards.value[0],
)
const overviewPeriodLabel = computed(() => {
  const period = renewalOverview.value.period
  if (!period?.to) return 'Next two months'
  return `Until ${formatOverviewDate(period.to)}`
})
const activeFilters = computed(() =>
  [
    { key: 'charges', label: 'Charges', value: filters.value.charges },
    { key: 'status', label: 'Status', value: filters.value.status },
    {
      key: 'office',
      label: 'Office',
      value:
        itemLabel(findSavedOption(masterOffices(), filters.value.office)) || filters.value.office,
    },
    { key: 'division', label: 'Division', value: filters.value.division },
    { key: 'section', label: 'Section', value: filters.value.section },
    {
      key: 'appointmentFrom',
      label: 'Previous appointment from',
      value: filters.value.appointmentFrom
        ? `Prev from: ${formatOverviewDate(filters.value.appointmentFrom)}`
        : '',
    },
    {
      key: 'appointmentTo',
      label: 'Previous appointment to',
      value: filters.value.appointmentTo
        ? `Prev to: ${formatOverviewDate(filters.value.appointmentTo)}`
        : '',
    },
  ].filter((filter) => filter.value),
)
const selectedEmployeeCount = computed(
  () => employeeRows.value.filter((employee) => selectedIds.value.includes(employee.id)).length,
)
const allEmployeesSelected = computed(
  () =>
    employeeRows.value.length > 0 &&
    employeeRows.value.every((employee) => selectedIds.value.includes(employee.id)),
)
const someEmployeesSelected = computed(
  () =>
    selectedIds.value.some((id) => employeeRows.value.some((employee) => employee.id === id)) &&
    !allEmployeesSelected.value,
)
const availableEmployees = ref([])
const loadingAvailableEmployees = ref(false)
const employeeLookupError = ref('')
let employeeLookupRequest = 0
const officeOptions = computed(() =>
  filteredOffices.value.map((office) => ({
    label:
      offices.value.filter(
        (item) => itemLabel(item).trim().toLowerCase() === itemLabel(office).trim().toLowerCase(),
      ).length > 1
        ? `${itemLabel(office)} (${itemCode(office)})`
        : itemLabel(office),
    value: itemCode(office),
  })),
)
const divisionOptions = computed(() =>
  (findSavedOption(masterOffices(), filters.value.office)?.divisions || []).map((division) => ({
    label: division.description || division.name,
    value: division.description || division.name,
  })),
)
const sectionOptions = computed(() =>
  deduplicateSections(sections.value)
    .map((section) => {
      const label = itemLabel(section)
      return { label, value: label }
    })
    .filter((option) => option.value),
)
const filteredAvailableEmployees = computed(() => {
  const terms = String(employeeSearch.value || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  const existing = new Set(employeeRows.value.map((employee) => String(employee.id)))
  return availableEmployees.value.filter((employee) => {
    if (existing.has(employee.id)) return false
    if (!terms.length) return true
    const haystack = `${employee.pmis} ${employee.name} ${employee.designation}`.toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
})
watch(employeePickerOpen, (open) => {
  if (open) loadAvailableEmployees(employeeSearch.value)
  else {
    employeeLookupRequest++
    loadingAvailableEmployees.value = false
  }
})
function getValidPreviousAppointmentParams() {
  const from = filters.value.appointmentFrom
  const to = filters.value.appointmentTo
  if (!from || !to || to < from) return null
  return { appointment_from: from, appointment_to: to }
}
function getOfficeServiceFilterParams() {
  const status = filters.value.status
  const dateParams = getValidPreviousAppointmentParams()
  if (!status || !dateParams) return null
  if (status !== 'CASUAL' && !filters.value.charges) return null
  return {
    status,
    ...(status !== 'CASUAL' ? { charge: filters.value.charges } : {}),
    ...dateParams,
  }
}
function getSectionServiceFilterParams() {
  const status = filters.value.status
  const dateParams = getValidPreviousAppointmentParams()
  const params = {}
  if (status) params.status = status
  if (dateParams && (status === 'CASUAL' || filters.value.charges)) {
    params.appointment_from = dateParams.appointment_from
    params.appointment_to = dateParams.appointment_to
    if (status !== 'CASUAL') params.charge = filters.value.charges
  }
  return params
}
async function loadOfficeAssignments(status = filters.value.status) {
  if (['CASUAL', 'HONORARIUM'].includes(status)) {
    officeAssignmentValues.value = []
    filteredOfficeAssignments.value = []
    officeAssignmentInput.value = ''
    if (!restoringDraft.value) document.value.officeAssignment = ''
    return
  }
  if (typeof lookupService.getOfficeAssignments !== 'function') return
  const requestId = ++officeAssignmentsRequest
  try {
    const response = await lookupService.getOfficeAssignments(status ? { status } : {})
    if (requestId !== officeAssignmentsRequest) return
    const items = Array.isArray(response.data) ? response.data : response.data?.data || []
    officeAssignmentValues.value = [
      ...new Set(items.map((item) => String(item || '').trim()).filter(Boolean)),
    ]
    filteredOfficeAssignments.value = [...officeAssignmentValues.value]
  } catch {
    if (requestId === officeAssignmentsRequest) {
      officeAssignmentValues.value = []
      filteredOfficeAssignments.value = []
    }
  }
}
async function loadOffices() {
  if (typeof lookupService.getOffices !== 'function') return
  const requestId = ++renewalOfficesRequest
  const serviceParams = getOfficeServiceFilterParams()
  if (!serviceParams) {
    if (allOffices.value.length) {
      offices.value = allOffices.value
      filteredOffices.value = allOffices.value
    }
    return
  }
  try {
    const response = await lookupService.getOffices(serviceParams)
    if (requestId !== renewalOfficesRequest) return
    const loaded = deduplicateOffices(
      Array.isArray(response.data) ? response.data : response.data?.data || [],
    )
    offices.value = loaded
    filteredOffices.value = loaded
    if (
      restoringDraft.value &&
      filters.value.office &&
      !findSavedOption(loaded, filters.value.office)
    ) {
      const savedOffice = findSavedOption(allOffices.value, filters.value.office)
      if (savedOffice) {
        offices.value = deduplicateOffices([savedOffice, ...loaded])
        filteredOffices.value = offices.value
      }
    }
    if (!restoringDraft.value) {
      const selectedOffice = findSavedOption(loaded, filters.value.office)
      if (filters.value.office && !selectedOffice) {
        filters.value.office = null
      } else if (
        filters.value.division &&
        selectedOffice &&
        !findSavedOption(selectedOffice.divisions || [], filters.value.division)
      ) {
        filters.value.division = null
        filters.value.section = null
      }
    }
  } catch {
    if (requestId === renewalOfficesRequest) {
      $q.notify({ type: 'negative', message: 'Unable to load filtered office options.' })
    }
  }
}
async function loadSections() {
  const requestId = ++renewalSectionsRequest
  if (!filters.value.office || !filters.value.division) {
    sections.value = []
    return
  }
  const selectedOffice = filters.value.office
  const selectedDivision = filters.value.division
  const office = findSavedOption(masterOffices(), selectedOffice)
  const division = (office?.divisions || []).find(
    (item) => (item.description || item.name) === selectedDivision,
  )
  const officeCode = office?.office_code || office?.code || office?.Codes
  const divisionCode = division?.division_code || division?.code || division?.Codes
  if (!officeCode || !divisionCode) {
    sections.value = []
    return
  }
  try {
    const response = await lookupService.getSections({
      office_code: officeCode,
      division_code: divisionCode,
      ...getSectionServiceFilterParams(),
    })
    if (
      requestId !== renewalSectionsRequest ||
      filters.value.office !== selectedOffice ||
      filters.value.division !== selectedDivision
    )
      return
    sections.value = deduplicateSections(
      Array.isArray(response.data) ? response.data : response.data?.data || [],
    )
    if (
      !restoringDraft.value &&
      filters.value.section &&
      !sectionOptions.value.some((option) => option.value === filters.value.section)
    ) {
      filters.value.section = null
    }
  } catch {
    if (requestId === renewalSectionsRequest) sections.value = []
  }
}
watch(
  [
    () => filters.value.status,
    () => filters.value.appointmentFrom,
    () => filters.value.appointmentTo,
  ],
  async ([status], [prevStatus]) => {
    const statusChanged = status !== prevStatus
    if (statusChanged) {
      loadOfficeAssignments(status)
    }
    const requestId = ++renewalChargesRequest
    if (!restoringDraft.value && statusChanged) filters.value.charges = null
    if (!status || status === 'CASUAL') {
      chargeValues.value = []
      chargeOptions.value = []
      loadingCharges.value = false
      return
    }
    loadingCharges.value = true
    try {
      const dateParams = getValidPreviousAppointmentParams()
      const response = await lookupService.getRenewalCharges(status, dateParams || {})
      if (requestId !== renewalChargesRequest || filters.value.status !== status) return
      chargeValues.value = [...new Set((response.data?.data || response.data || []).map(String))]
      chargeOptions.value = chargeValues.value
      if (
        !restoringDraft.value &&
        filters.value.charges &&
        !chargeValues.value.includes(filters.value.charges)
      ) {
        filters.value.charges = null
      }
    } catch {
      if (requestId === renewalChargesRequest && filters.value.status === status) {
        chargeValues.value = []
        chargeOptions.value = []
        $q.notify({ type: 'negative', message: 'Unable to load charges.' })
      }
    } finally {
      if (requestId === renewalChargesRequest) loadingCharges.value = false
    }
  },
)
watch(
  [
    () => filters.value.status,
    () => (filters.value.status === 'CASUAL' ? '' : filters.value.charges),
    () => filters.value.appointmentFrom,
    () => filters.value.appointmentTo,
  ],
  () => {
    if (restoringDraft.value) return
    loadOffices()
  },
)
watch(
  () => filters.value.office,
  () => {
    if (restoringDraft.value) return
    filters.value.division = null
    filters.value.section = null
  },
)
watch(
  () => filters.value.division,
  () => {
    if (restoringDraft.value) return
    filters.value.section = null
  },
)
watch(
  [
    () => filters.value.office,
    () => filters.value.division,
    () => filters.value.status,
    () => (filters.value.status === 'CASUAL' ? '' : filters.value.charges),
    () => filters.value.appointmentFrom,
    () => filters.value.appointmentTo,
  ],
  () => {
    if (restoringDraft.value) return
    loadSections()
  },
)
function handlePreviousAppointmentFromChange(value) {
  filters.value.appointmentFrom = value || ''
  if (
    filters.value.appointmentFrom &&
    filters.value.appointmentTo &&
    filters.value.appointmentTo < filters.value.appointmentFrom
  ) {
    filters.value.appointmentTo = ''
  }
}
function renewalQuery() {
  const office = findSavedOption(masterOffices(), filters.value.office)
  const division = findSavedOption(office?.divisions, filters.value.division)
  const section = findSavedOption(sections.value, filters.value.section)
  const dateParams = getValidPreviousAppointmentParams()
  return {
    status: filters.value.status,
    charges: filters.value.status === 'CASUAL' ? undefined : filters.value.charges,
    office_code: itemCode(office),
    division_code: itemCode(division),
    section_code: itemCode(section),
    appointment_from: dateParams?.appointment_from || '',
    appointment_to: dateParams?.appointment_to || '',
  }
}
function applyOverviewFilter() {
  const office = findSavedOption(masterOffices(), filters.value.office)
  const officeLabel = itemLabel(office).trim().toLowerCase()
  const rows = overviewEmployees.value.filter((employee) => {
    if (!officeLabel) return true
    if (!employee.office || employee.office === '—') return true
    return (
      String(employee.office || '')
        .trim()
        .toLowerCase() === officeLabel
    )
  })
  employeeRows.value = rows
  selectedIds.value = rows.map((employee) => employee.id)
}
async function loadEmployees() {
  if (restoringDraft.value) return
  const requestId = ++renewalEmployeeRequest
  renewalEmployeeController?.abort()
  renewalEmployeeController = new AbortController()
  refreshing.value = true
  selectedIds.value = []
  if (filters.value.status !== displayedEmployeeStatus) {
    employeeRows.value = []
    overviewListActive.value = false
  }
  if (!requiredFiltersComplete.value) {
    if (overviewEmployees.value.length && filters.value.status === displayedEmployeeStatus) {
      applyOverviewFilter()
    }
    refreshing.value = false
    return
  }
  employeeRows.value = []
  overviewListActive.value = false
  try {
    const response = await renewalService.list(renewalQuery(), {
      signal: renewalEmployeeController.signal,
    })
    const rows = response.data?.data || response.data || []
    if (requestId !== renewalEmployeeRequest) return
    displayedEmployeeStatus = filters.value.status
    overviewEmployees.value = []
    const fallbackOffice =
      itemLabel(findSavedOption(masterOffices(), filters.value.office)) ||
      filters.value.office ||
      '—'
    employeeRows.value = rows.map((employee) => ({
      ...employee,
      ...getEmployeeAgeData(employee),
      id: employee.control_no,
      pmis: employee.control_no || '—',
      name: employee.fullname || '—',
      office: employee.office || fallbackOffice,
      designation: employee.designation || '—',
      dateFrom: employee.from_date || employee.date_from || '—',
      dateTo: employee.to_date || employee.date_to || '—',
    }))
    selectedIds.value = employeeRows.value.map((employee) => employee.id)
  } catch {
    if (requestId !== renewalEmployeeRequest) return
    employeeRows.value = []
    $q.notify({ type: 'negative', message: 'Unable to load employees for renewal.' })
  } finally {
    if (requestId === renewalEmployeeRequest) refreshing.value = false
  }
}
function cleanExportValue(value) {
  const text = String(value ?? '').trim()
  return text === '—' ? '' : text
}
function resolveOfficeLabel(officeValue) {
  if (!officeValue) return ''
  const match = findSavedOption(masterOffices(), officeValue)
  return itemLabel(match) || String(officeValue)
}
function hasExportRate(employee, status) {
  if (status === 'CONTRACTUAL') {
    return (
      (employee.rate_day ??
        employee.rate_per_day ??
        employee.daily_wage ??
        employee.daily_rate ??
        employee.rateDay ??
        employee.RateDay) != null
    )
  }
  if (status === 'HONORARIUM') {
    return (
      (employee.rate_month ??
        employee.rate_per_month ??
        employee.rate_monthly ??
        employee.monthly_rate ??
        employee.rate_mon ??
        employee.RateMon ??
        employee.salary) != null
    )
  }
  return true
}
function needsExportHydration(employee, status) {
  return (
    hasBlankValue(employee.office) ||
    hasBlankValue(employee.designation) ||
    hasBlankValue(employee.dateFrom || employee.from_date || employee.date_from) ||
    hasBlankValue(employee.dateTo || employee.to_date || employee.date_to) ||
    !hasExportRate(employee, status)
  )
}
async function hydrateEmployeesForExport(employees, context = {}) {
  let merged = employees.map((employee) => ({ ...employee }))
  if (!merged.some((employee) => needsExportHydration(employee, context.status))) {
    return merged
  }

  if (context.query && typeof renewalService.list === 'function') {
    try {
      const response = await renewalService.list(context.query)
      const rows = response.data?.data || response.data || []
      const byControlNo = new Map(rows.map((row) => [String(row.control_no), row]))
      merged = merged.map((employee) =>
        mergeDraftEmployeeDetails(
          employee,
          byControlNo.get(String(employee.pmis || employee.control_no || employee.id)),
          context.fallbackOffice,
        ),
      )
    } catch {
      // Keep available employee data when live lookup is unavailable.
    }
  }

  const missingControlNos = [
    ...new Set(
      merged
        .filter((employee) => needsExportHydration(employee, context.status))
        .map((employee) => String(employee.pmis || employee.control_no || employee.id || '').trim())
        .filter((controlNo) => controlNo && controlNo !== '—'),
    ),
  ]
  if (!missingControlNos.length || typeof lookupService.getEmployees !== 'function') {
    return merged
  }

  const lookedUpByControlNo = new Map()
  for (let index = 0; index < missingControlNos.length; index += 5) {
    const batch = missingControlNos.slice(index, index + 5)
    const results = await Promise.all(
      batch.map(async (controlNo) => {
        try {
          const response = await lookupService.getEmployees({ search: controlNo, per_page: 5 })
          const rows = Array.isArray(response.data) ? response.data : response.data?.data || []
          const match = rows.find((item) => String(item.control_no) === controlNo)
          return match ? [controlNo, match] : null
        } catch {
          return null
        }
      }),
    )
    results
      .filter(Boolean)
      .forEach(([controlNo, match]) => lookedUpByControlNo.set(controlNo, match))
  }

  if (!lookedUpByControlNo.size) return merged
  return merged.map((employee) =>
    mergeDraftEmployeeDetails(
      employee,
      lookedUpByControlNo.get(String(employee.pmis || employee.control_no || employee.id)),
      context.fallbackOffice,
    ),
  )
}
function mapExportEmployee(employee, context = {}) {
  const rateDay =
    employee.rate_day ??
    employee.rate_per_day ??
    employee.daily_wage ??
    employee.daily_rate ??
    employee.rateDay ??
    employee.RateDay
  const rateMonth =
    employee.rate_month ??
    employee.rate_per_month ??
    employee.rate_monthly ??
    employee.monthly_rate ??
    employee.rate_mon ??
    employee.RateMon ??
    employee.salary
  const officeAssignment = !['CASUAL', 'HONORARIUM'].includes(context.status)
    ? cleanExportValue(context.officeAssignment)
    : ''
  const resolvedOffice =
    officeAssignment ||
    cleanExportValue(employee.office || employee.office_name || employee.office_description) ||
    cleanExportValue(context.fallbackOffice)
  const resolvedCharges = cleanExportValue(employee.charges || employee.charge || context.charges)
  const hasRenewalPeriod = Boolean(cleanExportValue(context.renewalFrom))
  const fromDate = hasRenewalPeriod
    ? cleanExportValue(context.renewalFrom)
    : cleanExportValue(employee.from_date || employee.date_from || employee.dateFrom)
  const toDate = hasRenewalPeriod
    ? cleanExportValue(context.renewalTo)
    : cleanExportValue(employee.to_date || employee.date_to || employee.dateTo)
  const fullName = cleanExportValue(employee.displayName || employee.fullname || employee.name)
  const salaryGrade = cleanExportValue(
    employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
  )
  const step = cleanExportValue(employee.step ?? employee.steps ?? employee.step_no)
  const rateYear =
    employee.rate_year ??
    employee.annual_rate ??
    employee.rate_yearly ??
    employee.rate_annual ??
    employee.RateYear

  return {
    ...employee,
    id: employee.id || employee.control_no || employee.pmis,
    control_no: String(employee.control_no || employee.pmis || employee.id || ''),
    displayName: fullName,
    fullname: fullName,
    office: resolvedOffice,
    charges: resolvedCharges,
    designation: cleanExportValue(employee.designation || employee.position),
    grade: salaryGrade || employee.grade,
    salary_grade: salaryGrade || employee.salary_grade,
    step: step || employee.step,
    rate_day: rateDay ?? employee.rate_day,
    rate_month: rateMonth ?? employee.rate_month,
    rate_year: rateYear ?? employee.rate_year,
    from_date: fromDate,
    to_date: toDate,
  }
}
async function openExportPreview() {
  if (!filters.value.status) return
  const chosen = employeeRows.value.filter((employee) =>
    selectedIds.value.length ? selectedIds.value.includes(employee.id) : true,
  )
  if (!chosen.length) {
    $q.notify({ type: 'warning', message: 'Load or select at least one employee to export.' })
    return
  }
  const context = {
    status: filters.value.status,
    charges: filters.value.status === 'CASUAL' ? '' : filters.value.charges || '',
    officeAssignment: document.value.officeAssignment || '',
    fallbackOffice: resolveOfficeLabel(filters.value.office),
    renewalFrom: document.value.renewalFrom || '',
    renewalTo: document.value.renewalTo || '',
    query: requiredFiltersComplete.value ? renewalQuery() : null,
  }
  preparingExport.value = true
  try {
    const hydrated = await hydrateEmployeesForExport(chosen, context)
    exportEmployees.value = hydrated.map((employee) => mapExportEmployee(employee, context))
    exportStatus.value = filters.value.status
    exportAppointmentDetails.value = {
      dateIssued: document.value.dateIssued || today,
      hrm: document.value.hrm || '',
      mayor: document.value.mayor || '',
    }
    exportDialog.value = true
  } finally {
    preparingExport.value = false
  }
}
watch(
  filters,
  () => {
    if (applyingOverviewStatus.value) {
      applyingOverviewStatus.value = false
      return
    }
    loadEmployees()
  },
  { deep: true },
)
function removeFilter(key) {
  filters.value[key] = key === 'appointmentFrom' || key === 'appointmentTo' ? '' : null
}
function resetFiltersAndRefresh() {
  const defaultRange = getCurrentHalfYearRange()
  openDraftRequest++
  restoringDraft.value = false
  currentDraftId.value = null
  document.value = {
    fund: null,
    head: '',
    hrm: document.value.hrm,
    mayor: document.value.mayor,
    datePrepared: today,
    dateIssued: today,
    autoUpdate: false,
    officeAssignment: '',
    renewalFrom: '',
    renewalTo: '',
  }
  officeAssignmentInput.value = ''
  filters.value = {
    status: null,
    charges: null,
    office: null,
    division: null,
    section: null,
    appointmentFrom: defaultRange.from,
    appointmentTo: defaultRange.to,
  }
  sections.value = []
  employeeRows.value = []
  selectedIds.value = []
  overviewEmployees.value = []
  overviewListActive.value = false
  overviewListLabel.value = ''
  selectedOverviewKey.value = 'all'
  displayedEmployeeStatus = null
  editingEmployee.value = null
  employeeEditDialogOpen.value = false
  loadDrafts()
  loadRenewalOverview()
}
async function loadRenewalOverview() {
  overviewLoading.value = true
  try {
    const categories = ['casual', 'contractual', 'honorarium']
    const [countsResponse, ...employeeResponses] = await Promise.all([
      renewalService.expiringCounts(),
      ...categories.map((key) => renewalService.expiringEmployees(overviewCardConfig[key].status)),
    ])
    const counts = countsResponse.data.data
    renewalOverview.value = {
      period: null,
      cards: [
        { key: 'all', count: counts.total, employees: [] },
        ...categories.map((key, index) => ({
          key,
          count: counts[key],
          employees: employeeResponses[index].data.data.map((employee) => ({
            ...employee,
            id: employee.control_no,
            pmis: employee.control_no,
            name: employee.fullname,
          })),
        })),
      ],
    }
  } catch {
    renewalOverview.value = { cards: [], period: null }
    $q.notify({ type: 'negative', message: 'Unable to load the renewal overview.' })
  } finally {
    overviewLoading.value = false
  }
}
function openRenewalOverview(card) {
  const defaultRange = getCurrentHalfYearRange()
  displayedEmployeeStatus = card.status
  renewalEmployeeController?.abort()
  renewalEmployeeRequest++
  refreshing.value = false
  applyingOverviewStatus.value = true
  filters.value = {
    status: card.status,
    charges: null,
    office: null,
    division: null,
    section: null,
    appointmentFrom: defaultRange.from,
    appointmentTo: defaultRange.to,
  }
  sections.value = []
  overviewListActive.value = true
  overviewListLabel.value = card.label
  selectedOverviewKey.value = card.key
  selectedIds.value = []
  overviewEmployees.value = card.employees.map((employee) => ({
    ...getEmployeeAgeData(employee),
    id: employee.id,
    pmis: employee.pmis || '—',
    name: employee.name || '—',
    office: employee.office || '—',
    designation: employee.designation || '—',
    dateFrom: formatOverviewDate(employee.date_from),
    dateTo: formatOverviewDate(employee.date_to),
  }))
  employeeRows.value = [...overviewEmployees.value]
}
function formatOverviewDate(value) {
  if (!value) return '—'
  // Expiring employees are returned by the backend in m/d/y format.
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(value)) return value
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}
function employeeInitials(name) {
  return String(name || '—')
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}
function makeDraftTitle() {
  const status = statusOptions.find((option) => option.value === filters.value.status)?.label
  return `${status || 'Employee'} renewal · ${document.value.renewalFrom || 'Unscheduled'}`
}
function formatDraftDate(value) {
  if (!value) return 'Not scheduled'
  const dateValue = String(value).includes('T') ? value : `${value}T00:00:00`
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateValue))
}
function getDraftPeriodLabel(draftDocument) {
  const from = formatDraftDate(draftDocument?.renewalFrom)
  const to = draftDocument?.renewalTo
    ? formatDraftDate(draftDocument.renewalTo)
    : 'End date pending'
  return `${from} — ${to}`
}
function makeRenewalDraftPayload() {
  const office = findSavedOption(masterOffices(), filters.value.office)
  const division = (office?.divisions || []).find(
    (item) => (item.description || item.name) === filters.value.division,
  )
  const section = sections.value.find(
    (item) => (item.description || item.name) === filters.value.section,
  )
  return {
    status: filters.value.status,
    charge: filters.value.charges,
    fund_code: document.value.fund,
    office_assignment: showOfficeAssignment.value ? document.value.officeAssignment.trim() : '',
    head: document.value.head,
    hrm: document.value.hrm,
    mayor: document.value.mayor,
    office_code: office?.office_code || office?.code || office?.Codes || null,
    division_code: division?.division_code || division?.code || division?.Codes || null,
    section_code: section?.section_code || section?.code || section?.Codes || null,
    date_prepared: document.value.datePrepared,
    date_issued: document.value.dateIssued,
    appointment_from: filters.value.appointmentFrom || '',
    appointment_to: filters.value.appointmentTo || '',
    new_appointment_from: document.value.renewalFrom,
    new_appointment_to: document.value.renewalTo,
    control_no: selectedIds.value.map(String),
    employees: employeeRows.value.map((employee) => {
      const rest = { ...employee }
      delete rest.id
      delete rest.pmis
      delete rest.name
      delete rest.dateFrom
      delete rest.dateTo
      return {
        ...rest,
        ...getEmployeeAgeData(employee),
        control_no: String(employee.pmis || employee.id),
        fullname: employee.name,
        office: employee.office,
        designation: employee.designation,
        date_from: employee.dateFrom,
        date_to: employee.dateTo,
      }
    }),
    filters: { ...filters.value },
  }
}
function normaliseRenewalDraft(draft) {
  const payload = draft.payload || {}
  const documentData = {
    fund: payload.fund_code || null,
    officeAssignment: payload.office_assignment || '',
    head: payload.head || '',
    hrm: payload.hrm || '',
    mayor: payload.mayor || document.value.mayor,
    datePrepared: payload.date_prepared || today,
    dateIssued: payload.date_issued || today,
    renewalFrom: payload.new_appointment_from || '',
    renewalTo: payload.new_appointment_to || '',
  }
  const employeeRows = (payload.employees || []).map((employee) => ({
    ...employee,
    ...getEmployeeAgeData(employee),
    id: employee.control_no,
    pmis: employee.control_no || '—',
    name: employee.fullname || '—',
    office: employee.office || employee.office_name || employee.office_description || '—',
    designation: employee.designation || employee.position || '—',
    dateFrom: employee.date_from || employee.from_date || employee.dateFrom || '—',
    dateTo: employee.date_to || employee.to_date || employee.dateTo || '—',
  }))
  return {
    id: draft.id,
    title: draft.title || 'Renewal draft',
    payload,
    document: documentData,
    filters: payload.filters || { status: payload.status || null, charges: payload.charge || null },
    employeeRows,
    selectedIds: (payload.control_no || employeeRows.map((employee) => employee.id)).map(String),
    employeeCount: employeeRows.length,
    flaggedCount: countFlaggedEmployees(employeeRows),
    periodLabel: getDraftPeriodLabel(documentData),
    updatedAt: formatDraftDate(draft.updated_at),
  }
}
function itemCode(item) {
  return item?.section_code || item?.code || item?.division_code || item?.office_code || item?.Codes
}
function itemLabel(item) {
  return item?.description || item?.name || item?.Descriptions || item?.Name || ''
}
function deduplicateOffices(items) {
  const unique = new Map()
  for (const item of items) {
    const key = String(itemCode(item))
    const existing = unique.get(key)
    const divisions = [...(existing?.divisions || []), ...(item.divisions || [])]
    unique.set(key, {
      ...(existing || item),
      divisions: [
        ...new Map(divisions.map((division) => [String(itemCode(division)), division])).values(),
      ],
    })
  }
  return [...unique.values()]
}
function deduplicateSections(items) {
  const seenCodes = new Set()
  const seenLabels = new Set()
  const unique = []
  for (const item of items || []) {
    const code = String(itemCode(item) ?? '')
      .trim()
      .toUpperCase()
    const label = itemLabel(item).trim().toLowerCase()
    if ((code && seenCodes.has(code)) || (label && seenLabels.has(label))) continue
    if (code) seenCodes.add(code)
    if (label) seenLabels.add(label)
    unique.push(item)
  }
  return unique
}
function masterOffices() {
  return offices.value.length ? offices.value : allOffices.value
}
function findSavedOption(items, value) {
  return (items || []).find(
    (item) => String(itemCode(item)) === String(value) || itemLabel(item) === value,
  )
}
async function restoreDraftFilters(draft) {
  const payload = draft.payload || {}
  const savedFilters = draft.filters || {}
  const officeSource = allOffices.value.length ? allOffices.value : offices.value
  const office = findSavedOption(officeSource, payload.office_code || savedFilters.office)
  const officeLabel = office ? itemCode(office) : savedFilters.office || null
  const division = findSavedOption(
    office?.divisions || [],
    payload.division_code || savedFilters.division,
  )
  const divisionLabel = division ? itemLabel(division) : savedFilters.division || null

  filters.value = {
    status: payload.status || savedFilters.status || null,
    charges: payload.charge || savedFilters.charges || null,
    office: officeLabel,
    division: divisionLabel,
    section: null,
    appointmentFrom: savedFilters.appointmentFrom || payload.appointment_from || '',
    appointmentTo: savedFilters.appointmentTo || payload.appointment_to || '',
  }
  sections.value = []

  const sectionPromise =
    office && division && typeof lookupService.getSections === 'function'
      ? lookupService
          .getSections({
            office_code: itemCode(office),
            division_code: itemCode(division),
          })
          .then((response) => {
            sections.value = deduplicateSections(
              Array.isArray(response.data) ? response.data : response.data?.data || [],
            )
            const section = findSavedOption(
              sections.value,
              payload.section_code || savedFilters.section,
            )
            filters.value.section = section ? itemLabel(section) : savedFilters.section || null
          })
          .catch(() => {
            filters.value.section = savedFilters.section || null
          })
      : Promise.resolve()

  await Promise.all([loadOffices(), sectionPromise])
}
function hasBlankValue(value) {
  return !value || String(value).trim() === '—'
}
function needsEmployeeHydration(employee) {
  return (
    hasBlankValue(employee.office) ||
    hasBlankValue(employee.designation) ||
    hasBlankValue(employee.dateFrom) ||
    hasBlankValue(employee.dateTo)
  )
}
function mergeDraftEmployeeDetails(employee, source, fallbackOffice = '') {
  if (!source) return employee
  const ageData = getEmployeeAgeData(employee)
  const sourceAgeData = getEmployeeAgeData(source)
  return {
    ...source,
    ...employee,
    birthdate: ageData.birthdate || sourceAgeData.birthdate,
    age: ageData.age ?? sourceAgeData.age,
    office: !hasBlankValue(employee.office)
      ? employee.office
      : source.office || fallbackOffice || '—',
    designation: !hasBlankValue(employee.designation)
      ? employee.designation
      : source.designation || '—',
    dateFrom: !hasBlankValue(employee.dateFrom)
      ? employee.dateFrom
      : source.from_date || source.date_from || '—',
    dateTo: !hasBlankValue(employee.dateTo)
      ? employee.dateTo
      : source.to_date || source.date_to || '—',
  }
}
async function hydrateDraftEmployees(requestId) {
  if (!employeeRows.value.some(needsEmployeeHydration)) return
  const fallbackOffice =
    itemLabel(findSavedOption(masterOffices(), filters.value.office)) || filters.value.office || ''
  refreshing.value = true
  try {
    if (requiredFiltersComplete.value && typeof renewalService.list === 'function') {
      try {
        const response = await renewalService.list(renewalQuery())
        if (requestId !== openDraftRequest) return
        const rows = response.data?.data || response.data || []
        const byControlNo = new Map(rows.map((row) => [String(row.control_no), row]))
        employeeRows.value = employeeRows.value.map((employee) =>
          mergeDraftEmployeeDetails(
            employee,
            byControlNo.get(String(employee.pmis || employee.id)),
            fallbackOffice,
          ),
        )
      } catch {
        // Keep draft rows if the live renewal lookup fails.
      }
    }
    const missingControlNos = [
      ...new Set(
        employeeRows.value
          .filter(needsEmployeeHydration)
          .map((employee) => String(employee.pmis || employee.id || '').trim())
          .filter((controlNo) => controlNo && controlNo !== '—'),
      ),
    ]
    if (!missingControlNos.length || typeof lookupService.getEmployees !== 'function') return
    const lookedUpByControlNo = new Map()
    for (let index = 0; index < missingControlNos.length; index += 5) {
      if (requestId !== openDraftRequest) return
      const batch = missingControlNos.slice(index, index + 5)
      const results = await Promise.all(
        batch.map(async (controlNo) => {
          try {
            const response = await lookupService.getEmployees({ search: controlNo, per_page: 5 })
            const rows = Array.isArray(response.data) ? response.data : response.data?.data || []
            const match = rows.find((item) => String(item.control_no) === controlNo)
            return match ? [controlNo, match] : null
          } catch {
            return null
          }
        }),
      )
      results
        .filter(Boolean)
        .forEach(([controlNo, match]) => lookedUpByControlNo.set(controlNo, match))
    }
    if (requestId !== openDraftRequest || !lookedUpByControlNo.size) return
    employeeRows.value = employeeRows.value.map((employee) =>
      mergeDraftEmployeeDetails(
        employee,
        lookedUpByControlNo.get(String(employee.pmis || employee.id)),
        fallbackOffice,
      ),
    )
  } finally {
    if (requestId === openDraftRequest) {
      const activeDraft = drafts.value.find((item) => item.id === currentDraftId.value)
      if (activeDraft) activeDraft.flaggedCount = countFlaggedEmployees(employeeRows.value)
      refreshing.value = false
    }
  }
}
async function loadDrafts() {
  try {
    const response = await draftService.list('renewal')
    const rows = response.data?.data || response.data || []
    drafts.value = rows.map(normaliseRenewalDraft)
  } catch {
    drafts.value = []
    $q.notify({ type: 'negative', message: 'Unable to load renewal drafts.' })
  }
}
async function saveDraft() {
  commitCustomOfficeAssignment()
  if (!employeeRows.value.length) {
    $q.notify({ type: 'warning', message: 'Add at least one employee before saving a draft.' })
    return
  }
  try {
    const payload = {
      module: 'renewal',
      title: makeDraftTitle(),
      payload: makeRenewalDraftPayload(),
    }
    const response = currentDraftId.value
      ? await draftService.update(currentDraftId.value, payload)
      : await draftService.create(payload)
    const draft = normaliseRenewalDraft(response.data?.data || response.data)
    const existingIndex = drafts.value.findIndex((item) => item.id === draft.id)
    if (existingIndex >= 0) drafts.value.splice(existingIndex, 1, draft)
    else drafts.value.unshift(draft)
    currentDraftId.value = draft.id
    $q.notify({
      type: 'positive',
      message: existingIndex >= 0 ? 'Renewal draft updated.' : 'Renewal saved as draft.',
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to save renewal draft.',
    })
  }
}
async function openDraft(draft) {
  const requestId = ++openDraftRequest
  restoringDraft.value = true
  overviewListActive.value = false
  overviewEmployees.value = []
  try {
    document.value = {
      ...draft.document,
      hrm: draft.document?.hrm || document.value.hrm,
      mayor: draft.document?.mayor || document.value.mayor,
    }
    await restoreDraftFilters(draft)
    if (requestId !== openDraftRequest) return
    if (showOfficeAssignment.value && document.value.officeAssignment) {
      registerOfficeAssignment(document.value.officeAssignment)
    }
    employeeRows.value = (draft.employeeRows || []).map((employee) => ({ ...employee }))
    selectedIds.value = [
      ...(draft.selectedIds || employeeRows.value.map((employee) => employee.id)),
    ]
    currentDraftId.value = draft.id
    draftsDialogOpen.value = false
    await nextTick()
    if (requestId !== openDraftRequest) return
    await hydrateDraftEmployees(requestId)
    if (requestId !== openDraftRequest) return
    $q.notify({
      type: 'info',
      message: 'Draft loaded. Update the details, then select Update draft.',
    })
  } finally {
    if (requestId === openDraftRequest) restoringDraft.value = false
  }
}
async function deleteDraft(id) {
  try {
    await draftService.destroy(id)
    drafts.value = drafts.value.filter((draft) => draft.id !== id)
    if (currentDraftId.value === id) currentDraftId.value = null
    $q.notify({ type: 'positive', message: 'Draft deleted.' })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to delete renewal draft.',
    })
  }
}
function toggleEmployee(id) {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((value) => value !== id)
    : [...selectedIds.value, id]
}
function setAllEmployeesSelected(shouldSelect) {
  selectedIds.value = shouldSelect ? employeeRows.value.map((employee) => employee.id) : []
}
function filterOffices(value, update) {
  update(() => {
    const search = String(value || '').toLowerCase()
    filteredOffices.value = offices.value.filter((office) =>
      String(office.description || office.name || '')
        .toLowerCase()
        .includes(search),
    )
  })
}
const pendingEmployeesById = new Map()
function openEmployeePicker() {
  if (!requiredFiltersComplete.value) return
  employeeSearch.value = ''
  pendingEmployeeIds.value = []
  pendingEmployeesById.clear()
  employeePickerOpen.value = true
}
async function loadAvailableEmployees(search = employeeSearch.value) {
  const requestId = ++employeeLookupRequest
  loadingAvailableEmployees.value = true
  employeeLookupError.value = ''
  try {
    const response = await lookupService.getEmployees({
      search: String(search || '').trim() || undefined,
      per_page: 50,
    })
    if (requestId !== employeeLookupRequest) return
    const rows = Array.isArray(response.data) ? response.data : response.data?.data || []
    availableEmployees.value = rows
      .filter((employee) => employee.control_no != null && employee.control_no !== '')
      .map((employee) => ({
        ...getEmployeeAgeData(employee),
        id: String(employee.control_no),
        pmis: String(employee.control_no),
        name: employee.fullname || employee.name3 || employee.name1 || '—',
        designation: employee.designation || '—',
        office: employee.office || '—',
        dateFrom: employee.from_date || employee.date_from || '—',
        dateTo: employee.to_date || employee.date_to || '—',
      }))
  } catch {
    if (requestId === employeeLookupRequest) {
      availableEmployees.value = []
      employeeLookupError.value = 'Unable to load employees. Please try again.'
    }
  } finally {
    if (requestId === employeeLookupRequest) loadingAvailableEmployees.value = false
  }
}
function togglePendingEmployee(id) {
  if (pendingEmployeeIds.value.includes(id)) {
    pendingEmployeeIds.value = pendingEmployeeIds.value.filter((value) => value !== id)
    pendingEmployeesById.delete(id)
    return
  }
  const employee = availableEmployees.value.find((item) => item.id === id)
  if (employee) pendingEmployeesById.set(id, employee)
  pendingEmployeeIds.value = [...pendingEmployeeIds.value, id]
}
function addSelectedEmployees() {
  const existingIds = new Set(employeeRows.value.map((employee) => String(employee.id)))
  const addedEmployees = pendingEmployeeIds.value
    .map(
      (id) =>
        pendingEmployeesById.get(id) ||
        availableEmployees.value.find((employee) => employee.id === id),
    )
    .filter((employee) => employee && !existingIds.has(employee.id))
  employeeRows.value.push(...addedEmployees)
  selectedIds.value = [
    ...new Set([...selectedIds.value, ...addedEmployees.map((employee) => employee.id)]),
  ]
  employeePickerOpen.value = false
  pendingEmployeeIds.value = []
  pendingEmployeesById.clear()
}
function removeSelected() {
  employeeRows.value = employeeRows.value.filter(
    (employee) => !selectedIds.value.includes(employee.id),
  )
  selectedIds.value = []
}
function hasCompleteSalaryDetails(employee = {}) {
  const rates = extractEmployeeRates(employee)
  const hasGrade = Boolean(
    cleanRenewalField(
      employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
    ),
  )
  const hasStep = Boolean(cleanRenewalField(employee.step ?? employee.steps ?? employee.step_no))
  const hasRate = rates.daily_rate > 0 || rates.monthly_rate > 0 || rates.annual_rate > 0
  return Boolean(employee.renewal_edited || (hasGrade && hasStep && hasRate))
}

function normalizeServiceDate(value) {
  return String(value ?? '')
    .trim()
    .slice(0, 10)
}

async function fetchEmployeeServiceSalary(employee) {
  const serviceId = employee?.service_id ?? employee?.ServiceID
  if (serviceId) {
    try {
      const response = await api.get(BASEURL.SERVICE(serviceId))
      const service = response.data?.data || response.data?.service || response.data
      if (service && typeof service === 'object') return service
    } catch {
      // Fall back to employee service-record list lookup below.
    }
  }

  const controlNo = cleanRenewalField(employee?.pmis || employee?.control_no || employee?.id)
  if (!controlNo) return null

  let profileId =
    employee?.employee_profile_id ?? employee?.employeeProfileId ?? employee?.employee_id ?? null

  if (!profileId) {
    const indexResponse = await api.get(BASEURL.SERVICE_RECORD, {
      params: { search: controlNo, control_no: controlNo, perPage: 100 },
    })
    const rows = extractLookupArray(indexResponse.data)
    const match = rows.find((item) => String(item.control_no).trim() === controlNo)
    profileId = match?.id ?? match?.employee_profile_id ?? null
  }

  if (!profileId) return null

  const detailResponse = await api.get(`${BASEURL.SERVICE_RECORD}/${profileId}`)
  const services = Array.isArray(detailResponse.data?.services)
    ? detailResponse.data.services
    : extractLookupArray(detailResponse.data)
  if (!services.length) return null

  const targetFrom = normalizeServiceDate(
    employee?.from_date || employee?.date_from || employee?.dateFrom,
  )
  const targetTo = normalizeServiceDate(employee?.to_date || employee?.date_to || employee?.dateTo)
  return (
    services.find(
      (service) =>
        (!targetFrom ||
          normalizeServiceDate(service.from_date ?? service.FromDate) === targetFrom) &&
        (!targetTo || normalizeServiceDate(service.to_date ?? service.ToDate) === targetTo),
    ) || services[0]
  )
}

async function openEmployeeEdit(employee) {
  if (overviewListActive.value || !employee) return
  const requestId = ++editSalaryRequest
  editingEmployee.value = { ...employee }
  employeeEditDialogOpen.value = true

  if (hasCompleteSalaryDetails(employee)) {
    loadingEmployeeSalary.value = false
    return
  }

  loadingEmployeeSalary.value = true
  try {
    const service = await fetchEmployeeServiceSalary(employee)
    if (requestId !== editSalaryRequest || !service) return

    const existingRates = extractEmployeeRates(employee)
    const serviceRates = extractEmployeeRates(service)
    const resolvedDaily = existingRates.daily_rate || serviceRates.daily_rate
    const resolvedMonthly = existingRates.monthly_rate || serviceRates.monthly_rate
    const resolvedAnnual = existingRates.annual_rate || serviceRates.annual_rate
    const resolvedGrade =
      cleanRenewalField(
        employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
      ) || cleanRenewalField(service.salary_grade ?? service.grade ?? service.grades ?? service.sg)
    const resolvedStep =
      cleanRenewalField(employee.step ?? employee.steps ?? employee.step_no) ||
      cleanRenewalField(service.step ?? service.steps ?? service.step_no)

    const hydratedFields = {
      service_id: employee.service_id ?? employee.ServiceID ?? service.service_id ?? service.id,
      salary_grade: resolvedGrade,
      grade: resolvedGrade,
      step: resolvedStep,
      daily_rate: resolvedDaily,
      rate_day: resolvedDaily,
      monthly_rate: resolvedMonthly,
      rate_month: resolvedMonthly,
      annual_rate: resolvedAnnual,
      rate_year: resolvedAnnual,
    }

    const targetId = String(employee.id)
    employeeRows.value = employeeRows.value.map((row) =>
      String(row.id) === targetId ? { ...row, ...hydratedFields } : row,
    )
    if (String(editingEmployee.value?.id) === targetId) {
      editingEmployee.value = { ...editingEmployee.value, ...hydratedFields }
    }
  } catch {
    // Keep existing row data if the service record lookup is unavailable.
  } finally {
    if (requestId === editSalaryRequest) loadingEmployeeSalary.value = false
  }
}
function saveEmployeeEdit(edits) {
  if (!editingEmployee.value) return
  const targetId = String(editingEmployee.value.id)
  employeeRows.value = employeeRows.value.map((row) =>
    String(row.id) === targetId ? applyRenewalEmployeeEdits(row, edits) : row,
  )
  editingEmployee.value = null
}
async function saveRenewal() {
  commitCustomOfficeAssignment()
  if (!requiredFiltersComplete.value || overviewListActive.value || refreshing.value) {
    $q.notify({ type: 'warning', message: 'Complete all required renewal filters before saving.' })
    return
  }
  if (!employeeRows.value.length) {
    $q.notify({ type: 'warning', message: 'Load at least one employee for renewal.' })
    return
  }
  const office = findSavedOption(masterOffices(), filters.value.office)
  const division = (office?.divisions || []).find(
    (item) => (item.description || item.name) === filters.value.division,
  )
  const section = sections.value.find(
    (item) => (item.description || item.name) === filters.value.section,
  )
  const selectedEmployees = employeeRows.value.filter((employee) =>
    selectedIds.value.includes(employee.id),
  )
  if (
    !document.value.fund ||
    !document.value.head ||
    !document.value.hrm ||
    !selectedEmployees.length
  ) {
    $q.notify({
      type: 'warning',
      message: 'Fund, head, HRM, and at least one employee are required.',
    })
    return
  }
  refreshing.value = true
  try {
    const finalizedDraftId = currentDraftId.value
    const editedOverrides = selectedEmployees
      .filter((employee) => employee.renewal_edited)
      .map((employee) => buildRenewalEmployeeOverride(employee))
    await renewalService.renew({
      status: filters.value.status,
      charge: filters.value.status === 'CASUAL' ? undefined : filters.value.charges,
      fund_code: document.value.fund,
      office_assignment: showOfficeAssignment.value ? document.value.officeAssignment.trim() : '',
      head: document.value.head,
      hrm: document.value.hrm,
      office_code: office?.office_code || office?.code || office?.Codes,
      division_code: division?.division_code || division?.code || division?.Codes,
      section_code: section?.section_code || section?.code || section?.Codes,
      date_prepared: document.value.datePrepared,
      date_issued: document.value.dateIssued,
      new_appointment_from: document.value.renewalFrom,
      new_appointment_to: document.value.renewalTo,
      control_no: selectedEmployees.map((employee) => employee.pmis),
      ...(editedOverrides.length ? { employees: editedOverrides } : {}),
    })
    $q.notify({ type: 'positive', message: 'Employees renewed successfully.' })
    await loadOfficeAssignments()
    if (finalizedDraftId) {
      try {
        await draftService.destroy(finalizedDraftId)
      } catch {
        $q.notify({
          type: 'warning',
          message: 'Renewal saved, but its draft could not be removed.',
        })
      }
    }
    currentDraftId.value = null
    await loadDrafts()
    await loadEmployees()
    await loadRenewalOverview()
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to renew employees.',
    })
  } finally {
    refreshing.value = false
  }
}
onMounted(async () => {
  loadDrafts()
  loadRenewalOverview()
  loadOfficeAssignments()
  const [
    officesResult,
    fundsResult,
    appointmentSignatories,
    mayorSignatory,
    lookupSalarySchedulesResult,
    salariesResult,
    statusesResult,
  ] = await Promise.allSettled([
    lookupService.getOffices(),
    lookupService.getFunds(),
    libraryService.getAppointment(),
    libraryService.getMayor(),
    typeof lookupService.getSalarySchedules === 'function'
      ? lookupService.getSalarySchedules()
      : Promise.resolve({ data: [] }),
    fetchAllPages((params) => libraryService.getSalaries(params), 'salaries-cache', {
      force: true,
    }),
    lookupService.getEmploymentStatus(),
  ])

  if (officesResult.status === 'fulfilled') {
    const response = officesResult.value
    const loadedOffices = deduplicateOffices(
      Array.isArray(response.data) ? response.data : response.data?.data || [],
    )
    allOffices.value = loadedOffices
    if (!getOfficeServiceFilterParams()) {
      offices.value = loadedOffices
      filteredOffices.value = loadedOffices
    }
  } else {
    $q.notify({ type: 'negative', message: 'Unable to load office options.' })
  }

  if (fundsResult.status === 'fulfilled') {
    const funds = Array.isArray(fundsResult.value.data)
      ? fundsResult.value.data
      : fundsResult.value.data?.data || []
    fundOptions.value = funds
      .map((fund) => ({
        label: fund.description || fund.name || fund.code,
        value: fund.code,
      }))
      .filter((fund) => fund.value)
  } else {
    $q.notify({ type: 'negative', message: 'Unable to load fund options.' })
  }

  if (appointmentSignatories.status === 'fulfilled') {
    const signatories = appointmentSignatories.value.data || {}
    const hrmIndex = [1, 2, 3, 4].find((index) =>
      /human resource/i.test(signatories[`position${index}`] || ''),
    )
    document.value.hrm = signatories[`signatory${hrmIndex || 2}`] || ''
  }

  if (mayorSignatory.status === 'fulfilled') {
    document.value.mayor = mayorSignatory.value.data?.fullname || ''
  }

  if (lookupSalarySchedulesResult.status === 'fulfilled') {
    salarySchedules.value = normalizeSalarySchedules(lookupSalarySchedulesResult.value.data)
  }

  if (!salarySchedules.value.length && typeof libraryService.getSalarySchedules === 'function') {
    try {
      const fallbackSchedules = await libraryService.getSalarySchedules({ page: 1, per_page: 100 })
      salarySchedules.value = normalizeSalarySchedules(fallbackSchedules.data)
    } catch {
      // Keep empty schedule list when lookup and library endpoints are unavailable.
    }
  }

  if (salariesResult.status === 'fulfilled') {
    salaries.value = Array.isArray(salariesResult.value) ? salariesResult.value : []
  }

  if (!salaries.value.length && typeof lookupService.getSalaryGrades === 'function') {
    try {
      const fallbackSalaries = await lookupService.getSalaryGrades()
      salaries.value = extractLookupArray(fallbackSalaries.data)
    } catch {
      // Keep empty salaries list when endpoints are unavailable.
    }
  }

  if (statusesResult.status === 'fulfilled') {
    employmentStatuses.value = Array.isArray(statusesResult.value.data)
      ? statusesResult.value.data
      : statusesResult.value.data?.data || []
  }
})
</script>

<style scoped>
.renewal-page {
  max-width: 100%;
  margin: 0 auto;
}
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 2px 0;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-actions :deep(.q-btn) {
  min-height: 36px;
  border-radius: 8px;
  font-size: 12px;
}
.drafts-dialog {
  width: min(620px, 94vw);
  border-radius: 14px;
}
.drafts-header {
  padding: 16px 18px;
  background: linear-gradient(135deg, #f4faf6 0%, #fffdf2 100%);
}
.drafts-icon {
  background: #fff4c2;
  color: #9a7100;
}
.drafts-list {
  display: grid;
  gap: 9px;
  max-height: min(480px, 62vh);
  overflow: auto;
}
.draft-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 14px;
  border: 1px solid #e3e9e5;
  border-left: 3px solid #d5a600;
  border-radius: 9px;
  background: #fff;
}
.draft-item-main {
  min-width: 0;
  flex: 1;
}
.draft-item-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.draft-item-title {
  overflow: hidden;
  color: #234332;
  font-size: 13px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.draft-age-flag {
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
}
.draft-item-meta,
.draft-item-updated {
  margin-top: 3px;
  color: #667a6d;
  font-size: 11px;
}
.draft-item-updated {
  color: #8a9890;
}
.draft-item-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 4px;
}
.drafts-empty {
  padding: 42px 28px;
  color: #687b70;
  text-align: center;
}
.drafts-empty .q-icon {
  color: #d5a600;
}
.header-actions :deep(.q-field) {
  width: 174px;
}
.page-title {
  color: #1e3549;
  letter-spacing: -0.025em;
}
.renewal-overview {
  display: flex;
  align-items: center;
  gap: 20px;
  /* padding: 16px 18px;
  border: 1px solid #dce7df;
  border-radius: 14px;
  background: linear-gradient(112deg, #f7fbf8 0%, #fff 54%);
  box-shadow: 0 7px 20px rgba(27, 69, 45, 0.045); */
}
.overview-intro {
  width: min(290px, 30%);
  flex: 0 0 auto;
}
.overview-eyebrow {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #377453;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.overview-title {
  margin-top: 5px;
  color: #254735;
  font-size: 15px;
  font-weight: 750;
}
.overview-caption {
  margin-top: 3px;
  color: #728278;
  font-size: 11px;
  line-height: 1.4;
}
.overview-cards {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.overview-card {
  --accent: #2f7d57;
  --accent-soft: #eaf5ee;

  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto 16px;
  align-items: center;
  column-gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid #e6ebe8;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(20, 40, 30, 0.04);
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.overview-card::before {
  content: '';
  position: absolute;
  inset: 12px auto 12px 0;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--accent);
  opacity: 0.55;
  transition: opacity 0.2s ease;
}

.overview-card--contractual {
  --accent: #2b78a8;
  --accent-soft: #e8f3fa;
}
.overview-card--casual {
  --accent: #b07a10;
  --accent-soft: #fdf3dc;
}
.overview-card--honorarium {
  --accent: #7a58ad;
  --accent-soft: #f1ebfa;
}

.overview-card:hover {
  border-color: color-mix(in srgb, var(--accent) 35%, #e6ebe8);
  box-shadow: 0 8px 20px rgba(20, 40, 30, 0.08);
  transform: translateY(-2px);
}
.overview-card:hover::before {
  opacity: 1;
}

.overview-card--active {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.overview-card--active::before {
  opacity: 1;
}

.overview-card--all {
  cursor: default;
}
.overview-card--all:hover {
  border-color: #e6ebe8;
  box-shadow: 0 1px 2px rgba(20, 40, 30, 0.04);
  transform: none;
}

.overview-card:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.overview-card-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: var(--accent);
  background: var(--accent-soft);
}

.overview-card-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.overview-card-label {
  overflow: hidden;
  color: #2b4235;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.005em;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.overview-card-caption {
  overflow: hidden;
  color: #8a9a90;
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.overview-card-count {
  color: #1f3a2c;
  font-size: 26px;
  font-weight: 300;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.overview-card-arrow {
  justify-self: end;
  color: var(--accent);
  opacity: 0;
  transform: translateX(-6px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.overview-card:hover .overview-card-arrow,
.overview-card:focus-visible .overview-card-arrow {
  opacity: 0.85;
  transform: translateX(0);
}

/* the "Due for renewal" card has no arrow, so reserve the same space
   to keep all four counts lined up */
.overview-card--all::after {
  content: '';
  width: 16px;
}
.renewal-workspace {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #dbe4ea;
  min-height: 610px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(23, 49, 70, 0.07);
}
.renewal-details {
  position: relative;
  padding: 20px 18px;
  background: linear-gradient(165deg, #f5f9fc 0%, #fbfdff 70%);
  border-right: 1px solid #e3e9ed;
}
.document-heading {
  display: flex;
  align-items: center;
  gap: 9px;
}
.document-icon {
  color: #1e74ba;
  background: #e4f1ff;
}
.document-heading .text-caption {
  color: #718392;
  font-size: 11px;
}
.renewal-details :deep(.q-field__control) {
  background: #fff;
}
.renewal-details :deep(.q-field--outlined .q-field__control) {
  border-radius: 8px;
}
.renewal-details :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d5e2d9;
}
.renewal-details :deep(.q-field--outlined:hover .q-field__control:before) {
  border-color: #9fbca9;
}
.renewal-main {
  padding: 20px;
  min-width: 0;
}
.section-heading {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #29475c;
  font-size: 13px;
  font-weight: 700;
}
.filter-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 34px;
  gap: 12px;
}
.renewal-filters {
  padding: 0 2px 16px;
  border-bottom: 1px solid #e5ebef;
}
.document-fields {
  display: grid;
  gap: 9px;
  margin-top: 14px;
}
.document-group-label {
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid #e5edf2;
  color: #607484;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.document-dates {
  display: grid;
  gap: 8px;
}
.renewal-details :deep(.q-field__label),
.renewal-details :deep(.q-field__native),
.renewal-details :deep(.q-field__input) {
  font-size: 12px;
}
.filters-stack {
  display: grid;
  gap: 8px;
  margin-top: 14px;
}
.filters-grid {
  display: grid;
  gap: 8px;
  align-items: center;
}
.filters-grid--top {
  grid-template-columns:
    minmax(145px, 0.9fr)
    minmax(155px, 0.95fr)
    minmax(155px, 0.95fr)
    minmax(210px, 1.45fr);
}
.filters-grid--top.filters-grid--casual {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.filters-grid--placement {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.filters-grid > * {
  min-width: 0;
}
.filters-grid :deep(.q-field--outlined .q-field__control) {
  border-radius: 8px;
  background: #fff;
}
.filters-grid :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d5e2d9;
}
.filters-grid :deep(.q-field--outlined:hover .q-field__control:before) {
  border-color: #9fbca9;
}
.filters-grid :deep(.q-field__label) {
  color: #6b7d72;
  font-size: 12px;
}
.filters-grid :deep(.q-field__native),
.filters-grid :deep(.q-field__input) {
  color: #263b2f;
  font-size: 12px;
}
.filter-status {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  color: #4e9670;
  font-size: 12px;
}
.active-filter-list {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-wrap: nowrap;
  gap: 5px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
}
.active-filter {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  padding: 3px 8px;
  border: 1px solid #cfe3d7;
  border-radius: 999px;
  background: #f2faf5;
  color: #397756;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.active-filter-remove {
  width: 18px;
  min-width: 18px;
  height: 18px;
  margin-right: -5px;
  color: #397756;
}
.employee-renewals {
  padding: 2px;
}
.renewal-table {
  overflow: hidden;
  min-height: 410px;
  border: 1px solid #dce5eb;
  border-radius: 10px;
}
.renewal-table :deep(th) {
  padding: 10px 9px;
  background: #f6f9fb;
  color: #506777;
  font-size: 11px;
  font-weight: 700;
}
.renewal-table :deep(td) {
  height: 42px;
  padding: 7px 9px;
  font-size: 12px;
}
.renewal-table :deep(tbody tr) {
  cursor: pointer;
}
.renewal-table :deep(tbody tr:hover),
.selected {
  background: #eaf4fc;
}
.select-cell {
  width: 40px;
}
.action-cell {
  width: 56px;
}
.employee-name-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.edited-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border: 1px solid #b7dfc5;
}
.empty-row {
  height: 300px !important;
  color: #708392;
  text-align: center;
}
.empty-row .q-icon,
.empty-row span {
  display: block;
  margin: 7px auto;
}
.employee-picker-dialog {
  width: min(820px, 94vw);
  border-radius: 12px;
}
.picker-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f4f8fc 0%, #fff 78%);
}
.picker-icon {
  color: #1976d2;
  background: #e4f1ff;
}
.picker-meta {
  display: flex;
  justify-content: space-between;
  color: #687b89;
  font-size: 12px;
}
.picker-table {
  max-height: 350px;
  overflow: auto;
  border-radius: 7px;
}
.picker-table :deep(thead) {
  position: sticky;
  z-index: 1;
  top: 0;
  background: #f6f9fb;
}
.picker-table :deep(tbody tr) {
  cursor: pointer;
}
@media (max-width: 900px) {
  .renewal-overview {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }
  .overview-intro {
    width: 100%;
  }
  .renewal-workspace {
    grid-template-columns: 1fr;
  }
  .renewal-details {
    border-right: 0;
    border-bottom: 1px solid #e3e9ed;
  }
  .filters-grid--top,
  .filters-grid--top.filters-grid--casual,
  .filters-grid--placement {
    grid-template-columns: 1fr 1fr;
  }
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
}
@media (max-width: 620px) {
  .overview-cards,
  .filters-grid--top,
  .filters-grid--top.filters-grid--casual,
  .filters-grid--placement {
    grid-template-columns: 1fr;
  }
}
</style>
