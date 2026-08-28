export const PDS_LIST_COLUMNS = [
  {
    name: 'control_no',
    required: true,
    label: 'Control No.',
    align: 'center',
    field: 'control_no',
    sortable: true,
    style: 'width: 160px',
    headerStyle: 'width: 160px',
  },
  {
    name: 'name',
    required: true,
    label: 'Name',
    align: 'left',
    field: (row) => {
      const firstMiddle = [row?.firstname, row?.middlename].filter(Boolean).join(' ')
      return [row?.surname, firstMiddle].filter(Boolean).join(', ')
    },
    sortable: true,
  },
  {
    name: 'actions',
    required: true,
    label: 'Actions',
    align: 'center',
    field: 'actions',
    style: 'width: 140px',
    headerStyle: 'width: 140px',
  },
]

export const CHILD_COLUMNS = [
  { name: 'child_name', label: 'NAME OF CHILDREN', align: 'left', field: 'child_name' },
  { name: 'birthdate', label: 'DATE OF BIRTH', align: 'left', field: 'birthdate' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const EDUCATION_COLUMNS = [
  { name: 'education', label: 'LEVEL', align: 'left', field: 'education' },
  { name: 'school', label: 'NAME OF SCHOOL', align: 'left', field: 'school' },
  {
    name: 'degree',
    label: 'BASIC EDUCATION/DEGREE/COURSE',
    align: 'left',
    field: 'degree',
  },
  { name: 'date_attended', label: 'DATE ATTENDED', align: 'left', field: 'date_attended' },
  {
    name: 'num_units',
    label: 'HIGHEST LEVEL/UNITS EARNED',
    align: 'left',
    field: (row) => {
      if (row.num_units && row.num_units !== 0) return row.num_units
      if (
        row.graduated === 'NO' &&
        row.year_level &&
        !/^\d{4}$/.test(String(row.year_level).trim())
      ) {
        return row.year_level
      }
      return ''
    },
  },
  { name: 'year_level', label: 'YEAR LEVEL', align: 'left', field: 'year_level' },
  { name: 'honors', label: 'SCHOLARSHIP/HONORS', align: 'left', field: 'honors' },
  { name: 'graduated', label: 'GRADUATED', align: 'left', field: 'graduated' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const ELIGIBILITY_COLUMNS = [
  { name: 'service', label: 'ELIGIBILITY / SERVICE', align: 'left', field: 'service' },
  { name: 'rates', label: 'RATING', align: 'left', field: 'rates' },
  { name: 'dates', label: 'DATE OF EXAMINATION', align: 'left', field: 'dates' },
  { name: 'place', label: 'PLACE OF EXAMINATION', align: 'left', field: 'place' },
  { name: 'license_no', label: 'LICENSE NUMBER', align: 'left', field: 'license_no' },
  { name: 'license_date', label: 'DATE OF VALIDITY', align: 'left', field: 'license_date' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const VOLUNTARY_COLUMNS = [
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'position', label: 'POSITION TITLE', align: 'left', field: 'position' },
  { name: 'company', label: 'COMPANY / AGENCY', align: 'left', field: 'company' },
  { name: 'salary', label: 'MONTHLY SALARY', align: 'left', field: 'salary' },
  { name: 'grade', label: 'SALARY GRADE', align: 'left', field: 'grade' },
  { name: 'status', label: 'STATUS OF APPOINTMENT', align: 'left', field: 'status' },
  { name: 'is_government', label: "GOV'T SERVICE", align: 'left', field: 'is_government' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const voluntaryColumns = [
  { name: 'org_name', label: 'ORGANIZATION', align: 'left', field: 'org_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'no_hours', label: 'NUMBER OF HOURS', align: 'left', field: 'no_hours' },
  { name: 'org_position', label: 'POSITION', align: 'left', field: 'org_position' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const volColumns = voluntaryColumns

export const learningDevelopmentColumns = [
  { name: 'training_name', label: 'TITLE', align: 'left', field: 'training_name' },
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'num_hours', label: 'NUMBER OF HOURS', align: 'left', field: 'num_hours' },
  { name: 'type', label: 'TYPE', align: 'left', field: 'type' },
  { name: 'conductor', label: 'CONDUCTED / SPONSORED BY', align: 'left', field: 'conductor' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]
export const ldColumns = learningDevelopmentColumns

export const skillColumns = [
  { name: 'skill_name', label: 'SKILLS AND HOBBIES', align: 'left', field: 'skill_name' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]

export const distinctionColumns = [
  {
    name: 'non_academic_name',
    label: 'NON-ACADEMIC DISTINCTION',
    align: 'left',
    field: 'non_academic_name',
  },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]
export const distColumns = distinctionColumns

export const membershipColumns = [
  {
    name: 'org_name',
    label: 'MEMBERSHIP IN ORGANIZATION',
    align: 'left',
    field: 'org_name',
  },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]
export const memberColumns = membershipColumns

export const referenceColumns = [
  { name: 'name', label: 'NAME', align: 'left', field: 'name' },
  { name: 'address', label: 'ADDRESS', align: 'left', field: 'address' },
  { name: 'tel_no', label: 'CONTACT NUMBER', align: 'left', field: 'tel_no' },
  { name: 'actions', label: 'ACTIONS', align: 'right', field: 'actions' },
]
export const refColumns = referenceColumns
