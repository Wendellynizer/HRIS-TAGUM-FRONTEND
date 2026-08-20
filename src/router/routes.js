const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/dashboard/DashboardPage.vue') },
      { path: 'pds', component: () => import('@/pages/pds/PersonalDataSheet.vue') },
      {
        path: 'pds/:id',
        component: () => import('@/pages/pds/PdsFormPage.vue'),
        props: { mode: 'view' },
      },
      {
        path: 'pds/:id/edit',
        component: () => import('@/pages/pds/PdsFormPage.vue'),
        props: { mode: 'edit' },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
