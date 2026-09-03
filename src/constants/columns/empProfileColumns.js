export const EMPLOYMENT_PROFILE_COLUMNS = [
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
    style: 'width: 120px',
    headerStyle: 'width: 120px',
  },
]


