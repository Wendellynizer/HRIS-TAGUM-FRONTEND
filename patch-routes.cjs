const fs = require('fs');
const file = 'src/router/routes.js';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /path:\s*'pds\/create',[\s\S]*?beforeEnter:[\s\S]*?},/,
  `path: 'pds/create',
        component: () => import('@/pages/pds/PDSCreate.vue'),
        meta: { module: 'employeesPDS', action: 'add' },`
);

// Remove the import if it's unused now
content = content.replace("import { useAuthStore } from '@/stores/authStore'\n\n", "");

fs.writeFileSync(file, content, 'utf8');
