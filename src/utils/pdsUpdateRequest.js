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

const PDS_META_KEYS = [
  'ID',
  'id',
  'controlNo',
  'Controlno',
  'ControlNo',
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
  'Dto',
  'target',
  'img',
  'section',
  'sectionLabel',
  'created_at',
  'updated_at',
  'deleted_at',
]

export function flattenUpdateRequests(grouped) {
  if (!grouped || typeof grouped !== 'object' || Array.isArray(grouped)) return []

  return Object.entries(grouped).flatMap(([section, records]) =>
    (Array.isArray(records) ? records : []).map((record) => ({
      ...record,
      id: record.ID ?? record.id,
      controlNo:
        record.control_no ?? record.ControlNo ?? record.controlno ?? record.Controlno ?? '',
      section,
      sectionLabel: sectionLabel(section),
    })),
  )
}

export function expandRecordFields(record) {
  const base = {
    id: record.id,
    controlNo: record.controlNo,
    section: record.section,
    requestDate: record.RequestDate || record.request_date || null,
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
    Object.prototype.hasOwnProperty.call(record, 'Dfrom')

  if (isFieldUpdate) {
    return [
      {
        ...base,
        field: record.label || record.col || 'Field',
        oldValue: summarizeValue(record.Dfrom),
        newValue: summarizeValue(record.Dto),
      },
    ]
  }

  return Object.entries(record)
    .filter(
      ([key, value]) =>
        !PDS_META_KEYS.includes(key) && value !== null && value !== undefined && value !== '',
    )
    .map(([key, value]) => ({
      ...base,
      field: titleize(key),
      oldValue: '—',
      newValue: summarizeValue(value),
    }))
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
    Object.prototype.hasOwnProperty.call(record, 'Dfrom')

  return {
    ...record,
    field:
      record.label ||
      record.col ||
      (isFieldUpdate ? record.col : `New ${titleize(record.section)}`),
    oldValue: isFieldUpdate ? summarizeValue(record.Dfrom) : null,
    newValue: isFieldUpdate ? summarizeValue(record.Dto) : summarizeRecord(record),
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
