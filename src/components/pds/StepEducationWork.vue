<template>
  <div class="step-education-work q-gutter-y-lg">
    <!-- Educational Background -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Educational Background</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddEduDialog = true"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.education || []"
        :columns="eduColumns"
        row-key="id"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="removeEdu(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Civil Service Eligibility -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Civil Service Eligibility</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddEligDialog = true"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.eligibility || []"
        :columns="eligColumns"
        row-key="id"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="removeElig(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Work Experience -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Work Experience</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          icon="add"
          label="ADD"
          class="q-px-sm"
          @click="showAddWorkDialog = true"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.workExperience || []"
        :columns="workColumns"
        row-key="id"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <q-icon size="2em" name="warning" color="warning" />
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="removeWork(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Add Education Dialog -->
    <q-dialog v-model="showAddEduDialog">
      <q-card style="min-width: 450px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Education</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-select
            v-model="newEdu.level"
            :options="['ELEMENTARY', 'SECONDARY', 'VOCATIONAL', 'COLLEGE', 'GRADUATE STUDIES']"
            label="Level"
            outlined
            dense
          />
          <q-input v-model="newEdu.schoolName" label="Name of School" outlined dense />
          <q-input
            v-model="newEdu.degreeCourse"
            label="Basic Education / Degree / Course"
            outlined
            dense
          />
          <div class="row q-col-gutter-sm">
            <div class="col-6"><q-input v-model="newEdu.from" label="From" outlined dense /></div>
            <div class="col-6"><q-input v-model="newEdu.to" label="To" outlined dense /></div>
          </div>
          <q-input
            v-model="newEdu.highestLevel"
            label="Highest Level / Units Earned"
            outlined
            dense
          />
          <q-input v-model="newEdu.yearGraduated" label="Year Graduated" outlined dense />
          <q-input v-model="newEdu.honors" label="Scholarship / Honors Received" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addEdu" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add Eligibility Dialog -->
    <q-dialog v-model="showAddEligDialog">
      <q-card style="min-width: 450px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Civil Service Eligibility</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <q-input v-model="newElig.eligibility" label="Eligibility" outlined dense />
          <q-input v-model="newElig.rating" label="Rating (if applicable)" outlined dense />
          <q-input v-model="newElig.dateExam" label="Date of Examination" outlined dense />
          <q-input v-model="newElig.placeExam" label="Place of Examination" outlined dense />
          <q-input v-model="newElig.licenseNo" label="License Number" outlined dense />
          <q-input v-model="newElig.dateValidity" label="Date of Validity" outlined dense />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addElig" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add Work Experience Dialog -->
    <q-dialog v-model="showAddWorkDialog">
      <q-card style="min-width: 450px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Work Experience</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>
        <q-card-section class="q-gutter-y-sm">
          <div class="row q-col-gutter-sm">
            <div class="col-6"><q-input v-model="newWork.from" label="From" outlined dense /></div>
            <div class="col-6"><q-input v-model="newWork.to" label="To" outlined dense /></div>
          </div>
          <q-input v-model="newWork.positionTitle" label="Position Title" outlined dense />
          <q-input
            v-model="newWork.department"
            label="Department / Agency / Company"
            outlined
            dense
          />
          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <q-input v-model="newWork.monthlySalary" label="Monthly Salary" outlined dense />
            </div>
            <div class="col-6">
              <q-input v-model="newWork.salaryGrade" label="Salary Grade" outlined dense />
            </div>
          </div>
          <div class="row q-col-gutter-sm">
            <div class="col-6">
              <q-input v-model="newWork.status" label="Status of Appointment" outlined dense />
            </div>
            <div class="col-6">
              <q-select
                v-model="newWork.govtService"
                :options="['YES', 'NO']"
                label="Gov't Service"
                outlined
                dense
              />
            </div>
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="addWork" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

// Dialog controls
const showAddEduDialog = ref(false)
const showAddEligDialog = ref(false)
const showAddWorkDialog = ref(false)

const newEdu = ref({
  level: 'COLLEGE',
  schoolName: '',
  degreeCourse: '',
  from: '',
  to: '',
  highestLevel: '',
  yearGraduated: '',
  honors: '',
})
const newElig = ref({
  eligibility: '',
  rating: '',
  dateExam: '',
  placeExam: '',
  licenseNo: '',
  dateValidity: '',
})
const newWork = ref({
  from: '',
  to: '',
  positionTitle: '',
  department: '',
  monthlySalary: '',
  salaryGrade: '',
  status: '',
  govtService: 'YES',
})

const eduColumns = [
  { name: 'level', label: 'LEVEL', align: 'left', field: 'level' },
  { name: 'schoolName', label: 'NAME OF SCHOOL', align: 'left', field: 'schoolName' },
  {
    name: 'degreeCourse',
    label: 'BASIC EDUCATION/DEGREE/COURSE',
    align: 'left',
    field: 'degreeCourse',
  },
  { name: 'from', label: 'FROM', align: 'left', field: 'from' },
  { name: 'to', label: 'TO', align: 'left', field: 'to' },
  {
    name: 'highestLevel',
    label: 'HIGHEST LEVEL/UNITS EARNED',
    align: 'left',
    field: 'highestLevel',
  },
  { name: 'yearGraduated', label: 'YEAR GRADUATED', align: 'left', field: 'yearGraduated' },
  { name: 'honors', label: 'SCHOLARSHIP/ACADEMIC HONORS RECEIVED', align: 'left', field: 'honors' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

const eligColumns = [
  { name: 'eligibility', label: 'ELIGIBILITY', align: 'left', field: 'eligibility' },
  { name: 'rating', label: 'RATING (IF APPLICABLE)', align: 'left', field: 'rating' },
  { name: 'dateExam', label: 'DATE OF EXAMINATION', align: 'left', field: 'dateExam' },
  { name: 'placeExam', label: 'PLACE OF EXAMINATION', align: 'left', field: 'placeExam' },
  { name: 'licenseNo', label: 'LICENSE NUMBER', align: 'left', field: 'licenseNo' },
  { name: 'dateValidity', label: 'DATE OF VALIDITY', align: 'left', field: 'dateValidity' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

const workColumns = [
  { name: 'from', label: 'FROM', align: 'left', field: 'from' },
  { name: 'to', label: 'TO', align: 'left', field: 'to' },
  { name: 'positionTitle', label: 'POSITION TITLE', align: 'left', field: 'positionTitle' },
  { name: 'department', label: 'DEPARTMENT', align: 'left', field: 'department' },
  { name: 'monthlySalary', label: 'MONTHLY SALARY', align: 'left', field: 'monthlySalary' },
  { name: 'salaryGrade', label: 'SALARY GRADE', align: 'left', field: 'salaryGrade' },
  { name: 'status', label: 'STATUS OF APPOINTMENT', align: 'left', field: 'status' },
  { name: 'govtService', label: "GOV'T SERVICE", align: 'left', field: 'govtService' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

function addEdu() {
  if (!props.modelValue.education) props.modelValue.education = []
  props.modelValue.education.push({ ...newEdu.value, id: Date.now() })
  newEdu.value = {
    level: 'COLLEGE',
    schoolName: '',
    degreeCourse: '',
    from: '',
    to: '',
    highestLevel: '',
    yearGraduated: '',
    honors: '',
  }
  showAddEduDialog.value = false
}

function removeEdu(index) {
  props.modelValue.education.splice(index, 1)
}

function addElig() {
  if (!props.modelValue.eligibility) props.modelValue.eligibility = []
  props.modelValue.eligibility.push({ ...newElig.value, id: Date.now() })
  newElig.value = {
    eligibility: '',
    rating: '',
    dateExam: '',
    placeExam: '',
    licenseNo: '',
    dateValidity: '',
  }
  showAddEligDialog.value = false
}

function removeElig(index) {
  props.modelValue.eligibility.splice(index, 1)
}

function addWork() {
  if (!props.modelValue.workExperience) props.modelValue.workExperience = []
  props.modelValue.workExperience.push({ ...newWork.value, id: Date.now() })
  newWork.value = {
    from: '',
    to: '',
    positionTitle: '',
    department: '',
    monthlySalary: '',
    salaryGrade: '',
    status: '',
    govtService: 'YES',
  }
  showAddWorkDialog.value = false
}

function removeWork(index) {
  props.modelValue.workExperience.splice(index, 1)
}
</script>
