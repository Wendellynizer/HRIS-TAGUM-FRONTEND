export const sectionDefinitions = [
  {
    key: 'personal',
    label: 'Personal Information',
    prefixes: [
      'profile_pic',
      'surname',
      'firstname',
      'middlename',
      'birth',
      'sex',
      'civil',
      'height',
      'weight',
      'blood',
      'citizenship',
      'religion',
      'tel_no',
      'mobile',
      'email',
      'gsis',
      'pagibig',
      'sss',
      'phealth',
      'tin',
    ],
  },
  {
    key: 'address',
    label: 'Address Info',
    prefixes: [
      'personal_addt.r',
      'personal_addt.p',
      'rhouse',
      'rstreet',
      'rbarangay',
      'rcity',
      'rprovince',
      'rregion',
      'rzip',
      'phouse',
      'pstreet',
      'pbarangay',
      'pcity',
      'pprovince',
      'pregion',
      'pzip',
    ],
  },
  {
    key: 'family',
    label: 'Family Background',
    prefixes: [
      'spouse',
      'father',
      'mother',
      'children',
      'personal_addt.spouse',
      'personal_addt.father',
      'personal_addt.mother',
    ],
  },
  {
    key: 'education',
    label: 'Education, Eligibility, Work',
    prefixes: ['education', 'civil_service', 'experience', 'work'],
  },
  {
    key: 'voluntary',
    label: 'Voluntary and Training',
    prefixes: ['ngo', 'training', 'trainings'],
  },
  {
    key: 'other1',
    label: 'Other Info I',
    prefixes: [
      'skills_list',
      'non_academic',
      'organization',
      'skill',
      'non_academic_name',
      'org_name',
    ],
  },
  {
    key: 'other2',
    label: 'Other Info II',
    prefixes: [
      'q1',
      'q11',
      'q2',
      'q22',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
      'r1',
      'r11',
      'r2',
      'r3',
      'r4',
      'r5',
      'r6',
      'r7',
      'pwd',
      'ip',
      'solo',
      'tax',
      'issued',
      'date_accomplished',
    ],
  },
  {
    key: 'references',
    label: 'References',
    prefixes: ['references'],
  },
]

const fieldLabels = {
  control_no: 'Control No',
  surname: 'Surname',
  firstname: 'First Name',
  middlename: 'Middle Name',
  birthdate: 'Date of Birth',
  birth_place: 'Place of Birth',
  sex: 'Sex',
  civil_status: 'Civil Status',
  heights: 'Height',
  weights: 'Weight',
  blood_type: 'Blood Type',
  citizenship: 'Citizenship',
  religion: 'Religion',
  tel_no: 'Telephone No.',
  mobile_no: 'Mobile No.',
  email_add: 'Email Address',
  gsis_no: 'GSIS No.',
  pagibig_no: 'Pag-IBIG No.',
  sss_no: 'SSS No.',
  phealth_no: 'PhilHealth No.',
  tin_no: 'TIN No.',
  office: 'Office',
  designation: 'Designation',
  status: 'Status',
}

export function normalizeStatus(status) {
  const value = String(status || 'pending').toLowerCase()
  if (['accepted', 'accept', 'approved', 'approve'].includes(value)) return 'accepted'
  if (['rejected', 'reject', 'denied', 'deny'].includes(value)) return 'rejected'
  return 'pending'
}

export function statusLabel(status) {
  if (status === 'accepted') return 'Accepted'
  if (status === 'rejected') return 'Rejected'
  return 'Pending'
}

export function statusColor(status) {
  if (status === 'accepted') return 'positive'
  if (status === 'rejected') return 'negative'
  return 'warning'
}

export function normalizeRequest(request, index = 0) {
  const employee =
    request.employee || request.employeeProfile || request.pds || request.personalData || {}
  const original = request.original || request.old_data || request.oldData || request.before || {}
  const requested =
    request.requested ||
    request.new_data ||
    request.newData ||
    request.after ||
    request.changes ||
    {}
  const mergedEmployee = { ...employee, ...original, ...(request.employee_profile || {}) }
  const name =
    request.name ||
    request.employeeName ||
    mergedEmployee.employee_name ||
    mergedEmployee.full_name ||
    mergedEmployee.fullName ||
    [
      mergedEmployee.surname || mergedEmployee.last_name,
      [
        mergedEmployee.firstname || mergedEmployee.first_name,
        mergedEmployee.middlename || mergedEmployee.middle_name,
      ]
        .filter(Boolean)
        .join(' '),
    ]
      .filter(Boolean)
      .join(', ') ||
    'Unnamed Employee'

  return {
    ...request,
    id: request.id ?? request.request_id ?? request.pds_update_request_id ?? index,
    controlNo:
      request.control_no ||
      request.controlNo ||
      mergedEmployee.control_no ||
      mergedEmployee.ControlNo ||
      'N/A',
    name,
    office:
      request.office ||
      request.office_name ||
      mergedEmployee.office ||
      mergedEmployee.office_name ||
      mergedEmployee.services?.office ||
      'N/A',
    designation:
      request.designation ||
      request.designation_name ||
      mergedEmployee.designation ||
      mergedEmployee.designation_name ||
      mergedEmployee.services?.designation ||
      'N/A',
    status: normalizeStatus(request.status),
    photo:
      request.photo ||
      request.profile_pic ||
      request.profile_picture ||
      mergedEmployee.profile_pic ||
      mergedEmployee.profile_picture ||
      '',
    original,
    requested,
    documentUrl:
      request.document_url ||
      request.documentUrl ||
      request.attachment_url ||
      request.attachmentUrl ||
      request.file_url ||
      request.fileUrl ||
      '',
    remarks: request.remarks || request.remark || request.reason || '',
    submittedAt: request.submitted_at || request.requestedAt || request.created_at || '',
  }
}

export function normalizeRequestList(list) {
  return list.map((request, index) => normalizeRequest(request, index))
}

export function buildChangeItems(request) {
  const explicitChanges =
    request.diff || request.diffs || request.changed_fields || request.changedFields
  if (Array.isArray(explicitChanges)) {
    return explicitChanges.map((change, index) =>
      makeChangeItem(
        change.field || change.key || `change_${index}`,
        change.old ?? change.before ?? change.old_value,
        change.new ?? change.after ?? change.new_value,
      ),
    )
  }

  return flattenDiff(request.original || {}, request.requested || {})
}

export function buildChangedSections(request) {
  if (!request) return []
  const changes = buildChangeItems(request)
  return sectionDefinitions
    .map((section) => ({
      ...section,
      items: changes.filter((item) => item.sectionKey === section.key),
    }))
    .filter((section) => section.items.length > 0)
}

function flattenDiff(original, requested, parentPath = '') {
  const items = []
  const keys = new Set([...Object.keys(original || {}), ...Object.keys(requested || {})])

  for (const key of keys) {
    if (['id', 'created_at', 'updated_at', 'deleted_at'].includes(key)) continue

    const path = parentPath ? `${parentPath}.${key}` : key
    const oldValue = original?.[key]
    const newValue = requested?.[key]

    if (isPlainObject(oldValue) || isPlainObject(newValue)) {
      items.push(...flattenDiff(oldValue || {}, newValue || {}, path))
      continue
    }

    if (Array.isArray(oldValue) || Array.isArray(newValue)) {
      if (JSON.stringify(oldValue || []) !== JSON.stringify(newValue || [])) {
        items.push(makeChangeItem(path, oldValue, newValue))
      }
      continue
    }

    if (normalizeCompare(oldValue) !== normalizeCompare(newValue)) {
      items.push(makeChangeItem(path, oldValue, newValue))
    }
  }

  return items
}

function makeChangeItem(path, oldValue, newValue) {
  const fieldKey = path.split('.').at(-1)
  const sectionKey = sectionForPath(path)
  return {
    key: path,
    path,
    sectionKey,
    label: fieldLabels[fieldKey] || titleize(fieldKey),
    oldValue: displayValue(oldValue),
    newValue: displayValue(newValue),
  }
}

function sectionForPath(path) {
  const normalized = path.toLowerCase()
  return (
    sectionDefinitions.find((section) =>
      section.prefixes.some((prefix) => normalized.startsWith(prefix.toLowerCase())),
    )?.key || 'other2'
  )
}

function displayValue(value) {
  if (value === null || value === undefined || value === '') return 'N/A'
  if (Array.isArray(value)) return value.length ? value.map(formatArrayItem).join('; ') : 'N/A'
  if (isPlainObject(value))
    return Object.entries(value)
      .map(([key, val]) => `${titleize(key)}: ${displayValue(val)}`)
      .join(', ')
  return String(value)
}

function formatArrayItem(item) {
  if (!isPlainObject(item)) return displayValue(item)
  return Object.entries(item)
    .filter(([key]) => !['id', 'pmid', 'created_at', 'updated_at'].includes(key))
    .map(([key, value]) => `${titleize(key)}: ${displayValue(value)}`)
    .join(', ')
}

function normalizeCompare(value) {
  return JSON.stringify(value ?? '')
    .toLowerCase()
    .trim()
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function titleize(value) {
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

// ---------------------------------------------------------------------------
// Helpers for the /pds/request-updates/{employee} grouped response, where
// each section (personal-info, children, education, ...) maps to an array of
// pending update records.
// ---------------------------------------------------------------------------

export const pdsSectionLabels = {
  'personal-info': 'Personal Information',
  'personal-info-additional': 'Personal Info (Additional)',
  children: 'Children',
  'civil-service': 'Civil Service Eligibility',
  education: 'Educational Background',
  'non-academic': 'Non-Academic Distinctions',
  organization: 'Membership in Organizations',
  pic: 'Profile Picture',
  reference: 'References',
  skills: 'Skills / Hobbies',
  training: 'Learning & Development Trainings',
  voluntary: 'Voluntary Work',
  'work-experience': 'Work Experience',
}

export function sectionLabel(section) {
  return pdsSectionLabels[section] || titleize(section)
}

// Labels for the record-based PDS update tables (children, civil service,
// education, ...). Keys mirror the normalized columns returned by the backend.
const recordFieldLabels = {
  child_name: 'Child Name',
  birthdate: 'Date of Birth',
  civil_serve: 'Career Service',
  codes: 'Code',
  dates: 'Date of Examination',
  rates: 'Rating',
  place: 'Place of Examination',
  lnumber: 'License No.',
  ldate: 'Date of Validity',
  education: 'Level',
  school: 'Name of School',
  degree: 'Degree / Course',
  from: 'From',
  to: 'To',
  graduated: 'Graduated',
  honors: 'Scholarship / Academic Honors',
  num_units: 'Highest Level / Units Earned',
  orders: 'Orders',
  year_level: 'Year Level',
  year_graduated: 'Year Graduated',
  date_attend: 'Date Attended',
  non_academic: 'Non-Academic Distinction',
  organization: 'Membership in Organization',
  name: 'Name',
  address: 'Address',
  telno: 'Contact No.',
  skill: 'Skills and Hobbies',
  training: 'Title',
  num_hours: 'Number of Hours',
  conductor: 'Conducted / Sponsored By',
  date_from: 'From',
  date_to: 'To',
  type: 'Type',
  org_name: 'Organization',
  no_hours: 'Number of Hours',
  org_position: 'Position',
  position: 'Position Title',
  company: 'Company / Agency',
  salary: 'Monthly Salary',
  grade: 'Salary Grade',
  gov: 'Government Service',
}

// The column used to identify/label a record-based update row.
const recordPrimaryFields = {
  children: 'child_name',
  'civil-service': 'civil_serve',
  education: 'education',
  'non-academic': 'non_academic',
  organization: 'organization',
  reference: 'name',
  skills: 'skill',
  training: 'training',
  voluntary: 'org_name',
  'work-experience': 'position',
}

function recordFieldLabel(key) {
  return recordFieldLabels[key] || titleize(key)
}

function isRecordDataKey(key) {
  return !PDS_META_KEYS.includes(key)
}

// Columns for the Personal Information & Family tab (tblPDSUpdates), which
// stores a label plus the data-from / data-to values.
export const personalInfoRequestColumns = [
  { name: 'field', label: 'Request Field', field: 'field', align: 'left' },
  { name: 'oldValue', label: 'Data From', field: 'oldValue', align: 'left' },
  { name: 'newValue', label: 'Data To', field: 'newValue', align: 'left' },
]

// Columns for each record-based tab. Field names mirror the normalized keys
// returned by the backend, with labels matching the PDS sections.
export const recordTableColumns = {
  children: [
    { name: 'child_name', label: 'Child Name', field: 'child_name', align: 'left' },
    { name: 'birthdate', label: 'Date of Birth', field: 'birthdate', align: 'left' },
  ],
  'civil-service': [
    { name: 'civil_serve', label: 'Career Service', field: 'civil_serve', align: 'left' },
    { name: 'rates', label: 'Rating', field: 'rates', align: 'left' },
    { name: 'dates', label: 'Date of Examination', field: 'dates', align: 'left' },
    { name: 'place', label: 'Place of Examination', field: 'place', align: 'left' },
    { name: 'lnumber', label: 'License No.', field: 'lnumber', align: 'left' },
    { name: 'ldate', label: 'Date of Validity', field: 'ldate', align: 'left' },
  ],
  education: [
    { name: 'education', label: 'Level', field: 'education', align: 'left' },
    { name: 'school', label: 'Name of School', field: 'school', align: 'left' },
    { name: 'degree', label: 'Degree / Course', field: 'degree', align: 'left' },
    { name: 'from', label: 'From', field: 'from', align: 'left' },
    { name: 'to', label: 'To', field: 'to', align: 'left' },
    {
      name: 'num_units',
      label: 'Highest Level / Units Earned',
      field: 'num_units',
      align: 'left',
    },
    { name: 'year_graduated', label: 'Year Graduated', field: 'year_graduated', align: 'left' },
    {
      name: 'honors',
      label: 'Scholarship / Academic Honors',
      field: 'honors',
      align: 'left',
    },
  ],
  'non-academic': [
    {
      name: 'non_academic',
      label: 'Non-Academic Distinction',
      field: 'non_academic',
      align: 'left',
    },
  ],
  organization: [
    {
      name: 'organization',
      label: 'Membership in Organization',
      field: 'organization',
      align: 'left',
    },
  ],
  reference: [
    { name: 'name', label: 'Name', field: 'name', align: 'left' },
    { name: 'address', label: 'Address', field: 'address', align: 'left' },
    { name: 'telno', label: 'Contact No.', field: 'telno', align: 'left' },
  ],
  skills: [{ name: 'skill', label: 'Skills and Hobbies', field: 'skill', align: 'left' }],
  training: [
    { name: 'training', label: 'Title', field: 'training', align: 'left' },
    { name: 'date_from', label: 'From', field: 'date_from', align: 'left' },
    { name: 'date_to', label: 'To', field: 'date_to', align: 'left' },
    { name: 'num_hours', label: 'Number of Hours', field: 'num_hours', align: 'left' },
    { name: 'type', label: 'Type', field: 'type', align: 'left' },
    { name: 'conductor', label: 'Conducted / Sponsored By', field: 'conductor', align: 'left' },
  ],
  voluntary: [
    { name: 'org_name', label: 'Organization', field: 'org_name', align: 'left' },
    { name: 'date_from', label: 'From', field: 'date_from', align: 'left' },
    { name: 'date_to', label: 'To', field: 'date_to', align: 'left' },
    { name: 'no_hours', label: 'Number of Hours', field: 'no_hours', align: 'left' },
    { name: 'org_position', label: 'Position', field: 'org_position', align: 'left' },
  ],
  'work-experience': [
    { name: 'position', label: 'Position Title', field: 'position', align: 'left' },
    { name: 'from', label: 'From', field: 'from', align: 'left' },
    { name: 'to', label: 'To', field: 'to', align: 'left' },
    { name: 'company', label: 'Company / Agency', field: 'company', align: 'left' },
    { name: 'salary', label: 'Monthly Salary', field: 'salary', align: 'left' },
    { name: 'grade', label: 'Salary Grade', field: 'grade', align: 'left' },
    { name: 'gov', label: "Gov't Service", field: 'gov', align: 'left' },
  ],
  pic: [{ name: 'image', label: 'Profile Picture', field: 'newValue', align: 'left' }],
}

export function sectionDataColumns(section) {
  if (section === 'personal-info-family' || String(section || '').startsWith('personal-info')) {
    return personalInfoRequestColumns
  }
  return recordTableColumns[section] || personalInfoRequestColumns
}

const PDS_META_KEYS = [
  'ID',
  'id',
  'i_d',
  'controlNo',
  'Controlno',
  'ControlNo',
  'controlno',
  'control_no',
  'type',
  'status',
  'sessionID',
  'remarks',
  'RequestDate',
  'request_date',
  'col',
  'label',
  'Dfrom',
  'dfrom',
  'Dto',
  'dto',
  'target',
  'session_id',
  'img',
  'section',
  'sectionLabel',
  'sourceSection',
  'created_at',
  'updated_at',
  'deleted_at',
]

export function flattenUpdateRequests(grouped) {
  if (!grouped || typeof grouped !== 'object' || Array.isArray(grouped)) return []

  return Object.entries(grouped).flatMap(([section, records]) =>
    (Array.isArray(records) ? records : []).map((record) => {
      const targetSection = record.target || section
      return {
        ...record,
        id: record.ID ?? record.i_d ?? record.id,
        controlNo:
          record.control_no ?? record.ControlNo ?? record.controlno ?? record.Controlno ?? '',
        sourceSection: section,
        section: targetSection,
        sectionLabel: sectionLabel(targetSection),
      }
    }),
  )
}

export function expandRecordFields(record) {
  const base = {
    id: record.id,
    controlNo: record.controlNo,
    section: record.section,
    sourceSection: record.sourceSection || record.section,
    col: record.col || null,
    label: record.label || null,
    target: record.target || null,
    status: record.status ?? null,
    remarks: record.remarks ?? null,
    requestDate:
      record.RequestDate || record.request_date || record.created_at || record.submitted_at || null,
    img: record.img || null,
    hasImg: Boolean(record.img),
  }

  if (record.section === 'pic') {
    return [
      { ...base, field: 'Profile Picture', oldValue: '—', newValue: 'Attached profile picture' },
    ]
  }

  const isFieldUpdate =
    Object.prototype.hasOwnProperty.call(record, 'Dto') ||
    Object.prototype.hasOwnProperty.call(record, 'dto') ||
    Object.prototype.hasOwnProperty.call(record, 'Dfrom') ||
    Object.prototype.hasOwnProperty.call(record, 'dfrom')

  if (isFieldUpdate) {
    const dataFrom = record.Dfrom ?? record.dfrom
    const dataTo = record.Dto ?? record.dto

    return [
      {
        ...base,
        field: record.label || record.col || 'Field',
        oldValue: summarizeValue(dataFrom),
        newValue: summarizeValue(dataTo),
      },
    ]
  }

  const primaryKey = recordPrimaryFields[record.section]
  const primaryValue = primaryKey ? record[primaryKey] : null
  const details = Object.entries(record)
    .filter(
      ([key, value]) =>
        isRecordDataKey(key) &&
        key !== primaryKey &&
        value !== null &&
        value !== undefined &&
        value !== '',
    )
    .map(([key, value]) => `${recordFieldLabel(key)}: ${summarizeValue(value)}`)

  return [
    {
      ...record,
      ...base,
      field: primaryValue || sectionLabel(record.section),
      oldValue: '—',
      newValue: details.length ? details.join('\n') : '—',
    },
  ]
}

export function flattenUpdateFields(grouped) {
  return flattenUpdateRequests(grouped).flatMap(expandRecordFields)
}

export function summarizeRecord(record) {
  const row = { ...record }
  delete row.section
  delete row.sectionLabel

  return Object.entries(row)
    .filter(
      ([key, value]) =>
        !PDS_META_KEYS.includes(key) && value !== null && value !== undefined && value !== '',
    )
    .map(([key, value]) => `${titleize(key)}: ${summarizeValue(value)}`)
    .join('\n')
}

function summarizeValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (isPlainObject(value)) {
    return Object.entries(value)
      .map(([key, val]) => `${titleize(key)}: ${summarizeValue(val)}`)
      .join(', ')
  }
  if (Array.isArray(value)) return value.map(summarizeValue).join(', ')
  return String(value)
}

export function normalizeUpdateRecord(record) {
  if (record.section === 'pic') {
    return { ...record, field: 'Profile Picture', oldValue: null, newValue: record.img || '' }
  }

  const isFieldUpdate =
    Object.prototype.hasOwnProperty.call(record, 'Dto') ||
    Object.prototype.hasOwnProperty.call(record, 'dto') ||
    Object.prototype.hasOwnProperty.call(record, 'Dfrom') ||
    Object.prototype.hasOwnProperty.call(record, 'dfrom')

  const dataFrom = record.Dfrom ?? record.dfrom
  const dataTo = record.Dto ?? record.dto

  return {
    ...record,
    field:
      record.label ||
      record.col ||
      (isFieldUpdate ? record.col : `New ${titleize(record.section)}`),
    oldValue: isFieldUpdate ? summarizeValue(dataFrom) : null,
    newValue: isFieldUpdate ? summarizeValue(dataTo) : summarizeRecord(record),
  }
}

export function normalizeUpdateRecordList(list) {
  return list.map(normalizeUpdateRecord)
}

export function isPdsImageValue(value) {
  return (
    typeof value === 'string' &&
    (value.startsWith('data:image') || value.startsWith('data:') || value.startsWith('http'))
  )
}

function cleanEmployeeField(value) {
  const text = String(value ?? '').trim()
  return text && text !== '—' && text !== '-' ? text : ''
}

function cleanEmployeeName(value, controlNo) {
  const text = cleanEmployeeField(value)
  if (!text) return ''
  return controlNo && text === controlNo ? '' : text
}

/**
 * Normalizes a control number to a trimmed string for reliable matching.
 */
export function normalizeControlNo(value) {
  return String(value ?? '').trim()
}

/**
 * Checks whether a backend employee/profile record matches the target control number.
 */
export function matchesControlNo(record, controlNo) {
  const target = normalizeControlNo(controlNo)
  if (!target || !record || typeof record !== 'object') return false
  return [record.control_no, record.ControlNo, record.controlno, record.Controlno].some(
    (candidate) => normalizeControlNo(candidate) === target,
  )
}

/**
 * Extracts an array of rows from array, `{ data: [...] }`, or nested `{ data: { data: [...] } }` payloads.
 */
export function extractCollectionRows(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  return []
}

/**
 * Extracts normalized employee header fields from employee-profile, lookup, or pending-list records.
 */
export function extractEmployeeSummary(record) {
  if (!record || typeof record !== 'object') return null

  const controlNo = normalizeControlNo(
    record.control_no ?? record.ControlNo ?? record.controlno ?? record.Controlno,
  )
  const service = Array.isArray(record.services)
    ? record.services[0] || {}
    : record.services || record.service || record.service_record_summary || {}

  const composedName = [
    record.surname || record.last_name,
    [record.firstname || record.first_name, record.middlename || record.middle_name]
      .filter(Boolean)
      .join(' '),
  ]
    .filter(Boolean)
    .join(', ')

  const fullname =
    cleanEmployeeName(composedName, controlNo) ||
    cleanEmployeeName(
      record.fullname ||
        record.full_name ||
        record.fullName ||
        record.employee_name ||
        record.name1 ||
        record.Name1 ||
        record.name3 ||
        record.Name3 ||
        record.name,
      controlNo,
    )

  const profilePicture = cleanEmployeeField(
    record.profile_picture || record.profile_pic || record.photo || record.Photo,
  )
  const position = cleanEmployeeField(
    service?.designation ||
      service?.position ||
      record.designation ||
      record.designation_name ||
      record.position ||
      record.position_title,
  )
  const office = cleanEmployeeField(
    service?.office || service?.office_name || record.office || record.office_name,
  )

  if (!controlNo && !fullname && !profilePicture && !position && !office) {
    return null
  }

  return {
    control_no: controlNo,
    fullname,
    profile_picture: profilePicture,
    position,
    office,
  }
}

/**
 * Merges two normalized employee summaries, preferring populated fields from `primary`.
 */
export function mergeEmployeeSummary(primary, fallback) {
  if (!primary && !fallback) return null
  const first = primary || {}
  const second = fallback || {}
  return {
    control_no: first.control_no || second.control_no || '',
    fullname: first.fullname || second.fullname || '',
    profile_picture: first.profile_picture || second.profile_picture || '',
    position: first.position || second.position || '',
    office: first.office || second.office || '',
  }
}
