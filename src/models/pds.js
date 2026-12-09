export const createBasePDS = () => ({
  id: null,
  control_no: '',
  surname: '',
  firstname: '',
  middlename: '',
  sex: 'MALE',
  civil_status: 'SINGLE',
  maidenname: '',
  spouse_surname: '',
  spouse_occupation: '',
  occupation: '',
  tin_no: '',
  gsis_no: '',
  pagibig_no: '',
  sss_no: '',
  phealth_no: '',
  citizenship: 'FILIPINO',
  religion: '',
  birthdate: '',
  birth_place: '',
  heights: 0,
  weights: 0,
  blood_type: '',
  tel_no: '',
  father_name: '',
  father_birth: '',
  mother_name: '',
  mother_birth: '',
  q1: 'NO',
  q11: 'NO',
  q2: 'NO',
  q22: 'NO',
  q3: 'NO',
  q4: 'NO',
  q5: 'NO',
  q6: 'NO',
  q7: 'NO',
  r1: '',
  r11: '',
  r2: '',
  r3: '',
  r4: '',
  r5: '',
  r6: '',
  r7: '',
  tax: '',
  issued_at: '',
  issued_on: '',
  date_accomplished: '',
  // profile_pic: '', // in separate endpoint
  personal_addt: {
    email_add: '',
    mobile_no: '',
    spouse_firstname: '',
    spouse_middlename: '',
    spouse_employer: '',
    spouse_employer_address: '',
    spouse_telephone_no: '',
    father_firstname: '',
    father_middlename: '',
    mother_firstname: '',
    mother_middlename: '',
    ip: 'NO',
    ipr: '',
    pwd: 'NO',
    pwdr: '',
    solo_p: 'NO',
    solo_pr: '',
    rhouse: '',
    rstreet: '',
    rsubdivision: '',
    rbarangay: '',
    rcity: '',
    rprovince: '',
    rregion: '',
    rzip: '',
    phouse: '',
    pstreet: '',
    psubdivision: '',
    pbarangay: '',
    pcity: '',
    pprovince: '',
    pregion: '',
    pzip: '',
    local: 'NO',
    localdetails: '',
    country: 'NO',
    countrydetails: '',
    date_filed: '',
    gender: 'MAN',
    citizenship_status: 'byBirth',
    birth_country: '',
    philsys_no: '',
  },
  pwd: {
    chronic: '0',
    psychosocial: '0',
    orthopedic: '0',
    communication: '0',
    learning: '0',
    mental: '0',
    visual: '0',
  },
  children: [],
  education: [],
  civil_service: [],
  experience: [],
  ngo: [],
  non_academic: [],
  organization: [],
  references: [],
  skills_list: [],
  trainings: [],
})

/* payload for arrays
children: [
  {
    child_name: '',
    birthdate: '',
  }
]

"education": [
    {
      "education": "string",
      "school": "string",
      "code": "string",
      "degree": "string",
      "num_units": 0,
      "year_level": "string",
      "date_attended": "string",
      "honors": "string",
      "graduated": "YES",
      "orders": 0
    }
  ],

  "civil_service": [
    {
      "code": "string",
      "service": "string",
      "dates": "2019-08-24T14:15:22Z",
      "rates": 0,
      "place": "string",
      "license_no": "string",
      "license_date": "2019-08-24T14:15:22Z"
    }
  ],

  "experience": [
    {
      "date_from": "2019-08-24T14:15:22Z",
      "date_to": "2019-08-24T14:15:22Z",
      "position": "string",
      "company": "string",
      "salary": 0,
      "grade": "string",
      "status": "string",
      "is_government": "YES"
    }
  ],

  "ngo": [
    {
      "org_name": "string",
      "date_from": "2019-08-24T14:15:22Z",
      "date_to": "2019-08-24T14:15:22Z",
      "no_hours": 0,
      "org_position": "string"
    }
  ],

  "non_academic": [
    {
      "non_academic_name": "string"
    }
  ],

  "organization": [
    {
      "org_name": "string"
    }
  ],

  "references": [
    {
      "name": "string",
      "address": "string",
      "tel_no": "string"
    }
  ],

  "skills_list": [
    {
      "skill_name": "string"
    }
  ],

  "trainings": [
    {
      "training_name": "string",
      "dates": "string",
      "num_hours": 0,
      "conductor": "string",
      "date_from": "2019-08-24T14:15:22Z",
      "date_to": "2019-08-24T14:15:22Z",
      "type": "string"
    }
  ]
*/
