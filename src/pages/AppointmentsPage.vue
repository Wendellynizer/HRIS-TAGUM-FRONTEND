<template>
  <div class="q-pa-md appointments-page">
    <div class="page-heading q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold page-title">{{ pageTitle }}</div>
        <div class="text-caption text-grey-7">
          Select an office group to manage {{ pageTitle.toLowerCase() }}.
        </div>
      </div>
      <div class="header-actions">
        <q-btn
          flat
          dense
          color="primary"
          icon="folder_open"
          :label="`Drafts${drafts.length ? ` (${drafts.length})` : ''}`"
          @click="draftsDialogOpen = true"
        />
        <q-btn
          v-if="filters.status === 'CASUAL'"
          unelevated
          color="primary"
          icon="picture_as_pdf"
          label="Preview export"
          @click="openExportPreview"
        />
      </div>
    </div>

    <section class="appointment-workspace">
      <div class="filters-section">
        <div class="filter-heading">
          <div>
            <div class="text-subtitle2 text-weight-bold">Find {{ pageTitle.toLowerCase() }}</div>
            <div class="text-caption text-grey-7">
              Select at least an employee status and office to load plant codes and appointments.
            </div>
          </div>
          <q-btn flat round dense icon="restart_alt" color="grey-7" @click="resetFilters">
            <q-tooltip>Clear filters</q-tooltip>
          </q-btn>
        </div>
        <div class="filters-grid">
          <q-select
            v-model="filters.status"
            :options="statusOptions"
            outlined
            dense
            clearable
            emit-value
            map-options
            label="Employee Status"
          />
          <q-select
            v-if="filters.status !== 'CASUAL'"
            v-model="filters.charges"
            :options="chargeOptions"
            :loading="loadingCharges"
            outlined
            dense
            clearable
            emit-value
            map-options
            use-input
            hide-selected
            fill-input
            input-debounce="0"
            label="Charges"
            @filter="filterCharges"
          />
          <q-select
            v-model="filters.office"
            :options="officeOptions"
            outlined
            dense
            clearable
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
            clearable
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
            clearable
            emit-value
            map-options
            label="Section"
            :disable="!filters.division"
            :loading="loadingSections"
          />
        </div>
        <div class="toolbar-footer">
          <div class="filter-status">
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
          <div class="workspace-actions">
            <q-btn
              unelevated
              color="primary"
              icon="add"
              :label="`Add ${pageLabel}`"
              @click="openAddDialog"
            />
            <q-btn flat dense color="primary" icon="edit" label="Edit" @click="openEditor" />
            <q-btn
              flat
              dense
              color="negative"
              icon="delete_outline"
              label="Delete"
              @click="confirmDelete"
            />
          </div>
        </div>
      </div>

      <div class="appointment-tables">
        <aside class="plant-column">
          <section class="table-panel plant-panel">
            <div class="panel-header">
              <q-icon name="tag" size="17px" /><span>Plant codes</span><q-space />
              <span v-if="plantRows.length" class="panel-count">{{ plantRows.length }} shown</span>
            </div>
            <q-table
              :rows="plantRows"
              :columns="plantColumns"
              row-key="plant_code"
              flat
              square
              dense
              hide-bottom
              :rows-per-page-options="[0]"
              :loading="loadingPlantCodes || loading"
              :no-data-label="loadingPlantCodes || loading ? '' : plantMessage"
              class="compact-table plant-table"
              @row-click="selectPlant"
              @row-dblclick="exportPlantCode"
            >
              <template #loading>
                <q-inner-loading showing color="primary">
                  <q-spinner color="primary" size="28px" />
                  <div class="table-loading-label">Loading plant codes…</div>
                </q-inner-loading>
              </template>
              <template #body-cell-plant_code="props"
                ><q-td
                  :props="props"
                  :class="{
                    'plant-selected': selectedPlants[0]?.plant_code === props.row.plant_code,
                  }"
                  ><span class="plant-code">{{ props.value || 'Unassigned' }}</span></q-td
                ></template
              >
              <template #body-cell-actions="props">
                <q-td :props="props" class="text-right">
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    color="primary"
                    icon="file_download"
                    :aria-label="`Export ${props.row.plant_code}`"
                    @click.stop="openPlantExportPreview(props.row)"
                  >
                    <q-tooltip>Export this plant code</q-tooltip>
                  </q-btn>
                </q-td>
              </template>
            </q-table>
          </section>
        </aside>
        <main class="employee-column">
          <section class="table-panel employee-panel">
            <div class="panel-header">
              <q-icon name="groups" size="17px" /><span>Employees</span><q-space />
              <span v-if="employeeRows.length" class="panel-count"
                >{{ employeeRows.length }} shown</span
              >
            </div>
            <q-table
              v-model:pagination="pagination"
              :rows="employeeRows"
              :columns="employeeColumns"
              row-key="id"
              flat
              square
              dense
              :loading="loadingEmployees || loading"
              :rows-per-page-options="[10, 25, 50]"
              :no-data-label="loadingEmployees || loading ? '' : employeeMessage"
              class="compact-table"
              @row-click="selectEmployee"
            >
              <template #loading>
                <q-inner-loading showing color="primary">
                  <q-spinner color="primary" size="34px" />
                  <div class="table-loading-label">Loading employees…</div>
                </q-inner-loading>
              </template>
              <template #body-cell-number="props"
                ><q-td :props="props" class="text-grey-7">{{ props.rowIndex + 1 }}</q-td></template
              >
              <template #body-cell-name="props"
                ><q-td :props="props" class="text-weight-medium">{{
                  employeeName(props.row)
                }}</q-td></template
              >
              <template #body-cell-designation="props"
                ><q-td :props="props">{{ props.value || '—' }}</q-td></template
              >
            </q-table>
            <div
              v-if="!loadingEmployees && !loading && employeeRows.length === 0"
              class="empty-employee-state"
            >
              <q-icon name="group_add" size="46px" />
              <div class="text-weight-bold q-mt-sm">Employee list is ready when you are</div>
              <div class="text-caption q-mt-xs">{{ employeeMessage }}</div>
            </div>
          </section>
        </main>
      </div>
    </section>
  </div>

  <AppointmentEditorDialog
    v-model="editDialog"
    :plant="selectedPlants[0] || null"
    :plant-data="currentPlantData"
    :employees="employeeRows"
    :status="filters.status || ''"
    :offices="offices"
    :fund-options="newFundOptions"
    :charge-options="editorChargeOptions"
    :office-assignments="officeAssignmentValues"
    :default-hrm="defaultHrm"
    :default-mayor="defaultMayor"
    :initial-filters="filters"
    :reloading="reloadingEditor"
    :saving="savingEditor"
    @reload="reloadEditor"
    @save="saveEditor"
  />

  <q-dialog
    v-model="addDialog"
    persistent
    transition-show="scale"
    transition-hide="scale"
    @hide="handleAddDialogHidden"
  >
    <q-card class="add-dialog">
      <q-card-section class="add-dialog-header">
        <div class="row items-center no-wrap">
          <q-avatar size="40px" class="add-dialog-icon"
            ><q-icon name="assignment_ind" size="21px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold text-blue-grey-9">
              {{ currentDraftId ? 'Draft' : 'New' }} {{ pageLabel.toLowerCase() }}
            </div>
            <div class="text-caption text-grey-7">
              Set the {{ pageLabel.toLowerCase() }} details and office assignment.
            </div>
          </div>
          <q-btn
            v-if="newAppointment.status === 'CASUAL'"
            unelevated
            no-caps
            icon="file_download"
            label="Exports"
            class="casual-export-trigger"
            :disable="!newEmployees.length"
            :title="
              !newEmployees.length
                ? 'Insert an employee to enable exports.'
                : 'Preview and download exports'
            "
            aria-label="Preview appointment exports"
            @click="openDraftExportPreview('rai')"
          />
          <q-btn v-close-popup flat round dense icon="close" color="grey-7" aria-label="Close" />
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section class="q-pa-md add-content">
        <section class="add-office-card">
          <div class="add-section-title">
            <q-icon name="business" size="16px" /> Office assignment
          </div>
          <div class="office-fields q-mt-sm">
            <q-select
              v-model="newAppointment.office"
              :options="addOfficeOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              input-debounce="0"
              emit-value
              map-options
              label="Office"
              @filter="filterAddOfficeOptions"
            />
            <q-select
              v-model="newAppointment.division"
              :options="filteredAddDivisionOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              input-debounce="0"
              emit-value
              map-options
              label="Division"
              :disable="!newAppointment.office"
              @filter="filterAddDivisionOptions"
            />
            <q-select
              v-model="newAppointment.section"
              :options="filteredAddSectionOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              input-debounce="0"
              emit-value
              map-options
              label="Section"
              :disable="!newAppointment.division"
              :loading="loadingAddSections"
              @filter="filterAddSectionOptions"
            />
            <q-select
              v-if="showOfficeAssignment"
              :model-value="newAppointment.officeAssignment"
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
          </div>
        </section>

        <section class="add-employee-list-card">
          <div class="add-section-header">
            <div class="row items-center no-wrap">
              <q-avatar size="38px" class="add-dialog-icon">
                <q-icon name="groups" size="20px" />
              </q-avatar>
              <div class="add-section-copy q-ml-sm">
                <div class="text-subtitle2 text-weight-bold text-blue-grey-9">Employees to add</div>
                <div class="text-caption text-grey-7">
                  Select an employee to insert appointment details.
                </div>
              </div>
            </div>
            <q-btn
              @click="insertEmployee"
              flat
              dense
              color="primary"
              icon="person_add"
              label="Insert"
            />
          </div>
          <q-markup-table v-if="newEmployees.length" flat dense class="employee-list-table q-mt-sm">
            <thead>
              <tr>
                <th class="employee-check-cell">
                  <q-checkbox
                    :model-value="allNewEmployeesChecked"
                    :indeterminate="someNewEmployeesChecked"
                    dense
                    size="xs"
                    color="primary"
                    aria-label="Check all employees"
                    @update:model-value="setAllNewEmployeesChecked"
                  />
                </th>
                <th class="text-left employee-pmis-cell">PMIS</th>
                <th class="text-left">Employee</th>
                <th class="employee-action-cell"></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="employee in newEmployees"
                :key="employee.id"
                :class="{ 'employee-list-selected': selectedNewEmployee?.id === employee.id }"
                @click="selectNewEmployee(employee)"
              >
                <td class="employee-check-cell" @click.stop>
                  <q-checkbox
                    :model-value="checkedNewEmployeeIds.includes(employee.id)"
                    dense
                    size="xs"
                    color="primary"
                    :aria-label="`Check ${employee.name}`"
                    @update:model-value="toggleCheckedNewEmployee(employee.id)"
                  />
                </td>
                <td class="text-grey-7 employee-pmis-cell">{{ employee.pmis }}</td>
                <td
                  :class="{ 'text-negative text-weight-bold': !employee.detailsComplete }"
                  class="employee-name-cell"
                >
                  <span class="employee-name"
                    >{{ employee.name }}<q-tooltip>{{ employee.name }}</q-tooltip></span
                  >
                  <EmployeeAgeFlag :employee="employee" />
                </td>
                <td class="text-grey-3 employee-action-cell">
                  <q-btn
                    flat
                    dense
                    color="primary"
                    icon="remove_circle_outline"
                    @click.stop="removeEmployee(employee)"
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
          <div v-else class="compact-empty-state">
            <q-icon name="person_add_alt_1" size="31px" /><span>Insert employees to begin</span>
          </div>
        </section>

        <aside class="add-details-card">
          <div class="form-title">Appointment details</div>
          <div class="appointment-details-grid">
            <q-select
              v-model="newAppointment.type"
              :options="appointmentTypeOptions"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              emit-value
              map-options
              new-value-mode="add-unique"
              label="Nature of appointment"
              :input-value="newAppointmentTypeInput"
              @new-value="addCustomAppointmentType"
              @input-value="newAppointmentTypeInput = $event"
              @blur="commitCustomAppointmentType"
              @popup-hide="commitCustomAppointmentType"
            />
            <q-select
              v-model="newAppointment.fund"
              :options="newFundOptions"
              outlined
              dense
              emit-value
              map-options
              label="Fund"
              class="fund-field"
            />
            <q-select
              v-model="newAppointment.status"
              :options="statusOptions"
              outlined
              dense
              emit-value
              map-options
              label="Employee status"
            />
            <q-select
              v-if="newAppointment.status !== 'CASUAL'"
              v-model="newAppointment.charge"
              :options="newChargeOptions"
              :loading="loadingNewCharges"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              label="Charge"
              :input-value="newChargeInput"
              @filter="filterNewCharges"
              @new-value="addCustomCharge"
              @input-value="newChargeInput = $event"
              @blur="commitCustomCharge"
              @popup-hide="commitCustomCharge"
              class="charge-field"
            />

            <q-input v-model="newAppointment.head" outlined dense label="Head" />
            <q-input v-model="newAppointment.hrm" outlined dense label="HRM" readonly />
            <q-input v-model="newAppointment.mayor" outlined dense label="Mayor" readonly />
            <q-input
              v-model="newAppointment.datePrepared"
              outlined
              dense
              type="date"
              label="Date prepared"
            />
            <q-input
              v-model="newAppointment.dateIssued"
              outlined
              dense
              type="date"
              label="Date issued"
            />
          </div>
        </aside>
        <section class="add-employee-details-card">
          <div class="add-section-title">
            <q-icon name="assignment_ind" size="16px" /> Each employee's appointment details
            <EmployeeAgeFlag
              v-if="selectedNewEmployee"
              :employee="selectedNewEmployee"
              class="q-ml-xs"
            />
          </div>
          <div v-if="selectedNewEmployee" class="inline-employee-details q-mt-sm">
            <div class="employee-core-row">
              <q-select
                v-model="employeeDetails.designation"
                :options="designationOptions"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Designation"
                @update:model-value="syncSelectedEmployeeDetails"
              />
              <q-select
                v-model="employeeDetails.salaryGrade"
                :options="employeeSalaryGradeOptions"
                outlined
                dense
                label="SG"
                @update:model-value="updateSalaryFromSchedule"
              />
              <q-select
                v-model="employeeDetails.step"
                :options="employeeStepOptions"
                outlined
                dense
                label="Step"
                @update:model-value="updateSalaryFromSchedule"
              />
            </div>
            <div class="inline-details-grid q-mt-sm">
              <q-input
                v-model.number="employeeDetails.dailySalary"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Daily salary"
                prefix="₱"
                @update:model-value="syncSelectedEmployeeDetails"
              />
              <q-input
                v-model.number="employeeDetails.monthlySalary"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Monthly salary"
                prefix="₱"
                @update:model-value="syncSelectedEmployeeDetails"
              />
              <q-input
                v-model.number="employeeDetails.annualSalary"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Annual salary"
                prefix="₱"
                @update:model-value="syncSelectedEmployeeDetails"
              />
              <div class="appointment-date-range appointment-period-inputs">
                <q-input
                  v-model="employeeDetails.appointmentFrom"
                  outlined
                  dense
                  type="date"
                  label="Appointment from"
                  @update:model-value="updateAppointmentEndDate"
                />
                <q-input
                  v-model="employeeDetails.appointmentTo"
                  outlined
                  dense
                  type="date"
                  label="To"
                  :disable="!getAppointmentEndDate(employeeDetails.appointmentFrom)"
                  :min="employeeDetails.appointmentFrom || undefined"
                  :max="
                    employeeDetails.appointmentFrom
                      ? `${employeeDetails.appointmentFrom.slice(0, 4)}-12-31`
                      : undefined
                  "
                  @update:model-value="syncSelectedEmployeeDetails"
                />
              </div>
              <div class="separation-fields">
                <div class="separation-label">If separated from previous appointment:</div>
                <div class="separation-inputs">
                  <q-input
                    v-model="employeeDetails.separationDate"
                    outlined
                    dense
                    type="date"
                    label="Separation date"
                    @update:model-value="syncSelectedEmployeeDetails"
                  />
                  <q-input
                    v-model="employeeDetails.separationCause"
                    outlined
                    dense
                    label="Separation cause"
                    @update:model-value="syncSelectedEmployeeDetails"
                  />
                </div>
              </div>
            </div>
            <div class="apply-checked-bar q-mt-sm">
              <span class="text-caption text-grey-7">
                {{
                  checkedNewEmployeesCount
                    ? `${checkedNewEmployeesCount} employee${checkedNewEmployeesCount === 1 ? '' : 's'} checked in list`
                    : 'Check employees in the list to apply these details.'
                }}
              </span>
              <q-btn
                outline
                dense
                no-caps
                color="primary"
                icon="done_all"
                class="apply-checked-btn"
                :label="
                  checkedNewEmployeesCount
                    ? `Apply to all checked items (${checkedNewEmployeesCount})`
                    : 'Apply to all checked items'
                "
                :disable="!checkedNewEmployeesCount"
                @click="applyDetailsToCheckedEmployees"
              />
            </div>
          </div>
          <div v-else class="add-empty-table q-mt-sm">
            <q-icon name="person_add_alt_1" size="42px" />
            <div class="text-body2 q-mt-sm">
              Select an employee from the list to enter appointment details.
            </div>
          </div>
        </section>
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md"
        ><q-btn v-close-popup flat label="Cancel" />
        <q-btn
          outline
          color="primary"
          icon="save_as"
          :label="currentDraftId ? 'Update draft' : 'Save as draft'"
          @click="saveDraft" />
        <q-btn
          unelevated
          color="primary"
          icon="add"
          :label="`Add ${pageLabel}`"
          @click="addAppointment"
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
          <div class="text-subtitle1 text-weight-bold">Appointment drafts</div>
          <div class="text-caption">Continue a prepared appointment before finalizing it.</div>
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
              {{ draft.officeLabel }}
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
        <div class="text-caption">Start an appointment, then save it to continue later.</div>
      </q-card-section>

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn v-close-popup flat label="Close" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="employeePickerDialog" transition-show="scale" transition-hide="scale">
    <q-card class="employee-picker-dialog">
      <q-card-section class="employee-details-header">
        <div class="row items-center no-wrap">
          <q-avatar size="38px" class="add-dialog-icon"
            ><q-icon name="group_add" size="20px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold text-blue-grey-9">Add employees</div>
            <div class="text-caption text-grey-7">
              Search and select employees for this appointment.
            </div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" color="grey-7" />
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section class="q-pa-md q-pb-sm">
        <q-input
          v-model="employeeSearch"
          outlined
          dense
          clearable
          debounce="180"
          placeholder="Search PMIS number or employee name"
          class="picker-search"
          :loading="loadingAvailableEmployees"
          @update:model-value="fetchAvailableEmployees"
        >
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <div class="picker-meta q-mt-sm">
          <span>{{
            loadingAvailableEmployees
              ? 'Loading employees…'
              : `${filteredAvailableEmployees.length} employees available`
          }}</span>
          <span>{{ pendingEmployeeIds.length }} selected</span>
        </div>
        <q-markup-table flat bordered dense class="picker-table q-mt-sm">
          <thead>
            <tr>
              <th class="picker-check"></th>
              <th class="text-left">PMIS No.</th>
              <th class="text-left">Employee</th>
              <!-- <th class="text-left">Designation</th> -->
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="employee in filteredAvailableEmployees"
              :key="employee.id"
              :class="{ 'picker-selected': pendingEmployeeIds.includes(employee.id) }"
              @click="togglePendingEmployee(employee.id)"
            >
              <td class="picker-check">
                <q-checkbox
                  :model-value="pendingEmployeeIds.includes(employee.id)"
                  dense
                  color="primary"
                  @click.stop="togglePendingEmployee(employee.id)"
                />
              </td>
              <td class="text-grey-7">{{ employee.pmis }}</td>
              <td class="text-weight-medium">
                {{ employee.name }}
                <EmployeeAgeFlag :employee="employee" class="q-ml-sm" />
              </td>
              <!-- <td>{{ employee.designation }}</td> -->
            </tr>
            <tr v-if="!loadingAvailableEmployees && !filteredAvailableEmployees.length">
              <td colspan="3" class="text-center text-grey-7 q-pa-md">
                No employees found. Try a PMIS number or employee name.
              </td>
            </tr>
          </tbody>
        </q-markup-table>
      </q-card-section>
      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn v-close-popup flat label="Cancel" />
        <q-btn
          unelevated
          color="primary"
          icon="person_add"
          :label="`Add ${pendingEmployeeIds.length || ''} employee${pendingEmployeeIds.length === 1 ? '' : 's'}`"
          :disable="!pendingEmployeeIds.length"
          @click="addSelectedEmployees"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="employeeDetailsDialog" transition-show="scale" transition-hide="scale">
    <q-card class="employee-details-dialog">
      <q-card-section class="employee-details-header">
        <div class="row items-center no-wrap">
          <q-avatar size="38px" class="add-dialog-icon"
            ><q-icon name="badge" size="20px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold text-blue-grey-9">Appointment details</div>
            <div class="text-caption text-grey-7">
              {{ selectedNewEmployee?.name || 'Employee' }} · {{ selectedNewEmployee?.pmis }}
            </div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" color="grey-7" />
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section class="q-pa-md">
        <div class="details-grid">
          <q-input
            v-model="employeeDetails.designation"
            outlined
            dense
            label="Designation"
            class="details-wide"
          />
          <q-select
            v-model="employeeDetails.salaryGrade"
            :options="employeeSalaryGradeOptions"
            outlined
            dense
            label="Salary grade"
            @update:model-value="updateSalaryFromSchedule"
          />
          <q-select
            v-model="employeeDetails.step"
            :options="employeeStepOptions"
            outlined
            dense
            label="Step increment"
            @update:model-value="updateSalaryFromSchedule"
          />
          <q-input
            v-model.number="employeeDetails.dailySalary"
            outlined
            dense
            type="number"
            min="0"
            step="0.01"
            label="Daily salary"
            prefix="₱"
            @update:model-value="syncSelectedEmployeeDetails"
          />
          <q-input
            v-model.number="employeeDetails.monthlySalary"
            outlined
            dense
            type="number"
            min="0"
            step="0.01"
            label="Monthly salary"
            prefix="₱"
            @update:model-value="syncSelectedEmployeeDetails"
          />
          <q-input
            v-model.number="employeeDetails.annualSalary"
            outlined
            dense
            type="number"
            min="0"
            step="0.01"
            label="Annual salary"
            prefix="₱"
            @update:model-value="syncSelectedEmployeeDetails"
          />
          <div class="details-wide appointment-period-inputs">
            <q-input
              v-model="employeeDetails.appointmentFrom"
              outlined
              dense
              type="date"
              label="Appointment from"
              @update:model-value="updateAppointmentEndDate"
            />
            <q-input
              v-model="employeeDetails.appointmentTo"
              outlined
              dense
              type="date"
              label="To"
              :disable="!getAppointmentEndDate(employeeDetails.appointmentFrom)"
              :min="employeeDetails.appointmentFrom || undefined"
              :max="
                employeeDetails.appointmentFrom
                  ? `${employeeDetails.appointmentFrom.slice(0, 4)}-12-31`
                  : undefined
              "
              @update:model-value="syncSelectedEmployeeDetails"
            />
          </div>
        </div>
      </q-card-section>
      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn v-close-popup flat label="Cancel" />
        <q-btn
          unelevated
          color="primary"
          icon="check"
          label="Save details"
          @click="saveEmployeeDetails"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <AppointmentExportPreview
    ref="appointmentExportPreview"
    v-model="exportDialog"
    :employees="exportEmployees"
    :status="exportStatus"
    :plant-export="plantExportMode"
    :initial-document="exportInitialDocument"
    :appointment-details="exportAppointmentDetails"
  />
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import AppointmentEditorDialog from '@/components/appointments/AppointmentEditorDialog.vue'
import AppointmentExportPreview from '@/components/appointments/AppointmentExportPreview.vue'
import EmployeeAgeFlag from '@/components/appointments/EmployeeAgeFlag.vue'
import { countFlaggedEmployees, getEmployeeAgeData } from '@/utils/employeeAge'
import draftService from '@/services/draftService'
import appointmentService from '@/services/appointmentService'
import libraryService from '@/services/libraryService'
import lookupService from '@/services/lookupService'
import { getAppointmentEndDate } from '@/utils/appointmentDates'
import {
  flattenSalarySchedules,
  getAppointmentSalaryBreakdown,
  getAppointmentSalaryGradeOptions,
  getAppointmentStepOptions,
} from '@/utils/appointmentSalaries'
import { fetchAllPages } from '@/utils/fetchAllPages'

const props = defineProps({
  mode: { type: String, default: 'appointment' },
})
const $q = useQuasar()
const activeEmployeeDirectories = new Map()
const appointmentExportPreview = ref(null)
const exportStatus = ref(null)
const exportInitialDocument = ref('')
const exportAppointmentDetails = ref(null)
const loading = ref(false),
  loadingPlantCodes = ref(false),
  loadingEmployees = ref(false),
  loadingCharges = ref(false),
  loadingNewCharges = ref(false),
  loadingSections = ref(false),
  loadingAddSections = ref(false),
  loadingAvailableEmployees = ref(false),
  records = ref({ data: [], total: 0 }),
  selected = ref([]),
  selectedPlants = ref([]),
  exportEmployees = ref([])
const filters = ref({ charges: null, office: null, division: null, section: null, status: null })
const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  sortBy: 'name',
  descending: false,
})
let plantCodesRequestId = 0
let appointmentsRequestId = 0
let openDraftRequest = 0
let chargesRequest = 0
let newChargesRequest = 0
const offices = ref([]),
  filteredOffices = ref([]),
  sections = ref([]),
  addSections = ref([]),
  filteredAddOffices = ref([]),
  filteredAddDivisions = ref([]),
  filteredAddSections = ref([]),
  employmentStatuses = ref([]),
  chargeValues = ref([]),
  filteredCharges = ref([]),
  newChargeValues = ref([]),
  filteredNewCharges = ref([]),
  plantRows = ref([]),
  editDialog = ref(false),
  reloadingEditor = ref(false),
  savingEditor = ref(false),
  currentPlantData = ref(null),
  defaultHrm = ref(''),
  defaultMayor = ref(''),
  addDialog = ref(false),
  employeePickerDialog = ref(false),
  employeeDetailsDialog = ref(false),
  exportDialog = ref(false),
  plantExportMode = ref(false),
  draftsDialogOpen = ref(false),
  drafts = ref([]),
  currentDraftId = ref(null),
  restoringDraft = ref(false)
const today = new Date().toISOString().slice(0, 10)
const newAppointment = ref({
  type: 'original',
  officeAssignment: '',
  fund: null,
  status: null,
  charge: null,
  head: '',
  hrm: '',
  mayor: '',
  datePrepared: today,
  dateIssued: today,
})
const showOfficeAssignment = computed(
  () => !['CASUAL', 'HONORARIUM'].includes(newAppointment.value.status),
)
const officeAssignmentValues = ref([])
const filteredOfficeAssignments = ref([])
const officeAssignmentInput = ref('')
let officeAssignmentsRequest = 0
async function loadOfficeAssignments(status = newAppointment.value.status) {
  if (['CASUAL', 'HONORARIUM'].includes(status)) {
    officeAssignmentValues.value = []
    filteredOfficeAssignments.value = []
    officeAssignmentInput.value = ''
    if (!restoringDraft.value) newAppointment.value.officeAssignment = ''
    return
  }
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
  if (entry) newAppointment.value.officeAssignment = entry
  officeAssignmentInput.value = ''
}
function updateOfficeAssignment(value) {
  newAppointment.value.officeAssignment = value ? registerOfficeAssignment(value) : ''
  officeAssignmentInput.value = ''
}
watch(
  () => newAppointment.value.status,
  (status) => {
    loadOfficeAssignments(status)
  },
)
const newEmployees = ref([])
const employeeSearch = ref('')
const pendingEmployeeIds = ref([])
const checkedNewEmployeeIds = ref([])
const selectedNewEmployee = ref(null)
const availableEmployees = ref([])
const employeeDetails = ref({
  designation: '',
  salaryGrade: null,
  step: null,
  dailySalary: '',
  monthlySalary: '',
  annualSalary: '',
  appointmentFrom: '',
  appointmentTo: '',
  separatedFromPrevious: false,
  separationDate: '',
  separationCause: '',
})
const plantColumns = [
  { name: 'plant_code', label: ' ', field: 'plant_code', align: 'left' },
  { name: 'actions', label: '', field: 'actions', align: 'right', style: 'width: 44px' },
]
const employeeColumns = [
  { name: 'number', label: '#', field: 'number', align: 'right' },
  { name: 'name', label: 'Name', field: 'surname', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
]
const appointmentTypeOptions = ref([
  { label: 'Original', value: 'original' },
  { label: 'Promotion', value: 'promotion' },
  { label: 'Transfer', value: 'transfer' },
  { label: 'Reappointment', value: 'reappointment' },
  { label: 'Reclassification', value: 'reclassification' },
])
const newFundOptions = ref([])
const newAppointmentTypeInput = ref('')
const newChargeInput = ref('')
const salaries = ref([])
const salarySchedules = ref([])
const statusOptions = [
  { label: 'Casual', value: 'CASUAL' },
  { label: 'Job Order', value: 'CONTRACTUAL' },
  { label: 'Honorarium', value: 'HONORARIUM' },
]
const pageLabel = computed(() => (props.mode === 'renewal' ? 'Renewal' : 'Appointment'))
const pageTitle = computed(() => (props.mode === 'renewal' ? 'Renewals' : 'Appointments'))
const editorChargeOptions = computed(() =>
  [...new Set([...chargeValues.value, ...newChargeValues.value])].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  ),
)
const activeFilters = computed(() =>
  [
    { key: 'charges', label: 'Charges', value: filters.value.charges },
    { key: 'status', label: 'Status', value: filters.value.status },
    { key: 'office', label: 'Office', value: filters.value.office },
    { key: 'division', label: 'Division', value: filters.value.division },
    { key: 'section', label: 'Section', value: filters.value.section },
  ].filter((filter) => filter.value),
)
function officeCode(item) {
  return item?.office_code || item?.code || item?.Codes || ''
}
function divisionCode(item) {
  return item?.division_code || item?.code || item?.Codes || ''
}
function sectionCode(item) {
  return item?.section_code || item?.code || item?.Codes || ''
}
function optionLabel(item) {
  return item?.description || item?.name || item?.Descriptions || ''
}
function matchesOption(item, value, code) {
  return String(code(item)) === String(value) || optionLabel(item) === value
}
function filterOptions(source, needle) {
  const search = String(needle || '').toLowerCase()
  return !search
    ? [...source]
    : source.filter((option) => option.label.toLowerCase().includes(search))
}
const officeOptions = computed(() =>
  filteredOffices.value.map((item) => ({
    label: optionLabel(item),
    value: optionLabel(item),
  })),
)
const allAddOfficeOptions = computed(() =>
  offices.value.map((item) => ({ label: optionLabel(item), value: officeCode(item) })),
)
const addOfficeOptions = computed(() => filteredAddOffices.value)
const divisionOptions = computed(() => {
  const office = offices.value.find((item) => matchesOption(item, filters.value.office, officeCode))
  return (office?.divisions || []).map((item) => ({
    label: item.description || item.name,
    value: item.description || item.name,
  }))
})
const sectionOptions = computed(() =>
  sections.value.map((item) => ({
    label: item.description || item.name,
    value: item.description || item.name,
  })),
)
const addDivisionOptions = computed(() => {
  const office = offices.value.find((item) =>
    matchesOption(item, newAppointment.value.office, officeCode),
  )
  return (office?.divisions || []).map((item) => ({
    label: optionLabel(item),
    value: divisionCode(item),
  }))
})
const addSectionOptions = computed(() =>
  addSections.value.map((item) => ({
    label: optionLabel(item),
    value: sectionCode(item),
  })),
)
const filteredAddDivisionOptions = computed(() => filteredAddDivisions.value)
const filteredAddSectionOptions = computed(() => filteredAddSections.value)
const chargeOptions = computed(() =>
  filteredCharges.value.map((item) => ({ label: item, value: item })),
)
const newChargeOptions = computed(() => filteredNewCharges.value)
const employeeRows = computed(() => records.value.data)
const designationOptions = computed(() => {
  const status = employmentStatuses.value.find(
    (item) =>
      String(item.description || item.name || '').toUpperCase() === newAppointment.value.status,
  )
  const fromStatus = (status?.designations || [])
    .map((item) => item.description || item.name)
    .filter(Boolean)
  const fallback = availableEmployees.value.map((employee) => employee.designation)
  return [...new Set([...fromStatus, ...fallback])].sort()
})
const employeeSalaryGradeOptions = computed(() =>
  getAppointmentSalaryGradeOptions({
    status: newAppointment.value.status,
    salaries: salaries.value,
    salarySchedules: salarySchedules.value,
  }),
)
const employeeStepOptions = computed(() =>
  getAppointmentStepOptions({
    status: newAppointment.value.status,
    salaryGrade: employeeDetails.value.salaryGrade,
    salaries: salaries.value,
    salarySchedules: salarySchedules.value,
  }),
)
const calculatedSalaryBreakdown = computed(() =>
  getAppointmentSalaryBreakdown({
    status: newAppointment.value.status,
    salaryGrade: employeeDetails.value.salaryGrade,
    step: employeeDetails.value.step,
    salaries: salaries.value,
    salarySchedules: salarySchedules.value,
  }),
)
const calculatedDailySalary = computed(() => calculatedSalaryBreakdown.value.daily)
const calculatedMonthlySalary = computed(() => calculatedSalaryBreakdown.value.monthly)
const calculatedAnnualSalary = computed(() => calculatedSalaryBreakdown.value.annual)
const checkedNewEmployeesCount = computed(
  () =>
    newEmployees.value.filter((employee) => checkedNewEmployeeIds.value.includes(employee.id))
      .length,
)
const allNewEmployeesChecked = computed(
  () =>
    newEmployees.value.length > 0 &&
    newEmployees.value.every((employee) => checkedNewEmployeeIds.value.includes(employee.id)),
)
const someNewEmployeesChecked = computed(
  () =>
    newEmployees.value.some((employee) => checkedNewEmployeeIds.value.includes(employee.id)) &&
    !allNewEmployeesChecked.value,
)
const filteredAvailableEmployees = computed(() => {
  const search = employeeSearch.value.trim().toLowerCase()
  const addedIds = new Set(newEmployees.value.map((employee) => employee.id))
  return availableEmployees.value.filter((employee) => {
    if (addedIds.has(employee.id)) return false
    return (
      !search ||
      `${employee.pmis} ${employee.name} ${employee.designation}`.toLowerCase().includes(search)
    )
  })
})
const hasPlantFilters = computed(() => Boolean(filters.value.status && filters.value.office))
const plantMessage = computed(() =>
  hasPlantFilters.value
    ? 'No plant codes match the selected filters'
    : 'Select an employee status and office to load plant codes',
)
const employeeMessage = computed(() =>
  selectedPlants.value.length
    ? 'No employees found for this plant code'
    : hasPlantFilters.value
      ? 'No employee list is available for the selected filters'
      : 'Select an employee status and office to load appointments',
)
function employeeName(row) {
  if (row.displayName) return row.displayName
  return [row.surname, [row.firstname, row.middlename].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')
}
function filterOffices(value, update) {
  update(() => {
    filteredOffices.value = offices.value.filter((item) =>
      String(item.description || item.name)
        .toLowerCase()
        .includes(value.toLowerCase()),
    )
  })
}
function extractChargeNames(responseData) {
  const items = Array.isArray(responseData) ? responseData : responseData?.data || []
  return items
    .map((item) =>
      typeof item === 'string' ? item : (item?.charge ?? item?.description ?? item?.name ?? ''),
    )
    .map((item) => String(item || '').trim())
    .filter(Boolean)
}
async function fetchChargeListByStatus(status) {
  const normalizedStatus = String(status || '').toUpperCase()
  if (normalizedStatus === 'CASUAL') return []

  const statuses =
    normalizedStatus === 'CONTRACTUAL' || normalizedStatus === 'HONORARIUM'
      ? [normalizedStatus]
      : ['CONTRACTUAL', 'HONORARIUM']

  const results = await Promise.allSettled(
    statuses.map((item) => lookupService.getRenewalCharges(item)),
  )
  const fulfilled = results.filter((result) => result.status === 'fulfilled')
  if (!fulfilled.length) throw results[0]?.reason || new Error('Unable to load charges.')

  return [...new Set(fulfilled.flatMap((result) => extractChargeNames(result.value?.data)))].sort(
    (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }),
  )
}
async function loadCharges(status = filters.value.status) {
  const requestId = ++chargesRequest
  if (status === 'CASUAL') {
    chargeValues.value = []
    filteredCharges.value = []
    loadingCharges.value = false
    return
  }
  loadingCharges.value = true
  try {
    const items = await fetchChargeListByStatus(status)
    if (requestId !== chargesRequest || filters.value.status !== status) return
    chargeValues.value = items
    filteredCharges.value = items
    if (filters.value.charges && !items.includes(filters.value.charges)) {
      filters.value.charges = null
    }
  } catch {
    if (requestId === chargesRequest && filters.value.status === status) {
      chargeValues.value = []
      filteredCharges.value = []
      $q.notify({ type: 'negative', message: 'Unable to load charges.' })
    }
  } finally {
    if (requestId === chargesRequest) loadingCharges.value = false
  }
}
async function loadNewCharges(
  status = newAppointment.value.status,
  { clearInvalid = !restoringDraft.value } = {},
) {
  const requestId = ++newChargesRequest
  if (status === 'CASUAL') {
    newChargeValues.value = []
    filteredNewCharges.value = []
    loadingNewCharges.value = false
    return
  }
  loadingNewCharges.value = true
  try {
    const items = await fetchChargeListByStatus(status)
    if (requestId !== newChargesRequest || newAppointment.value.status !== status) return
    const currentCharge = String(newAppointment.value.charge || '').trim()
    if (clearInvalid && currentCharge && !items.includes(currentCharge)) {
      newAppointment.value.charge = null
    }
    const merged =
      !clearInvalid && currentCharge && !items.includes(currentCharge)
        ? [...items, currentCharge].sort((a, b) =>
            a.localeCompare(b, undefined, { sensitivity: 'base' }),
          )
        : items
    newChargeValues.value = merged
    filteredNewCharges.value = merged
  } catch {
    if (requestId === newChargesRequest && newAppointment.value.status === status) {
      newChargeValues.value = []
      filteredNewCharges.value = []
    }
  } finally {
    if (requestId === newChargesRequest) loadingNewCharges.value = false
  }
}
function filterChargeList(source, value) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  return !needle ? [...source] : source.filter((item) => item.toLowerCase().includes(needle))
}
function filterCharges(value, update) {
  update(() => {
    filteredCharges.value = filterChargeList(chargeValues.value, value)
  })
}
function filterNewCharges(value, update) {
  update(() => {
    filteredNewCharges.value = filterChargeList(newChargeValues.value, value)
  })
}
function registerCustomAppointmentType(value) {
  const type = String(value || '').trim()
  if (!type) return ''
  if (
    !appointmentTypeOptions.value.some((item) => item.value.toLowerCase() === type.toLowerCase())
  ) {
    appointmentTypeOptions.value.push({ label: type, value: type })
  }
  return type
}
function addCustomAppointmentType(value, done) {
  const type = registerCustomAppointmentType(value)
  newAppointmentTypeInput.value = ''
  done(type || undefined, 'add-unique')
}
function commitCustomAppointmentType() {
  const type = registerCustomAppointmentType(newAppointmentTypeInput.value)
  if (type) newAppointment.value.type = type
  newAppointmentTypeInput.value = ''
}
function registerCustomCharge(value) {
  const charge = String(value || '').trim()
  if (!charge) return ''

  if (!newChargeValues.value.some((item) => item.toLowerCase() === charge.toLowerCase())) {
    newChargeValues.value = [...newChargeValues.value, charge].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' }),
    )
    filteredNewCharges.value = [...newChargeValues.value]
  }
  return charge
}
function addCustomCharge(value, done) {
  const charge = registerCustomCharge(value)
  newChargeInput.value = ''
  done(charge || undefined, 'add-unique')
}
function commitCustomCharge() {
  const charge = registerCustomCharge(newChargeInput.value)
  if (charge) newAppointment.value.charge = charge
  newChargeInput.value = ''
}
function filterAddOfficeOptions(value, update) {
  update(() => {
    filteredAddOffices.value = filterOptions(allAddOfficeOptions.value, value)
  })
}
function filterAddDivisionOptions(value, update) {
  update(() => {
    filteredAddDivisions.value = filterOptions(addDivisionOptions.value, value)
  })
}
function filterAddSectionOptions(value, update) {
  update(() => {
    filteredAddSections.value = filterOptions(addSectionOptions.value, value)
  })
}
async function fetchSections() {
  sections.value = []
  if (!filters.value.office || !filters.value.division) return
  loadingSections.value = true
  try {
    const office = offices.value.find((item) =>
      matchesOption(item, filters.value.office, officeCode),
    )
    const division = (office?.divisions || []).find((item) =>
      matchesOption(item, filters.value.division, divisionCode),
    )
    const response = await appointmentService.getSections({
      office_code: officeCode(office),
      division_code: divisionCode(division),
    })
    sections.value = Array.isArray(response.data) ? response.data : response.data?.data || []
  } finally {
    loadingSections.value = false
  }
}
async function fetchAddSections() {
  addSections.value = []
  if (!newAppointment.value.office || !newAppointment.value.division) return
  loadingAddSections.value = true
  try {
    const office = offices.value.find((item) =>
      matchesOption(item, newAppointment.value.office, officeCode),
    )
    const division = (office?.divisions || []).find((item) =>
      matchesOption(item, newAppointment.value.division, divisionCode),
    )
    const response = await appointmentService.getSections({
      office_code: officeCode(office),
      division_code: divisionCode(division),
    })
    addSections.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    filteredAddSections.value = addSectionOptions.value
  } finally {
    loadingAddSections.value = false
  }
}
async function loadAppointmentSignatories() {
  const [appointment, mayor] = await Promise.allSettled([
    libraryService.getAppointment(),
    libraryService.getMayor(),
  ])

  if (appointment.status === 'fulfilled') {
    const signatories = appointment.value.data || {}
    const hrmIndex = [1, 2, 3, 4].find((index) =>
      /human resource/i.test(signatories[`position${index}`] || ''),
    )
    const hrmName = signatories[`signatory${hrmIndex || 2}`] || ''
    defaultHrm.value = hrmName
    newAppointment.value.hrm = hrmName
  }
  if (mayor.status === 'fulfilled') {
    const mayorName = mayor.value.data?.fullname || ''
    defaultMayor.value = mayorName
    newAppointment.value.mayor = mayorName
  }
}
async function fetchAppointments() {
  const plant = selectedPlants.value[0]
  const requestId = ++appointmentsRequestId
  if (!plant?.id || !hasPlantFilters.value) {
    currentPlantData.value = null
    records.value = { data: [], total: 0 }
    loadingEmployees.value = false
    return
  }
  loadingEmployees.value = true
  try {
    const response = await appointmentService.show(plant.id, appointmentQuery())
    if (requestId !== appointmentsRequestId) return
    const data = response.data?.data || response.data || {}
    currentPlantData.value = data
    const services = Array.isArray(data.services) ? data.services : data.services?.data || []
    const namedServices = await resolveServiceNames(services)
    if (requestId !== appointmentsRequestId) return
    const employees = namedServices.map((service) => normalizeAppointmentService(service, data))
    records.value = { data: employees, total: employees.length }
    chargeValues.value = [
      ...new Set([
        ...chargeValues.value,
        ...records.value.data.map((item) => item.charges).filter(Boolean),
      ]),
    ].sort()
    filteredCharges.value = chargeValues.value
    selected.value = selected.value.filter((row) =>
      records.value.data.some((item) => item.id === row.id),
    )
  } catch {
    if (requestId !== appointmentsRequestId) return
    records.value = { data: [], total: 0 }
    $q.notify({ type: 'negative', message: 'Unable to load appointments.' })
  } finally {
    if (requestId === appointmentsRequestId) loadingEmployees.value = false
  }
}
async function fetchPlantCodes() {
  const requestId = ++plantCodesRequestId
  appointmentsRequestId++
  selectedPlants.value = []
  selected.value = []
  currentPlantData.value = null
  records.value = { data: [], total: 0 }
  if (!hasPlantFilters.value) {
    plantRows.value = []
    loadingPlantCodes.value = false
    loadingEmployees.value = false
    return
  }
  loadingPlantCodes.value = true
  loadingEmployees.value = false
  try {
    const response = await appointmentService.list(appointmentQuery())
    if (requestId !== plantCodesRequestId) return
    plantRows.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    loadingPlantCodes.value = false
    if (plantRows.value.length) {
      selectedPlants.value = [plantRows.value[0]]
      await fetchAppointments()
    }
  } catch {
    if (requestId !== plantCodesRequestId) return
    plantRows.value = []
    $q.notify({ type: 'negative', message: 'Unable to load plant codes.' })
  } finally {
    if (requestId === plantCodesRequestId) loadingPlantCodes.value = false
  }
}
function appointmentQuery() {
  const { status, office, division, section, charges } = filters.value
  const selectedOffice = offices.value.find((item) => matchesOption(item, office, officeCode))
  const selectedDivision = (selectedOffice?.divisions || []).find((item) =>
    matchesOption(item, division, divisionCode),
  )
  const selectedSection = sections.value.find((item) => matchesOption(item, section, sectionCode))
  return {
    status: status || undefined,
    office: officeCode(selectedOffice) || undefined,
    division: divisionCode(selectedDivision) || undefined,
    section: sectionCode(selectedSection) || undefined,
    charge: status === 'CASUAL' ? undefined : charges || undefined,
  }
}
function normalizeAppointmentService(service, plant = {}) {
  const fullName =
    service.fullname1 ||
    service.name3 ||
    service.Name3 ||
    service.fullname ||
    service.full_name ||
    service.name ||
    [service.lastname, service.firstname, service.middlename].filter(Boolean).join(', ')
  const [surname = '', givenNames = ''] = fullName.split(',', 2)
  const nameParts = givenNames.trim().split(/\s+/).filter(Boolean)
  const parsedFirstName = nameParts.shift() || ''
  return {
    ...service,
    id: service.id,
    service_id: service.id,
    surname: service.lastname || service.surname || surname,
    firstname: service.firstname || parsedFirstName,
    middlename: service.middlename ?? nameParts.join(' '),
    displayName: fullName,
    status: filters.value.status,
    charges: plant.charge || '',
    office: plant.office || '',
    plant_code: plant.plant_code || '',
    rate_day: service.rate_per_day ?? service.daily_wage ?? 0,
    rate_month: service.rate_per_month ?? 0,
    from_date: service.period_from_raw,
    to_date: service.period_to_raw,
  }
}
function hasEmployeeName(service) {
  const name =
    service.fullname1 ||
    service.name3 ||
    service.Name3 ||
    service.fullname ||
    service.full_name ||
    service.name ||
    ''
  return String(name).replace(/[^\p{L}\p{N}]/gu, '').length > 0
}
async function resolveServiceNames(services) {
  if (!services.some((service) => !hasEmployeeName(service))) return services

  const status = String(filters.value.status || '').toUpperCase()
  if (!activeEmployeeDirectories.has(status)) {
    try {
      const response = await lookupService.getActiveEmployees({ status })
      const employees = Array.isArray(response.data) ? response.data : response.data?.data || []
      activeEmployeeDirectories.set(
        status,
        new Map(employees.map((employee) => [String(employee.control_no), employee])),
      )
    } catch {
      activeEmployeeDirectories.set(status, new Map())
    }
  }
  const directory = activeEmployeeDirectories.get(status)
  const unresolvedControlNos = services
    .filter((service) => !hasEmployeeName(service))
    .map((service) => String(service.control_no || service.ControlNo || '').trim())
    .filter((controlNo) => controlNo && !directory.has(controlNo))

  const personalResults = await Promise.all(
    [...new Set(unresolvedControlNos)].map(async (controlNo) => {
      try {
        const response = await lookupService.getEmployees({ search: controlNo, per_page: 1 })
        const rows = response.data?.data || response.data || []
        const employee = rows.find((item) => String(item.control_no) === controlNo)
        return employee ? [controlNo, employee] : null
      } catch {
        return null
      }
    }),
  )
  personalResults
    .filter(Boolean)
    .forEach(([controlNo, employee]) => directory.set(controlNo, employee))

  return services.map((service) => {
    const controlNo = String(service.control_no || service.ControlNo || '').trim()
    const employee = directory.get(controlNo)
    if (!employee) return service
    return {
      ...service,
      fullname1:
        employee.name3 ||
        employee.Name3 ||
        employee.fullname ||
        employee.name1 ||
        employee.Name1 ||
        service.fullname1,
      surname: employee.surname || service.surname,
      firstname: employee.firstname || service.firstname,
      middlename: employee.middlename || service.middlename,
    }
  })
}
function resetFilters() {
  filters.value = { charges: null, office: null, division: null, section: null, status: null }
}
function removeFilter(key) {
  filters.value[key] = null
}
function selectPlant(_event, row) {
  selectedPlants.value = [row]
  selected.value = []
  pagination.value.page = 1
  fetchAppointments()
}
function selectEmployee(_event, row) {
  selected.value = [row]
}
async function openExportPreview() {
  if (!hasPlantFilters.value) {
    $q.notify({
      type: 'warning',
      message: 'Select an employee status and office before opening an export preview.',
    })
    return
  }
  const plant = selectedPlants.value[0] || plantRows.value[0]
  if (!plant) {
    $q.notify({ type: 'warning', message: 'Choose a plant code to export.' })
    return
  }
  await openPlantExportPreview(plant, false)
}
async function openPlantExportPreview(plant, usePlantForms = true) {
  selectedPlants.value = [plant]
  selected.value = []
  plantExportMode.value = usePlantForms
  exportStatus.value = filters.value.status
  exportInitialDocument.value = ''
  exportAppointmentDetails.value = null
  loading.value = true
  try {
    exportEmployees.value = await fetchPlantCodeEmployees(plant)
    if (!exportEmployees.value.length) {
      $q.notify({ type: 'warning', message: 'This plant code has no employees to export.' })
      return
    }
    exportDialog.value = true
    return true
  } catch {
    $q.notify({ type: 'negative', message: 'Unable to prepare the appointment export preview.' })
  } finally {
    loading.value = false
  }
}
function openDraftExportPreview(document) {
  if (newAppointment.value.status !== 'CASUAL' || !newEmployees.value.length) return
  commitCustomAppointmentType()
  syncSelectedEmployeeDetails()
  const payload = makeAppointmentDraftPayload()
  exportEmployees.value = payload.appointments.map((employee) => ({
    ...employee,
    id: employee.control_no,
    name: employee.fullname,
    grade: employee.salary_grade,
    rate_month: employee.rate_monthly,
    from_date: employee.appointment_period.from,
    to_date: employee.appointment_period.to,
    nature_of_appointment: payload.nature_of_appointment,
  }))
  exportStatus.value = 'CASUAL'
  plantExportMode.value = false
  exportInitialDocument.value = document
  exportAppointmentDetails.value = {
    dateIssued: payload.date_issued,
    hrm: payload.hrm,
    mayor: payload.mayor,
  }
  exportDialog.value = true
}
async function openEditor() {
  if (!selectedPlants.value.length && plantRows.value.length) {
    selectedPlants.value = [plantRows.value[0]]
    await fetchAppointments()
  }
  if (!employeeRows.value.length) {
    $q.notify({ type: 'warning', message: 'Choose filters that return employees first.' })
    return
  }
  await Promise.all([loadAppointmentSignatories(), loadOfficeAssignments(filters.value.status)])
  editDialog.value = true
}
async function reloadEditor() {
  reloadingEditor.value = true
  try {
    await fetchAppointments()
  } finally {
    reloadingEditor.value = false
  }
}
async function openAddDialog() {
  currentDraftId.value = null
  newAppointment.value.type = props.mode === 'renewal' ? 'renewal' : 'original'
  const selectedOffice = offices.value.find((item) =>
    matchesOption(item, filters.value.office, officeCode),
  )
  const selectedDivision = (selectedOffice?.divisions || []).find((item) =>
    matchesOption(item, filters.value.division, divisionCode),
  )
  newAppointment.value.office = selectedOffice ? officeCode(selectedOffice) : null
  newAppointment.value.division = selectedDivision ? divisionCode(selectedDivision) : null
  newAppointment.value.section = null
  filteredAddOffices.value = allAddOfficeOptions.value
  filteredAddDivisions.value = addDivisionOptions.value
  addDialog.value = true
  await Promise.all([
    fetchAddSections(),
    loadAppointmentSignatories(),
    loadNewCharges(newAppointment.value.status, { clearInvalid: false }),
  ])
}
let employeeLookupRequest = 0
function employeeLookupName(employee) {
  return (
    employee.name1 ||
    employee.fullname ||
    employee.name3 ||
    [employee.surname, employee.firstname, employee.middlename].filter(Boolean).join(', ') ||
    employee.control_no
  )
}
async function fetchAvailableEmployees(search = employeeSearch.value) {
  const requestId = ++employeeLookupRequest
  loadingAvailableEmployees.value = true
  try {
    const response = await lookupService.getEmployees({
      search: String(search || '').trim() || undefined,
      per_page: 50,
    })
    if (requestId !== employeeLookupRequest) return

    const rows = response.data?.data || response.data || []
    availableEmployees.value = rows
      .filter((employee) => employee.control_no)
      .map((employee) => ({
        ...getEmployeeAgeData(employee),
        id: String(employee.control_no),
        pmis: String(employee.control_no),
        name: employeeLookupName(employee),
        designation: employee.designation || '',
      }))
  } catch {
    if (requestId === employeeLookupRequest) {
      availableEmployees.value = []
      $q.notify({ type: 'negative', message: 'Unable to load employees for this appointment.' })
    }
  } finally {
    if (requestId === employeeLookupRequest) loadingAvailableEmployees.value = false
  }
}
function makeDraftTitle() {
  const status = statusOptions.find((option) => option.value === newAppointment.value.status)?.label
  return `${status || 'New'} appointment · ${newAppointment.value.dateIssued || 'Unscheduled'}`
}
function makeAppointmentDraftPayload() {
  return {
    status: newAppointment.value.status,
    office_code: newAppointment.value.office,
    division_code: newAppointment.value.division,
    section_code: newAppointment.value.section,
    office_assignment: showOfficeAssignment.value
      ? newAppointment.value.officeAssignment.trim()
      : '',
    nature_of_appointment: newAppointment.value.type,
    charge: newAppointment.value.charge,
    fund_code: newAppointment.value.fund,
    head: newAppointment.value.head,
    hrm: newAppointment.value.hrm,
    mayor: newAppointment.value.mayor,
    date_prepared: newAppointment.value.datePrepared,
    date_issued: newAppointment.value.dateIssued,
    selected_employee_id: selectedNewEmployee.value?.pmis || selectedNewEmployee.value?.id || null,
    appointments: newEmployees.value.map((employee) => ({
      ...getEmployeeAgeData(employee),
      control_no: String(employee.pmis || employee.id),
      fullname: employee.name,
      designation: employee.designation,
      salary_grade: employee.salaryGrade ? String(employee.salaryGrade) : null,
      step: employee.step ? String(employee.step).replace(/\D/g, '') : null,
      rate_day: employee.dailySalary === '' ? null : Number(employee.dailySalary),
      rate_monthly: employee.monthlySalary === '' ? null : Number(employee.monthlySalary),
      rate_yearly: employee.annualSalary === '' ? null : Number(employee.annualSalary),
      appointment_period: {
        from: employee.appointmentFrom || null,
        to: employee.appointmentTo || null,
      },
      separation_date: employee.separationDate || null,
      separation_cause: employee.separationCause || null,
    })),
  }
}
function formatDraftUpdatedAt(value) {
  if (!value) return 'Recently'
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  )
}
function normaliseAppointmentDraft(draft) {
  const payload = draft.payload || {}
  const appointment = {
    type: payload.nature_of_appointment || 'original',
    fund: payload.fund_code || null,
    status: payload.status || null,
    charge: payload.charge || null,
    head: payload.head || '',
    hrm: payload.hrm || '',
    mayor: payload.mayor || '',
    datePrepared: payload.date_prepared || today,
    dateIssued: payload.date_issued || today,
    office: payload.office_code || null,
    division: payload.division_code || null,
    section: payload.section_code || null,
    officeAssignment: payload.office_assignment || '',
  }
  const employees = (payload.appointments || []).map((employee) => ({
    ...getEmployeeAgeData(employee),
    id: employee.control_no,
    pmis: employee.control_no || '—',
    name: employee.fullname || '—',
    designation: employee.designation || '',
    salaryGrade: employee.salary_grade || null,
    step: employee.step || null,
    dailySalary: employee.rate_day ?? '',
    monthlySalary: employee.rate_monthly ?? '',
    annualSalary: employee.rate_yearly ?? '',
    appointmentFrom: employee.appointment_period?.from || '',
    appointmentTo: employee.appointment_period?.to || '',
    separationDate: employee.separation_date || '',
    separationCause: employee.separation_cause || '',
    detailsComplete: Boolean(employee.designation && employee.salary_grade),
  }))
  return {
    id: draft.id,
    title: draft.title || 'Appointment draft',
    appointment,
    employees,
    selectedEmployeeId: payload.selected_employee_id || null,
    employeeCount: employees.length,
    flaggedCount: countFlaggedEmployees(employees),
    officeLabel: appointment.office || 'Office assignment pending',
    updatedAt: formatDraftUpdatedAt(draft.updated_at),
  }
}
async function loadDrafts() {
  try {
    const response = await draftService.list('appointments')
    const rows = response.data?.data || response.data || []
    drafts.value = rows.map(normaliseAppointmentDraft)
  } catch {
    drafts.value = []
    $q.notify({ type: 'negative', message: 'Unable to load appointment drafts.' })
  }
}
async function saveDraft() {
  commitCustomOfficeAssignment()
  syncSelectedEmployeeDetails()
  try {
    const payload = {
      module: 'appointments',
      title: makeDraftTitle(),
      payload: makeAppointmentDraftPayload(),
    }
    const response = currentDraftId.value
      ? await draftService.update(currentDraftId.value, payload)
      : await draftService.create(payload)
    const draft = normaliseAppointmentDraft(response.data?.data || response.data)
    const existingIndex = drafts.value.findIndex((item) => item.id === draft.id)
    if (existingIndex >= 0) drafts.value.splice(existingIndex, 1, draft)
    else drafts.value.unshift(draft)
    currentDraftId.value = draft.id
    $q.notify({
      type: 'positive',
      message: existingIndex >= 0 ? 'Appointment draft updated.' : 'Appointment saved as draft.',
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to save appointment draft.',
    })
  }
}
async function hydrateDraftEmployeeAges(requestId, draftId) {
  if (typeof lookupService.getEmployees !== 'function') return
  const missingControlNos = [
    ...new Set(
      newEmployees.value
        .filter((employee) => {
          const { birthdate, age } = getEmployeeAgeData(employee)
          return !birthdate && age === null
        })
        .map((employee) => String(employee.pmis || employee.id || '').trim())
        .filter((controlNo) => controlNo && controlNo !== '—'),
    ),
  ]
  if (!missingControlNos.length) return

  const ageByControlNo = new Map()
  for (let index = 0; index < missingControlNos.length; index += 5) {
    if (requestId !== openDraftRequest) return
    const batch = missingControlNos.slice(index, index + 5)
    const results = await Promise.all(
      batch.map(async (controlNo) => {
        try {
          const response = await lookupService.getEmployees({ search: controlNo, per_page: 5 })
          const rows = Array.isArray(response.data) ? response.data : response.data?.data || []
          const match = rows.find((item) => String(item.control_no) === controlNo)
          return match ? [controlNo, getEmployeeAgeData(match)] : null
        } catch {
          return null
        }
      }),
    )
    results
      .filter(Boolean)
      .forEach(([controlNo, ageData]) => ageByControlNo.set(controlNo, ageData))
  }
  if (requestId !== openDraftRequest || !ageByControlNo.size) return
  newEmployees.value.forEach((employee) => {
    const controlNo = String(employee.pmis || employee.id || '').trim()
    const ageData = ageByControlNo.get(controlNo)
    if (!ageData) return
    Object.assign(employee, ageData)
  })
  const activeDraft = drafts.value.find((item) => item.id === draftId)
  if (activeDraft) activeDraft.flaggedCount = countFlaggedEmployees(newEmployees.value)
}
async function openDraft(draft) {
  const requestId = ++openDraftRequest
  restoringDraft.value = true
  try {
    newAppointment.value = { ...draft.appointment }
    if (showOfficeAssignment.value && newAppointment.value.officeAssignment) {
      registerOfficeAssignment(newAppointment.value.officeAssignment)
    }
    if (newAppointment.value.status !== 'CASUAL' && newAppointment.value.charge) {
      registerCustomCharge(newAppointment.value.charge)
    }
    loadNewCharges(newAppointment.value.status, { clearInvalid: false })
    newEmployees.value = (draft.employees || []).map((employee) => ({ ...employee }))
    checkedNewEmployeeIds.value = []
    selectedNewEmployee.value = null
    currentDraftId.value = draft.id
    draftsDialogOpen.value = false
    addDialog.value = true
    await nextTick()
    if (requestId !== openDraftRequest) return
    await fetchAddSections()
    if (requestId !== openDraftRequest) return
    const selectedEmployee = newEmployees.value.find(
      (employee) => String(employee.id) === String(draft.selectedEmployeeId),
    )
    if (selectedEmployee || newEmployees.value.length) {
      selectNewEmployee(selectedEmployee || newEmployees.value[0])
      await nextTick()
      if (requestId !== openDraftRequest) return
      syncSelectedEmployeeDetails()
    }
    void hydrateDraftEmployeeAges(requestId, draft.id)
    $q.notify({
      type: 'info',
      message: 'Draft loaded. Continue editing, then save the appointment.',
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
    $q.notify({ type: 'positive', message: 'Appointment draft deleted.' })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to delete appointment draft.',
    })
  }
}
function handleAddDialogHidden() {
  openDraftRequest++
  restoringDraft.value = false
  newAppointment.value = {
    type: props.mode === 'renewal' ? 'renewal' : 'original',
    officeAssignment: '',
    fund: null,
    status: null,
    charge: null,
    head: '',
    hrm: '',
    mayor: '',
    datePrepared: today,
    dateIssued: today,
    office: null,
    division: null,
    section: null,
  }
  newEmployees.value = []
  selectedNewEmployee.value = null
  pendingEmployeeIds.value = []
  checkedNewEmployeeIds.value = []
  employeeSearch.value = ''
  employeeDetails.value = {
    designation: '',
    salaryGrade: null,
    step: null,
    dailySalary: '',
    monthlySalary: '',
    annualSalary: '',
    appointmentFrom: '',
    appointmentTo: '',
    separatedFromPrevious: false,
    separationDate: '',
    separationCause: '',
  }
  currentDraftId.value = null
}
async function insertEmployee() {
  employeeSearch.value = ''
  pendingEmployeeIds.value = []
  employeePickerDialog.value = true
  await fetchAvailableEmployees('')
}
function togglePendingEmployee(id) {
  pendingEmployeeIds.value = pendingEmployeeIds.value.includes(id)
    ? pendingEmployeeIds.value.filter((employeeId) => employeeId !== id)
    : [...pendingEmployeeIds.value, id]
}
function addSelectedEmployees() {
  const chosen = availableEmployees.value
    .filter((employee) => pendingEmployeeIds.value.includes(employee.id))
    .map((employee) => ({ ...employee, detailsComplete: false }))
  newEmployees.value.push(...chosen)
  if (!selectedNewEmployee.value && chosen.length) selectNewEmployee(chosen[0])
  employeePickerDialog.value = false
  pendingEmployeeIds.value = []
  $q.notify({
    type: 'positive',
    message: `${chosen.length} employee${chosen.length === 1 ? '' : 's'} added.`,
  })
}
function removeEmployee(employee) {
  const wasSelected = selectedNewEmployee.value?.id === employee.id
  newEmployees.value = newEmployees.value.filter((item) => item.id !== employee.id)
  pendingEmployeeIds.value = pendingEmployeeIds.value.filter((id) => id !== employee.id)
  checkedNewEmployeeIds.value = checkedNewEmployeeIds.value.filter((id) => id !== employee.id)

  if (!wasSelected) return

  const nextEmployee = newEmployees.value[0]
  if (nextEmployee) {
    selectNewEmployee(nextEmployee)
    return
  }

  selectedNewEmployee.value = null
  employeeDetails.value = {
    designation: '',
    salaryGrade: null,
    step: null,
    dailySalary: '',
    monthlySalary: '',
    annualSalary: '',
    appointmentFrom: '',
    appointmentTo: '',
    separatedFromPrevious: false,
    separationDate: '',
    separationCause: '',
  }
}
function selectNewEmployee(employee) {
  selectedNewEmployee.value = employee
  employeeDetails.value = {
    designation: employee.designation || '',
    salaryGrade: employee.salaryGrade || null,
    step: employee.step || null,
    dailySalary: employee.dailySalary ?? '',
    monthlySalary: employee.monthlySalary ?? '',
    annualSalary: employee.annualSalary ?? '',
    appointmentFrom: employee.appointmentFrom || '',
    appointmentTo: employee.appointmentTo || getAppointmentEndDate(employee.appointmentFrom),
    separatedFromPrevious: employee.separatedFromPrevious || false,
    separationDate: employee.separationDate || '',
    separationCause: employee.separationCause || '',
  }
  // Fill missing amounts without replacing saved manual salaries.
  if (employeeDetails.value.dailySalary === '') {
    employeeDetails.value.dailySalary = Number(calculatedDailySalary.value.toFixed(2))
  }
  if (employeeDetails.value.monthlySalary === '') {
    employeeDetails.value.monthlySalary = Number(calculatedMonthlySalary.value.toFixed(2))
  }
  if (employeeDetails.value.annualSalary === '') {
    employeeDetails.value.annualSalary = Number(calculatedAnnualSalary.value.toFixed(2))
  }
}
function updateSalaryFromSchedule() {
  if (!employeeStepOptions.value.includes(employeeDetails.value.step)) {
    employeeDetails.value.step = null
  }
  employeeDetails.value.dailySalary = Number(calculatedDailySalary.value.toFixed(2))
  employeeDetails.value.monthlySalary = Number(calculatedMonthlySalary.value.toFixed(2))
  employeeDetails.value.annualSalary = Number(calculatedAnnualSalary.value.toFixed(2))
  syncSelectedEmployeeDetails()
}
function syncSelectedEmployeeDetails() {
  const employee = selectedNewEmployee.value
  if (!employee) return
  Object.assign(employee, employeeDetails.value, {
    detailsComplete: Boolean(
      employeeDetails.value.designation && employeeDetails.value.salaryGrade,
    ),
  })
}
function toggleCheckedNewEmployee(id) {
  checkedNewEmployeeIds.value = checkedNewEmployeeIds.value.includes(id)
    ? checkedNewEmployeeIds.value.filter((employeeId) => employeeId !== id)
    : [...checkedNewEmployeeIds.value, id]
}
function setAllNewEmployeesChecked(checked) {
  checkedNewEmployeeIds.value = checked
    ? newEmployees.value.map((employee) => employee.id)
    : []
}
function applyDetailsToCheckedEmployees() {
  if (!selectedNewEmployee.value) return
  syncSelectedEmployeeDetails()

  const checkedIds = new Set(checkedNewEmployeeIds.value)
  const targets = newEmployees.value.filter((employee) => checkedIds.has(employee.id))
  if (!targets.length) {
    $q.notify({ type: 'warning', message: 'Check at least one employee in the list first.' })
    return
  }

  const sharedDetails = { ...employeeDetails.value }
  const detailsComplete = Boolean(sharedDetails.designation && sharedDetails.salaryGrade)

  targets.forEach((employee) => {
    Object.assign(employee, sharedDetails, { detailsComplete })
  })

  $q.notify({
    type: 'positive',
    message: `Applied appointment details to ${targets.length} checked employee${targets.length === 1 ? '' : 's'}.`,
  })
}
function updateAppointmentEndDate(from) {
  employeeDetails.value.appointmentTo = getAppointmentEndDate(from)
  syncSelectedEmployeeDetails()
}
function saveEmployeeDetails() {
  const employee = selectedNewEmployee.value
  if (!employee) return
  Object.assign(employee, employeeDetails.value, {
    detailsComplete: Boolean(
      employeeDetails.value.designation && employeeDetails.value.salaryGrade,
    ),
  })
  employeeDetailsDialog.value = false
  $q.notify({ type: 'positive', message: `Appointment details saved for ${employee.name}.` })
}

async function addAppointment() {
  commitCustomOfficeAssignment()
  if (!newAppointment.value.status) {
    $q.notify({ type: 'warning', message: 'Choose an employee status first.' })
    return
  }
  syncSelectedEmployeeDetails()
  if (
    !newAppointment.value.office ||
    !newAppointment.value.division ||
    !newAppointment.value.section
  ) {
    $q.notify({ type: 'warning', message: 'Office, division, and section are required.' })
    return
  }
  if (!newAppointment.value.fund || newAppointment.value.fund === 'None') {
    $q.notify({ type: 'warning', message: 'Choose a valid fund.' })
    return
  }
  if (
    !newAppointment.value.hrm ||
    !newAppointment.value.mayor ||
    !newAppointment.value.datePrepared ||
    !newAppointment.value.dateIssued
  ) {
    $q.notify({ type: 'warning', message: 'HRM, mayor, and appointment dates are required.' })
    return
  }
  const incomplete = newEmployees.value.find(
    (employee) =>
      !employee.pmis ||
      !employee.designation ||
      !employee.salaryGrade ||
      !employee.step ||
      !employee.appointmentFrom ||
      !employee.appointmentTo,
  )
  if (incomplete) {
    $q.notify({
      type: 'warning',
      message: 'Complete the appointment and separation details for every employee.',
    })
    return
  }
  loading.value = true
  try {
    const finalizedDraftId = currentDraftId.value
    const selectedOffice = offices.value.find((item) =>
      matchesOption(item, newAppointment.value.office, officeCode),
    )
    const selectedDivision = (selectedOffice?.divisions || []).find((item) =>
      matchesOption(item, newAppointment.value.division, divisionCode),
    )
    const selectedSection = addSections.value.find((item) =>
      matchesOption(item, newAppointment.value.section, sectionCode),
    )
    await appointmentService.create({
      status: newAppointment.value.status,
      office_code: officeCode(selectedOffice) || newAppointment.value.office,
      division_code: divisionCode(selectedDivision) || newAppointment.value.division,
      section_code: sectionCode(selectedSection) || newAppointment.value.section,
      office_assignment: showOfficeAssignment.value
        ? newAppointment.value.officeAssignment.trim()
        : '',
      nature_of_appointment: newAppointment.value.type,
      charge:
        newAppointment.value.status === 'CASUAL'
          ? undefined
          : newAppointment.value.charge || undefined,
      fund_code: newAppointment.value.fund,
      head: newAppointment.value.head || undefined,
      hrm: newAppointment.value.hrm,
      mayor: newAppointment.value.mayor,
      date_prepared: newAppointment.value.datePrepared,
      date_issued: newAppointment.value.dateIssued,
      appointments: newEmployees.value.map((employee) => ({
        control_no: String(employee.pmis),
        designation: employee.designation,
        salary_grade: String(employee.salaryGrade),
        step: String(employee.step).replace(/\D/g, ''),
        rate_day: String(employee.dailySalary),
        rate_monthly: String(employee.monthlySalary),
        rate_yearly: String(employee.annualSalary),
        appointment_period: { from: employee.appointmentFrom, to: employee.appointmentTo },
        // The API requires these even when no prior appointment was separated.
        separation_date: employee.separationDate || employee.appointmentFrom,
        separation_cause: employee.separationCause || 'N/A',
      })),
    })
    await Promise.all([
      loadOfficeAssignments(),
      loadCharges(filters.value.status),
      loadNewCharges(newAppointment.value.status, { clearInvalid: false }),
    ])
    addDialog.value = false
    newEmployees.value = []
    checkedNewEmployeeIds.value = []
    selectedNewEmployee.value = null
    if (finalizedDraftId) {
      try {
        await draftService.destroy(finalizedDraftId)
      } catch {
        $q.notify({
          type: 'warning',
          message: 'Appointment saved, but its draft could not be removed.',
        })
      }
    }
    currentDraftId.value = null
    await loadDrafts()
    await fetchPlantCodes()
    $q.notify({ type: 'positive', message: 'Appointment created successfully.' })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to create appointment.',
    })
  } finally {
    loading.value = false
  }
}
function confirmDelete() {
  if (!selected.value.length) {
    $q.notify({ type: 'warning', message: 'Click an employee row first.' })
    return
  }
  $q.dialog({
    title: 'Delete selected appointments?',
    message: `Delete ${selected.value.length} selected appointment${selected.value.length === 1 ? '' : 's'}? This cannot be undone.`,
    cancel: true,
    persistent: true,
    color: 'negative',
  }).onOk(() => {
    const plant = selectedPlants.value[0]
    if (!plant?.id || !filters.value.status) {
      $q.notify({ type: 'warning', message: 'Choose a plant code before deleting.' })
      return
    }
    loading.value = true
    appointmentService
      .destroy(plant.id, { status: filters.value.status })
      .then(async () => {
        selected.value = []
        await fetchPlantCodes()
        $q.notify({ type: 'positive', message: 'Appointment batch deleted successfully.' })
      })
      .catch((err) => {
        $q.notify({
          type: 'negative',
          message: err.response?.data?.message || 'Unable to delete the appointment batch.',
        })
      })
      .finally(() => {
        loading.value = false
      })
  })
}
async function saveEditor({ plantId, payload }) {
  if (!plantId) {
    $q.notify({ type: 'warning', message: 'Choose a plant code before saving changes.' })
    return
  }
  savingEditor.value = true
  try {
    await appointmentService.update(plantId, payload)
    await Promise.all([
      loadOfficeAssignments(filters.value.status),
      loadCharges(filters.value.status),
      fetchAppointments(),
    ])
    editDialog.value = false
    $q.notify({ type: 'positive', message: 'Appointment updated successfully.' })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Unable to update appointment.',
    })
  } finally {
    savingEditor.value = false
  }
}
async function fetchPlantCodeEmployees(plant) {
  const response = await appointmentService.show(plant.id, appointmentQuery())
  const data = response.data?.data || response.data || {}
  const services = Array.isArray(data.services) ? data.services : data.services?.data || []
  const namedServices = await resolveServiceNames(services)
  return namedServices.map((service) => normalizeAppointmentService(service, data))
}
async function exportPlantCode(_event, row) {
  const ready = await openPlantExportPreview(row)
  if (filters.value.status !== 'CASUAL' && ready) {
    await nextTick()
    await appointmentExportPreview.value?.download()
  }
}
watch(
  () => filters.value.office,
  () => {
    filters.value.division = null
    filters.value.section = null
  },
)
watch(
  () => filters.value.division,
  async (division) => {
    filters.value.section = null
    if (division) await fetchSections()
    else sections.value = []
  },
)
watch(
  () => filters.value.status,
  (status) => {
    if (status === 'CASUAL') filters.value.charges = null
    loadCharges(status)
  },
)
watch(
  [
    () => filters.value.status,
    () => filters.value.office,
    () => filters.value.division,
    () => filters.value.section,
    () => filters.value.charges,
  ],
  () => {
    pagination.value.page = 1
    fetchPlantCodes()
  },
  { flush: 'post' },
)
watch(
  () => newAppointment.value.office,
  () => {
    if (restoringDraft.value) return
    newAppointment.value.division = null
    newAppointment.value.section = null
    filteredAddDivisions.value = addDivisionOptions.value
    filteredAddSections.value = []
  },
)
watch(
  () => newAppointment.value.division,
  async () => {
    if (restoringDraft.value) return
    newAppointment.value.section = null
    await fetchAddSections()
    filteredAddDivisions.value = addDivisionOptions.value
  },
)
watch(
  () => newAppointment.value.status,
  (status) => {
    loadNewCharges(status, { clearInvalid: !restoringDraft.value })
    if (restoringDraft.value) return
    if (status === 'CASUAL') {
      newAppointment.value.charge = null
    }

    if (!employeeSalaryGradeOptions.value.includes(employeeDetails.value.salaryGrade)) {
      employeeDetails.value.salaryGrade = null
    }
    employeeDetails.value.step = null
    updateSalaryFromSchedule()
  },
)
watch(
  () => employeeDetails.value.salaryGrade,
  () => {
    if (restoringDraft.value) return
    if (!employeeStepOptions.value.includes(employeeDetails.value.step)) {
      employeeDetails.value.step = null
    }
  },
)
onMounted(async () => {
  loadDrafts()
  loadOfficeAssignments()
  loadCharges(filters.value.status)
  loadNewCharges(newAppointment.value.status)
  try {
    const response = await lookupService.getOffices()
    offices.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    filteredOffices.value = offices.value
    filteredAddOffices.value = allAddOfficeOptions.value
  } catch {
    $q.notify({ type: 'negative', message: 'Unable to load office filters.' })
  }
  try {
    const response = await lookupService.getFunds()
    const funds = Array.isArray(response.data) ? response.data : response.data?.data || []
    newFundOptions.value = funds
      .map((fund) => ({
        label: fund.description || fund.name || fund.code,
        value: fund.code,
      }))
      .filter((fund) => fund.value)
  } catch {
    $q.notify({ type: 'negative', message: 'Unable to load fund options.' })
  }
  try {
    // PaginationRequest caps per_page at 100.
    const response = await libraryService.getSalarySchedules({ page: 1, per_page: 100 })
    salarySchedules.value = flattenSalarySchedules(response.data)
  } catch {
    // Salary fields remain at zero until the salary schedule is available.
  }
  try {
    const rows = await fetchAllPages(
      (params) => libraryService.getSalaries(params),
      'salaries-cache',
      { force: true },
    )
    salaries.value = Array.isArray(rows) ? rows : []
  } catch {
    // Salary fields remain at zero until the salaries table is available.
  }
  try {
    const response = await lookupService.getEmploymentStatus()
    employmentStatuses.value = Array.isArray(response.data)
      ? response.data
      : response.data?.data || []
  } catch {
    // The employee designation selector falls back to the available employee designations.
  }
})
</script>

<style scoped>
.appointments-page {
  max-width: 100%;
  margin: 0 auto;
}
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
  gap: 2px;
}
.drafts-empty {
  padding: 42px 28px;
  color: #687b70;
  text-align: center;
}
.drafts-empty .q-icon {
  color: #d5a600;
}
.page-eyebrow {
  margin-bottom: 2px;
  color: #5e7b91;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
}
.page-title {
  color: #1e3549;
  letter-spacing: -0.025em;
}
.appointment-workspace {
  overflow: hidden;
  border: 1px solid #dbe4ea;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(23, 49, 70, 0.05);
}
.filters-section {
  padding: 16px;
  background: linear-gradient(115deg, #f8fbfd 0%, #fff 72%);
  border-bottom: 1px solid #e4eaee;
}
.filter-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}
.filters-grid {
  display: grid;
  grid-template-columns: minmax(170px, 0.78fr) minmax(250px, 1.35fr) repeat(3, minmax(0, 1fr));
  gap: 8px;
  align-items: center;
}
.filters-grid > * {
  min-width: 0;
}
.toolbar-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  min-height: 26px;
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
.workspace-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.workspace-actions :deep(.q-btn) {
  font-size: 12px;
  letter-spacing: 0;
}
.appointment-tables {
  display: grid;
  grid-template-columns: minmax(260px, 31%) minmax(0, 1fr);
  min-height: 500px;
}
.plant-column {
  padding: 14px;
  border-right: 1px solid #e4eaee;
  background: #fbfcfd;
}
.employee-column {
  padding: 14px 16px;
}
.table-panel {
  overflow: hidden;
  height: 100%;
}
.plant-panel {
  position: relative;
  min-height: 470px;
  border-right: 0;
}
.employee-panel {
  position: relative;
  min-height: 470px;
  border-radius: 9px;
}
.plant-panel .panel-header {
  padding-left: 0;
  background: transparent;
  border-bottom-color: #e4eaee;
}
.plant-panel :deep(.q-table__container) {
  border: 1px solid #e0e7ec;
  border-radius: 8px;
  background: #fff;
}
.table-panel:not(.employee-panel) {
  overflow: hidden;
}
.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 13px;
  color: #263a4a;
  background: #f8fafb;
  border-bottom: 1px solid #e0e7ec;
  font-weight: 600;
}
.panel-count {
  color: #7b8c99;
  font-size: 11px;
  font-weight: 500;
}
.compact-table {
  min-height: 420px;
  height: calc(100% - 42px);
}
.plant-table {
  max-height: clamp(420px, 60vh, 520px);
}
.plant-table :deep(.q-table__middle) {
  flex: 1 1 auto;
  overflow-y: auto;
  scrollbar-width: thin;
}
.plant-table :deep(thead tr th) {
  position: sticky;
  top: 0;
  z-index: 1;
}
.table-loading-label {
  margin-top: 8px;
  color: #4f6475;
  font-size: 12px;
  font-weight: 500;
}
.compact-table :deep(thead tr th) {
  background: #fff;
  color: #33495b;
  font-weight: 700;
}
.compact-table :deep(tbody td) {
  height: 34px;
}
.empty-employee-state {
  position: absolute;
  z-index: 2;
  top: 77px;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #5f7485;
  background: linear-gradient(135deg, #f5f9fc 0%, #fafcfd 100%);
  text-align: center;
}
.empty-employee-state .q-icon {
  color: #4385b5;
  opacity: 0.85;
}
.plant-code {
  font-family: 'JetBrains Mono', monospace;
  color: #145481;
  font-size: 12px;
}
.plant-panel :deep(tbody tr) {
  cursor: pointer;
}
.plant-selected {
  background: #e7f1fb !important;
  box-shadow: inset 3px 0 0 #1976d2;
}
.form-title {
  font-weight: 700;
  color: #28465a;
  margin-bottom: 12px;
}
.export-dialog {
  width: min(520px, 92vw);
}
.add-dialog {
  width: 70vw;
  max-width: 70vw;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 92vh;
  border-radius: 14px;
  box-shadow: 0 20px 56px rgba(15, 23, 42, 0.18);
}
.add-dialog :deep(.q-field--outlined .q-field__control::before) {
  border-color: #dce4ea;
}
.add-dialog :deep(.q-field--outlined .q-field__control::after) {
  border-width: 1px;
}
.add-dialog :deep(.q-field--outlined:hover .q-field__control::before) {
  border-color: #bdcbd5;
}
.add-dialog-header {
  padding: 11px 16px;
  background: linear-gradient(135deg, #f4f8fc 0%, #ffffff 78%);
}
.add-dialog-icon {
  color: #1976d2;
  background: #e4f1ff;
}
.add-content {
  overflow-y: auto;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(275px, 35%) minmax(0, 1fr);
  grid-template-areas:
    'office details'
    'employees employee-details';
  gap: 12px;
  align-items: start;
  background: #f7f9fb;
}
.add-dialog-header,
.add-dialog > .q-card-actions {
  flex-shrink: 0;
}
.casual-export-trigger {
  flex-shrink: 0;
  margin: 0 12px;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #cfe3d8;
  border-radius: 9px;
  background: #edf6f1;
  color: #17623f;
  font-size: 13px;
  font-weight: 600;
}
.add-office-card,
.add-employee-list-card,
.add-details-card,
.add-employee-details-card {
  border: 1px solid #d9e0e6;
  border-radius: 8px;
  padding: 13px;
  background: white;
}
.add-office-card {
  grid-area: office;
  align-self: start;
}
.add-employee-list-card {
  grid-area: employees;
  min-height: 360px;
}
.add-details-card {
  grid-area: details;
}
.add-employee-details-card {
  grid-area: employee-details;
  min-height: 285px;
}
.add-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.add-section-copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}
.add-section-copy .text-caption {
  line-height: 1.35;
}
.add-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #29475c;
  font-size: 13px;
  font-weight: 700;
}
.office-fields {
  min-width: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}
.office-fields :deep(.q-field) {
  min-width: 0;
  max-width: 100%;
}
.office-fields :deep(.q-field__control-container),
.office-fields :deep(.q-field__native) {
  min-width: 0;
}
.office-fields :deep(.q-field__native > span) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.add-details-card .form-title {
  font-size: 13px;
  margin-bottom: 10px;
}
.appointment-details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.appointment-details-grid > * {
  min-width: 0;
}
.charge-field {
  grid-column: span 2;
}
.fund-field {
  grid-column: span 2;
}
.add-empty-table {
  display: flex;
  min-height: 265px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px dashed #b9c9d6;
  border-radius: 6px;
  background: #f5f9fc;
  color: #5f7485;
  text-align: center;
}
.compact-empty-state {
  display: flex;
  min-height: 210px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #758897;
  font-size: 12px;
}
.employee-list-table {
  overflow: hidden;
  border: 1px solid #e0e7ec;
  border-radius: 6px;
  width: 100%;
}
.employee-list-table :deep(table) {
  width: 100%;
  table-layout: fixed;
}
.employee-list-table :deep(th) {
  height: 30px;
  padding: 4px 6px;
  color: #526878;
  background: #f6f9fb;
  font-size: 11px;
  font-weight: 700;
}
.employee-list-table :deep(td) {
  height: 34px;
  padding: 5px 6px;
  font-size: 12px;
}
.employee-list-table :deep(tbody tr) {
  cursor: pointer;
}
.employee-list-table :deep(.employee-check-cell) {
  width: 32px;
  padding: 2px 4px;
  text-align: center;
}
.employee-list-table :deep(.employee-pmis-cell) {
  width: 64px;
  white-space: nowrap;
}
.employee-list-table :deep(.employee-action-cell) {
  width: 42px;
  padding: 2px;
  text-align: center;
  white-space: nowrap;
}
.employee-list-table :deep(.employee-action-cell .q-btn) {
  min-width: 34px;
}
.employee-name-cell {
  overflow: hidden;
}
.employee-name {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.employee-list-table :deep(tbody tr:hover),
.employee-list-selected {
  background: #eaf4fc;
}
.inline-employee-details {
  min-height: 240px;
  padding: 12px;
  border: 1px solid #dbe5eb;
  border-radius: 7px;
  background: #fbfdff;
}
.inline-details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
}
.appointment-period-inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
.appointment-date-range {
  grid-column: span 2;
}
.employee-core-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 145px 145px;
  gap: 9px;
}
.separation-fields {
  grid-column: span 3;
  padding: 8px 10px;
  border: 1px solid #e0e8ee;
  border-radius: 6px;
  background: #f8fafb;
}
.separation-inputs {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 8px;
  margin-top: 7px;
}
.separation-label {
  color: #243a4e;
  font-size: 13px;
  font-weight: 500;
}
.apply-checked-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #d5e0e8;
}
.apply-checked-btn {
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 600;
}
.new-employees-table {
  overflow: hidden;
  min-height: 265px;
  border: 1px solid #dbe5eb;
  border-radius: 7px;
}
.new-employees-table :deep(th) {
  padding: 9px 10px;
  color: #526878;
  background: #f6f9fb;
  font-size: 11px;
  font-weight: 700;
}
.new-employees-table :deep(td) {
  height: 42px;
  padding: 7px 10px;
}
.employee-details-dialog {
  width: min(680px, 94vw);
  border-radius: 12px;
}
.employee-picker-dialog {
  width: min(820px, 94vw);
  border-radius: 12px;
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
.picker-table :deep(tbody tr:hover),
.picker-selected {
  background: #eef6ff;
}
.picker-check {
  width: 42px;
}
.employee-details-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f4f8fc 0%, #fff 78%);
}
.details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.details-wide {
  grid-column: span 3;
}
.export-preview {
  border: 1px solid #dce4ea;
  border-radius: 6px;
  padding: 14px;
  background: #fbfcfd;
}

.filters-grid {
  grid-template-columns: minmax(150px, 0.85fr) minmax(190px, 1.15fr) repeat(3, minmax(145px, 1fr));
  gap: 5px;
}

.filters-grid :deep(.q-field--outlined .q-field__control) {
  min-height: 42px;
  border-radius: 7px;
  background: #fff;
}

.filters-grid :deep(.q-field--outlined .q-field__control:before) {
  border-color: #dce6df;
}

.filters-grid :deep(.q-field--outlined:hover .q-field__control:before) {
  border-color: #a9c5b3;
}

.filters-grid :deep(.q-field__label) {
  color: #78877e;
  font-size: 12px;
}

.filters-grid :deep(.q-field__native),
.filters-grid :deep(.q-field__input) {
  color: #2d4336;
  font-size: 12px;
}
@media (max-width: 850px) {
  .filters-grid {
    grid-template-columns: 1fr 1fr;
  }
  .appointment-tables {
    grid-template-columns: 1fr;
  }
  .plant-column {
    border-right: 0;
    border-bottom: 1px solid #e4eaee;
  }
  .plant-panel {
    min-height: 260px;
  }
  .plant-panel .compact-table {
    min-height: 218px;
    max-height: 280px;
  }
  .employee-panel .compact-table {
    min-height: 308px;
  }
  .add-content,
  .office-fields {
    grid-template-columns: 1fr;
  }
  .add-content {
    grid-template-areas:
      'office'
      'details'
      'employees'
      'employee-details';
  }
  .details-grid {
    grid-template-columns: 1fr;
  }
  .inline-details-grid {
    grid-template-columns: 1fr;
  }
  .employee-core-row {
    grid-template-columns: 1fr;
  }
  .separation-fields {
    grid-column: auto;
  }
  .separation-inputs {
    grid-template-columns: 1fr;
  }
  .apply-checked-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .details-wide {
    grid-column: auto;
  }
  .appointment-details-grid {
    grid-template-columns: 1fr;
  }
  .charge-field {
    grid-column: auto;
  }
  .add-dialog {
    width: 92vw;
    max-width: 92vw;
  }
  .casual-export-trigger {
    margin: 0 6px;
    padding: 0 8px;
  }
  .page-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .employee-panel {
    min-height: 350px;
  }
  .toolbar-footer {
    align-items: flex-start;
    flex-direction: column;
  }
  .filter-status {
    width: 100%;
  }
  .workspace-actions {
    flex-wrap: wrap;
  }
}
</style>
