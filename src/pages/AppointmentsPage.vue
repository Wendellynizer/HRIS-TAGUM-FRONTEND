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
              Use any filter to load the relevant employee group.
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
              <span v-for="filter in activeFilters" :key="filter.label" class="active-filter">
                {{ filter.value }}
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
            <q-btn
              v-if="filters.status === 'CONTRACTUAL'"
              flat
              dense
              color="primary"
              icon="edit"
              label="Edit"
              @click="openEditor"
            />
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
              <q-icon name="tag" size="17px" /><span>Plant codes</span>
            </div>
            <q-table
              :rows="plantRows"
              :columns="plantColumns"
              row-key="plant_code"
              flat
              square
              dense
              hide-bottom
              :loading="loading"
              :no-data-label="plantMessage"
              class="compact-table"
              @row-click="selectPlant"
              @row-dblclick="exportPlantCode"
            >
              <template #body-cell-plant_code="props"
                ><q-td
                  :props="props"
                  :class="{
                    'plant-selected': selectedPlants[0]?.plant_code === props.row.plant_code,
                  }"
                  ><span class="plant-code">{{ props.value || 'Unassigned' }}</span></q-td
                ></template
              >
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
              :loading="loading"
              :rows-per-page-options="[10, 25, 50]"
              :no-data-label="employeeMessage"
              class="compact-table"
              @request="onRequest"
              @row-click="selectEmployee"
            >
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
            <div v-if="!loading && employeeRows.length === 0" class="empty-employee-state">
              <q-icon name="group_add" size="46px" />
              <div class="text-subtitle1 text-weight-bold q-mt-sm">
                Employee list is ready when you are
              </div>
              <div class="text-body2 q-mt-xs">{{ employeeMessage }}</div>
            </div>
          </section>
        </main>
      </div>
    </section>
  </div>

  <q-dialog v-model="editDialog" full-width transition-show="scale" transition-hide="scale">
    <q-card class="edit-card">
      <q-bar class="bg-blue-grey-9 text-white"
        ><span>Appointment Editor · {{ groupLabel }}</span
        ><q-space /><q-btn v-close-popup dense flat icon="close"
      /></q-bar>
      <q-card-section class="q-pa-md edit-content">
        <aside class="editor-form">
          <div class="form-title">Appointment details</div>
          <q-input v-model="form.type" outlined dense label="Nature of appointment" />
          <q-select
            v-model="form.fund"
            :options="fundOptions"
            outlined
            dense
            emit-value
            map-options
            label="Fund"
            class="q-mt-sm"
          />
          <q-select
            v-model="form.charge"
            :options="chargeOptions"
            outlined
            dense
            emit-value
            map-options
            label="Charge"
            class="q-mt-sm"
          />
          <q-input v-model="form.head" outlined dense label="Head" class="q-mt-sm" />
          <q-input v-model="form.hrm" outlined dense label="HRM" class="q-mt-sm" />
          <q-input v-model="form.mayor" outlined dense label="Mayor" class="q-mt-sm" />
          <q-input
            v-model="form.datePrepared"
            outlined
            dense
            type="date"
            label="Date prepared"
            class="q-mt-sm"
          />
          <q-input
            v-model="form.dateIssued"
            outlined
            dense
            type="date"
            label="Date issued"
            class="q-mt-sm"
          />
        </aside>
        <section class="editor-selection">
          <div class="text-subtitle1 text-weight-bold">
            Employees in the first Plant Code result
          </div>
          <div class="text-caption text-grey-7 q-mb-md">
            {{ groupLabel }} · {{ employeeRows.length }} employee{{
              employeeRows.length === 1 ? '' : 's'
            }}
            displayed
          </div>
          <q-table
            :rows="employeeRows"
            :columns="editorColumns"
            row-key="id"
            flat
            bordered
            dense
            hide-bottom
          />
        </section>
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md"
        ><q-btn v-close-popup flat label="Cancel" /><q-btn
          unelevated
          color="primary"
          label="Apply [F2]"
          @click="saveEditor"
      /></q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="addDialog" transition-show="scale" transition-hide="scale">
    <q-card class="add-dialog">
      <q-card-section class="add-dialog-header">
        <div class="row items-center no-wrap">
          <q-avatar size="40px" class="add-dialog-icon"
            ><q-icon name="assignment_ind" size="21px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold text-blue-grey-9">
              New {{ pageLabel.toLowerCase() }}
            </div>
            <div class="text-caption text-grey-7">
              Set the {{ pageLabel.toLowerCase() }} details and office assignment.
            </div>
          </div>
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
          </div>
        </section>

        <section class="add-employee-list-card">
          <div class="add-section-header">
            <div class="row items-center no-wrap">
              <q-avatar size="38px" class="add-dialog-icon">
                <q-icon name="groups" size="20px" />
              </q-avatar>
              <div class="add-section-copy q-ml-sm">
                <div class="text-subtitle1 text-weight-bold text-blue-grey-9">Employees to add</div>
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
            <tbody>
              <tr
                v-for="employee in newEmployees"
                :key="employee.id"
                :class="{ 'employee-list-selected': selectedNewEmployee?.id === employee.id }"
                @click="selectNewEmployee(employee)"
              >
                <td class="text-grey-7">{{ employee.pmis }}</td>
                <td
                  :class="{ 'text-negative text-weight-bold': !employee.detailsComplete }"
                  class="employee-name-cell"
                >
                  <span class="employee-name"
                    >{{ employee.name }}<q-tooltip>{{ employee.name }}</q-tooltip></span
                  >
                </td>
                <td class="text-grey-3">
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
              outlined
              dense
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              label="Charge"
              :input-value="newChargeInput"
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
                @update:model-value="syncSelectedEmployeeDetails"
              />
              <q-select
                v-model="employeeDetails.step"
                :options="employeeStepOptions"
                outlined
                dense
                label="Step"
                @update:model-value="syncSelectedEmployeeDetails"
              />
            </div>
            <div class="inline-details-grid q-mt-sm">
              <q-input
                :model-value="formattedDailySalary"
                outlined
                dense
                readonly
                label="Daily salary"
                prefix="₱"
              />
              <q-input
                :model-value="formattedMonthlySalary"
                outlined
                dense
                readonly
                label="Monthly salary"
                prefix="₱"
              />
              <q-input
                :model-value="formattedAnnualSalary"
                outlined
                dense
                readonly
                label="Annual salary"
                prefix="₱"
              />
              <q-input
                :model-value="appointmentDateRangeLabel"
                outlined
                dense
                readonly
                clearable
                label="Appointment period"
                class="appointment-date-range"
                @clear="clearAppointmentDateRange"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="appointmentDateRange" range mask="YYYY-MM-DD">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup flat color="primary" label="Done" />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
              <div class="separation-fields">
                <q-checkbox
                  v-model="employeeDetails.separatedFromPrevious"
                  dense
                  label="Separated from previous appointment"
                  @update:model-value="syncSelectedEmployeeDetails"
                />
                <div v-if="employeeDetails.separatedFromPrevious" class="separation-inputs">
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
            <div class="draft-item-title">{{ draft.title }}</div>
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
        >
          <template #prepend><q-icon name="search" /></template>
        </q-input>
        <div class="picker-meta q-mt-sm">
          <span>{{ filteredAvailableEmployees.length }} employees available</span>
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
              <td class="text-weight-medium">{{ employee.name }}</td>
              <!-- <td>{{ employee.designation }}</td> -->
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
          />
          <q-select
            v-model="employeeDetails.step"
            :options="employeeStepOptions"
            outlined
            dense
            label="Step increment"
          />
          <q-input
            :model-value="formattedDailySalary"
            outlined
            dense
            readonly
            label="Daily salary"
            prefix="₱"
          />
          <q-input
            :model-value="formattedMonthlySalary"
            outlined
            dense
            readonly
            label="Monthly salary"
            prefix="₱"
          />
          <q-input
            :model-value="formattedAnnualSalary"
            outlined
            dense
            readonly
            label="Annual salary"
            prefix="₱"
          />
          <q-input
            :model-value="appointmentDateRangeLabel"
            outlined
            dense
            readonly
            clearable
            label="Appointment period"
            class="details-wide"
            @clear="clearAppointmentDateRange"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="appointmentDateRange" range mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup flat color="primary" label="Done" />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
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
    v-model="exportDialog"
    :employees="exportEmployees"
    :status="filters.status"
  />
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { jsPDF } from 'jspdf'
import AppointmentExportPreview from '@/components/appointments/AppointmentExportPreview.vue'
import appointmentService from '@/services/appointmentService'
import libraryService from '@/services/libraryService'
import lookupService from '@/services/lookupService'

const props = defineProps({
  mode: { type: String, default: 'appointment' },
})
const $q = useQuasar()
const loading = ref(false),
  loadingSections = ref(false),
  loadingAddSections = ref(false),
  records = ref({ data: [], total: 0 }),
  selected = ref([]),
  selectedPlants = ref([]),
  exportEmployees = ref([])
const filters = ref({ charges: null, office: null, division: null, section: null, status: null })
const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
  sortBy: 'name',
  descending: false,
})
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
  plantRows = ref([]),
  editDialog = ref(false),
  addDialog = ref(false),
  employeePickerDialog = ref(false),
  employeeDetailsDialog = ref(false),
  exportDialog = ref(false),
  draftsDialogOpen = ref(false),
  drafts = ref([]),
  currentDraftId = ref(null),
  restoringDraft = ref(false)
const draftStorageKey = 'hris-appointment-drafts'
const today = new Date().toISOString().slice(0, 10)
const form = ref({
  type: 'original',
  fund: 'none',
  charge: null,
  head: '',
  hrm: '',
  mayor: '',
  datePrepared: today,
  dateIssued: today,
  office: null,
  division: null,
  section: null,
})
const newAppointment = ref({
  type: 'original',
  fund: null,
  status: null,
  charge: null,
  head: '',
  hrm: '',
  mayor: '',
  datePrepared: today,
  dateIssued: today,
})
const newEmployees = ref([])
const employeeSearch = ref('')
const pendingEmployeeIds = ref([])
const selectedNewEmployee = ref(null)
const availableEmployees = [
  { id: 'preview-1', pmis: '018958', name: 'CANSANCIO, JOVITO HENRY S.', designation: 'LABORER' },
  { id: 'preview-2', pmis: '030083', name: 'JAPONA, JOVEN B.', designation: 'LABORER' },
  { id: 'preview-3', pmis: '008226', name: 'SATOROS, YUGEN P.', designation: 'HOLLOW BLOCKER I' },
  { id: 'preview-4', pmis: '003093', name: 'BAINGAN, RIZAL G.', designation: 'LABORER' },
  { id: 'preview-5', pmis: '014781', name: 'ABABA, MAHALY P.', designation: 'ADMINISTRATIVE AIDE' },
  { id: 'preview-6', pmis: '021032', name: 'ABABON, CLAIRE LONGAKIT', designation: 'OFFICE STAFF' },
]
const employeeDetails = ref({
  designation: '',
  salaryGrade: null,
  step: null,
  dailySalary: '',
  monthlySalary: '',
  annualSalary: '',
  appointmentFrom: today,
  appointmentTo: '',
  separatedFromPrevious: false,
  separationDate: '',
  separationCause: '',
})
const appointmentDateRange = computed({
  get: () => {
    const { appointmentFrom, appointmentTo } = employeeDetails.value
    if (!appointmentFrom) return null
    return { from: appointmentFrom, to: appointmentTo || appointmentFrom }
  },
  set: (range) => {
    employeeDetails.value.appointmentFrom = range?.from || ''
    employeeDetails.value.appointmentTo = range?.to || ''
    syncSelectedEmployeeDetails()
  },
})
const appointmentDateRangeLabel = computed(() => {
  const { appointmentFrom, appointmentTo } = employeeDetails.value
  if (!appointmentFrom) return ''
  return appointmentTo
    ? `${appointmentFrom} — ${appointmentTo}`
    : `${appointmentFrom} — Select end date`
})
const plantColumns = [{ name: 'plant_code', label: ' ', field: 'plant_code', align: 'left' }]
const employeeColumns = [
  { name: 'number', label: '#', field: 'number', align: 'right' },
  { name: 'name', label: 'Name', field: 'surname', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
]
const editorColumns = [
  { name: 'plant_code', label: 'Plant Code', field: 'plant_code', align: 'left' },
  { name: 'name', label: 'Name', field: (row) => employeeName(row), align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
]
const fundOptions = [
  { label: 'None', value: 'none' },
  { label: 'General Fund', value: 'general' },
  { label: 'Special Fund', value: 'special' },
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
const salarySchedules = ref([])

function flattenSalarySchedules(responseData) {
  const paginated = responseData?.data ?? responseData
  const rows = Array.isArray(paginated) ? paginated : (paginated?.data ?? [])

  return rows.flatMap((row) =>
    Array.from({ length: 8 }, (_, index) => {
      const step = index + 1
      const rate = row[`step${step}`]
      return rate === null || rate === undefined
        ? []
        : {
            // The salary-schedule API returns SQL Server column names.
            status: row.status ?? row.Status,
            grade: row.salary_grade ?? row.Grade,
            steps: step,
            rate,
          }
    }).flat(),
  )
}
const statusOptions = [
  { label: 'Casual', value: 'CASUAL' },
  { label: 'Contractual', value: 'CONTRACTUAL' },
  { label: 'Honorarium', value: 'HONORARIUM' },
]
const pageLabel = computed(() => (props.mode === 'renewal' ? 'Renewal' : 'Appointment'))
const pageTitle = computed(() => (props.mode === 'renewal' ? 'Renewals' : 'Appointments'))
const groupLabel = computed(
  () =>
    [filters.value.office, filters.value.division, filters.value.section]
      .filter(Boolean)
      .join(' / ') || 'All offices',
)
const activeFilters = computed(() =>
  [
    { label: 'Charges', value: filters.value.charges },
    { label: 'Status', value: filters.value.status },
    { label: 'Office', value: filters.value.office },
    { label: 'Division', value: filters.value.division },
    { label: 'Section', value: filters.value.section },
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
const newChargeOptions = computed(() => chargeValues.value)
const employeeRows = computed(() => records.value.data)
const designationOptions = computed(() => {
  const status = employmentStatuses.value.find(
    (item) =>
      String(item.description || item.name || '').toUpperCase() === newAppointment.value.status,
  )
  const fromStatus = (status?.designations || [])
    .map((item) => item.description || item.name)
    .filter(Boolean)
  const fallback = availableEmployees.map((employee) => employee.designation)
  return [...new Set([...fromStatus, ...fallback])].sort()
})
function salaryScheduleMatchesStatus(scheduleStatus, selectedStatus) {
  const selected = String(selectedStatus || '')
    .trim()
    .toUpperCase()
  if (!selected) return true

  return String(scheduleStatus || '')
    .split(':')
    .some((status) => status.trim().toUpperCase() === selected)
}
const employeeSalaryGradeOptions = computed(() => {
  const status = String(newAppointment.value.status || '')
    .trim()
    .toUpperCase()
  const grades = salarySchedules.value
    .filter((schedule) => salaryScheduleMatchesStatus(schedule.status, status))
    .map((schedule) => String(schedule.grade || '').trim())
    .filter(Boolean)

  return grades.length ? [...new Set(grades)].sort((a, b) => Number(a) - Number(b)) : []
})
const employeeStepOptions = computed(() => {
  const status = String(newAppointment.value.status || '')
    .trim()
    .toUpperCase()
  const selectedGrade = String(employeeDetails.value.salaryGrade || '').replace(/\D/g, '')

  if (!status || !selectedGrade) return []

  return [
    ...new Set(
      salarySchedules.value
        .filter(
          (schedule) =>
            salaryScheduleMatchesStatus(schedule.status, status) &&
            String(schedule.grade || '').replace(/\D/g, '') === selectedGrade,
        )
        .map((schedule) => String(schedule.steps || '').replace(/\D/g, ''))
        .filter(Boolean),
    ),
  ]
    .sort((a, b) => Number(a) - Number(b))
    .map((step) => `Step ${step}`)
})
const selectedSalaryRate = computed(() => {
  const grade = String(employeeDetails.value.salaryGrade || '').replace(/\D/g, '')
  const step = String(employeeDetails.value.step || '').replace(/\D/g, '')
  const status = String(newAppointment.value.status || '')
    .trim()
    .toUpperCase()
  const schedule = salarySchedules.value.find(
    (item) =>
      String(item.grade || '').replace(/\D/g, '') === grade &&
      String(item.steps || '').replace(/\D/g, '') === step &&
      salaryScheduleMatchesStatus(item.status, status),
  )
  return Number(schedule?.rate || 0)
})
const calculatedDailySalary = computed(() => selectedSalaryRate.value / 22)
const calculatedMonthlySalary = computed(() => selectedSalaryRate.value)
const calculatedAnnualSalary = computed(() => selectedSalaryRate.value * 12)
const formattedDailySalary = computed(() => formatSalary(calculatedDailySalary.value))
const formattedMonthlySalary = computed(() => formatSalary(calculatedMonthlySalary.value))
const formattedAnnualSalary = computed(() => formatSalary(calculatedAnnualSalary.value))
const filteredAvailableEmployees = computed(() => {
  const search = employeeSearch.value.trim().toLowerCase()
  const addedIds = new Set(newEmployees.value.map((employee) => employee.id))
  return availableEmployees.filter((employee) => {
    if (addedIds.has(employee.id)) return false
    return (
      !search ||
      `${employee.pmis} ${employee.name} ${employee.designation}`.toLowerCase().includes(search)
    )
  })
})
const hasPlantFilters = computed(() => Boolean(filters.value.status))
const plantMessage = computed(() =>
  hasPlantFilters.value
    ? 'No plant codes match the selected filters'
    : 'Choose an office or employee status to load plant codes',
)
const employeeMessage = computed(() =>
  selectedPlants.value.length
    ? 'No employees found for this plant code'
    : hasPlantFilters.value
      ? 'No employee list is available for the selected filters'
      : 'Choose an office, charge, or employee status to load appointments',
)
function employeeName(row) {
  return [row.surname, [row.firstname, row.middlename].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')
}
function formatSalary(value) {
  return Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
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
function filterCharges(value, update) {
  update(() => {
    filteredCharges.value = chargeValues.value.filter((item) =>
      item.toLowerCase().includes(value.toLowerCase()),
    )
  })
}
function registerCustomAppointmentType(value) {
  const type = String(value || '').trim()
  if (!type) return ''
  if (!appointmentTypeOptions.value.some((item) => item.value.toLowerCase() === type.toLowerCase())) {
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

  if (!chargeValues.value.some((item) => item.toLowerCase() === charge.toLowerCase())) {
    chargeValues.value.push(charge)
    chargeValues.value.sort()
    filteredCharges.value = [...chargeValues.value]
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
    newAppointment.value.hrm = signatories[`signatory${hrmIndex || 2}`] || ''
  }
  if (mayor.status === 'fulfilled') {
    newAppointment.value.mayor = mayor.value.data?.fullname || ''
  }
}
async function fetchAppointments() {
  const plant = selectedPlants.value[0]
  if (!plant?.id || !filters.value.status) {
    records.value = { data: [], total: 0 }
    pagination.value.rowsNumber = 0
    return
  }
  loading.value = true
  try {
    const response = await appointmentService.show(plant.id, appointmentQuery())
    const data = response.data || {}
    const employees = (data.services || []).map((service) =>
      normalizeAppointmentService(service, data),
    )
    records.value = { data: employees, total: employees.length }
    pagination.value.rowsNumber = employees.length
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
    records.value = { data: [], total: 0 }
    $q.notify({ type: 'negative', message: 'Unable to load appointments.' })
  } finally {
    loading.value = false
  }
}
async function fetchPlantCodes() {
  selectedPlants.value = []
  selected.value = []
  records.value = { data: [], total: 0 }
  pagination.value.rowsNumber = 0
  if (!hasPlantFilters.value) {
    plantRows.value = []
    return
  }
  loading.value = true
  try {
    const response = await appointmentService.list(appointmentQuery())
    plantRows.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    if (plantRows.value.length) {
      selectedPlants.value = [plantRows.value[0]]
      await fetchAppointments()
    }
  } catch {
    plantRows.value = []
    $q.notify({ type: 'negative', message: 'Unable to load plant codes.' })
  } finally {
    loading.value = false
  }
}
function appointmentQuery() {
  const { status, office, division, section, charges } = filters.value
  return {
    status: status || undefined,
    office: office || undefined,
    division: division || undefined,
    section: section || undefined,
    charge: status === 'CASUAL' ? undefined : charges || undefined,
  }
}
function normalizeAppointmentService(service, plant = {}) {
  const fullName = service.fullname1 || ''
  const [surname = '', givenNames = ''] = fullName.split(',', 2)
  const nameParts = givenNames.trim().split(/\s+/).filter(Boolean)
  return {
    ...service,
    id: service.id,
    service_id: service.id,
    surname,
    firstname: nameParts.shift() || '',
    middlename: nameParts.join(' '),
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
function onRequest(props) {
  pagination.value = { ...pagination.value, ...props.pagination }
  fetchAppointments()
}
function resetFilters() {
  filters.value = { charges: null, office: null, division: null, section: null, status: null }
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
  if (!filters.value.status) {
    $q.notify({
      type: 'warning',
      message: 'Select an employee status before opening an export preview.',
    })
    return
  }
  const plant = selectedPlants.value[0] || plantRows.value[0]
  loading.value = Boolean(plant?.plant_code)
  try {
    exportEmployees.value = plant?.id
      ? await fetchPlantCodeEmployees(plant)
      : [...employeeRows.value]
    if (plant) selectedPlants.value = [plant]
    exportDialog.value = true
  } catch {
    $q.notify({ type: 'negative', message: 'Unable to prepare the appointment export preview.' })
  } finally {
    loading.value = false
  }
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
  editDialog.value = true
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
  await Promise.all([fetchAddSections(), loadAppointmentSignatories()])
}
function makeDraftTitle() {
  const status = statusOptions.find((option) => option.value === newAppointment.value.status)?.label
  return `${status || 'New'} appointment · ${newAppointment.value.dateIssued || 'Unscheduled'}`
}
function persistDrafts() {
  localStorage.setItem(draftStorageKey, JSON.stringify(drafts.value))
}
function loadDrafts() {
  try {
    const savedDrafts = JSON.parse(localStorage.getItem(draftStorageKey) || '[]')
    drafts.value = Array.isArray(savedDrafts) ? savedDrafts : []
  } catch {
    drafts.value = []
  }
}
function saveDraft() {
  syncSelectedEmployeeDetails()
  const timestamp = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
  const draft = {
    id: currentDraftId.value || `appointment-draft-${Date.now()}`,
    title: makeDraftTitle(),
    appointment: { ...newAppointment.value },
    employees: newEmployees.value.map((employee) => ({ ...employee })),
    selectedEmployeeId: selectedNewEmployee.value?.id || null,
    employeeCount: newEmployees.value.length,
    officeLabel: newAppointment.value.office || 'Office assignment pending',
    updatedAt: timestamp,
  }
  const existingIndex = drafts.value.findIndex((item) => item.id === draft.id)
  if (existingIndex >= 0) {
    drafts.value.splice(existingIndex, 1, draft)
  } else {
    drafts.value.unshift(draft)
    currentDraftId.value = draft.id
  }
  persistDrafts()
  $q.notify({
    type: 'positive',
    message: existingIndex >= 0 ? 'Appointment draft updated.' : 'Appointment saved as draft.',
  })
}
async function openDraft(draft) {
  restoringDraft.value = true
  newAppointment.value = { ...draft.appointment }
  newEmployees.value = (draft.employees || []).map((employee) => ({ ...employee }))
  selectedNewEmployee.value = null
  currentDraftId.value = draft.id
  draftsDialogOpen.value = false
  addDialog.value = true
  await nextTick()
  await fetchAddSections()
  const selectedEmployee = newEmployees.value.find(
    (employee) => employee.id === draft.selectedEmployeeId,
  )
  if (selectedEmployee) selectNewEmployee(selectedEmployee)
  restoringDraft.value = false
  $q.notify({ type: 'info', message: 'Draft loaded. Continue editing, then save the appointment.' })
}
function deleteDraft(id) {
  drafts.value = drafts.value.filter((draft) => draft.id !== id)
  if (currentDraftId.value === id) currentDraftId.value = null
  persistDrafts()
  $q.notify({ type: 'positive', message: 'Appointment draft deleted.' })
}
function insertEmployee() {
  if (!newAppointment.value.status) {
    $q.notify({ type: 'warning', message: 'Choose an employee status first.' })
    return
  }
  employeeSearch.value = ''
  pendingEmployeeIds.value = []
  employeePickerDialog.value = true
}
function togglePendingEmployee(id) {
  pendingEmployeeIds.value = pendingEmployeeIds.value.includes(id)
    ? pendingEmployeeIds.value.filter((employeeId) => employeeId !== id)
    : [...pendingEmployeeIds.value, id]
}
function addSelectedEmployees() {
  const chosen = availableEmployees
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
function selectNewEmployee(employee) {
  selectedNewEmployee.value = employee
  employeeDetails.value = {
    designation: employee.designation || '',
    salaryGrade: employee.salaryGrade || null,
    step: employee.step || null,
    dailySalary: employee.dailySalary || '',
    monthlySalary: employee.monthlySalary || '',
    annualSalary: employee.annualSalary || '',
    appointmentFrom: employee.appointmentFrom || today,
    appointmentTo: employee.appointmentTo || '',
    separatedFromPrevious: employee.separatedFromPrevious || false,
    separationDate: employee.separationDate || '',
    separationCause: employee.separationCause || '',
  }
}
function syncSelectedEmployeeDetails() {
  const employee = selectedNewEmployee.value
  if (!employee) return
  Object.assign(employee, employeeDetails.value, {
    dailySalary: calculatedDailySalary.value,
    monthlySalary: calculatedMonthlySalary.value,
    annualSalary: calculatedAnnualSalary.value,
    detailsComplete: Boolean(
      employeeDetails.value.designation && employeeDetails.value.salaryGrade,
    ),
  })
}
function clearAppointmentDateRange() {
  appointmentDateRange.value = null
}
function saveEmployeeDetails() {
  const employee = selectedNewEmployee.value
  if (!employee) return
  Object.assign(employee, employeeDetails.value, {
    dailySalary: calculatedDailySalary.value,
    monthlySalary: calculatedMonthlySalary.value,
    annualSalary: calculatedAnnualSalary.value,
    detailsComplete: Boolean(
      employeeDetails.value.designation && employeeDetails.value.salaryGrade,
    ),
  })
  employeeDetailsDialog.value = false
  $q.notify({ type: 'positive', message: `Appointment details saved for ${employee.name}.` })
}

async function addAppointment() {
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
      office: officeCode(selectedOffice) || newAppointment.value.office,
      division: divisionCode(selectedDivision) || newAppointment.value.division,
      section: sectionCode(selectedSection) || newAppointment.value.section,
      charge:
        newAppointment.value.status === 'CASUAL'
          ? undefined
          : newAppointment.value.charge || undefined,
      fund: newAppointment.value.fund,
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
    addDialog.value = false
    newEmployees.value = []
    selectedNewEmployee.value = null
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
    $q.notify({
      type: 'warning',
      message: 'Deleting appointments is not available in the new appointment API.',
    })
  })
}
function saveEditor() {
  editDialog.value = false
  $q.notify({ type: 'positive', message: 'Appointment details are ready for export.' })
}
function exportStatus(row) {
  return String(row.status || filters.value.status || '')
    .trim()
    .toUpperCase()
}
function exportDate(value) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function exportAmount(value) {
  return Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
function textCell(pdf, text, x, y, width, align = 'left') {
  const lines = pdf.splitTextToSize(String(text || '—'), width - 4)
  pdf.text(
    lines,
    align === 'right' ? x + width - 2 : align === 'center' ? x + width / 2 : x + 2,
    y,
    {
      align,
      baseline: 'middle',
    },
  )
}
async function fetchPlantCodeEmployees(plant) {
  const response = await appointmentService.show(plant.id, appointmentQuery())
  const data = response.data || {}
  return (data.services || []).map((service) => normalizeAppointmentService(service, data))
}
function drawAppointmentPage(pdf, rows, status, plantCode, pageNumber, pageCount, signatories) {
  const isContractual = status === 'CONTRACTUAL'
  const pageWidth = pdf.internal.pageSize.getWidth()
  const tableX = 15
  const tableWidth = pageWidth - 30
  const columns = [127, 88, 21, 31, 31, 45]
  const headerY = 52
  const headerHeight = 14
  const rowHeight = 7.8
  const bodyHeight = Math.max(84, rows.length * rowHeight + 14)
  const tableBottom = headerY + headerHeight + bodyHeight
  const title = isContractual ? 'JOB ORDER' : 'CONTRACT OF SERVICE'
  const rateLabel = isContractual ? 'Rate Per\nDay' : 'Rate Per\nMonth'
  const office = rows[0]?.office || filters.value.office || '—'
  const charges = rows[0]?.charges || filters.value.charges || '—'

  pdf.setTextColor(0)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.text('Republic of the Philippines', pageWidth / 2, 12, { align: 'center' })
  pdf.text('Province of Davao del Norte', pageWidth / 2, 18, { align: 'center' })
  pdf.setFont('helvetica', 'bold')
  pdf.text('CITY OF TAGUM', pageWidth / 2, 24, { align: 'center' })
  pdf.setFontSize(15)
  pdf.text(title, pageWidth / 2, 34, { align: 'center' })
  pdf.setFontSize(11)
  pdf.text(isContractual ? '(CONTRACT OF SERVICE)' : '', pageWidth / 2, 40, { align: 'center' })
  pdf.setFontSize(9.5)
  pdf.text(`OFFICE ASSIGNMENT: ${String(office).toUpperCase()}`, tableX, 45)
  pdf.text(`FUNDING / CHARGES: ${String(charges).toUpperCase()}`, tableX, 49)

  pdf.setLineWidth(0.2)
  pdf.rect(tableX, headerY, tableWidth, headerHeight + bodyHeight)
  let x = tableX
  columns.slice(0, -1).forEach((width) => {
    x += width
    pdf.line(x, headerY, x, tableBottom)
  })
  pdf.line(tableX, headerY + headerHeight, tableX + tableWidth, headerY + headerHeight)
  const rateX = tableX + columns[0] + columns[1]
  const periodX = rateX + columns[2]
  const acknowledgementX = periodX + columns[3] + columns[4]
  pdf.line(periodX, headerY + 7, acknowledgementX, headerY + 7)
  pdf.line(periodX + columns[3], headerY + 7, periodX + columns[3], tableBottom)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8.7)
  textCell(pdf, "Name of\nAppointee's", tableX, headerY + 7, columns[0], 'center')
  textCell(pdf, 'Designation', tableX + columns[0], headerY + 7, columns[1], 'center')
  textCell(pdf, rateLabel, rateX, headerY + 7, columns[2], 'center')
  textCell(pdf, 'Period of Employment', periodX, headerY + 3.5, columns[3] + columns[4], 'center')
  textCell(pdf, 'From', periodX, headerY + 10.5, columns[3], 'center')
  textCell(pdf, 'To', periodX + columns[3], headerY + 10.5, columns[4], 'center')
  textCell(pdf, 'Acknowledgment', acknowledgementX, headerY + 7, columns[5], 'center')
  pdf.setFontSize(8.4)
  rows.forEach((row, index) => {
    const y = headerY + headerHeight + rowHeight * index + rowHeight / 2
    textCell(
      pdf,
      `${(pageNumber - 1) * 18 + index + 1}. ${employeeName(row)}`,
      tableX,
      y,
      columns[0],
    )
    textCell(pdf, row.designation, tableX + columns[0], y, columns[1])
    textCell(
      pdf,
      exportAmount(isContractual ? row.rate_day : row.rate_month),
      rateX,
      y,
      columns[2],
      'right',
    )
    textCell(pdf, exportDate(row.from_date), periodX, y, columns[3], 'center')
    textCell(pdf, exportDate(row.to_date), periodX + columns[3], y, columns[4], 'center')
    textCell(
      pdf,
      `${(pageNumber - 1) * 18 + index + 1}. ________________`,
      acknowledgementX,
      y,
      columns[5],
    )
  })
  if (pageNumber === pageCount) {
    pdf.setFontSize(8.5)
    pdf.text('***** Nothing follows *****', tableX + columns[0] / 2, tableBottom - 7, {
      align: 'center',
    })
  }
  const terms = `The said ${title === 'JOB ORDER' ? 'Job Order' : 'Contract of Service'} shall automatically cease upon its expiration as stipulated above, unless renewed. However, services of any or all of the above-named can be terminated prior to the expiration for lack of funds or when their services are no longer needed. The above-named hereby attests that he/she is not related within the third degree (fourth degree in case of LGUs) of consanguinity or affinity to the hiring authority and/or representatives of the hiring agency; that he/she has not been previously dismissed from government service by reason of an administrative offense; that he/she is not a holder of fake eligibility.`
  pdf.setFontSize(6.7)
  pdf.text(pdf.splitTextToSize(terms, tableWidth), tableX, tableBottom + 4)
  const signatureY = 193
  pdf.setLineWidth(0.15)
  pdf.line(tableX, signatureY - 7, tableX + tableWidth, signatureY - 7)
  const signatureLabels = [
    'Prepared by:',
    'Certified as to Appropriation/Obligation:',
    'Recommending Approval:',
    'APPROVED BY:',
  ]
  ;[0, 1, 2, 3].forEach((index) => {
    const xPosition = tableX + (tableWidth / 4) * index
    const signatory = signatories[`signatory${index + 1}`] || ''
    const position = signatories[`position${index + 1}`] || ''
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8.5)
    pdf.text(signatureLabels[index], xPosition, signatureY)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(8.5)
    pdf.text(String(signatory).toUpperCase(), xPosition + tableWidth / 8, signatureY + 12, {
      align: 'center',
    })
    pdf.setFont('helvetica', 'normal')
    pdf.text(position, xPosition + tableWidth / 8, signatureY + 17, { align: 'center' })
  })
  pdf.setFontSize(8)
  pdf.text(`Page ${pageNumber} of ${pageCount}`, tableX + tableWidth, 209, { align: 'right' })
  pdf.text(`Plant code: ${plantCode}`, tableX, 209)
}
function downloadAppointmentExport(rows, status, plantCode, signatories) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'legal' })
  const pages = []
  for (let index = 0; index < rows.length; index += 18) pages.push(rows.slice(index, index + 18))
  pages.forEach((pageRows, index) => {
    if (index) pdf.addPage('legal', 'landscape')
    drawAppointmentPage(pdf, pageRows, status, plantCode, index + 1, pages.length, signatories)
  })
  pdf.save(`${plantCode}-${status.toLowerCase()}-${pageCountLabel(rows.length)}.pdf`)
}
function pageCountLabel(rowCount) {
  return `${rowCount}-employees`
}
async function exportPlantCode(_event, row) {
  selectedPlants.value = [row]
  selected.value = []
  loading.value = true
  try {
    const [rows, signatoryResponse] = await Promise.all([
      fetchPlantCodeEmployees(row),
      libraryService.getAppointment().catch(() => ({ data: {} })),
    ])
    const supported = ['CONTRACTUAL', 'HONORARIUM']
    const groups = supported
      .map((status) => ({
        status,
        rows: rows.filter((employee) => exportStatus(employee) === status),
      }))
      .filter((group) => group.rows.length)
    if (!groups.length) {
      $q.notify({
        type: 'warning',
        message: 'This plant code has no contractual or honorarium appointments to export.',
      })
      return
    }
    groups.forEach((group) =>
      downloadAppointmentExport(
        group.rows,
        group.status,
        row.plant_code,
        signatoryResponse.data || {},
      ),
    )
    $q.notify({
      type: 'positive',
      message: `${groups.length} appointment export${groups.length === 1 ? '' : 's'} downloaded.`,
    })
  } catch {
    $q.notify({ type: 'negative', message: 'Unable to export this plant code.' })
  } finally {
    loading.value = false
  }
}
watch(
  () => filters.value.charges,
  () => {
    pagination.value.page = 1
    fetchPlantCodes()
  },
)
watch(
  () => filters.value.office,
  () => {
    filters.value.division = null
    filters.value.section = null
    pagination.value.page = 1
    fetchPlantCodes()
  },
)
watch(
  () => filters.value.division,
  async () => {
    filters.value.section = null
    await fetchSections()
    pagination.value.page = 1
    fetchPlantCodes()
  },
)
watch(
  () => filters.value.section,
  () => {
    pagination.value.page = 1
    fetchPlantCodes()
  },
)
watch(
  () => filters.value.status,
  (status) => {
    if (status === 'CASUAL') filters.value.charges = null
    pagination.value.page = 1
    fetchPlantCodes()
  },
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
    if (status === 'CASUAL') {
      newAppointment.value.charge = null
    }

    if (!employeeSalaryGradeOptions.value.includes(employeeDetails.value.salaryGrade)) {
      employeeDetails.value.salaryGrade = null
    }
    employeeDetails.value.step = null
  },
)
watch(
  () => employeeDetails.value.salaryGrade,
  () => {
    if (!employeeStepOptions.value.includes(employeeDetails.value.step)) {
      employeeDetails.value.step = null
    }
  },
)
onMounted(async () => {
  loadDrafts()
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
    // PaginationRequest caps perPage at 100.
    const response = await libraryService.getSalarySchedules({ page: 1, perPage: 100 })
    salarySchedules.value = flattenSalarySchedules(response.data)
  } catch {
    // Salary fields remain at zero until the salary schedule is available.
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
.draft-item-title {
  overflow: hidden;
  color: #234332;
  font-size: 13px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  min-height: 470px;
  border-right: 0;
}
.employee-panel {
  position: relative;
  min-height: 470px;
  border: 1px solid #e0e7ec;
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
  height: calc(100% - 42px);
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
.edit-card {
  width: 65vw !important;
  max-width: 65vw !important;
  max-height: 88vh;
  overflow: hidden;
  border-radius: 14px;
  background: #f7f9fb;
  box-shadow: 0 20px 56px rgba(15, 23, 42, 0.18);
}
.edit-card :deep(.q-bar) {
  min-height: 62px;
  padding: 11px 16px;
  color: #28465a !important;
  background: linear-gradient(135deg, #f4f8fc 0%, #ffffff 78%) !important;
  border-bottom: 1px solid #d9e0e6;
}
.edit-content {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 18px;
}
.editor-form,
.editor-selection {
  background: white;
  border: 1px solid #d9e0e6;
  border-radius: 8px;
  padding: 16px;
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
  width: 65vw;
  max-width: 65vw;
  overflow: hidden;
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
  display: grid;
  grid-template-columns: minmax(250px, 31%) minmax(0, 1fr);
  grid-template-areas:
    'office details'
    'employees employee-details';
  gap: 12px;
  align-items: start;
  background: #f7f9fb;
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
.employee-list-table :deep(td) {
  height: 34px;
  padding: 5px 7px;
  font-size: 12px;
}
.employee-list-table :deep(tbody tr) {
  cursor: pointer;
}
.employee-list-table :deep(td:first-child) {
  width: 64px;
}
.employee-list-table :deep(td:last-child) {
  width: 46px;
  padding: 2px;
  text-align: center;
  white-space: nowrap;
}
.employee-list-table :deep(td:last-child .q-btn) {
  min-width: 36px;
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
  .edit-content {
    grid-template-columns: 1fr;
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
  .edit-card {
    width: 92vw !important;
    max-width: 92vw !important;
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
