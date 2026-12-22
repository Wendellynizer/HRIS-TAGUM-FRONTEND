<template>
  <q-dialog
    v-model="dialogOpen"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="dossier-modal column no-wrap relative-position">
      <!-- Top System Bar -->
      <div class="system-bar row items-center justify-between no-wrap bg-primary text-white">
        <div class="row items-center q-gutter-x-sm">
          <span class="system-bar-title text-white">Employee Profile Record</span>
          <span v-if="profile?.control_no && !loading" class="id-pill font-mono">
            ID #{{ profile.control_no }}
          </span>
          <q-skeleton
            v-else-if="loading"
            type="rect"
            width="82px"
            height="20px"
            animation="wave"
            style="background: rgba(255, 255, 255, 0.2); border-radius: 4px"
          />
        </div>
        <q-btn icon="close" flat round dense v-close-popup color="white" />
      </div>

      <!-- Skeleton Loading State -->
      <div v-if="loading" class="column no-wrap col">
        <!-- Skeleton Hero Row -->
        <div class="hero-row row items-start justify-between no-wrap">
          <div class="row items-center no-wrap q-gutter-x-md">
            <q-skeleton
              type="rect"
              width="68px"
              height="68px"
              style="border-radius: 8px"
              animation="wave"
            />
            <div class="column q-gutter-y-xs">
              <div class="row items-center q-gutter-x-sm">
                <q-skeleton type="text" width="220px" height="32px" animation="wave" />
                <q-skeleton
                  type="rect"
                  width="64px"
                  height="24px"
                  style="border-radius: 9999px"
                  animation="wave"
                />
                <q-skeleton
                  type="rect"
                  width="88px"
                  height="24px"
                  style="border-radius: 9999px"
                  animation="wave"
                />
              </div>
              <div class="row items-center q-gutter-x-sm q-mt-xs">
                <q-skeleton type="text" width="160px" height="18px" animation="wave" />
                <span class="text-grey-4">•</span>
                <q-skeleton type="text" width="180px" height="18px" animation="wave" />
              </div>
            </div>
          </div>

          <q-skeleton
            type="rect"
            width="112px"
            height="34px"
            style="border-radius: 6px"
            animation="wave"
          />
        </div>

        <!-- Skeleton Navigation Tabs -->
        <div class="dossier-tabs row items-center q-gutter-x-lg bg-white">
          <q-skeleton type="text" width="84px" height="22px" animation="wave" />
          <q-skeleton type="text" width="128px" height="22px" animation="wave" />
          <q-skeleton type="text" width="76px" height="22px" animation="wave" />
          <q-skeleton type="text" width="72px" height="22px" animation="wave" />
          <q-skeleton type="text" width="74px" height="22px" animation="wave" />
          <q-skeleton type="text" width="68px" height="22px" animation="wave" />
        </div>

        <!-- Skeleton Body Panels -->
        <div class="col scroll q-pa-lg dossier-panels">
          <div class="eyebrow-label q-mb-xs">
            <q-skeleton type="text" width="46px" height="14px" animation="wave" />
          </div>

          <!-- Skeleton Compensation Strip -->
          <div class="row surface-panel compensation-strip q-mb-md">
            <div class="col-12 col-sm-4 rate-cell q-pa-md">
              <q-skeleton type="text" width="68px" height="14px" class="q-mb-xs" animation="wave" />
              <q-skeleton type="text" width="110px" height="28px" animation="wave" />
            </div>
            <div class="col-12 col-sm-4 rate-cell q-pa-md">
              <q-skeleton type="text" width="84px" height="14px" class="q-mb-xs" animation="wave" />
              <q-skeleton type="text" width="120px" height="28px" animation="wave" />
            </div>
            <div class="col-12 col-sm-4 rate-cell q-pa-md">
              <q-skeleton type="text" width="76px" height="14px" class="q-mb-xs" animation="wave" />
              <q-skeleton type="text" width="130px" height="28px" animation="wave" />
            </div>
          </div>

          <!-- Skeleton Tenure Cards -->
          <div class="row q-col-gutter-md q-mt-md">
            <div class="col-12 col-md-6">
              <div class="surface-panel q-pa-md column q-gutter-y-md">
                <div class="row items-center q-gutter-x-xs">
                  <q-skeleton type="QAvatar" size="18px" animation="wave" />
                  <q-skeleton type="text" width="110px" height="18px" animation="wave" />
                </div>
                <q-separator />
                <div>
                  <q-skeleton
                    type="text"
                    width="130px"
                    height="14px"
                    class="q-mb-xs"
                    animation="wave"
                  />
                  <q-skeleton type="text" width="150px" height="20px" animation="wave" />
                </div>
                <q-separator />
                <div>
                  <q-skeleton
                    type="text"
                    width="115px"
                    height="14px"
                    class="q-mb-xs"
                    animation="wave"
                  />
                  <q-skeleton type="text" width="140px" height="20px" animation="wave" />
                </div>
              </div>
            </div>

            <div class="col-12 col-md-6">
              <div class="surface-panel q-pa-md column q-gutter-y-md">
                <div class="row items-center q-gutter-x-xs">
                  <q-skeleton type="QAvatar" size="18px" animation="wave" />
                  <q-skeleton type="text" width="130px" height="18px" animation="wave" />
                </div>
                <q-separator />
                <div>
                  <q-skeleton
                    type="text"
                    width="130px"
                    height="14px"
                    class="q-mb-xs"
                    animation="wave"
                  />
                  <q-skeleton type="text" width="150px" height="20px" animation="wave" />
                </div>
                <q-separator />
                <div>
                  <q-skeleton
                    type="text"
                    width="115px"
                    height="14px"
                    class="q-mb-xs"
                    animation="wave"
                  />
                  <q-skeleton type="text" width="140px" height="20px" animation="wave" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template v-else-if="profile">
        <!-- Hero Identity Row -->
        <div class="hero-row row items-start justify-between no-wrap">
          <div class="row items-center no-wrap q-gutter-x-md">
            <q-avatar size="68px" rounded class="dossier-avatar">
              <img v-if="hasPhoto" :src="profilePhotoUrl" alt="Employee Photo" class="photo-img" />
              <q-icon v-else name="person" size="38px" />
            </q-avatar>

            <div class="column">
              <!-- Row 1: Name + Status & Employment Badges -->
              <div class="row items-center q-gutter-x-sm">
                <div class="text-h5 text-weight-bold text-ink text-uppercase">
                  {{ profile.fullname || '—' }}
                </div>
                <span
                  :class="isInactive ? 'status-pill-inactive' : 'status-pill-active'"
                  class="status-pill text-weight-medium"
                >
                  <span class="status-dot"></span>
                  {{ isInactive ? 'Inactive' : 'Active' }}
                </span>
                <span class="employment-pill text-weight-medium text-capitalize">
                  {{ appointmentStatus }}
                </span>
              </div>

              <!-- Row 2: Position + Office -->
              <div class="row items-center q-gutter-x-sm text-body2 text-grey-8 q-mt-xs">
                <div class="row items-center q-gutter-x-xs">
                  <q-icon name="work" size="15px" class="text-grey-6" />
                  <span class="text-caption">{{ profile.position || '—' }}</span>
                </div>
                <span class="text-grey-5">•</span>
                <div class="row items-center q-gutter-x-xs">
                  <q-icon name="apartment" size="15px" class="text-grey-6" />
                  <span class="text-caption text-capitalize-all">{{ profile.office || '—' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Secondary Outlined Print Button -->
          <q-btn
            outline
            no-caps
            icon="print"
            label="Print Record"
            class="btn-subtle"
            @click="printRecord"
          />
        </div>

        <!-- Navigation Tabs -->
        <q-tabs
          v-model="currentTab"
          dense
          no-caps
          align="left"
          active-color="primary"
          indicator-color="primary"
          class="bg-white text-grey-7 dossier-tabs"
        >
          <q-tab name="employment" class="text-weight-regular">
            <span>Employment</span>
          </q-tab>
          <q-tab name="personal-info" class="text-weight-regular">
            <span>Personal Information</span>
          </q-tab>
          <q-tab name="education">
            <div class="row items-center no-wrap q-gutter-x-xs">
              <span>Education</span>
              <q-badge v-if="profile?.educations?.length" rounded class="tab-count-badge font-mono">
                {{ profile.educations.length }}
              </q-badge>
            </div>
          </q-tab>
          <q-tab name="trainings">
            <div class="row items-center no-wrap q-gutter-x-xs">
              <span>Trainings</span>
              <q-badge v-if="profile?.trainings?.length" rounded class="tab-count-badge font-mono">
                {{ profile.trainings.length }}
              </q-badge>
            </div>
          </q-tab>
          <q-tab name="eligibility">
            <div class="row items-center no-wrap q-gutter-x-xs">
              <span>Eligibility</span>
              <q-badge
                v-if="(profile?.civil_services || profile?.civilServices)?.length"
                rounded
                class="tab-count-badge font-mono"
              >
                {{ (profile.civil_services || profile.civilServices).length }}
              </q-badge>
            </div>
          </q-tab>
          <q-tab name="remarks">
            <div class="row items-center no-wrap q-gutter-x-xs">
              <span>Remarks</span>
              <q-badge v-if="profile?.remarks?.length" rounded class="tab-count-badge font-mono">
                {{ profile.remarks.length }}
              </q-badge>
            </div>
          </q-tab>
        </q-tabs>

        <!-- Scrollable Tab Panels Body -->
        <div class="col scroll">
          <q-tab-panels v-model="currentTab" animated class="dossier-panels q-pa-lg">
            <!-- Tab 1: Employment -->
            <q-tab-panel name="employment" class="q-pa-none">
              <div>
                <!-- Top Section: Compensation Rates -->
                <div class="eyebrow-label q-mb-xs">Salary</div>
                <div class="row surface-panel compensation-strip">
                  <div class="col-12 col-sm-4 rate-cell q-pa-md">
                    <div class="data-label">Daily Rate</div>
                    <div class="rate-val font-mono">
                      ₱{{ formatCurrency(profile.service_record_summary?.rate_daily) }}
                    </div>
                  </div>
                  <div class="col-12 col-sm-4 rate-cell q-pa-md">
                    <div class="data-label">Monthly Rate</div>
                    <div class="rate-val font-mono">
                      ₱{{ formatCurrency(profile.service_record_summary?.rate_monthly) }}
                    </div>
                  </div>
                  <div class="col-12 col-sm-4 rate-cell q-pa-md">
                    <div class="data-label">Yearly Rate</div>
                    <div class="rate-val font-mono text-primary text-weight-bold">
                      ₱{{ formatCurrency(profile.service_record_summary?.rate_yearly) }}
                    </div>
                  </div>
                </div>

                <!-- Bottom Section: Tenure Comparison -->
                <div class="row q-col-gutter-md q-mt-md">
                  <!-- Service Record -->
                  <div class="col-12 col-md-6">
                    <q-card flat bordered class="surface-panel full-height">
                      <div class="panel-header row items-center q-gutter-x-xs q-px-md q-py-sm">
                        <q-icon name="description" color="primary" size="18px" />
                        <span class="panel-header-title">Service Record</span>
                      </div>

                      <div class="q-pa-md column q-gutter-y-md">
                        <div class="row q-col-gutter-sm">
                          <div :class="separationDate ? 'col-12 col-sm-6' : 'col-12'">
                            <div class="data-label">Date of Assumption</div>
                            <div class="data-value text-weight-semibold">
                              {{ formatDate(profile.service_record_summary?.assumption_date) }}
                            </div>
                          </div>

                          <div v-if="separationDate" class="col-12 col-sm-6">
                            <div class="data-label">Separation Date</div>
                            <div class="data-value text-weight-semibold text-negative">
                              {{ formatDate(separationDate) }}
                            </div>
                          </div>
                        </div>

                        <q-separator />

                        <div>
                          <div class="data-label">Length of Service</div>
                          <div class="data-value text-weight-semibold">
                            {{ profile.service_record_summary?.length_of_service || '—' }}
                          </div>
                        </div>
                      </div>
                    </q-card>
                  </div>

                  <!-- Government Record -->
                  <div class="col-12 col-md-6">
                    <q-card flat bordered class="surface-panel full-height">
                      <div class="panel-header row items-center q-gutter-x-xs q-px-md q-py-sm">
                        <q-icon name="account_balance" color="primary" size="18px" />
                        <span class="panel-header-title">Government Record</span>
                      </div>

                      <div class="q-pa-md column q-gutter-y-md">
                        <div class="row q-col-gutter-sm">
                          <div class="col-12">
                            <div class="data-label">Date of Assumption</div>
                            <div class="data-value text-weight-semibold">
                              {{ formatDate(profile.government_record_summary?.assumption_date) }}
                            </div>
                          </div>
                        </div>

                        <q-separator />

                        <div>
                          <div class="data-label">Length of Service</div>
                          <div class="data-value text-weight-semibold">
                            {{ profile.government_record_summary?.length_of_service || '—' }}
                          </div>
                        </div>
                      </div>
                    </q-card>
                  </div>
                </div>
              </div>
            </q-tab-panel>

            <!-- Tab 2: Personal Information -->
            <q-tab-panel name="personal-info" class="q-pa-none personal-info-tab">
              <div class="personal-info-stack">
                <!-- Personal Information Panel -->
                <q-card flat bordered class="surface-panel">
                  <div class="panel-header row items-center q-gutter-x-xs q-px-md">
                    <q-icon name="badge" color="primary" size="18px" />
                    <span class="panel-header-title">Personal Information</span>
                  </div>
                  <div>
                    <!-- Row 1: Full Name and Phone Number -->
                    <div class="hairline-grid hairline-grid-no-top row items-stretch">
                      <div class="col-12 col-sm-7 hairline-grid-cell">
                        <div class="data-label">Full Name</div>
                        <div class="data-value text-weight-semibold text-ink">
                          {{ profile?.fullname || '—' }}
                        </div>
                      </div>
                      <div class="col-12 col-sm-5 hairline-grid-cell">
                        <div class="data-label">Phone Number</div>
                        <div class="data-value text-weight-semibold text-ink font-mono">
                          {{ phoneNumber || '—' }}
                        </div>
                      </div>
                    </div>

                    <!-- Row 2: Sex, Civil Status, Blood Type -->
                    <div class="hairline-grid row items-stretch">
                      <div class="col-12 col-sm-4 hairline-grid-cell">
                        <div class="data-label">Sex</div>
                        <div class="data-value text-weight-semibold text-ink">
                          {{ employeeSex || '—' }}
                        </div>
                      </div>
                      <div class="col-12 col-sm-4 hairline-grid-cell">
                        <div class="data-label">Civil Status</div>
                        <div class="data-value text-weight-semibold text-ink">
                          {{ profile?.civil_status || '—' }}
                        </div>
                      </div>
                      <div class="col-12 col-sm-4 hairline-grid-cell">
                        <div class="data-label">Blood Type</div>
                        <div class="data-value text-weight-semibold text-ink">
                          {{ profile?.blood_type || '—' }}
                        </div>
                      </div>
                    </div>

                    <!-- Row 3: Birthdate and Birth Place -->
                    <div class="hairline-grid row items-stretch">
                      <div class="col-12 col-sm-6 hairline-grid-cell">
                        <div class="data-label">Birthdate</div>
                        <div class="data-value text-weight-semibold text-ink font-mono">
                          {{ formatDate(profile?.birth_date) }}
                        </div>
                      </div>
                      <div class="col-12 col-sm-6 hairline-grid-cell">
                        <div class="data-label">Birth Place</div>
                        <div class="data-value text-weight-semibold text-ink">
                          {{ profile?.birth_place || '—' }}
                        </div>
                      </div>
                    </div>
                  </div>
                </q-card>

                <!-- Residential Address Panel -->
                <q-card flat bordered class="surface-panel">
                  <div class="panel-header row items-center q-gutter-x-xs q-px-md">
                    <q-icon name="place" color="primary" size="18px" />
                    <span class="panel-header-title">Residential Address</span>
                  </div>
                  <div class="personal-info-address-body">
                    <div class="data-label">Current Address</div>
                    <div class="address-text text-weight-semibold">
                      {{ profile?.address || '—' }}
                    </div>
                  </div>
                </q-card>

                <!-- Family Background Panel -->
                <q-card flat bordered class="surface-panel">
                  <div class="panel-header row items-center q-gutter-x-xs q-px-md">
                    <q-icon name="family_restroom" color="primary" size="18px" />
                    <span class="panel-header-title">Family Background</span>
                  </div>

                  <div class="hairline-grid hairline-grid-no-top row items-stretch">
                    <div class="col-12 col-sm-6 hairline-grid-cell">
                      <div class="data-label">Father's Name</div>
                      <div class="data-value text-weight-semibold text-ink">
                        {{ profile?.father_fullname || '—' }}
                      </div>
                    </div>

                    <div class="col-12 col-sm-6 hairline-grid-cell">
                      <div class="data-label">Mother's Name</div>
                      <div class="data-value text-weight-semibold text-ink">
                        {{ profile?.mother_fullname || '—' }}
                      </div>
                    </div>
                  </div>
                </q-card>
              </div>
            </q-tab-panel>

            <!-- Tab 3: Education -->
            <q-tab-panel name="education" class="q-pa-none">
              <div
                v-if="!profile.educations || profile.educations.length === 0"
                class="empty-state-dashed"
              >
                <div class="empty-icon-wrap q-mb-sm">
                  <q-icon name="school" size="28px" color="grey-6" />
                </div>
                <div class="text-subtitle1 text-weight-bold text-grey-9">No Education Records</div>
                <div class="text-caption text-grey-6 q-mt-xs">
                  No educational attainment history recorded.
                </div>
              </div>

              <q-markup-table v-else flat bordered class="surface-panel custom-markup-table">
                <thead>
                  <tr>
                    <th class="text-left">EDUCATION</th>
                    <th class="text-left col-school">SCHOOL</th>
                    <th class="text-left col-degree">DEGREE</th>
                    <th class="text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(edu, idx) in profile.educations" :key="edu.id || idx">
                    <td class="text-weight-medium text-grey-9">{{ edu.education || '—' }}</td>
                    <td class="text-grey-8 col-school">
                      <div class="ellipsis">
                        {{ edu.school || '—' }}
                        <q-tooltip
                          v-if="edu.school"
                          anchor="top middle"
                          self="bottom middle"
                          :offset="[0, 6]"
                          class="bg-grey-9 text-white text-caption"
                        >
                          {{ edu.school }}
                        </q-tooltip>
                      </div>
                    </td>
                    <td class="text-weight-bold text-ink col-degree">
                      <div class="ellipsis">
                        {{ edu.degree || '—' }}
                        <q-tooltip
                          v-if="edu.degree"
                          anchor="top middle"
                          self="bottom middle"
                          :offset="[0, 6]"
                          class="bg-grey-9 text-white text-caption"
                        >
                          {{ edu.degree }}
                        </q-tooltip>
                      </div>
                    </td>
                    <td class="text-right">
                      <span
                        v-if="edu.graduated"
                        :class="
                          String(edu.graduated).trim().toUpperCase() === 'YES'
                            ? 'status-pill-yes'
                            : 'status-pill-no'
                        "
                      >
                        {{ edu.graduated }}
                      </span>
                      <span v-else class="text-grey-5">—</span>
                    </td>
                  </tr>
                </tbody>
              </q-markup-table>
            </q-tab-panel>

            <!-- Tab 4: Trainings -->
            <q-tab-panel name="trainings" class="q-pa-none">
              <div
                v-if="!profile.trainings || profile.trainings.length === 0"
                class="empty-state-dashed"
              >
                <div class="empty-icon-wrap q-mb-sm">
                  <q-icon name="workspace_premium" size="28px" color="grey-6" />
                </div>
                <div class="text-subtitle1 text-weight-bold text-grey-9">No Trainings Recorded</div>
                <div class="text-caption text-grey-6 q-mt-xs">
                  No seminars or training history found.
                </div>
              </div>

              <q-markup-table v-else flat bordered class="surface-panel custom-markup-table">
                <thead>
                  <tr>
                    <th class="text-left">TRAININGS AND SEMINARS</th>
                    <th class="text-right">DATE ATTENDED</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="(training, idx) in profile.trainings" :key="training.id || idx">
                    <td class="text-weight-medium text-grey-9">
                      {{ training.training || '-' }}
                    </td>
                    <td
                      class="text-right"
                      :class="training.date_from || training.dates ? 'text-grey-8' : 'text-grey-5'"
                    >
                      {{ formatTrainingDates(training) }}
                    </td>
                  </tr>
                </tbody>
              </q-markup-table>
            </q-tab-panel>

            <!-- Tab 5: Eligibility -->
            <q-tab-panel name="eligibility" class="q-pa-none">
              <div v-if="!profile.civil_services?.length" class="empty-state-dashed">
                <div class="empty-icon-wrap q-mb-sm">
                  <q-icon name="verified_user" size="28px" color="grey-6" />
                </div>
                <div class="text-subtitle1 text-weight-bold text-grey-9">
                  No Eligibility Records
                </div>
                <div class="text-caption text-grey-6 q-mt-xs">
                  No Civil Service Commission (CSC) eligibility or PRC<br />
                  professional license records have been logged for this<br />
                  employee.
                </div>
              </div>

              <q-markup-table v-else flat bordered class="surface-panel custom-markup-table">
                <thead>
                  <tr>
                    <th class="text-left">ELIGIBILITY / CIVIL SERVICE / LICENSE</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, idx) in profile.civil_services || profile.civilServices"
                    :key="item.id || item.PMID || item.CivilServe || idx"
                  >
                    <td>
                      <div class="row items-center q-gutter-x-sm">
                        <span class="text-body2 text-weight-medium text-grey-9">
                          {{ item.civil_serve || item.CivilServe || '—' }}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </q-markup-table>
            </q-tab-panel>

            <!-- Tab 6: Remarks -->
            <q-tab-panel name="remarks" class="q-pa-none">
              <div>
                <!-- Section Header Row -->
                <div class="row items-center justify-between q-mb-sm">
                  <span class="text-subtitle1 text-weight-bold text-grey-9">Remarks</span>
                  <q-btn
                    unelevated
                    no-caps
                    color="primary"
                    icon="add"
                    label="Add Remark"
                    @click="showAddRemark = true"
                  />
                </div>

                <!-- Conditional Table Header / Table -->
                <q-markup-table
                  v-if="profile.remarks && profile.remarks.length > 0"
                  flat
                  bordered
                  class="surface-panel custom-markup-table"
                >
                  <thead>
                    <tr>
                      <th class="text-left">REMARKS</th>
                      <th class="text-right">DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, idx) in profile.remarks" :key="item.id || idx">
                      <td class="text-weight-medium text-grey-9">{{ item.remarks }}</td>
                      <td class="text-right text-grey-8">
                        {{ formatDate(item.rdate) }}
                      </td>
                    </tr>
                  </tbody>
                </q-markup-table>

                <!-- Empty State -->
                <div v-else class="empty-state-dashed">
                  <div class="empty-icon-wrap q-mb-sm">
                    <q-icon name="chat_bubble_outline" size="28px" color="grey-6" />
                  </div>
                  <div class="text-subtitle1 text-weight-bold text-grey-9">No Remarks Added</div>
                  <div class="text-caption text-grey-6 q-mt-xs">
                    Click "Add Remark" to attach notes to this profile.
                  </div>
                </div>
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </div>
      </template>
    </q-card>
  </q-dialog>

  <!-- Add Remark Dialog -->
  <q-dialog v-model="showAddRemark">
    <q-card style="min-width: 380px; border-radius: 8px">
      <q-card-section class="text-subtitle1 text-weight-bold">Add Remark</q-card-section>
      <q-card-section>
        <q-input
          autofocus
          v-model="newRemarkText"
          label="Remark"
          outlined
          dense
          type="textarea"
          class="normal-case-input"
        />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn v-close-popup flat label="Cancel" color="grey-7" no-caps />
        <q-btn
          unelevated
          color="primary"
          label="Save"
          no-caps
          :loading="savingRemark"
          @click="handleSaveRemark"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar, date } from 'quasar'
import employeeProfileService from '@/services/employeeProfileService'
import { printEmployeeProfile } from '@/utils/printEmployeeProfile'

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

const phoneNumber = computed(() => {
  const p = profile.value
  if (!p) return ''
  return (
    p.phone_number ||
    p.phone ||
    p.mobile_no ||
    p.mobile ||
    p.contact_no ||
    p.contact_number ||
    p.tel_no ||
    p.personal_addt?.mobile_no ||
    ''
  )
})

const isInactive = computed(() => {
  return Boolean(profile.value?.service_record_summary?.separation_date)
})

const separationDate = computed(() => {
  return profile.value?.service_record_summary?.separation_date || null
})

const appointmentStatus = computed(() => {
  const status = profile.value?.appointment_status
  if (!status) return '—'
  return String(status)
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
})

function formatCurrency(val) {
  if (val === null || val === undefined || val === '') return '0.00'
  const num = Number(val)
  if (isNaN(num)) return String(val)
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(val, mask = 'MMM DD, YYYY') {
  if (!val) return '—'
  const parsed = date.extractDate(val, 'YYYY-MM-DD')
  if (!date.isValid(parsed)) {
    const d = new Date(val)
    if (isNaN(d.getTime())) return val
    return date.formatDate(d, mask)
  }
  return date.formatDate(parsed, mask)
}

function formatTrainingDates(training) {
  if (!training) return '—'
  if (training.date_from && training.date_to) {
    return `${formatDate(training.date_from)} - ${formatDate(training.date_to)}`
  }
  if (training.date_from) {
    return formatDate(training.date_from)
  }
  if (training.dates) {
    return training.dates
  }
  return '—'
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
  const text = newRemarkText.value.trim()
  if (!text) return

  if (!profile.value.remarks) {
    profile.value.remarks = []
  }

  // Backup existing remarks list for rollback
  const previousRemarks = [...profile.value.remarks]

  // Optimistic entry
  const optimisticRemark = {
    id: `temp-${Date.now()}`,
    remarks: text,
    remark: text,
    rdate: new Date().toISOString(),
    created_at: new Date().toISOString(),
  }

  profile.value.remarks.unshift(optimisticRemark)
  newRemarkText.value = ''
  showAddRemark.value = false
  savingRemark.value = true

  try {
    const res = await employeeProfileService.addRemark(props.profileId, { remark: text })
    $q.notify({ type: 'positive', message: 'Remark added', position: 'top' })

    const savedRemark = res?.data?.data || res?.data
    if (savedRemark && typeof savedRemark === 'object') {
      const idx = profile.value.remarks.findIndex((r) => r.id === optimisticRemark.id)
      if (idx !== -1) {
        profile.value.remarks[idx] = {
          ...optimisticRemark,
          ...savedRemark,
          remarks: savedRemark.remarks || savedRemark.remark || text,
          rdate: savedRemark.rdate || savedRemark.created_at || optimisticRemark.rdate,
        }
      }
    }
  } catch (err) {
    console.error('Failed to save remark:', err)
    // Revert optimistic changes
    profile.value.remarks = previousRemarks
    newRemarkText.value = text
    $q.notify({
      type: 'negative',
      message: 'Failed to add remark. Changes reverted.',
      position: 'top',
    })
  } finally {
    savingRemark.value = false
  }
}

function printRecord() {
  if (!profile.value) return
  printEmployeeProfile(profile.value)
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
.dossier-modal {
  width: 100%;
  max-width: 960px;
  max-height: 90vh;
  overflow: hidden;
  border-radius: 10px;
  box-shadow:
    0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.system-bar {
  background-color: var(--q-primary);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  padding: 10px 20px;
}

.system-bar-title {
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #ffffff;
}

.id-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.hero-row {
  background: #ffffff;
  padding: 20px 24px;
}

.dossier-avatar {
  background: #eff4ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.02);
  }
}

.photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 12px;
  line-height: 1.2;
}

.status-pill-active {
  background: #ecfdf3;
  color: #065f46;
  border: 1px solid #a7f3d0;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
  }
}

.status-pill-inactive {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ef4444;
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
  }
}

.employment-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 12px;
  line-height: 1.2;
  background: #eff4ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.btn-subtle {
  border-color: #e3e0d8;
  color: #475061;
  background: #ffffff;
  font-size: 13px;
  font-weight: 500;
  border-radius: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: #f2f0ec;
    color: #121721;
    border-color: #cbc6ba;
  }

  &:active {
    transform: translateY(1px);
  }
}

.dossier-tabs {
  border-top: 1px solid #e3e0d8;
  border-bottom: 1px solid #e3e0d8;
  padding: 0 24px;
  min-height: 44px;

  :deep(.q-tab__label),
  :deep(.q-tab__content) {
    font-weight: 400;
  }
}

.tab-count-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  background: #f2f0ec;
  color: #475061;
  border: 1px solid #e3e0d8;
}

.surface-panel {
  background: #ffffff;
  border: 1px solid #e3e0d8;
  border-radius: 8px;
  box-shadow: none !important;
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.panel-header {
  background: #f2f0ec;
  border-bottom: 1px solid #e3e0d8;
  min-height: 38px;
  user-select: none;
}

.panel-header-title {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #475061;
}

.compensation-strip {
  .rate-cell {
    transition: background-color 0.15s ease;

    &:hover {
      background-color: #faf9f6;
    }
  }

  .rate-cell:not(:last-child) {
    border-right: 1px solid #e3e0d8;
  }

  @media (max-width: 599px) {
    .rate-cell:not(:last-child) {
      border-right: none;
      border-bottom: 1px solid #e3e0d8;
    }
  }
}

.rate-val {
  font-size: 1.25rem;
  font-weight: 700;
  color: #121721;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}

.hairline-grid {
  border-top: 1px solid #e3e0d8;

  &.hairline-grid-no-top {
    border-top: 0;
  }

  .hairline-grid-cell {
    padding: 12px 16px;

    &:not(:last-child) {
      border-right: 1px solid #e3e0d8;
    }

    @media (max-width: 599px) {
      &:not(:last-child) {
        border-right: none;
        border-bottom: 1px solid #e3e0d8;
      }
    }
  }
}

.personal-info-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.personal-info-tab {
  .panel-header {
    min-height: 34px;
    padding-top: 6px;
    padding-bottom: 6px;
  }

  .hairline-grid-cell {
    padding: 8px 16px;
  }

  .data-label {
    margin-bottom: 2px;
  }

  .personal-info-address-body {
    padding: 8px 16px;
  }
}

.data-label {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: $grey-6;
  margin-bottom: 3px;
  user-select: none;
}

.data-value {
  font-size: 13.5px;
  color: #121721;
  line-height: 1.4;
  word-break: break-word;
}

.address-text {
  font-size: 13.5px;
  line-height: 1.6;
  color: #121721;
  white-space: pre-line;
}

.eyebrow-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #475061;
}

.text-capitalize-all {
  text-transform: lowercase;
  display: inline-block;

  &::first-line {
    text-transform: capitalize;
  }
}

.text-ink {
  color: #121721;
}

.custom-markup-table {
  border: 1px solid #e3e0d8;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: none !important;

  thead tr {
    height: 38px;
    background-color: #f2f0ec;
  }

  th {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #475061;
    border-bottom: 1px solid #e3e0d8;
    padding: 8px 16px;
    user-select: none;
  }

  tbody tr {
    transition: background-color 0.15s ease;

    &:hover {
      background-color: #faf9f6;
    }

    &:not(:last-child) td {
      border-bottom: 1px solid #e3e0d8;
    }
  }

  td {
    font-size: 13px;
    padding: 10px 16px;
    color: #121721;
    vertical-align: middle;
  }

  .col-school {
    max-width: 180px;
  }

  .col-degree {
    max-width: 280px;
  }
}

.status-pill-yes {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
  background: #ecfdf3;
  color: #065f46;
  border: 1px solid #a7f3d0;
  user-select: none;
}

.status-pill-no {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  user-select: none;
}

.empty-state-dashed {
  background: #ffffff;
  border: 1px dashed #cbc6ba;
  border-radius: 10px;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  width: 100%;
  transition: border-color 0.2s ease;
}

.empty-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #f2f0ec;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.05);
  }
}

.dossier-panels {
  background: #faf9f6;
  min-height: 420px;
}

:deep(.normal-case-input),
.normal-case-input {
  .q-field__native,
  textarea {
    text-transform: none !important;
  }
}
</style>
