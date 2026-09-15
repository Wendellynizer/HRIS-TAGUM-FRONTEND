<template>
  <q-dialog
    v-model="dialogOpen"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="employee-profile-modal-card column no-wrap">
      <!-- Modal Header -->
      <q-card-section
        class="employee-profile-modal-header row items-center justify-between no-wrap q-pa-md"
      >
        <div class="row items-center q-gutter-sm no-wrap">
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              Employee Profile Record
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" color="white" v-close-popup />
      </q-card-section>

      <!-- Modal Body Content -->
      <q-card-section class="col scroll q-pa-md relative-position bg-grey-1">
        <q-inner-loading
          :showing="loading"
          color="primary"
          label="Loading Profile Details..."
          style="z-index: 10"
        />

        <div v-if="profile" class="q-gutter-y-md">
          <!-- Top Section: Photo + Basic Info -->
          <q-card flat bordered class="profile-hero-card bg-white q-mb-xs">
            <q-card-section class="q-pa-md">
              <div class="row q-col-gutter-lg items-center">
                <!-- Left: Photo Placeholder & ID Tag -->
                <div class="col-12 col-sm-auto flex flex-center">
                  <div class="column items-center">
                    <div class="photo-frame shadow-1">
                      <img
                        v-if="hasPhoto"
                        :src="profilePhotoUrl"
                        alt="Employee Photo"
                        class="photo-img"
                      />

                      <div v-else class="full-width full-height flex flex-center bg-grey-2">
                        <q-icon name="person" size="76px" color="primary" />
                      </div>
                    </div>

                    <q-badge
                      color="grey-2"
                      text-color="grey-9"
                      class="q-mt-sm font-mono text-weight-bold q-px-sm q-py-xs shadow-xs"
                      style="font-size: 11px; letter-spacing: 0.5px"
                    >
                      <q-icon name="badge" size="13px" class="q-mr-xs text-primary" />
                      {{ profile.control_no || '-' }}
                    </q-badge>
                  </div>
                </div>

                <!-- Right: Personal & Service Fields -->
                <div class="col-12 col-sm">
                  <div class="column q-gutter-y-xs">
                    <!-- Name: Big and prominent -->
                    <div class="employee-name text-weight-bolder text-uppercase">
                      {{ profile.fullname || '—' }}
                    </div>

                    <!-- Position / Designation -->
                    <div
                      class="row items-center text-caption text-weight-bold text-primary q-mt-xs"
                    >
                      <q-icon name="work" size="15px" class="q-mr-xs" />
                      <span>{{ profile.position || '—' }}</span>
                    </div>

                    <!-- Office / Department -->
                    <div class="row items-center text-caption text-grey-7">
                      <q-icon name="apartment" size="14px" class="q-mr-xs text-grey-5" />
                      <span>{{ profile.office || '—' }}</span>
                    </div>

                    <!-- Badges container aligned flush with name -->
                    <div class="row items-center q-mt-xs">
                      <q-chip
                        dense
                        square
                        size="12px"
                        :color="isInactive ? 'negative' : 'positive'"
                        text-color="white"
                        class="text-weight-bold q-ma-none shadow-xs"
                      >
                        <q-icon
                          :name="isInactive ? 'cancel' : 'check_circle'"
                          size="13px"
                          class="q-mr-xs"
                        />
                        {{ isInactive ? 'Inactive' : 'Active' }}
                      </q-chip>

                      <q-chip
                        dense
                        square
                        size="12px"
                        color="blue-1"
                        text-color="blue-9"
                        class="text-weight-bold"
                      >
                        <q-icon name="work_outline" size="13px" class="q-mr-xs" />
                        {{ appointmentStatus }}
                      </q-chip>
                    </div>
                  </div>
                </div>

                <!-- Top Right: Print Button -->
                <div class="col-12 col-sm-auto self-start">
                  <q-btn
                    unelevated
                    color="primary"
                    icon="print"
                    label="Print"
                    dense
                    class="q-px-sm"
                    @click="printRecord"
                  >
                    <q-tooltip>Print Profile</q-tooltip>
                  </q-btn>
                </div>
              </div>
            </q-card-section>
          </q-card>

          <!-- tabs -->
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-tabs v-model="currentTab" dense align="justify" active-color="primary">
                <q-tab name="employment" label="Employment" />
                <q-tab name="personal-info" label="Personal Information" />
                <q-tab name="education" label="Education" />
                <q-tab name="trainings" label="Trainings" />
                <q-tab name="eligibility" label="Eligibility" />
                <q-tab name="remarks" label="Remarks" />
              </q-tabs>

              <!-- tab panels -->
              <q-tab-panels v-model="currentTab" animated>
                <q-tab-panel name="employment" class="q-pa-sm">
                  <div class="row q-col-gutter-md">
                    <!-- Left Column: Position & Compensation -->
                    <div class="col-12 col-md-6 column">
                      <!-- Position Details Card -->
                      <q-card flat bordered class="bg-white q-mb-md">
                        <q-card-section
                          class="card-header-bar q-py-sm bg-grey-2 row items-center justify-between"
                        >
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="work" color="primary" size="18px" />
                            <span>Position & Office Details</span>
                          </div>
                        </q-card-section>
                        <q-separator />

                        <q-card-section class="q-pa-md q-gutter-y-md">
                          <div>
                            <div class="label">Designation</div>
                            <div class="text-body2 text-weight-bold text-grey-9">
                              {{ profile.position || '—' }}
                            </div>
                          </div>

                          <q-separator />

                          <div>
                            <div class="label">Office</div>
                            <div class="text-body2 text-weight-medium text-grey-9">
                              {{ profile.office || '—' }}
                            </div>
                          </div>

                          <q-separator />

                          <div>
                            <div class="label">Employment Status</div>
                            <div class="q-mt-xs">
                              <q-chip
                                dense
                                square
                                size="12px"
                                color="blue-1"
                                text-color="blue-9"
                                class="q-ma-none text-weight-bold"
                              >
                                {{ appointmentStatus }}
                              </q-chip>
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>

                      <!-- Compensation Card -->
                      <q-card flat bordered class="bg-white col-grow">
                        <q-card-section
                          class="card-header-bar q-py-sm bg-grey-2 row items-center justify-between"
                        >
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="payments" color="primary" size="18px" />
                            <span>Rates</span>
                          </div>
                        </q-card-section>

                        <q-separator />

                        <q-card-section class="q-pa-md">
                          <div class="row q-col-gutter-sm">
                            <div class="col-12 col-sm-4">
                              <div class="label">Daily Rate</div>
                              <div class="text-body2 text-weight-bold text-grey-9">
                                ₱<span class="font-mono">{{
                                  formatCurrency(profile.service_record_summary?.rate_daily)
                                }}</span>
                              </div>
                            </div>

                            <div class="col-12 col-sm-4">
                              <div class="label">Monthly Rate</div>
                              <div class="text-body2 text-weight-bold text-grey-9">
                                ₱<span class="font-mono">{{
                                  formatCurrency(profile.service_record_summary?.rate_monthly)
                                }}</span>
                              </div>
                            </div>

                            <div class="col-12 col-sm-4">
                              <div class="label">Yearly Rate</div>
                              <div class="text-body2 text-weight-bold text-primary">
                                ₱<span class="font-mono">{{
                                  formatCurrency(profile.service_record_summary?.rate_yearly)
                                }}</span>
                              </div>
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>
                    </div>

                    <!-- Right Column: Service Record & Government Record -->
                    <div class="col-12 col-md-6 column">
                      <!-- Service Record Card -->
                      <q-card flat bordered class="bg-white q-mb-md">
                        <q-card-section
                          class="card-header-bar q-py-sm bg-grey-2 row items-center justify-between"
                        >
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="history_edu" color="primary" size="18px" />
                            <span>Service Record</span>
                          </div>

                          <q-badge
                            :color="isInactive ? 'negative' : 'positive'"
                            text-color="white"
                            :label="isInactive ? 'INACTIVE' : 'ACTIVE'"
                            class="text-weight-bold q-px-sm q-py-xs"
                          />
                        </q-card-section>

                        <q-separator />

                        <q-card-section class="q-pa-md q-gutter-y-md">
                          <div class="row q-col-gutter-x-sm">
                            <div :class="separationDate ? 'col-12 col-sm-6' : 'col-12'">
                              <div class="label">Date of Assumption</div>
                              <div class="text-body2 text-weight-medium">
                                {{ formatDate(profile.service_record_summary?.assumption_date) }}
                              </div>
                            </div>

                            <div v-if="separationDate" class="col-12 col-sm-6">
                              <div class="label">Separation Date</div>
                              <div class="text-body2 text-weight-medium text-negative">
                                {{ formatDate(separationDate) }}
                              </div>
                            </div>
                          </div>

                          <q-separator />

                          <div>
                            <div class="label">Length of Service</div>
                            <div
                              class="text-body2 text-weight-bold text-grey-9 bg-grey-1 q-pa-sm rounded-borders"
                            >
                              {{ profile.service_record_summary?.length_of_service || '—' }}
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>

                      <!-- Government Record Card -->
                      <q-card flat bordered class="bg-white col-grow">
                        <q-card-section
                          class="card-header-bar q-py-sm bg-grey-2 row items-center justify-between"
                        >
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="account_balance" color="primary" size="18px" />
                            <span>Government Record</span>
                          </div>
                        </q-card-section>
                        <q-separator />

                        <q-card-section class="q-pa-md q-gutter-y-md">
                          <div>
                            <div class="label">Date of Assumption</div>
                            <div class="text-body2 text-weight-medium">
                              {{ formatDate(profile.government_record_summary?.assumption_date) }}
                            </div>
                          </div>

                          <q-separator />

                          <div>
                            <div class="label">Length of Service</div>
                            <div
                              class="text-body2 text-weight-bold text-grey-9 bg-grey-1 q-pa-sm rounded-borders"
                            >
                              {{ profile.government_record_summary?.length_of_service || '—' }}
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>
                    </div>
                  </div>
                </q-tab-panel>

                <q-tab-panel name="personal-info" class="q-pa-sm">
                  <div class="row q-col-gutter-md">
                    <!-- Left Column: Identity & Demographics -->
                    <div class="col-12 col-md-6">
                      <q-card flat bordered class="bg-white full-height">
                        <q-card-section class="q-py-sm bg-grey-2 row items-center justify-between">
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="badge" color="primary" size="18px" />
                            <span>Personal Information</span>
                          </div>
                        </q-card-section>
                        <q-separator />

                        <q-card-section class="q-pa-md q-gutter-y-md">
                          <!-- Name group -->
                          <div class="row q-col-gutter-sm">
                            <div class="col-12">
                              <div class="label">Full Name</div>
                              <div class="text-body2 text-weight-medium">
                                {{ profile?.fullname || '—' }}
                              </div>
                            </div>
                          </div>

                          <q-separator />

                          <!-- Vital & Demographics group -->
                          <div class="row q-col-gutter-sm items-center">
                            <div class="col-6 col-sm-4">
                              <div class="label">Sex</div>
                              <div class="q-mt-xs">
                                <q-chip
                                  v-if="employeeSex"
                                  dense
                                  square
                                  size="12px"
                                  :color="
                                    employeeSex.toUpperCase().startsWith('M') ? 'blue-1' : 'pink-1'
                                  "
                                  :text-color="
                                    employeeSex.toUpperCase().startsWith('M') ? 'blue-9' : 'pink-9'
                                  "
                                  class="q-ma-none text-weight-bold"
                                >
                                  {{ employeeSex }}
                                </q-chip>
                                <span v-else class="text-body2 text-weight-medium">—</span>
                              </div>
                            </div>

                            <div class="col-6 col-sm-4">
                              <div class="label">Civil Status</div>
                              <div class="q-mt-xs">
                                <q-chip
                                  v-if="profile?.civil_status"
                                  dense
                                  square
                                  size="12px"
                                  color="grey-2"
                                  text-color="grey-9"
                                  class="q-ma-none text-weight-medium"
                                >
                                  {{ profile.civil_status }}
                                </q-chip>
                                <span v-else class="text-body2 text-weight-medium">—</span>
                              </div>
                            </div>

                            <div class="col-6 col-sm-4">
                              <div class="label">Blood Type</div>
                              <div class="q-mt-xs">
                                <q-chip
                                  v-if="profile?.blood_type"
                                  dense
                                  square
                                  size="12px"
                                  color="red-1"
                                  text-color="red-9"
                                  class="q-ma-none text-weight-bold"
                                >
                                  {{ profile.blood_type }}
                                </q-chip>
                                <span v-else class="text-body2 text-weight-medium">—</span>
                              </div>
                            </div>
                          </div>

                          <q-separator />

                          <!-- Birth info -->
                          <div class="row q-col-gutter-sm">
                            <div class="col-12 col-sm-6">
                              <div class="label">Birthdate</div>
                              <div class="text-body2 text-weight-medium">
                                {{ formatDate(profile?.birth_date) }}
                              </div>
                            </div>
                            <div class="col-12 col-sm-6">
                              <div class="label">Birth Place</div>
                              <div class="text-body2 text-weight-medium">
                                {{ profile?.birth_place || '—' }}
                              </div>
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>
                    </div>

                    <!-- Right Column: Location & Family -->
                    <div class="col-12 col-md-6 column">
                      <!-- Address Card -->
                      <q-card flat bordered class="bg-white q-mb-md">
                        <q-card-section class="q-py-sm bg-grey-2 row items-center justify-between">
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="place" color="primary" size="18px" />
                            <span>Home Address</span>
                          </div>
                        </q-card-section>

                        <q-separator />

                        <q-card-section class="q-pa-md">
                          <div class="label">Residential Address</div>
                          <div
                            class="text-body2 text-weight-medium text-grey-9 q-mt-xs"
                            style="white-space: pre-line"
                          >
                            {{ profile?.address || '—' }}
                          </div>
                        </q-card-section>
                      </q-card>

                      <!-- Family Card -->
                      <q-card flat bordered class="bg-white col-grow">
                        <q-card-section class="q-py-sm bg-grey-2 row items-center justify-between">
                          <div
                            class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                          >
                            <q-icon name="family_restroom" color="primary" size="18px" />
                            <span>Family Background</span>
                          </div>
                        </q-card-section>

                        <q-separator />

                        <q-card-section class="q-pa-md q-gutter-y-sm">
                          <div class="row q-col-gutter-sm">
                            <div class="col-12 col-sm-6">
                              <div class="label">Father's Name</div>
                              <div class="text-body2 text-weight-medium">
                                {{ profile?.father_fullname || '—' }}
                              </div>
                            </div>
                            <div class="col-12 col-sm-6">
                              <div class="label">Mother's Name</div>
                              <div class="text-body2 text-weight-medium">
                                {{ profile?.mother_fullname || '—' }}
                              </div>
                            </div>
                          </div>
                        </q-card-section>
                      </q-card>
                    </div>
                  </div>
                </q-tab-panel>

                <!-- Education Tab -->
                <q-tab-panel name="education" class="q-pa-sm">
                  <q-card flat bordered class="bg-white">
                    <q-table
                      flat
                      dense
                      :rows="profile.educations || []"
                      :columns="educationColumns"
                      row-key="id"
                      hide-pagination
                      :pagination="{ rowsPerPage: 0 }"
                      class="custom-profile-table"
                    >
                      <template #body-cell-Education="cellProps">
                        <q-td :props="cellProps" class="text-weight-bold text-grey-9">
                          {{ cellProps.value || '—' }}
                        </q-td>
                      </template>
                      <template #body-cell-School="cellProps">
                        <q-td :props="cellProps" class="text-grey-8">
                          {{ cellProps.value || '—' }}
                        </q-td>
                      </template>
                      <template #body-cell-Degree="cellProps">
                        <q-td :props="cellProps" class="text-weight-medium text-grey-9">
                          {{ cellProps.value || '—' }}
                        </q-td>
                      </template>
                      <template #body-cell-Graduated="cellProps">
                        <q-td :props="cellProps" class="text-center">
                          <q-chip
                            v-if="cellProps.value"
                            dense
                            square
                            size="11px"
                            color="primary"
                            text-color="white"
                            class="text-weight-bold q-ma-none"
                          >
                            {{ cellProps.value }}
                          </q-chip>
                          <span v-else class="text-grey-5">—</span>
                        </q-td>
                      </template>
                      <template #no-data>
                        <div class="full-width column flex-center q-py-xl text-center">
                          <div class="empty-icon-wrap q-mb-sm">
                            <q-icon name="school" size="26px" color="grey-6" />
                          </div>
                          <div class="text-subtitle2 text-weight-bold text-grey-8">
                            No Education Records
                          </div>
                          <div class="text-caption text-grey-6 q-mt-xs">
                            No educational attainment history recorded.
                          </div>
                        </div>
                      </template>
                    </q-table>
                  </q-card>
                </q-tab-panel>

                <!-- Trainings Tab -->
                <q-tab-panel name="trainings" class="q-pa-sm">
                  <q-card flat bordered class="bg-white">
                    <q-table
                      flat
                      dense
                      :rows="profile.trainings || []"
                      :columns="trainingColumns"
                      row-key="id"
                      hide-pagination
                      :pagination="{ rowsPerPage: 0 }"
                      class="custom-profile-table"
                    >
                      <template #body-cell-Training="cellProps">
                        <q-td :props="cellProps" class="text-weight-medium text-grey-9">
                          {{ cellProps.value || '—' }}
                        </q-td>
                      </template>
                      <template #body-cell-Dates="cellProps">
                        <q-td :props="cellProps">
                          <div class="row items-center q-gutter-x-xs text-caption text-grey-8">
                            <q-icon name="event" size="14px" color="grey-6" />
                            <span>{{ cellProps.row.dates || '—' }}</span>
                          </div>
                        </q-td>
                      </template>
                      <template #no-data>
                        <div class="full-width column flex-center q-py-xl text-center">
                          <div class="empty-icon-wrap q-mb-sm">
                            <q-icon name="workspace_premium" size="26px" color="grey-6" />
                          </div>
                          <div class="text-subtitle2 text-weight-bold text-grey-8">
                            No Trainings Recorded
                          </div>
                          <div class="text-caption text-grey-6 q-mt-xs">
                            No seminars or training history found.
                          </div>
                        </div>
                      </template>
                    </q-table>
                  </q-card>
                </q-tab-panel>

                <!-- Eligibility Tab -->
                <q-tab-panel name="eligibility" class="q-pa-sm">
                  <q-card flat bordered class="bg-white">
                    <q-table
                      flat
                      dense
                      :rows="profile.civil_services || profile.civilServices || []"
                      :columns="eligibilityColumns"
                      :row-key="(row, idx) => row.id || row.PMID || row.CivilServe || idx"
                      hide-pagination
                      :pagination="{ rowsPerPage: 0 }"
                      class="custom-profile-table"
                    >
                      <template #body-cell-CivilServe="cellProps">
                        <q-td :props="cellProps">
                          <div class="row items-center q-gutter-x-sm">
                            <q-icon name="verified" color="primary" size="18px" />
                            <span class="text-body2 text-weight-medium text-grey-9">
                              {{ cellProps.value || '—' }}
                            </span>
                          </div>
                        </q-td>
                      </template>
                      <template #no-data>
                        <div class="full-width column flex-center q-py-xl text-center">
                          <div class="empty-icon-wrap q-mb-sm">
                            <q-icon name="verified_user" size="26px" color="grey-6" />
                          </div>
                          <div class="text-subtitle2 text-weight-bold text-grey-8">
                            No Eligibility Records
                          </div>
                          <div class="text-caption text-grey-6 q-mt-xs">
                            No civil service or professional license records found.
                          </div>
                        </div>
                      </template>
                    </q-table>
                  </q-card>
                </q-tab-panel>

                <!-- Remarks Tab -->
                <q-tab-panel name="remarks" class="q-pa-sm">
                  <q-card flat bordered class="bg-white">
                    <q-card-section class="q-py-sm bg-grey-2 row justify-between items-center">
                      <div
                        class="row items-center q-gutter-xs text-weight-bold text-subtitle2 text-grey-8"
                      >
                        <q-icon name="speaker_notes" color="primary" size="18px" />
                        <span>Remarks</span>
                      </div>
                      <q-btn
                        unelevated
                        dense
                        size="sm"
                        icon="add"
                        color="primary"
                        label="Add Remark"
                        class="q-px-sm"
                        @click="showAddRemark = true"
                      />
                    </q-card-section>
                    <q-separator />
                    <q-table
                      flat
                      dense
                      :rows="profile.remarks || []"
                      :columns="remarksColumns"
                      row-key="id"
                      hide-pagination
                      :pagination="{ rowsPerPage: 0 }"
                      class="custom-profile-table"
                    >
                      <template #body-cell-remark="cellProps">
                        <q-td :props="cellProps" class="text-body2 text-grey-9">
                          {{ cellProps.value }}
                        </q-td>
                      </template>
                      <template #body-cell-date="cellProps">
                        <q-td :props="cellProps" class="text-right text-caption text-grey-7">
                          {{ cellProps.value }}
                        </q-td>
                      </template>
                      <template #no-data>
                        <div class="full-width column flex-center q-py-xl text-center">
                          <div class="empty-icon-wrap q-mb-sm">
                            <q-icon name="chat_bubble_outline" size="26px" color="grey-6" />
                          </div>
                          <div class="text-subtitle2 text-weight-bold text-grey-8">
                            No Remarks Added
                          </div>
                          <div class="text-caption text-grey-6 q-mt-xs">
                            Click "Add Remark" to attach notes to this profile.
                          </div>
                        </div>
                      </template>
                    </q-table>
                  </q-card>
                </q-tab-panel>
              </q-tab-panels>
            </div>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Add Remark Dialog -->
    <q-dialog v-model="showAddRemark">
      <q-card style="min-width: 380px">
        <q-card-section class="text-subtitle1 text-weight-bold">Add Remark</q-card-section>
        <q-card-section>
          <q-input v-model="newRemarkText" label="Remark" outlined dense type="textarea" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn
            unelevated
            color="primary"
            label="Save"
            :loading="savingRemark"
            @click="handleSaveRemark"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import employeeProfileService from '@/services/employeeProfileService'

const hasPhoto = computed(() => {
  return Boolean(profile.value?.profile_picture || profile.value?.Photo)
})

const profilePhotoUrl = computed(() => {
  return profile.value?.profile_picture || profile.value?.Photo || null
})

const currentTab = ref('employment')

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  profileId: {
    type: [Number, String],
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const $q = useQuasar()
const dialogOpen = ref(props.modelValue)
const loading = ref(false)
const profile = ref(null)

const showAddRemark = ref(false)
const newRemarkText = ref('')
const savingRemark = ref(false)

const employeeSex = computed(() => {
  return profile.value?.sex || ''
})

const isInactive = computed(() => {
  return Boolean(profile.value?.service_record_summary?.separation_date)
})

const separationDate = computed(() => {
  return profile.value?.service_record_summary?.separation_date || null
})

const appointmentStatus = computed(() => {
  return profile.value?.appointment_status || '—'
})

const trainingColumns = [
  {
    name: 'Training',
    label: 'TRAININGS AND SEMINARS',
    align: 'left',
    field: 'training',
  },
  {
    name: 'Dates',
    label: 'DATE ATTENDED',
    align: 'left',
    field: 'dates',
  },
]

const remarksColumns = [
  {
    name: 'remark',
    label: 'REMARKS',
    align: 'left',
    field: 'remark',
  },
  {
    name: 'date',
    label: 'DATE',
    align: 'right',
    field: 'created_at',
    format: (val) => formatDate(val),
  },
]

const educationColumns = [
  {
    name: 'Education',
    label: 'EDUCATION',
    align: 'left',
    field: 'education',
  },
  {
    name: 'School',
    label: 'SCHOOL',
    align: 'left',
    field: 'school',
  },
  {
    name: 'Degree',
    label: 'DEGREE',
    align: 'left',
    field: 'degree',
  },
  {
    name: 'Graduated',
    label: 'STATUS',
    align: 'center',
    field: 'graduated',
  },
]

const eligibilityColumns = [
  {
    name: 'CivilServe',
    label: 'ELIGIBILITY / CIVIL SERVICE / LICENSE',
    align: 'left',
    field: 'civil_serve',
  },
]

function formatCurrency(val) {
  if (val === null || val === undefined || val === '') return '0.00'
  const num = Number(val)
  if (isNaN(num)) return String(val)
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(val) {
  if (!val) return '—'
  const date = new Date(
    typeof val === 'string' && val.includes('-') && !val.includes('T')
      ? val.replace(/-/g, '/')
      : val,
  )
  if (isNaN(date.getTime())) return val
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

async function fetchProfile(id) {
  if (!id) return
  loading.value = true
  try {
    const res = await employeeProfileService.get(id)
    profile.value = res.data?.data || res.data
  } catch (error) {
    console.error('Failed to load profile:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to fetch employee profile',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

async function handleSaveRemark() {
  if (!newRemarkText.value.trim()) return
  savingRemark.value = true
  try {
    await employeeProfileService.addRemark(props.profileId, { remark: newRemarkText.value })
    $q.notify({ type: 'positive', message: 'Remark added', position: 'top' })
    newRemarkText.value = ''
    showAddRemark.value = false
    fetchProfile(props.profileId)
  } catch (err) {
    console.error('Failed to save remark:', err)
  } finally {
    savingRemark.value = false
  }
}

function printRecord() {
  window.print()
}

watch(
  () => props.modelValue,
  (val) => {
    dialogOpen.value = val
    if (val && props.profileId) {
      fetchProfile(props.profileId)
    }
  },
)

watch(dialogOpen, (val) => {
  emit('update:modelValue', val)
})

watch(
  () => props.profileId,
  (newId) => {
    if (dialogOpen.value && newId) {
      fetchProfile(newId)
    }
  },
)
</script>

<style lang="scss" scoped>
.employee-profile-modal-card {
  width: 1050px;
  max-width: 95vw;
  height: 88vh;
  max-height: 900px;
  overflow: hidden;
  background: #f5f7fa;
}

.employee-profile-modal-header {
  background: linear-gradient(135deg, #176b2c, #0e5420);
  flex-shrink: 0;
}

.employee-profile-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.profile-hero-card {
  border-radius: 4px;
}

.photo-frame {
  width: 140px;
  height: 140px;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
}

.photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.employee-name {
  font-size: 1.85rem;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.field-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #374151;
}

.dense-profile-table :deep(th) {
  font-size: 11px;
  font-weight: 700;
}

.custom-profile-table {
  :deep(thead tr) {
    height: 38px;
  }

  :deep(th) {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: #475569;
    background-color: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  :deep(tbody tr) {
    transition: background-color 0.15s ease;

    &:hover {
      background-color: #f8fafc;
    }
  }

  :deep(td) {
    font-size: 13px;
    border-bottom: 1px solid #f1f5f9;
  }
}

.empty-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-header-bar {
  min-height: 44px;
}

.border-top {
  border-top: 1px solid #e5e7eb;
}

.label {
  color: $grey-7;
  font-size: 12px;
  font-weight: 400;
  text-transform: capitalize;
  margin-bottom: 2px;
}

.font-mono {
  font-family: 'JetBrains Mono', monospace;
  font-variant-numeric: tabular-nums;
}
</style>
