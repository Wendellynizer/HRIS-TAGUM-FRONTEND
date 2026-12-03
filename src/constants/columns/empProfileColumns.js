export const EMPLOYMENT_PROFILE_COLUMNS = [
  {
    name: 'control_no',
    required: true,
    label: 'Control No.',
    align: 'center',
    field: 'control_no',
    sortable: true,
    style: 'width: 120px',
    headerStyle: 'width: 120px',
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
    name: 'office',
    required: true,
    label: 'Office',
    align: 'center',
    field: (row) => row.services?.office || '-',
    style: 'max-width: 300px; white-space: normal;',
    headerStyle: 'max-width: 300px; white-space: normal;',
  },
  {
    name: 'status',
    required: true,
    label: 'Employee Status',
    align: 'left',
    field: (row) => row.services?.status || '-',
  },
  {
    name: 'actions',
    required: true,
    label: 'Actions',
    align: 'center',
    field: 'actions',
    style: 'width: 190px',
    headerStyle: 'width: 190px',
  },
]
