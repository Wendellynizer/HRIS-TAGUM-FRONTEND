export const EMPLOYMENT_PROFILE_COLUMNS = [
  {
    name: 'ControlNo',
    required: true,
    label: 'Control No.',
    align: 'center',
    field: 'ControlNo',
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
      const firstMiddle = [row?.Firstname, row?.Middlename].filter(Boolean).join(' ')
      return [row?.Surname, firstMiddle].filter(Boolean).join(', ')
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
