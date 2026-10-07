const fs = require('fs');
const path = require('path');

const dir = 'src/components/pds/tables';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.vue'));

files.forEach(f => {
  const filePath = path.join(dir, f);
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Add import { inject } from 'vue' if needed
  if (!content.includes('inject } from \'vue\'') && !content.includes('inject,') && !content.includes(', inject')) {
    content = content.replace(/import\s+\{([^}]+)\}\s+from\s+'vue'/, (match, p1) => {
      if (!p1.includes('inject')) {
        return `import { ${p1.trim()}, inject } from 'vue'`;
      }
      return match;
    });
  }

  // 2. Add const pdsCanEdit
  if (!content.includes('const pdsCanEdit = inject')) {
    content = content.replace(/<script setup>/, `<script setup>\nimport { inject } from 'vue'\nconst pdsCanEdit = inject('pdsCanEdit', { value: true })`);
  }

  // 3. row-click
  content = content.replace(/@row-click="\(evt,\s*row\)\s*=>\s*openEditDialog\(row\)"/g, '@row-click="(evt, row) => pdsCanEdit && openEditDialog(row)"');
  
  // 4. no-data Add button
  content = content.replace(/(<q-btn[^>]+label="(Create|Add)"[^>]*@click="openAddDialog"[^>]*>)/g, (match) => {
    if (match.includes('v-if')) return match;
    return match.replace('<q-btn', '<q-btn v-if="pdsCanEdit"');
  });

  // 5. bottom-row
  content = content.replace(/<template v-if="([^"]+?\.length > 0)" #bottom-row>/g, (match, p1) => {
    if (p1.includes('pdsCanEdit')) return match;
    return `<template v-if="pdsCanEdit && ${p1}" #bottom-row>`;
  });

  // 6. actions cell buttons
  // Add v-if="pdsCanEdit" to buttons with @click.stop="openEditDialog" or @click.stop="handleDelete"
  content = content.replace(/(<q-btn[^>]*@click\.stop="openEditDialog[^>]*>)/g, (match) => {
    if (match.includes('v-if="pdsCanEdit"')) return match;
    return match.replace('<q-btn', '<q-btn v-if="pdsCanEdit"');
  });
  content = content.replace(/(<q-btn[^>]*@click\.stop="handleDelete[^>]*>)/g, (match) => {
    if (match.includes('v-if="pdsCanEdit"')) return match;
    return match.replace('<q-btn', '<q-btn v-if="pdsCanEdit"');
  });

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Patched', f);
});
